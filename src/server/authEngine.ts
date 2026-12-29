import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PROJECT_ROOT = path.resolve(__dirname, '../..');

const SESSION_TTL_SEC = 60 * 60 * 24 * 7; // 7 days
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const ALLOWED_LANGS = new Set(['fr', 'ar', 'en']);

// In-memory CSPRNG fallback keeps signing keys out of source control and client bundles.
const runtimeSecret = crypto.randomBytes(32);

function getSigningSecret(): Buffer {
  const envSecret = process.env.AUTH_SESSION_SECRET?.trim();
  if (envSecret && envSecret.length >= 16) {
    return crypto.createHash('sha256').update(envSecret).digest();
  }
  return runtimeSecret;
}

export interface StoredAuthUser {
  id: string;
  email: string;
  name: string;
  language: 'fr' | 'ar' | 'en';
  passwordSalt: string;
  passwordHash: string;
  createdAt: string;
}

export interface PublicAuthUser {
  id: string;
  email: string;
  name: string;
  language: 'fr' | 'ar' | 'en';
  createdAt: string;
}

interface TokenPayload {
  sub: string;
  email: string;
  exp: number;
}

function resolveUsersFile(): string {
  const configuredDir = (process.env.BOOKINGS_DATA_DIR || '').trim();
  const baseDataDir = path.resolve(PROJECT_ROOT, 'data');
  const candidateDir = configuredDir ? path.resolve(PROJECT_ROOT, configuredDir) : baseDataDir;
  const safeDir = candidateDir.startsWith(PROJECT_ROOT + path.sep) ? candidateDir : baseDataDir;
  return path.join(safeDir, 'users.json');
}

function toPublicUser(u: StoredAuthUser): PublicAuthUser {
  return {
    id: u.id,
    email: u.email,
    name: u.name,
    language: u.language,
    createdAt: u.createdAt,
  };
}

function cleanText(val: unknown, maxLen: number): string {
  if (typeof val !== 'string') return '';
  return val.replace(/[\u0000-\u001F\u007F]/g, '').trim().slice(0, maxLen);
}

export function normalizeEmail(val: unknown): string {
  return cleanText(val, 160).toLowerCase();
}

export function isValidEmail(email: string): boolean {
  return email.length >= 5 && email.length <= 160 && EMAIL_RE.test(email);
}

function hashPassword(password: string, saltHex: string): Promise<string> {
  return new Promise((resolve, reject) => {
    crypto.scrypt(password, Buffer.from(saltHex, 'hex'), 64, (err, derivedKey) => {
      if (err) reject(err);
      else resolve(derivedKey.toString('hex'));
    });
  });
}

async function verifyPassword(password: string, saltHex: string, storedHashHex: string): Promise<boolean> {
  try {
    const derivedHex = await hashPassword(password, saltHex);
    const a = Buffer.from(derivedHex, 'hex');
    const b = Buffer.from(storedHashHex, 'hex');
    if (a.length !== b.length) return false;
    return crypto.timingSafeEqual(a, b);
  } catch {
    return false;
  }
}

function signSessionToken(user: StoredAuthUser): string {
  const payload: TokenPayload = {
    sub: user.id,
    email: user.email,
    exp: Math.floor(Date.now() / 1000) + SESSION_TTL_SEC,
  };
  const body = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const sig = crypto.createHmac('sha256', getSigningSecret()).update(body).digest('base64url');
  return `${body}.${sig}`;
}

export function verifySessionToken(token: string): TokenPayload | null {
  if (!token || typeof token !== 'string') return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [body, sig] = parts;
  if (!body || !sig) return null;
  try {
    const expected = crypto.createHmac('sha256', getSigningSecret()).update(body).digest('base64url');
    const a = Buffer.from(sig, 'utf8');
    const b = Buffer.from(expected, 'utf8');
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
    const parsed = JSON.parse(Buffer.from(body, 'base64url').toString('utf8')) as Partial<TokenPayload>;
    if (typeof parsed.sub !== 'string' || typeof parsed.email !== 'string' || typeof parsed.exp !== 'number') {
      return null;
    }
    if (parsed.exp <= Math.floor(Date.now() / 1000)) return null;
    return { sub: parsed.sub, email: parsed.email, exp: parsed.exp };
  } catch {
    return null;
  }
}

const usersByEmail = new Map<string, StoredAuthUser>();
const usersById = new Map<string, StoredAuthUser>();
let usersLoaded = false;

