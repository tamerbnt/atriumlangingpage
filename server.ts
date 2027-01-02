import 'dotenv/config';
import express, { type NextFunction, type Request, type Response } from 'express';
import fs from 'fs';
import net from 'net';
import path from 'path';
import { fileURLToPath } from 'url';
import zlib from 'zlib';
import {
  claimQuizSessionForUser,
  computeAndStoreScore,
  createQuizSession,
  getQuizBootstrap,
  getQuizSessionByToken,
  getSupabaseClient,
  logQuizEvent,
  resolveSupabaseUserFromAuthHeader,
  saveQuizAnswer,
  saveQuizLead,
  startQuizStage2,
  syncBookingToSupabase,
  updateQuizSessionProfile,
} from './src/server/quizEngine.ts';
import type { QuizLang } from './src/data/quizCatalog.ts';
import {
  getUserFromBearerToken,
  loginUser,
  registerUser,
} from './src/server/authEngine.ts';
import {
  generateFilmVoBeat,
  getFilmVoStatus,
} from './src/server/filmVoEngine.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const IS_PRODUCTION = process.env.NODE_ENV === 'production';

const ALLOWED_PACKAGES = new Set([
  'diagnostic',
  'social-starter',
  'restructure',
  'retainer',
  '',
]);

const ALLOWED_LANGUAGES = new Set(['fr', 'ar', 'en']);

interface BookingPayload {
  name: string;
  business: string;
  phone: string;
  email?: string;
  challenge: string;
  packageInterest: string;
  language: string;
}

interface StoredBooking extends BookingPayload {
  id: string;
  createdAt: string;
}

interface StoredScorecard {
  id: string;
  name: string;
  phone: string;
  email: string;
  language: string;
  overallScore: number;
  bandKey: string;
  profile: {
    sectorId: string;
    companySize: string;
    branchCount: string;
    mainPain: string;
  };
  dimensionScores: Array<{ id: string; score: number }>;
  createdAt: string;
}

const recentBookings: StoredBooking[] = [];
const recentScorecards: StoredScorecard[] = [];
const recentAnalytics: Array<{
  eventName: string;
  page: string;
  language: string;
  label?: string;
  timestamp: string;
}> = [];

interface RateBucket {
  count: number;
  resetAt: number;
}

const bookingRateBuckets = new Map<string, RateBucket>();
const analyticsRateBuckets = new Map<string, RateBucket>();
const authRateBuckets = new Map<string, RateBucket>();
const indexRateBuckets = new Map<string, RateBucket>();
const voRateBuckets = new Map<string, RateBucket>();

interface StoredIndexSubscriber {
  id: string;
  email: string;
  language: string;
  createdAt: string;
}

let knownIndexEmails: Set<string> | null = null;
let loadingIndexEmailsPromise: Promise<Set<string>> | null = null;

function isRateLimited(
  buckets: Map<string, RateBucket>,
  key: string,
  maxRequests: number,
  windowMs: number
): boolean {
  const now = Date.now();
  if (buckets.size > 5000) {
    for (const [entryKey, bucket] of buckets) {
      if (bucket.resetAt <= now) {
        buckets.delete(entryKey);
      }
    }
  }

  const existing = buckets.get(key);
  if (!existing || existing.resetAt <= now) {
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    return false;
  }

  existing.count += 1;
  return existing.count > maxRequests;
}

function getClientIp(req: Request): string {
  const forwarded = req.ip;
  return typeof forwarded === 'string' && forwarded.length > 0 ? forwarded : 'unknown';
}

function cleanString(value: unknown, maxLength: number): string {
  if (typeof value !== 'string') return '';
  return value.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '').trim().slice(0, maxLength);
}

function isPrivateOrLoopbackHost(hostname: string): boolean {
  const lower = hostname.toLowerCase();
  if (
    lower === 'localhost' ||
    lower.endsWith('.local') ||
    lower.endsWith('.internal') ||
    lower === '0.0.0.0' ||
    lower === '::1'
  ) {
    return true;
  }
  const ipType = net.isIP(lower);
  if (ipType === 4) {
    const parts = lower.split('.').map(Number);
    const [a, b] = parts;
    if (a === 10 || a === 127 || a === 0) return true;
    if (a === 169 && b === 254) return true;
    if (a === 172 && b >= 16 && b <= 31) return true;
    if (a === 192 && b === 168) return true;
  } else if (ipType === 6) {
    if (lower === '::1' || lower.startsWith('fe80:') || lower.startsWith('fc') || lower.startsWith('fd')) {
      return true;
    }
  }
  return false;
}

function resolveDataFile(filename: string): string {
  const baseRoot = path.resolve(__dirname);
  const configuredDir = cleanString(process.env.BOOKINGS_DATA_DIR, 240);
  const targetDir = configuredDir ? path.resolve(baseRoot, configuredDir) : path.resolve(baseRoot, 'data');
  const safeDir = targetDir.startsWith(baseRoot + path.sep) ? targetDir : path.resolve(baseRoot, 'data');
  return path.join(safeDir, filename);
}

async function appendJsonl(filename: string, record: unknown): Promise<boolean> {
  try {
    const filePath = resolveDataFile(filename);
    const dir = path.dirname(filePath);
    await fs.promises.mkdir(dir, { recursive: true });
    await fs.promises.appendFile(filePath, `${JSON.stringify(record)}\n`, 'utf8');
    return true;
  } catch (err) {
    console.warn(`Could not persist ${filename} to disk:`, err instanceof Error ? err.message : 'unknown');
    return false;
  }
}

async function loadKnownIndexEmails(): Promise<Set<string>> {
  if (knownIndexEmails) return knownIndexEmails;
  if (loadingIndexEmailsPromise) return loadingIndexEmailsPromise;

  loadingIndexEmailsPromise = (async () => {
    const emails = new Set<string>();
    try {
      const filePath = resolveDataFile('index_subscribers.jsonl');
      const raw = await fs.promises.readFile(filePath, 'utf8');
      for (const line of raw.split('\n')) {
        const trimmed = line.trim();
        if (!trimmed) continue;
        try {
          const parsed = JSON.parse(trimmed) as { email?: unknown };
          if (typeof parsed.email === 'string' && parsed.email.trim()) {
            emails.add(parsed.email.trim().toLowerCase());
          }
        } catch {
          // Ignore malformed historical line
        }
      }
    } catch (err) {
      const code = (err as NodeJS.ErrnoException)?.code;
      if (code !== 'ENOENT') {
        console.warn('Could not read index_subscribers.jsonl:', err instanceof Error ? err.message : 'unknown');
      }
    }
    knownIndexEmails = emails;
    loadingIndexEmailsPromise = null;
    return emails;
  })();

  return loadingIndexEmailsPromise;
}

async function dispatchResendEmail(subject: string, textBody: string): Promise<boolean> {
  const apiKey = cleanString(process.env.RESEND_API_KEY, 200);
  const recipient = cleanString(process.env.BOOKING_NOTIFICATION_EMAIL, 200);
  const sender = cleanString(process.env.RESEND_FROM_EMAIL, 200) || 'Atrium Diagnostic <onboarding@resend.dev>';
  if (!apiKey || !recipient || recipient.includes('[')) {
    return false;
  }

  try {
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      signal: AbortSignal.timeout(8000),
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: sender,
        to: [recipient],
        subject,
        text: textBody,
      }),
    });
    if (!response.ok) {
      console.warn(`Resend notification returned HTTP ${response.status}`);
    }
    return response.ok;
  } catch (err) {
    console.warn('Resend notification failed:', err instanceof Error ? err.message : 'network error');
    return false;
  }
}