function loadUsersOnce(): void {
  if (usersLoaded) return;
  usersLoaded = true;
  try {
    const filePath = resolveUsersFile();
    if (!fs.existsSync(filePath)) return;
    const raw = fs.readFileSync(filePath, 'utf8');
    const list = JSON.parse(raw) as unknown;
    if (!Array.isArray(list)) return;
    for (const item of list) {
      if (
        item &&
        typeof item === 'object' &&
        typeof (item as StoredAuthUser).id === 'string' &&
        typeof (item as StoredAuthUser).email === 'string' &&
        typeof (item as StoredAuthUser).passwordSalt === 'string' &&
        typeof (item as StoredAuthUser).passwordHash === 'string'
      ) {
        const u = item as StoredAuthUser;
        usersByEmail.set(u.email, u);
        usersById.set(u.id, u);
      }
    }
  } catch {
    // Start with empty store if unreadable
  }
}

async function persistUsers(): Promise<void> {
  try {
    const filePath = resolveUsersFile();
    const dir = path.dirname(filePath);
    await fs.promises.mkdir(dir, { recursive: true });
    const tmpPath = `${filePath}.${crypto.randomBytes(4).toString('hex')}.tmp`;
    const serialized = JSON.stringify(Array.from(usersByEmail.values()), null, 2);
    await fs.promises.writeFile(tmpPath, serialized, { encoding: 'utf8', mode: 0o600 });
    await fs.promises.rename(tmpPath, filePath);
  } catch {
    // Keep serving from in-memory map if filesystem is read-only
  }
}

export async function registerUser(input: {
  email: unknown;
  password: unknown;
  name: unknown;
  language: unknown;
}): Promise<{ ok: true; user: PublicAuthUser; token: string } | { ok: false; error: 'INVALID_FIELDS' | 'PASSWORD_TOO_SHORT' | 'EMAIL_EXISTS' }> {
  loadUsersOnce();
  const email = normalizeEmail(input.email);
  const name = cleanText(input.name, 100);
  const password = typeof input.password === 'string' ? input.password : '';
  const rawLang = cleanText(input.language, 10).toLowerCase();
  const language = (ALLOWED_LANGS.has(rawLang) ? rawLang : 'fr') as 'fr' | 'ar' | 'en';

  if (!isValidEmail(email) || name.length < 2) {
    return { ok: false, error: 'INVALID_FIELDS' };
  }
  if (password.length < 8 || password.length > 128) {
    return { ok: false, error: 'PASSWORD_TOO_SHORT' };
  }
  if (usersByEmail.has(email)) {
    return { ok: false, error: 'EMAIL_EXISTS' };
  }

  const salt = crypto.randomBytes(16).toString('hex');
  const passwordHash = await hashPassword(password, salt);
  const user: StoredAuthUser = {
    id: `usr_${crypto.randomBytes(12).toString('hex')}`,
    email,
    name,
    language,
    passwordSalt: salt,
    passwordHash,
    createdAt: new Date().toISOString(),
  };

  usersByEmail.set(email, user);
  usersById.set(user.id, user);
  await persistUsers();

  return {
    ok: true,
    user: toPublicUser(user),
    token: signSessionToken(user),
  };
}

export async function loginUser(input: {
  email: unknown;
  password: unknown;
}): Promise<{ ok: true; user: PublicAuthUser; token: string } | { ok: false; error: 'INVALID_CREDENTIALS' }> {
  loadUsersOnce();
  const email = normalizeEmail(input.email);
  const password = typeof input.password === 'string' ? input.password : '';

  if (!isValidEmail(email) || password.length < 1 || password.length > 128) {
    return { ok: false, error: 'INVALID_CREDENTIALS' };
  }

  const user = usersByEmail.get(email);
  if (!user) {
    // Perform a dummy scrypt computation to keep response timing consistent
    await hashPassword(password, '00'.repeat(16));
    return { ok: false, error: 'INVALID_CREDENTIALS' };
  }

  const valid = await verifyPassword(password, user.passwordSalt, user.passwordHash);
  if (!valid) {
    return { ok: false, error: 'INVALID_CREDENTIALS' };
  }

  return {
    ok: true,
    user: toPublicUser(user),
    token: signSessionToken(user),
  };
}

export function getUserFromBearerToken(authHeader: unknown): PublicAuthUser | null {
  loadUsersOnce();
  if (typeof authHeader !== 'string' || !authHeader.startsWith('Bearer ')) return null;
  const token = authHeader.slice(7).trim();
  const payload = verifySessionToken(token);
  if (!payload) return null;
  const user = usersById.get(payload.sub);
  if (!user || user.email !== payload.email) return null;
  return toPublicUser(user);
}