async function dispatchWebhook(eventName: string, payload: unknown): Promise<boolean> {
  const rawWebhook = cleanString(process.env.BOOKING_WEBHOOK_URL, 500);
  if (!rawWebhook) return false;

  try {
    const parsed = new URL(rawWebhook);
    if ((parsed.protocol !== 'https:' && parsed.protocol !== 'http:') || isPrivateOrLoopbackHost(parsed.hostname)) {
      console.warn('Ignored unsafe BOOKING_WEBHOOK_URL');
      return false;
    }

    const response = await fetch(parsed.toString(), {
      method: 'POST',
      signal: AbortSignal.timeout(8000),
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        source: 'atrium-website',
        event: eventName,
        payload,
      }),
    });
    return response.ok;
  } catch (err) {
    console.warn('Webhook dispatch failed:', err instanceof Error ? err.message : 'network error');
    return false;
  }
}

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.disable('x-powered-by');

  app.use((req: Request, res: Response, next: NextFunction) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
    res.setHeader('Cross-Origin-Opener-Policy', 'same-origin-allow-popups');
    if (IS_PRODUCTION && (req.secure || req.headers['x-forwarded-proto'] === 'https')) {
      res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
    }
    if (req.path === '/hero-atlas-2k.webp') {
      res.setHeader('Cache-Control', 'public, max-age=2592000, stale-while-revalidate=86400');
    }
    next();
  });

  // Zero-dependency Brotli / Gzip response compression for text, JS, CSS, JSON & SVG
  const COMPRESSIBLE_RE =
    /^(text\/|application\/(?:javascript|json|xml|ld\+json|manifest\+json)|image\/svg\+xml)/i;
  app.use((req: Request, res: Response, next: NextFunction) => {
    if (req.method === 'HEAD' || !req.headers['accept-encoding']) {
      next();
      return;
    }
    const accept = String(req.headers['accept-encoding']);
    const useBr = IS_PRODUCTION && /\bbr\b/i.test(accept);
    const useGzip = /\bgzip\b/i.test(accept);
    if (!useBr && !useGzip) {
      next();
      return;
    }

    const originalWrite = res.write.bind(res);
    const originalEnd = res.end.bind(res);
    const chunks: Buffer[] = [];
    let decided = false;
    let compressing = false;

    const shouldCompress = () => {
      if (res.headersSent) return false;
      if (res.getHeader('Content-Encoding')) return false;
      const contentType = String(res.getHeader('Content-Type') || '');
      if (!COMPRESSIBLE_RE.test(contentType)) return false;
      const contentLength = Number(res.getHeader('Content-Length') || 0);
      if (contentLength > 0 && contentLength < 1024) return false;
      return true;
    };

    const flushUncompressed = () => {
      for (const c of chunks) {
        originalWrite(c);
      }
      chunks.length = 0;
    };

    res.write = ((chunk: unknown, encoding?: BufferEncoding | ((err?: Error | null) => void), cb?: (err?: Error | null) => void) => {
      if (!decided) {
        decided = true;
        compressing = shouldCompress();
      }
      if (!compressing) {
        return originalWrite(chunk as Buffer, encoding as BufferEncoding, cb);
      }
      if (chunk !== undefined && chunk !== null) {
        chunks.push(
          Buffer.isBuffer(chunk)
            ? chunk
            : Buffer.from(String(chunk), typeof encoding === 'string' ? encoding : 'utf8')
        );
      }
      if (typeof encoding === 'function') encoding();
      if (typeof cb === 'function') cb();
      return true;
    }) as typeof res.write;

    res.end = ((chunk?: unknown, encoding?: BufferEncoding | (() => void), cb?: () => void) => {
      if (!decided) {
        decided = true;
        compressing = shouldCompress();
      }
      if (!compressing) {
        return originalEnd(chunk as Buffer, encoding as BufferEncoding, cb);
      }
      if (chunk !== undefined && chunk !== null && typeof chunk !== 'function') {
        chunks.push(
          Buffer.isBuffer(chunk)
            ? chunk
            : Buffer.from(String(chunk), typeof encoding === 'string' ? encoding : 'utf8')
        );
      }
      const raw = Buffer.concat(chunks);
      chunks.length = 0;
      if (raw.length < 1024) {
        if (!res.headersSent) res.setHeader('Content-Length', raw.length);
        return originalEnd(raw, cb);
      }
      const done = (err: Error | null, encoded: Buffer) => {
        if (err) {
          flushUncompressed();
          return originalEnd(raw, cb);
        }
        res.setHeader('Content-Encoding', useBr ? 'br' : 'gzip');
        res.setHeader('Vary', 'Accept-Encoding');
        res.removeHeader('Content-Length');
        res.setHeader('Content-Length', encoded.length);
        originalEnd(encoded, cb);
      };
      if (useBr) {
        zlib.brotliCompress(
          raw,
          { params: { [zlib.constants.BROTLI_PARAM_QUALITY]: 4 } },
          done
        );
      } else {
        zlib.gzip(raw, { level: 6 }, done);
      }
      return res;
    }) as typeof res.end;

    next();
  });

  app.use(express.json({ limit: '64kb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    const emailConfigured = Boolean(
      cleanString(process.env.RESEND_API_KEY, 200) &&
        cleanString(process.env.BOOKING_NOTIFICATION_EMAIL, 200)
    );
    const webhookConfigured = Boolean(cleanString(process.env.BOOKING_WEBHOOK_URL, 500));

    res.status(200).json({
      ok: true,
      environment: IS_PRODUCTION ? 'production' : 'development',
      uptimeSeconds: Math.round(process.uptime()),
      delivery: {
        emailConfigured,
        webhookConfigured,
        supabaseConfigured: Boolean(getSupabaseClient()),
        fileBackupEnabled: true,
      },
    });
  });

  app.post('/api/bookings', async (req: Request, res: Response) => {
    const clientIp = getClientIp(req);
    if (isRateLimited(bookingRateBuckets, clientIp, 10, 15 * 60 * 1000)) {
      res.status(429).json({ ok: false, error: 'RATE_LIMITED' });
      return;
    }

    const body = (req.body && typeof req.body === 'object' ? req.body : {}) as Record<string, unknown>;

    const honeypot = cleanString(body.website, 120);
    if (honeypot.length > 0) {
      res.status(201).json({
        ok: true,
        bookingId: `ATR-${Date.now().toString(36).toUpperCase()}`,
        emailDispatched: false,
        webhookDispatched: false,
        persisted: false,
      });
      return;
    }

    const name = cleanString(body.name, 120);
    const business = cleanString(body.business, 160);
    const phone = cleanString(body.phone, 40);
    const rawEmail = cleanString(body.email, 160).toLowerCase();
    const email = rawEmail && /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(rawEmail) ? rawEmail : '';
    const challenge = cleanString(body.challenge ?? body.message, 1200);
    const rawPackage = cleanString(body.packageInterest, 80);
    const packageInterest = ALLOWED_PACKAGES.has(rawPackage) ? rawPackage : 'diagnostic';
    const rawLang = cleanString(body.language, 10) || 'fr';
    const language = ALLOWED_LANGUAGES.has(rawLang) ? rawLang : 'fr';
    const phoneDigits = phone.replace(/[^\d]/g, '');

    if (
      name.length < 2 ||
      business.length < 2 ||
      phoneDigits.length < 7 ||
      challenge.length < 5 ||
      (rawEmail.length > 0 && !email)
    ) {
      res.status(400).json({ ok: false, error: 'INVALID_FIELDS' });
      return;
    }

    const booking: StoredBooking = {
      id: `ATR-${Date.now().toString(36).toUpperCase()}`,
      name,
      business,
      phone,
      email: email || undefined,
      challenge,
      packageInterest,
      language,
      createdAt: new Date().toISOString(),
    };

    recentBookings.unshift(booking);
    if (recentBookings.length > 100) {
      recentBookings.pop();
    }

    const emailBody = [
      `Référence : ${booking.id}`,
      `Nom : ${booking.name}`,
      `Entreprise : ${booking.business}`,
      `Téléphone : ${booking.phone}`,
      `Email / WhatsApp : ${booking.email || 'Non renseigné'}`,
      `Formule : ${booking.packageInterest || 'diagnostic'}`,
      `Langue : ${booking.language}`,
      `Message : ${booking.challenge}`,
      `Date : ${booking.createdAt}`,
    ].join('\n');

    const authIdentity = await resolveSupabaseUserFromAuthHeader(req.headers.authorization);

    const [persisted, supabaseSaved, emailDispatched, webhookDispatched] = await Promise.all([
      appendJsonl('bookings.jsonl', booking),
      syncBookingToSupabase({
        ...booking,
        userId: authIdentity?.userId ?? null,
        accountId: authIdentity?.accountId ?? null,
      }),
      dispatchResendEmail(`Nouveau diagnostic demandé : ${booking.business}`, emailBody),
      dispatchWebhook('booking.created', booking),
    ]);

    const whatsappDigits =
      (process.env.VITE_WHATSAPP_NUMBER || '21323481200').replace(/[^\d]/g, '') || '21323481200';
    const whatsappMessage = `Bonjour Atrium (${booking.id}) - ${booking.name} / ${booking.business}. Tel: ${booking.phone}. Message: ${booking.challenge}`;
    const whatsappUrl = `https://wa.me/${whatsappDigits}?text=${encodeURIComponent(whatsappMessage)}`;

    res.status(201).json({
      ok: true,
      bookingId: booking.id,
      emailDispatched,
      webhookDispatched,
      persisted: persisted || supabaseSaved,
      whatsappUrl,
    });
  });

  app.post('/api/scorecards', async (req: Request, res: Response) => {
    const clientIp = getClientIp(req);
    if (isRateLimited(bookingRateBuckets, clientIp, 15, 15 * 60 * 1000)) {
      res.status(429).json({ ok: false, error: 'RATE_LIMITED' });
      return;
    }

    const body = (req.body && typeof req.body === 'object' ? req.body : {}) as Record<string, unknown>;
    if (cleanString(body.website, 120).length > 0) {
      res.status(201).json({ ok: true, scorecardId: `SC-${Date.now().toString(36).toUpperCase()}` });
      return;
    }

    const name = cleanString(body.name, 120);
    const phone = cleanString(body.phone, 40);
    const email = cleanString(body.email, 160);
    const rawLang = cleanString(body.language, 10) || 'fr';
    const language = ALLOWED_LANGUAGES.has(rawLang) ? rawLang : 'fr';
    const rawOverallScore = Number(body.overallScore);
    const overallScore = Number.isFinite(rawOverallScore)
      ? Math.max(0, Math.min(100, Math.round(rawOverallScore)))
      : 0;
    const bandKey = cleanString(body.bandKey, 30) || 'developing';

    const rawProfile =
      body.profile && typeof body.profile === 'object'
        ? (body.profile as Record<string, unknown>)
        : {};
    const profile = {
      sectorId: cleanString(rawProfile.sectorId, 40),
      companySize: cleanString(rawProfile.companySize, 40),
      branchCount: cleanString(rawProfile.branchCount, 40),
      mainPain: cleanString(rawProfile.mainPain, 80),
    };

    const rawDims = Array.isArray(body.dimensionScores) ? body.dimensionScores : [];
    const dimensionScores = rawDims
      .slice(0, 8)
      .map((item) => {
        const obj = item && typeof item === 'object' ? (item as Record<string, unknown>) : {};
        return {
          id: cleanString(obj.id, 30),
          score: Math.max(0, Math.min(100, Number(obj.score) || 0)),
        };
      });

    if (name.length < 2 || phone.replace(/[^\d]/g, '').length < 7) {
      res.status(400).json({ ok: false, error: 'INVALID_FIELDS' });
      return;
    }

    const record: StoredScorecard = {
      id: `SC-${Date.now().toString(36).toUpperCase()}`,
      name,
      phone,
      email,
      language,
      overallScore,
      bandKey,
      profile,
      dimensionScores,
      createdAt: new Date().toISOString(),
    };

    recentScorecards.unshift(record);
    if (recentScorecards.length > 100) {
      recentScorecards.pop();
    }

    const emailBody = [
      `Scorecard ID : ${record.id}`,
      `Nom : ${record.name}`,
      `Téléphone : ${record.phone}`,
      `Email : ${record.email}`,
      `Score global : ${record.overallScore}/100 (${record.bandKey})`,
      `Profil : secteur=${record.profile.sectorId}, taille=${record.profile.companySize}, agences=${record.profile.branchCount}, douleur=${record.profile.mainPain}`,
      `Date : ${record.createdAt}`,
    ].join('\n');

    const [persisted, emailDispatched, webhookDispatched] = await Promise.all([
      appendJsonl('scorecards.jsonl', record),
      dispatchResendEmail(`Nouveau Scorecard complété (${record.overallScore}/100) — ${record.name}`, emailBody),
      dispatchWebhook('scorecard.created', record),
    ]);

    res.status(201).json({
      ok: true,
      scorecardId: record.id,
      persisted,
      emailDispatched,
      webhookDispatched,
    });
  });

  app.post('/api/analytics', (req: Request, res: Response) => {
    const clientIp = getClientIp(req);
    if (isRateLimited(analyticsRateBuckets, clientIp, 120, 60 * 1000)) {
      res.status(429).json({ ok: false, error: 'RATE_LIMITED' });
      return;
    }

    const body = (req.body && typeof req.body === 'object' ? req.body : {}) as Record<string, unknown>;
    const eventName = cleanString(body.eventName, 50);
    const page = cleanString(body.page, 40);
    const rawLang = cleanString(body.language, 10) || 'fr';
    const language = ALLOWED_LANGUAGES.has(rawLang) ? rawLang : 'fr';
    const label = cleanString(body.label, 120);

    if (!eventName || !page) {
      res.status(400).json({ ok: false });
      return;
    }

    recentAnalytics.unshift({
      eventName,
      page,
      language,
      label,
      timestamp: new Date().toISOString(),
    });
    if (recentAnalytics.length > 200) {
      recentAnalytics.pop();
    }

    res.status(200).json({ ok: true });
  });

  app.post('/api/index-subscribe', async (req: Request, res: Response) => {
    const clientIp = getClientIp(req);
    if (isRateLimited(indexRateBuckets, clientIp, 10, 15 * 60 * 1000)) {
      res.status(429).json({ ok: false, error: 'RATE_LIMITED' });
      return;
    }

    const body = (req.body && typeof req.body === 'object' ? req.body : {}) as Record<string, unknown>;

    const honeypot = cleanString(body.website, 120);
    if (honeypot.length > 0) {
      res.status(201).json({
        ok: true,
        alreadySubscribed: false,
        subscriberId: `IDX-${Date.now().toString(36).toUpperCase()}`,
        persisted: false,
      });
      return;
    }

    const rawEmail = cleanString(body.email, 160).toLowerCase();
    const emailValid = rawEmail.length >= 5 && rawEmail.length <= 160 && /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(rawEmail);
    if (!emailValid) {
      res.status(400).json({ ok: false, error: 'INVALID_EMAIL' });
      return;
    }

    const rawLang = cleanString(body.language, 10).toLowerCase() || 'fr';
    const language = ALLOWED_LANGUAGES.has(rawLang) ? rawLang : 'fr';

    const existingEmails = await loadKnownIndexEmails();
    if (existingEmails.has(rawEmail)) {
      res.status(200).json({ ok: true, alreadySubscribed: true });
      return;
    }

    const record: StoredIndexSubscriber = {
      id: `IDX-${Date.now().toString(36).toUpperCase()}`,
      email: rawEmail,
      language,
      createdAt: new Date().toISOString(),
    };

    existingEmails.add(rawEmail);

    const emailBody = [
      `Subscriber ID : ${record.id}`,
      `Email : ${record.email}`,
      `Langue : ${record.language}`,
      `Date : ${record.createdAt}`,
    ].join('\n');

    const [persisted] = await Promise.all([
      appendJsonl('index_subscribers.jsonl', record),
      dispatchResendEmail(`Nouvel abonné Index Structure — ${record.email}`, emailBody),
      dispatchWebhook('index.subscribed', record),
    ]);

    if (!persisted) {
      existingEmails.delete(rawEmail);
    }

    res.status(201).json({
      ok: true,
      alreadySubscribed: false,
      subscriberId: record.id,
      persisted,
    });
  });

  // ============================================================================
  // Atrium Account Auth API (/api/auth/*)
  // ============================================================================

  app.post('/api/auth/register', async (req: Request, res: Response) => {
    const clientIp = getClientIp(req);
    if (isRateLimited(authRateBuckets, `reg_${clientIp}`, 12, 15 * 60 * 1000)) {
      res.status(429).json({ ok: false, error: 'RATE_LIMITED' });
      return;
    }

    const body = (req.body && typeof req.body === 'object' ? req.body : {}) as Record<string, unknown>;
    if (cleanString(body.website, 120).length > 0) {
      res.status(400).json({ ok: false, error: 'INVALID_FIELDS' });
      return;
    }

    const result = await registerUser({
      email: body.email,
      password: body.password,
      name: body.name,
      language: body.language,
    });

    if (!result.ok) {
      const status = result.error === 'EMAIL_EXISTS' ? 409 : 400;
      res.status(status).json(result);
      return;
    }

    res.status(201).json(result);
  });

  app.post('/api/auth/login', async (req: Request, res: Response) => {
    const clientIp = getClientIp(req);
    if (isRateLimited(authRateBuckets, `login_${clientIp}`, 20, 15 * 60 * 1000)) {
      res.status(429).json({ ok: false, error: 'RATE_LIMITED' });
      return;
    }

    const body = (req.body && typeof req.body === 'object' ? req.body : {}) as Record<string, unknown>;
    const result = await loginUser({
      email: body.email,
      password: body.password,
    });

    if (!result.ok) {
      res.status(401).json(result);
      return;
    }

    res.status(200).json(result);
  });

  app.get('/api/auth/me', (req: Request, res: Response) => {
    const user = getUserFromBearerToken(req.headers.authorization);
    if (!user) {
      res.status(401).json({ ok: false, error: 'UNAUTHORIZED' });
      return;
    }
    res.status(200).json({ ok: true, user });
  });

  // ============================================================================
  // Atrium Profit Leak Score API (/api/quiz/*)
  // ============================================================================

  const parseQuizLang = (val: unknown): QuizLang => {
    const s = cleanString(val, 10).toLowerCase();
    return s === 'en' || s === 'fr' || s === 'ar' ? s : 'fr';
  };

  const parsePreviewFlag = (val: unknown): boolean =>
    val === true || val === '1' || val === 'true' || val === 'review';

  const isValidSessionToken = (token: string): boolean => /^[a-f0-9]{16,64}$/i.test(token);

  app.get('/api/quiz/bootstrap', (req: Request, res: Response) => {
    const lang = parseQuizLang(req.query.lang);
    const previewReview = parsePreviewFlag(req.query.preview);
    const data = getQuizBootstrap(lang, previewReview);
    res.status(200).json({ ok: true, ...data });
  });

  app.post('/api/quiz/sessions', async (req: Request, res: Response) => {
    const clientIp = getClientIp(req);
    if (isRateLimited(analyticsRateBuckets, `qs_${clientIp}`, 60, 15 * 60 * 1000)) {
      res.status(429).json({ ok: false, error: 'RATE_LIMITED' });
      return;
    }
    const body = (req.body && typeof req.body === 'object' ? req.body : {}) as Record<string, unknown>;
    const requestedLang = parseQuizLang(body.requestedLang);
    const previewReview = parsePreviewFlag(body.previewReview);
    const created = await createQuizSession(requestedLang, previewReview);
    res.status(201).json({ ok: true, ...created });
  });

  const resolveSafeResumeOrigin = (req: Request): string => {
    const appUrl = cleanString(process.env.APP_URL, 200);
    if (appUrl) {
      try {
        const parsed = new URL(appUrl);
        if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
          return parsed.origin;
        }
      } catch {
        // Fall through to request host
      }
    }
    const host = cleanString(req.get('host'), 120);
    const rawOrigin = cleanString(req.headers.origin, 200);
    if (rawOrigin && host) {
      try {
        const parsed = new URL(rawOrigin);
        if (
          (parsed.protocol === 'https:' || parsed.protocol === 'http:') &&
          parsed.host.toLowerCase() === host.toLowerCase()
        ) {
          return parsed.origin;
        }
      } catch {
        // Fall through to request host
      }
    }
    const proto = req.headers['x-forwarded-proto'] === 'https' || req.secure ? 'https' : 'http';
    return `${proto}://${host || 'localhost:3000'}`;
  };

  app.get('/api/quiz/sessions/:token', async (req: Request, res: Response) => {
    const token = cleanString(req.params.token, 64);
    if (!isValidSessionToken(token)) {
      res.status(400).json({ ok: false, error: 'INVALID_TOKEN' });
      return;
    }
    const previewReview = parsePreviewFlag(req.query.preview);
    const session = await getQuizSessionByToken(token, previewReview);
    if (!session) {
      res.status(404).json({ ok: false, error: 'SESSION_NOT_FOUND' });
      return;
    }
    res.status(200).json({ ok: true, ...session });
  });

  app.patch('/api/quiz/sessions/:token/profile', async (req: Request, res: Response) => {
    const clientIp = getClientIp(req);
    if (isRateLimited(analyticsRateBuckets, `qp_${clientIp}`, 120, 15 * 60 * 1000)) {
      res.status(429).json({ ok: false, error: 'RATE_LIMITED' });
      return;
    }
    const token = cleanString(req.params.token, 64);
    if (!isValidSessionToken(token)) {
      res.status(400).json({ ok: false, error: 'INVALID_TOKEN' });
      return;
    }
    const body = (req.body && typeof req.body === 'object' ? req.body : {}) as Record<string, unknown>;
    const previewReview = parsePreviewFlag(req.query.preview ?? body.previewReview);

    const patch: Parameters<typeof updateQuizSessionProfile>[1] = {};
    if (body.requestedLang !== undefined) patch.requestedLang = parseQuizLang(body.requestedLang);
    if (
      body.fallbackChoice === 'continue_fallback' ||
      body.fallbackChoice === 'switched_fr' ||
      body.fallbackChoice === 'switched_en'
    ) {
      patch.fallbackChoice = body.fallbackChoice;
    }
    if (typeof body.categoryId === 'string') patch.categoryId = cleanString(body.categoryId, 60);
    if (typeof body.activityId === 'string') patch.activityId = cleanString(body.activityId, 120);
    if (body.teamSize === 'solo' || body.teamSize === 'team' || body.teamSize === 'team6') {
      patch.teamSize = body.teamSize;
    }
    if (typeof body.teamSizeRaw === 'string') patch.teamSizeRaw = cleanString(body.teamSizeRaw, 40);
    if (typeof body.salesBand === 'string') patch.salesBand = cleanString(body.salesBand, 60);
    if (typeof body.branches === 'string') patch.branches = cleanString(body.branches, 40);
    if (typeof body.mainPain === 'string') patch.mainPain = cleanString(body.mainPain, 120);

    const updated = await updateQuizSessionProfile(token, patch, previewReview);
    if (!updated) {
      res.status(404).json({ ok: false, error: 'SESSION_NOT_FOUND' });
      return;
    }
    res.status(200).json({ ok: true, ...updated });
  });

  app.post('/api/quiz/sessions/:token/answers', async (req: Request, res: Response) => {
    const clientIp = getClientIp(req);
    if (isRateLimited(analyticsRateBuckets, `qa_${clientIp}`, 300, 15 * 60 * 1000)) {
      res.status(429).json({ ok: false, error: 'RATE_LIMITED' });
      return;
    }
    const token = cleanString(req.params.token, 64);
    if (!isValidSessionToken(token)) {
      res.status(400).json({ ok: false, error: 'INVALID_TOKEN' });
      return;
    }
    const body = (req.body && typeof req.body === 'object' ? req.body : {}) as Record<string, unknown>;
    const previewReview = parsePreviewFlag(req.query.preview ?? body.previewReview);
    const questionId = cleanString(body.questionId, 80);
    const isDontKnow = Boolean(body.isDontKnow);
    const optionKeyRaw = cleanString(body.optionKey, 4).toUpperCase();
    const optionKey =
      optionKeyRaw === 'A' || optionKeyRaw === 'B' || optionKeyRaw === 'C' || optionKeyRaw === 'D'
        ? optionKeyRaw
        : null;

    if (!questionId || (!isDontKnow && !optionKey)) {
      res.status(400).json({ ok: false, error: 'INVALID_ANSWER' });
      return;
    }

    const updated = await saveQuizAnswer(
      token,
      {
        questionId,
        optionKey,
        isDontKnow,
        timeSpentMs: Math.max(0, Math.min(3600000, Number(body.timeSpentMs) || 0)),
        servedLang: parseQuizLang(body.servedLang),
      },
      previewReview
    );

    if (!updated) {
      res.status(404).json({ ok: false, error: 'ANSWER_NOT_SAVED' });
      return;
    }
    res.status(200).json({ ok: true, assessment: updated });
  });

  app.post('/api/quiz/sessions/:token/lead', async (req: Request, res: Response) => {
    const clientIp = getClientIp(req);
    if (isRateLimited(bookingRateBuckets, `ql_${clientIp}`, 20, 15 * 60 * 1000)) {
      res.status(429).json({ ok: false, error: 'RATE_LIMITED' });
      return;
    }

    const token = cleanString(req.params.token, 64);
    if (!isValidSessionToken(token)) {
      res.status(400).json({ ok: false, error: 'INVALID_TOKEN' });
      return;
    }

    const body = (req.body && typeof req.body === 'object' ? req.body : {}) as Record<string, unknown>;
    if (cleanString(body.website, 120).length > 0) {
      res.status(201).json({ ok: true, lead: { name: 'Verified', phone: '', whatsappResumeUrl: '' } });
      return;
    }

    const name = cleanString(body.name, 120);
    const phone = cleanString(body.phone, 40);
    const rawEmail = cleanString(body.email, 160).toLowerCase();
    const email = rawEmail && /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(rawEmail) ? rawEmail : '';
    if (name.length < 2 || phone.replace(/[^\d]/g, '').length < 7 || (rawEmail.length > 0 && !email)) {
      res.status(400).json({ ok: false, error: 'INVALID_FIELDS' });
      return;
    }

    const origin = resolveSafeResumeOrigin(req);

    const lead = await saveQuizLead(token, { name, phone, email: email || undefined, origin });
    if (!lead) {
      res.status(404).json({ ok: false, error: 'SESSION_NOT_FOUND' });
      return;
    }

    void dispatchResendEmail(
      `Profit Leak Score — Lead (${name})`,
      `Name: ${lead.name}\nPhone: ${lead.phone}\nEmail: ${lead.email || '-'}\nResume: ${lead.whatsappResumeUrl}`
    );
    void dispatchWebhook('quiz.lead_captured', { sessionToken: token, ...lead });

    res.status(201).json({ ok: true, lead });
  });

  app.post('/api/quiz/sessions/:token/score', async (req: Request, res: Response) => {
    const clientIp = getClientIp(req);
    if (isRateLimited(analyticsRateBuckets, `qsc_${clientIp}`, 60, 15 * 60 * 1000)) {
      res.status(429).json({ ok: false, error: 'RATE_LIMITED' });
      return;
    }
    const token = cleanString(req.params.token, 64);
    if (!isValidSessionToken(token)) {
      res.status(400).json({ ok: false, error: 'INVALID_TOKEN' });
      return;
    }
    const body = (req.body && typeof req.body === 'object' ? req.body : {}) as Record<string, unknown>;
    const stage = body.stage === 'full' ? 'full' : 'partial';
    const previewReview = parsePreviewFlag(req.query.preview ?? body.previewReview);

    const score = await computeAndStoreScore(token, stage, previewReview);
    if (!score) {
      res.status(404).json({ ok: false, error: 'SESSION_NOT_FOUND' });
      return;
    }
    res.status(200).json({ ok: true, score });
  });

  app.post('/api/quiz/sessions/:token/events', async (req: Request, res: Response) => {
    const clientIp = getClientIp(req);
    if (isRateLimited(analyticsRateBuckets, `qe_${clientIp}`, 180, 15 * 60 * 1000)) {
      res.status(429).json({ ok: false, error: 'RATE_LIMITED' });
      return;
    }
    const token = cleanString(req.params.token, 64);
    if (!isValidSessionToken(token)) {
      res.status(400).json({ ok: false, error: 'INVALID_TOKEN' });
      return;
    }
    const body = (req.body && typeof req.body === 'object' ? req.body : {}) as Record<string, unknown>;
    const allowedEvents = new Set([
      'quiz_started',
      'question_answered',
      'stage1_completed',
      'phone_captured',
      'partial_result_viewed',
      'deepen_clicked',
      'stage2_completed',
      'full_result_viewed',
      'pdf_downloaded',
      'whatsapp_shared',
      'diagnostic_booking_clicked',
    ]);
    const eventName = cleanString(body.eventName, 50);
    if (!allowedEvents.has(eventName)) {
      res.status(400).json({ ok: false, error: 'INVALID_EVENT' });
      return;
    }
    const rawDuration = typeof body.durationMs === 'number' && Number.isFinite(body.durationMs)
      ? Math.max(0, Math.min(3600000, Math.round(body.durationMs)))
      : undefined;
    let safeMetadata: Record<string, unknown> = {};
    if (body.metadata && typeof body.metadata === 'object' && !Array.isArray(body.metadata)) {
      const serialized = JSON.stringify(body.metadata);
      if (serialized.length <= 4096) {
        safeMetadata = body.metadata as Record<string, unknown>;
      }
    }
    const ev = await logQuizEvent(
      token,
      eventName as Parameters<typeof logQuizEvent>[1],
      {
        questionId: cleanString(body.questionId, 80) || undefined,
        durationMs: rawDuration,
        metadata: safeMetadata,
      }
    );
    res.status(201).json({ ok: true, event: ev });
  });

  app.post('/api/quiz/sessions/:token/stage2', async (req: Request, res: Response) => {
    const clientIp = getClientIp(req);
    if (isRateLimited(analyticsRateBuckets, `qs2_${clientIp}`, 60, 15 * 60 * 1000)) {
      res.status(429).json({ ok: false, error: 'RATE_LIMITED' });
      return;
    }
    const token = cleanString(req.params.token, 64);
    if (!isValidSessionToken(token)) {
      res.status(400).json({ ok: false, error: 'INVALID_TOKEN' });
      return;
    }
    const body = (req.body && typeof req.body === 'object' ? req.body : {}) as Record<string, unknown>;
    const previewReview = parsePreviewFlag(req.query.preview ?? body.previewReview);

    const updated = await startQuizStage2(token, previewReview);
    if (!updated) {
      res.status(404).json({ ok: false, error: 'SESSION_NOT_FOUND' });
      return;
    }
    res.status(200).json({ ok: true, ...updated });
  });

  app.post('/api/quiz/sessions/:token/claim', async (req: Request, res: Response) => {
    const clientIp = getClientIp(req);
    if (isRateLimited(authRateBuckets, `qc_${clientIp}`, 30, 15 * 60 * 1000)) {
      res.status(429).json({ ok: false, error: 'RATE_LIMITED' });
      return;
    }
    const token = cleanString(req.params.token, 64);
    if (!isValidSessionToken(token)) {
      res.status(400).json({ ok: false, error: 'INVALID_TOKEN' });
      return;
    }
    const authIdentity = await resolveSupabaseUserFromAuthHeader(req.headers.authorization);
    if (!authIdentity) {
      res.status(401).json({ ok: false, error: 'UNAUTHORIZED' });
      return;
    }
    const claimed = await claimQuizSessionForUser(
      token,
      authIdentity.userId,
      authIdentity.accountId
    );
    res.status(claimed ? 200 : 404).json({ ok: claimed });
  });

  // ── Atrium Film UK Narrator Voiceover API (/api/film-vo/*) ───────────────
  app.get('/api/film-vo/status', (_req: Request, res: Response) => {
    res.status(200).json({ ok: true, ...getFilmVoStatus() });
  });

  app.post('/api/film-vo/generate', async (req: Request, res: Response) => {
    const clientIp = getClientIp(req);
    if (isRateLimited(voRateBuckets, clientIp, 60, 10 * 60 * 1000)) {
      res.status(429).json({ ok: false, error: 'RATE_LIMITED', message: 'Too many generation requests. Please wait a moment.' });
      return;
    }

    const body = (req.body && typeof req.body === 'object' ? req.body : {}) as Record<string, unknown>;
    const beatId = cleanString(body.beatId, 80);
    const force = body.force === true;

    if (!beatId) {
      res.status(400).json({ ok: false, error: 'MISSING_BEAT_ID', message: 'beatId is required.' });
      return;
    }

    try {
      const result = await generateFilmVoBeat(beatId, force);
      res.status(200).json(result);
    } catch (err) {
      const typed = err as { status?: number; code?: string; message?: string };
      const status = typeof typed.status === 'number' ? typed.status : 500;
      console.error('[film-vo]', beatId, typed.code || status, typed.message);
      res.status(status).json({
        ok: false,
        error: typed.code || 'VO_GENERATION_FAILED',
        message: typed.message || 'Failed to generate voiceover clip.',
      });
    }
  });

  if (!IS_PRODUCTION) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(
      '/assets',
      express.static(path.join(distDir, 'assets'), {
        maxAge: '1y',
        immutable: true,
      })
    );
    app.use(
      '/src/assets/images',
      express.static(path.join(distDir, 'src/assets/images'), {
        maxAge: '30d',
        setHeaders(res) {
          res.setHeader('Cache-Control', 'public, max-age=2592000, stale-while-revalidate=86400');
        },
      })
    );
    app.use(
      '/brand',
      express.static(path.join(distDir, 'brand'), {
        maxAge: '30d',
        setHeaders(res) {
          res.setHeader('Cache-Control', 'public, max-age=2592000, stale-while-revalidate=86400');
        },
      })
    );
    app.use(
      express.static(distDir, {
        index: false,
        maxAge: '1d',
      })
    );
    app.get('*', (_req: Request, res: Response) => {
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.setHeader('Cache-Control', 'no-cache');
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build not found');
      }
    });
  }

  app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
    if (err instanceof SyntaxError) {
      res.status(400).json({ ok: false, error: 'INVALID_JSON' });
      return;
    }
    console.error('Unhandled server error:', err instanceof Error ? err.message : 'unknown');
    res.status(500).json({ ok: false, error: 'INTERNAL_ERROR' });
  });

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Atrium server listening on http://localhost:${PORT} (${IS_PRODUCTION ? 'production' : 'dev'})`);
  });
}

startServer();
