import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import {
  QUIZ_ACTIVITIES,
  QUIZ_CATEGORIES,
  QUIZ_DEFAULT_SETTINGS,
  QUIZ_DIMENSIONS,
  QUIZ_PROFILE_OPTIONS,
  QUIZ_QUESTIONS,
  QUIZ_RESULT_COPY,
  QUIZ_UI_STRINGS,
  type DimensionCode,
  type QuizLang,
  type QuizQuestionRecord,
  type TranslationStatus,
} from '../../src/data/quizCatalog';

export interface CfEnv {
  SUPABASE_URL?: string;
  SUPABASE_SERVICE_ROLE_KEY?: string;
  VITE_SUPABASE_URL?: string;
  VITE_SUPABASE_ANON_KEY?: string;
  RESEND_API_KEY?: string;
  RESEND_FROM_EMAIL?: string;
  BOOKING_NOTIFICATION_EMAIL?: string;
  BOOKING_WEBHOOK_URL?: string;
  APP_URL?: string;
  VITE_WHATSAPP_NUMBER?: string;
  QUIZ_ADMIN_KEY?: string;
}

export interface CfContext {
  request: Request;
  env: CfEnv;
  params: Record<string, string | string[] | undefined>;
  waitUntil: (promise: Promise<unknown>) => void;
}

export type AssessmentStatus =
  | 'started'
  | 'stage1_done'
  | 'partial_viewed'
  | 'stage2_started'
  | 'completed';

export interface StoredAnswer {
  questionId: string;
  optionKey: 'A' | 'B' | 'C' | 'D' | null;
  isDontKnow: boolean;
  points: 0 | 1 | 2 | 3;
  servedLang: QuizLang;
  timeSpentMs: number;
  answeredAt: string;
}

export interface DimensionScoreBreakdown {
  score: number;
  rawScore: number;
  answeredCount: number;
  dontKnowCount: number;
  lowConfidence: boolean;
  multiplier: number;
}

export interface ComputedLeakItem {
  questionId: string;
  dimension: DimensionCode;
  effort: 'S' | 'M';
  weight: number;
  points: number;
  isDontKnow: boolean;
  optionKey: 'A' | 'B' | 'C' | 'D' | null;
  leakScore: number;
  leakLabel: string;
  quickWin: string;
  userAnswerText: string;
  servedLang: QuizLang;
}

export interface ComputedScorePayload {
  stage: 'partial' | 'full';
  overallScore: number;
  band: 'leaking' | 'patchy' | 'tight';
  dimensionScores: Record<DimensionCode, DimensionScoreBreakdown>;
  bottleneckDimension: DimensionCode;
  leakingDimensionsCount: number;
  topLeaks: ComputedLeakItem[];
  daEstimate: { lowDa: number; highDa: number } | null;
  routingPriority: number;
  routingPath: string;
  routingMessageEn: string;
  routingPathLocalized: Record<QuizLang, string>;
  routingMessageLocalized: Record<QuizLang, string>;
  computedAt: string;
}

export interface StoredAssessment {
  id: string;
  sessionToken: string;
  requestedLang: QuizLang;
  servedLang: QuizLang;
  fallbackNoticeShown: boolean;
  fallbackChoice: 'continue_fallback' | 'switched_fr' | 'switched_en' | null;
  status: AssessmentStatus;
  categoryId: string | null;
  activityId: string | null;
  teamSize: 'solo' | 'team' | 'team6' | null;
  teamSizeRaw: string | null;
  salesBand: string | null;
  branches: string | null;
  mainPain: string | null;
  questionOrderStage1: string[];
  questionOrderStage2: string[];
  optionShuffles: Record<string, Array<'A' | 'B' | 'C' | 'D'>>;
  answers: Record<string, StoredAnswer>;
  partialScore: ComputedScorePayload | null;
  fullScore: ComputedScorePayload | null;
  lead: {
    name: string;
    phone: string;
    email: string | null;
    whatsappResumeUrl: string;
    bookingClicked: boolean;
    createdAt: string;
  } | null;
  createdAt: string;
  updatedAt: string;
}

export type QuizEventName =
  | 'quiz_started'
  | 'question_answered'
  | 'stage1_completed'
  | 'phone_captured'
  | 'partial_result_viewed'
  | 'deepen_clicked'
  | 'stage2_completed'
  | 'full_result_viewed'
  | 'pdf_downloaded'
  | 'whatsapp_shared'
  | 'diagnostic_booking_clicked';

export const ALLOWED_PACKAGES = new Set([
  'diagnostic',
  'social-starter',
  'restructure',
  'retainer',
  '',
]);

export const ALLOWED_LANGUAGES = new Set(['fr', 'ar', 'en']);

export const ALLOWED_EVENTS = new Set<QuizEventName>([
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

// ============================================================================
// HTTP & Input Helpers (Web Standards only — Cloudflare Workers safe)
// ============================================================================

export function jsonResponse(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
    },
  });
}

export async function readJsonBody(request: Request): Promise<Record<string, unknown>> {
  try {
    const raw = await request.text();
    if (!raw || raw.length > 65536) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed)
      ? (parsed as Record<string, unknown>)
      : {};
  } catch {
    return {};
  }
}

export function cleanString(value: unknown, maxLength: number): string {
  if (typeof value !== 'string') return '';
  return value
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .trim()
    .slice(0, maxLength);
}

export function isValidSessionToken(token: string): boolean {
  return /^[a-f0-9]{16,64}$/i.test(token);
}

export function parseQuizLang(val: unknown): QuizLang {
  const s = cleanString(val, 10).toLowerCase();
  return s === 'en' || s === 'fr' || s === 'ar' ? s : 'fr';
}

export function parsePreviewFlag(val: unknown): boolean {
  return val === true || val === '1' || val === 'true' || val === 'review';
}

export function getTokenParam(context: CfContext): string {
  const raw = context.params.token;
  return cleanString(Array.isArray(raw) ? raw[0] : raw, 64);
}

export function randomHex(bytes: number): string {
  const arr = new Uint8Array(bytes);
  crypto.getRandomValues(arr);
  return Array.from(arr, (b) => b.toString(16).padStart(2, '0')).join('');
}

function randomInt(maxExclusive: number): number {
  const arr = new Uint32Array(1);
  crypto.getRandomValues(arr);
  return arr[0] % maxExclusive;
}

function shuffleOptions(): Array<'A' | 'B' | 'C' | 'D'> {
  const arr: Array<'A' | 'B' | 'C' | 'D'> = ['A', 'B', 'C', 'D'];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = randomInt(i + 1);
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function resolveSafeResumeOrigin(request: Request, env: CfEnv): string {
  const appUrl = cleanString(env.APP_URL, 200);
  if (appUrl) {
    try {
      const parsed = new URL(appUrl);
      if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
        return parsed.origin;
      }
    } catch {
      // fall through
    }
  }
  try {
    return new URL(request.url).origin;
  } catch {
    return 'https://localhost';
  }
}

function isPrivateOrLoopbackHost(hostname: string): boolean {
  const lower = hostname.toLowerCase();
  if (
    lower === 'localhost' ||
    lower.endsWith('.local') ||
    lower.endsWith('.internal') ||
    lower === '0.0.0.0' ||
    lower === '::1' ||
    lower === '[::1]'
  ) {
    return true;
  }
  const v4 = lower.match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/);
  if (v4) {
    const a = Number(v4[1]);
    const b = Number(v4[2]);
    if (a === 10 || a === 127 || a === 0) return true;
    if (a === 169 && b === 254) return true;
    if (a === 172 && b >= 16 && b <= 31) return true;
    if (a === 192 && b === 168) return true;
  }
  if (lower.startsWith('fe80:') || lower.startsWith('fc') || lower.startsWith('fd')) {
    return true;
  }
  return false;
}

// ============================================================================
// Notifications (Resend + Webhook)
// ============================================================================

export async function dispatchResendEmail(
  env: CfEnv,
  subject: string,
  textBody: string
): Promise<boolean> {
  const apiKey = cleanString(env.RESEND_API_KEY, 200);
  const recipient = cleanString(env.BOOKING_NOTIFICATION_EMAIL, 200);
  const sender =
    cleanString(env.RESEND_FROM_EMAIL, 200) || 'Atrium Diagnostic <onboarding@resend.dev>';
  if (!apiKey || !recipient || recipient.includes('[')) return false;

  try {
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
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
    return response.ok;
  } catch {
    return false;
  }
}

export async function dispatchWebhook(
  env: CfEnv,
  eventName: string,
  payload: unknown
): Promise<boolean> {
  const rawWebhook = cleanString(env.BOOKING_WEBHOOK_URL, 500);
  if (!rawWebhook) return false;

  try {
    const parsed = new URL(rawWebhook);
    if (
      (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') ||
      isPrivateOrLoopbackHost(parsed.hostname)
    ) {
      return false;
    }
    const response = await fetch(parsed.toString(), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        source: 'atrium-website',
        event: eventName,
        payload,
      }),
    });
    return response.ok;
  } catch {
    return false;
  }
}

// ============================================================================
// Supabase Clients (Per-request, stateless)
// ============================================================================

export function getSupabaseAdmin(env: CfEnv): SupabaseClient | null {
  const url = (env.SUPABASE_URL || env.VITE_SUPABASE_URL || '').trim();
  const key = (env.SUPABASE_SERVICE_ROLE_KEY || '').trim();
  if (!url || !key) return null;
  return createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

export function getSupabasePublic(env: CfEnv): SupabaseClient | null {
  const url = (env.VITE_SUPABASE_URL || env.SUPABASE_URL || '').trim();
  const key = (env.VITE_SUPABASE_ANON_KEY || '').trim();
  if (!url || !key) return null;
  return createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

export async function resolveSupabaseUserFromAuthHeader(
  env: CfEnv,
  authHeader: string | null
): Promise<{ userId: string; email: string | null; accountId: string | null } | null> {
  if (!authHeader || !authHeader.startsWith('Bearer ')) return null;
  const token = authHeader.slice(7).trim();
  if (!token || token.length < 20) return null;
  const sb = getSupabaseAdmin(env) || getSupabasePublic(env);
  if (!sb) return null;
  try {
    const { data, error } = await sb.auth.getUser(token);
    if (error || !data?.user?.id) return null;
    const userId = data.user.id;
    let accountId: string | null = null;
    const admin = getSupabaseAdmin(env);
    if (admin) {
      const { data: acc } = await admin
        .from('accounts')
        .select('id')
        .eq('id', userId)
        .is('deleted_at', null)
        .maybeSingle();
      if (acc?.id) {
        accountId = String(acc.id);
      } else {
        const { data: staff } = await admin
          .from('staff')
          .select('account_id')
          .eq('auth_user_id', userId)
          .is('deleted_at', null)
          .order('is_active', { ascending: false })
          .limit(1)
          .maybeSingle();
        if (staff?.account_id) accountId = String(staff.account_id);
      }
    }
    return { userId, email: data.user.email ?? null, accountId };
  } catch {
    return null;
  }
}

async function resolveActivityUuid(
  sb: SupabaseClient,
  slug: string | null
): Promise<string | null> {
  if (!slug) return null;
  if (/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(slug)) {
    return slug;
  }
  const { data } = await sb.from('activities').select('id').eq('slug', slug).maybeSingle();
  return data?.id ? String(data.id) : null;
}

async function resolveActivitySlug(
  sb: SupabaseClient,
  uuid: string | null
): Promise<string | null> {
  if (!uuid) return null;
  const { data } = await sb.from('activities').select('slug').eq('id', uuid).maybeSingle();
  return data?.slug ? String(data.slug) : null;
}

// ============================================================================
// Pure Quiz Logic (no filesystem)
// ============================================================================

function getEffectiveTranslation(q: QuizQuestionRecord, lang: QuizLang, isSolo: boolean) {
  const useSolo = isSolo && Boolean(q.solo);
  const src = useSolo && q.solo ? q.solo : q;
  const baseStatus: TranslationStatus = lang === 'en' ? 'approved' : src.translationStatus[lang];
  return {
    prompt: src.prompt[lang],
    leak: src.leak[lang],
    fix: src.fix[lang],
    options: [
      src.options[0].text[lang],
      src.options[1].text[lang],
      src.options[2].text[lang],
      src.options[3].text[lang],
    ] as [string, string, string, string],
    status: baseStatus,
  };
}

export function resolveQuestionForUser(
  q: QuizQuestionRecord,
  requestedLang: QuizLang,
  isSolo: boolean,
  previewReview: boolean
) {
  const order: QuizLang[] =
    requestedLang === 'ar'
      ? ['ar', 'fr', 'en']
      : requestedLang === 'fr'
        ? ['fr', 'en']
        : ['en'];

  let chosenLang: QuizLang = 'en';
  let chosenPack = getEffectiveTranslation(q, 'en', isSolo);

  if (previewReview) {
    chosenLang = requestedLang;
    chosenPack = getEffectiveTranslation(q, requestedLang, isSolo);
  } else {
    for (const candidate of order) {
      const pack = getEffectiveTranslation(q, candidate, isSolo);
      const hasContent =
        pack.prompt.trim().length > 0 && pack.options.every((o) => o.trim().length > 0);
      if (pack.status === 'approved' || (candidate === requestedLang && hasContent)) {
        chosenLang = candidate;
        chosenPack = pack;
        break;
      }
    }
  }

  const useSolo = isSolo && Boolean(q.solo);
  const baseOpts = useSolo && q.solo ? q.solo.options : q.options;

  return {
    servedLang: chosenLang,
    status: chosenPack.status,
    prompt: chosenPack.prompt,
    leak: chosenPack.leak,
    fix: chosenPack.fix,
    optionsByKey: {
      A: { text: chosenPack.options[0], points: baseOpts[0].points },
      B: { text: chosenPack.options[1], points: baseOpts[1].points },
      C: { text: chosenPack.options[2], points: baseOpts[2].points },
      D: { text: chosenPack.options[3], points: baseOpts[3].points },
    },
  };
}

export function checkLanguageFallbackStatus(requestedLang: QuizLang, previewReview: boolean) {
  const approvedCounts: Record<QuizLang, number> = { en: 0, fr: 0, ar: 0 };
  for (const q of QUIZ_QUESTIONS) {
    for (const lang of ['en', 'fr', 'ar'] as const) {
      if (getEffectiveTranslation(q, lang, false).status === 'approved') {
        approvedCounts[lang]++;
      }
    }
  }
  return {
    needsFallbackNotice: false,
    hasUnreviewedSelectedLang: !previewReview && approvedCounts[requestedLang] < QUIZ_QUESTIONS.length,
    fallbackTargetLang: requestedLang,
    approvedCounts,
  };
}

export function buildStage1QuestionIds(categoryId: string, activityId: string | null): string[] {
  const category = QUIZ_CATEGORIES.find((c) => c.id === categoryId) || QUIZ_CATEGORIES[0];
  const activity = activityId ? QUIZ_ACTIVITIES.find((a) => a.id === activityId) : null;

  let catCust = category.stage1TrioDefault[0];
  let catFin = category.stage1TrioDefault[1];
  let catOps = category.stage1TrioDefault[2];

  const catQuestions = QUIZ_QUESTIONS.filter(
    (q) => q.scope === 'category' && q.categoryId === category.id
  );
  const defaultTrioQs = category.stage1TrioDefault
    .map((id) => catQuestions.find((q) => q.id === id))
    .filter((q): q is QuizQuestionRecord => Boolean(q));

  catCust = defaultTrioQs.find((q) => q.dimensions.includes('CUST'))?.id || catCust;
  catOps = defaultTrioQs.find((q) => q.dimensions.includes('OPS'))?.id || catOps;
  catFin = defaultTrioQs.find((q) => q.dimensions.includes('FIN'))?.id || catFin;

  if (activity?.variantGroupId) {
    const vgQs = QUIZ_QUESTIONS.filter(
      (q) => q.scope === 'variant' && q.variantGroupId === activity.variantGroupId
    );
    const vgCust = vgQs.find((q) => q.variantSlot === 'cust')?.id;
    const vgOps = vgQs.find((q) => q.variantSlot === 'ops')?.id;
    const vgFin = vgQs.find((q) => q.variantSlot === 'fin')?.id;
    if (vgCust) catCust = vgCust;
    if (vgOps) catOps = vgOps;
    if (vgFin) catFin = vgFin;
  }

  return [catCust, catOps, 'U02', 'U03', 'U05', catFin, 'U04', 'U01'];
}

export function buildStage2QuestionIds(
  categoryId: string,
  activityId: string | null,
  isSolo: boolean,
  branches: string | null,
  stage1Ids: string[]
): string[] {
  const category = QUIZ_CATEGORIES.find((c) => c.id === categoryId) || QUIZ_CATEGORIES[0];
  const activity = activityId ? QUIZ_ACTIVITIES.find((a) => a.id === activityId) : null;
  const used = new Set(stage1Ids);
  const excludedDefaultTrio = new Set(activity?.variantGroupId ? category.stage1TrioDefault : []);

  const dims = QUIZ_DIMENSIONS.map((d) => d.code);
  const counts: Record<DimensionCode, number> = {
    STRAT: 0,
    CUST: 0,
    MKT: 0,
    OPS: 0,
    PEOPLE: 0,
    FIN: 0,
    DATA: 0,
    ROUT: 0,
  };

  for (const id of stage1Ids) {
    const q = QUIZ_QUESTIONS.find((item) => item.id === id);
    if (q) {
      for (const d of q.dimensions) counts[d]++;
    }
  }

  const univStage2 = QUIZ_QUESTIONS.filter((q) => q.scope === 'universal' && q.defaultStage === 2);
  const catUnused = QUIZ_QUESTIONS.filter(
    (q) =>
      q.scope === 'category' &&
      q.categoryId === category.id &&
      !used.has(q.id) &&
      !excludedDefaultTrio.has(q.id)
  );

  const pool: QuizQuestionRecord[] = [...univStage2, ...catUnused];
  if (branches !== null && branches !== '1') {
    const ms = QUIZ_QUESTIONS.find((q) => q.id === 'M.multi_site');
    if (ms) pool.push(ms);
  }

  const activeTags = activity ? activity.tags : category.defaultTags;
  for (const tag of activeTags) {
    if (tag === 'shift_staff' && isSolo) continue;
    const modQ = QUIZ_QUESTIONS.find((q) => q.id === `M.${tag}`);
    if (modQ) pool.push(modQ);
  }

  const chosen: QuizQuestionRecord[] = [];
  while (chosen.length < 14 && pool.length > 0) {
    const under = new Set(dims.filter((d) => counts[d] < 3));
    if (under.size === 0) break;

    pool.sort((a, b) => {
      const ua = a.dimensions.filter((d) => under.has(d)).length;
      const ub = b.dimensions.filter((d) => under.has(d)).length;
      if (ub !== ua) return ub - ua;
      if (b.weight !== a.weight) return b.weight - a.weight;
      const sa = a.scope === 'universal' ? 0 : 1;
      const sb = b.scope === 'universal' ? 0 : 1;
      if (sb !== sa) return sb - sa;
      const ra = a.type === 'result' ? 1 : 0;
      const rb = b.type === 'result' ? 1 : 0;
      return rb - ra;
    });

    const pick = pool.shift()!;
    chosen.push(pick);
    for (const d of pick.dimensions) counts[d]++;
  }

  const pickedSet = new Set([...stage1Ids, ...chosen.map((q) => q.id)]);
  if (dims.some((d) => counts[d] < 3)) {
    for (const uq of univStage2) {
      if (chosen.length >= 14) break;
      if (pickedSet.has(uq.id)) continue;
      if (uq.dimensions.some((d) => counts[d] < 3)) {
        chosen.push(uq);
        pickedSet.add(uq.id);
        for (const d of uq.dimensions) counts[d]++;
      }
    }
  }

  return chosen.map((q) => q.id);
}

export function hydrateQuestionForClient(
  questionId: string,
  assessment: StoredAssessment,
  previewReview: boolean
) {
  const q = QUIZ_QUESTIONS.find((item) => item.id === questionId);
  if (!q) return null;
  const isSolo = assessment.teamSize === 'solo';
  const resolved = resolveQuestionForUser(q, assessment.requestedLang, isSolo, previewReview);
  const shuffleOrder = assessment.optionShuffles[q.id] || ['A', 'B', 'C', 'D'];
  const dimDef = QUIZ_DIMENSIONS.find((d) => d.code === q.dimensions[0]) || QUIZ_DIMENSIONS[0];
  const transitionText =
    resolved.servedLang === 'ar'
      ? dimDef.transition.ar
      : resolved.servedLang === 'fr'
        ? dimDef.transition.fr
        : dimDef.transition.en;

  return {
    id: q.id,
    dimensions: q.dimensions,
    primaryDimension: q.dimensions[0],
    transitionMicrocopy: transitionText,
    servedLang: resolved.servedLang,
    translationStatus: resolved.status,
    prompt: resolved.prompt,
    options: shuffleOrder.map((key) => ({
      optionKey: key,
      text: resolved.optionsByKey[key].text,
    })),
  };
}

export function computeAssessmentScore(
  assessment: StoredAssessment,
  stage: 'partial' | 'full',
  previewReview: boolean
): ComputedScorePayload {
  const category =
    QUIZ_CATEGORIES.find((c) => c.id === assessment.categoryId) || QUIZ_CATEGORIES[0];
  const isSolo = assessment.teamSize === 'solo';

  const dimScores = {} as Record<DimensionCode, DimensionScoreBreakdown>;
  let overallNum = 0;
  let overallDen = 0;
  let dimsBelow40 = 0;
  let leakingCount = 0;

  let bottleneckDimension: DimensionCode = 'CUST';
  let bottleneckLoss = -1;
  let bottleneckRank = 999;

  for (const dim of QUIZ_DIMENSIONS) {
    let practiceNum = 0;
    let practiceDen = 0;
    let resultNum = 0;
    let resultDen = 0;
    let allNum = 0;
    let allDen = 0;
    let answeredCount = 0;
    let dontKnowCount = 0;

    for (const ans of Object.values(assessment.answers)) {
      const q = QUIZ_QUESTIONS.find((item) => item.id === ans.questionId);
      if (!q || !q.dimensions.includes(dim.code)) continue;

      const qPct = (ans.points / 3) * 100;
      answeredCount++;
      if (ans.isDontKnow) dontKnowCount++;

      allNum += qPct * q.weight;
      allDen += q.weight;
      if (q.type === 'practice') {
        practiceNum += qPct * q.weight;
        practiceDen += q.weight;
      } else {
        resultNum += qPct * q.weight;
        resultDen += q.weight;
      }
    }

    let rawScore = 0;
    if (answeredCount > 0 && allDen > 0) {
      if (practiceDen > 0 && resultDen > 0) {
        rawScore = 0.7 * (practiceNum / practiceDen) + 0.3 * (resultNum / resultDen);
      } else {
        rawScore = allNum / allDen;
      }
    }
    rawScore = Math.round(rawScore * 100) / 100;
    const rounded = Math.round(rawScore);
    const mult = category.sectorMultipliers[dim.code] ?? 1.0;

    if (answeredCount > 0) {
      overallNum += rawScore * mult;
      overallDen += mult;
    }

    if (rawScore < 40) dimsBelow40++;
    if (rawScore < 75) leakingCount++;

    const loss = (100 - rawScore) * mult;
    if (
      answeredCount > 0 &&
      (loss > bottleneckLoss || (loss === bottleneckLoss && dim.tieBreakRank < bottleneckRank))
    ) {
      bottleneckLoss = loss;
      bottleneckRank = dim.tieBreakRank;
      bottleneckDimension = dim.code;
    }

    dimScores[dim.code] = {
      score: rounded,
      rawScore,
      answeredCount,
      dontKnowCount,
      lowConfidence: answeredCount < 2,
      multiplier: mult,
    };
  }

  const overallScore = overallDen > 0 ? Math.round(overallNum / overallDen) : 0;
  const band: 'leaking' | 'patchy' | 'tight' =
    overallScore < 40 ? 'leaking' : overallScore < 75 ? 'patchy' : 'tight';

  const leakCandidates: ComputedLeakItem[] = [];
  for (const ans of Object.values(assessment.answers)) {
    if (ans.points >= 3) continue;
    const q = QUIZ_QUESTIONS.find((item) => item.id === ans.questionId);
    if (!q) continue;
    const qPct = (ans.points / 3) * 100;
    const leakScore = Math.round((100 - qPct) * q.weight * 100) / 100;
    const resolved = resolveQuestionForUser(q, assessment.requestedLang, isSolo, previewReview);
    const uiLang = QUIZ_UI_STRINGS[resolved.servedLang] || QUIZ_UI_STRINGS.en;
    const userAnswerText = ans.isDontKnow
      ? uiLang.dontKnow
      : ans.optionKey
        ? resolved.optionsByKey[ans.optionKey].text
        : '';

    leakCandidates.push({
      questionId: q.id,
      dimension: q.dimensions[0],
      effort: q.effort,
      weight: q.weight,
      points: ans.points,
      isDontKnow: ans.isDontKnow,
      optionKey: ans.optionKey,
      leakScore,
      leakLabel: resolved.leak,
      quickWin: resolved.fix,
      userAnswerText,
      servedLang: resolved.servedLang,
    });
  }

  leakCandidates.sort((a, b) => {
    if (b.leakScore !== a.leakScore) return b.leakScore - a.leakScore;
    if (a.effort !== b.effort) return a.effort === 'S' ? -1 : 1;
    if (b.weight !== a.weight) return b.weight - a.weight;
    return a.questionId.localeCompare(b.questionId);
  });

  const perDimCounts: Record<string, number> = {};
  const topLeaks: ComputedLeakItem[] = [];
  for (const cand of leakCandidates) {
    const usedForDim = perDimCounts[cand.dimension] || 0;
    if (usedForDim >= 2) continue;
    perDimCounts[cand.dimension] = usedForDim + 1;
    topLeaks.push(cand);
    if (topLeaks.length >= 3) break;
  }

  let daEstimate: { lowDa: number; highDa: number } | null = null;
  if (QUIZ_DEFAULT_SETTINGS.leak_estimate_DA.show_da_estimate && assessment.salesBand) {
    const bandMidpoints: Record<string, number> = {
      'Under 500,000 DA': 250000,
      '500,000-2M DA': 1250000,
      '2M-10M DA': 6000000,
      '10M-50M DA': 30000000,
      'Over 50M DA': 75000000,
    };
    const val = bandMidpoints[assessment.salesBand] || 0;
    if (val > 0) {
      const { low, high } = QUIZ_DEFAULT_SETTINGS.leak_estimate_DA.leak_rate_default;
      daEstimate = {
        lowDa: Math.round(val * low * (1 - overallScore / 100)),
        highDa: Math.round(val * high * (1 - overallScore / 100)),
      };
    }
  }

  const mkt = dimScores.MKT.rawScore;
  const exMktAvg =
    (['STRAT', 'CUST', 'OPS', 'PEOPLE', 'FIN', 'DATA', 'ROUT'] as DimensionCode[]).reduce(
      (s, k) => s + dimScores[k].rawScore,
      0
    ) / 7;
  const opsPeopleRoutDataAvg =
    (['OPS', 'PEOPLE', 'ROUT', 'DATA'] as DimensionCode[]).reduce(
      (s, k) => s + dimScores[k].rawScore,
      0
    ) / 4;
  const dataScore = dimScores.DATA.rawScore;

  let routingPriority = 5;
  let routingPath = 'Diagnostic';
  let routingMessageEn = 'A diagnostic will show exactly where to start.';
  let routingPathLocalized: Record<QuizLang, string> = {
    en: 'Diagnostic',
    fr: 'Diagnostic',
    ar: 'تشخيص ميداني',
  };
  let routingMessageLocalized: Record<QuizLang, string> = {
    en: 'A diagnostic will show exactly where to start.',
    fr: 'Un diagnostic vous montrera exactement par où commencer.',
    ar: 'التشخيص الميداني يحدد لك بدقة من أين تبدأ.',
  };

  if (overallScore < 40 || dimsBelow40 >= 3) {
    routingPriority = 1;
    routingPath = 'Diagnostic first, then full Restructure';
    routingMessageEn =
      'Several parts of the business are leaking at once. A full diagnostic will rank them by dinars.';
    routingPathLocalized = {
      en: routingPath,
      fr: 'Diagnostic d’abord, puis Restructuration complète',
      ar: 'التشخيص أولاً ثم إعادة الهيكلة الكاملة',
    };
    routingMessageLocalized = {
      en: routingMessageEn,
      fr: 'Plusieurs secteurs de l’entreprise fuient en même temps. Un diagnostic complet les classera par impact en dinars.',
      ar: 'عدة جوانب في المؤسسة تسجّل خسائر في وقت واحد. التشخيص الكامل يرتبها حسب الأولوية المالية.',
    };
  } else if (mkt < 50 && exMktAvg >= 60) {
    routingPriority = 2;
    routingPath = 'Social Starter (with its mini-audit)';
    routingMessageEn =
      'Your business is organised; customers are not finding you. Fix visibility first.';
    routingPathLocalized = {
      en: routingPath,
      fr: 'Social Starter (avec mini-audit inclus)',
      ar: 'باقة الانطلاقة التسويقية (مع مراجعة مصغرة)',
    };
    routingMessageLocalized = {
      en: routingMessageEn,
      fr: 'Votre entreprise est organisée, mais les clients ne vous trouvent pas. Réglez la visibilité d’abord.',
      ar: 'مؤسستك منظمة، لكن الزبائن لا يجدونك بسهولة. حسّن الظهور والتسويق أولاً.',
    };
  } else if (opsPeopleRoutDataAvg < 55) {
    routingPriority = 3;
    routingPath = 'Diagnostic, then Restructure';
    routingMessageEn = 'The main gap is how the work is organised, not marketing.';
    routingPathLocalized = {
      en: routingPath,
      fr: 'Diagnostic, puis Restructuration',
      ar: 'التشخيص ثم إعادة الهيكلة',
    };
    routingMessageLocalized = {
      en: routingMessageEn,
      fr: 'Le frein principal est dans l’organisation du travail, pas dans le marketing.',
      ar: 'الفجوة الأساسية في طريقة تنظيم العمل، وليس في التسويق.',
    };
  } else if (overallScore >= 75 && dataScore < 70) {
    routingPriority = 4;
    routingPath = 'Atrium app setup and Monthly Support';
    routingMessageEn = 'You are well organised. The next gain is seeing your numbers daily.';
    routingPathLocalized = {
      en: routingPath,
      fr: 'Mise en place application Atrium et Suivi mensuel',
      ar: 'إعداد تطبيق أتريوم والمتابعة الشهرية',
    };
    routingMessageLocalized = {
      en: routingMessageEn,
      fr: 'Vous êtes bien organisé. Le prochain gain est de voir vos chiffres chaque jour.',
      ar: 'مؤسستك منظمة جيداً. الربح القادم هو رؤية أرقامك يومياً بوضوح.',
    };
  }

  return {
    stage,
    overallScore,
    band,
    dimensionScores: dimScores,
    bottleneckDimension,
    leakingDimensionsCount: leakingCount,
    topLeaks,
    daEstimate,
    routingPriority,
    routingPath,
    routingMessageEn,
    routingPathLocalized,
    routingMessageLocalized,
    computedAt: new Date().toISOString(),
  };
}

// ============================================================================
// Supabase-Backed Assessment Store (Stateless for Cloudflare Edge)
// ============================================================================

export function getQuizBootstrapData(env: CfEnv, lang: QuizLang, previewReview: boolean) {
  return {
    categories: QUIZ_CATEGORIES,
    activities: QUIZ_ACTIVITIES,
    dimensions: QUIZ_DIMENSIONS,
    uiStrings: QUIZ_UI_STRINGS,
    resultCopy: QUIZ_RESULT_COPY,
    profileOptions: QUIZ_PROFILE_OPTIONS,
    settings: QUIZ_DEFAULT_SETTINGS,
    fallbackInfo: checkLanguageFallbackStatus(lang, previewReview),
    supabaseConnected: Boolean(getSupabaseAdmin(env)),
  };
}

export async function loadAssessmentByToken(
  sb: SupabaseClient,
  sessionToken: string
): Promise<StoredAssessment | null> {
  const { data: row, error } = await sb
    .from('assessments')
    .select('*')
    .eq('session_token', sessionToken)
    .maybeSingle();
  if (error || !row) return null;

  const [answersRes, leadRes, scoresRes, activitySlug] = await Promise.all([
    sb.from('answers').select('*').eq('assessment_id', row.id),
    sb.from('leads').select('*').eq('assessment_id', row.id).maybeSingle(),
    sb.from('scores').select('*').eq('assessment_id', row.id),
    resolveActivitySlug(sb, row.activity_id ? String(row.activity_id) : null),
  ]);

  const answers: Record<string, StoredAnswer> = {};
  for (const a of answersRes.data || []) {
    answers[String(a.question_id)] = {
      questionId: String(a.question_id),
      optionKey: (a.option_key as 'A' | 'B' | 'C' | 'D' | null) ?? null,
      isDontKnow: Boolean(a.is_dont_know),
      points: Math.max(0, Math.min(3, Number(a.points) || 0)) as 0 | 1 | 2 | 3,
      servedLang: (a.served_lang as QuizLang) || 'fr',
      timeSpentMs: Number(a.time_spent_ms) || 0,
      answeredAt: String(a.answered_at || row.updated_at || new Date().toISOString()),
    };
  }

  const assessment: StoredAssessment = {
    id: String(row.id),
    sessionToken: String(row.session_token),
    requestedLang: (row.requested_lang as QuizLang) || 'fr',
    servedLang: (row.served_lang as QuizLang) || 'fr',
    fallbackNoticeShown: Boolean(row.fallback_notice_shown),
    fallbackChoice: row.fallback_choice ?? null,
    status: (row.status as AssessmentStatus) || 'started',
    categoryId: row.category_id ?? null,
    activityId: activitySlug,
    teamSize: row.team_size ?? null,
    teamSizeRaw: row.team_size_raw ?? null,
    salesBand: row.sales_band ?? null,
    branches: row.branches ?? null,
    mainPain: row.main_pain ?? null,
    questionOrderStage1: Array.isArray(row.question_order_stage1) ? row.question_order_stage1 : [],
    questionOrderStage2: Array.isArray(row.question_order_stage2) ? row.question_order_stage2 : [],
    optionShuffles: (row.option_shuffles as StoredAssessment['optionShuffles']) || {},
    answers,
    partialScore: null,
    fullScore: null,
    lead: leadRes.data
      ? {
          name: String(leadRes.data.name),
          phone: String(leadRes.data.phone),
          email: leadRes.data.email ?? null,
          whatsappResumeUrl: String(leadRes.data.whatsapp_resume_url || ''),
          bookingClicked: Boolean(leadRes.data.booking_clicked),
          createdAt: String(leadRes.data.created_at || row.updated_at),
        }
      : null,
    createdAt: String(row.created_at || new Date().toISOString()),
    updatedAt: String(row.updated_at || new Date().toISOString()),
  };

  for (const s of scoresRes.data || []) {
    const stage = s.stage === 'full' ? 'full' : 'partial';
    const computed = computeAssessmentScore(assessment, stage, false);
    if (stage === 'partial') assessment.partialScore = computed;
    else assessment.fullScore = computed;
  }

  return assessment;
}

export function buildSessionResponsePayload(assessment: StoredAssessment, previewReview: boolean) {
  const questions = assessment.questionOrderStage1
    .map((qId) => hydrateQuestionForClient(qId, assessment, previewReview))
    .filter(Boolean);
  const stage2Questions = (assessment.questionOrderStage2 || [])
    .map((qId) => hydrateQuestionForClient(qId, assessment, previewReview))
    .filter(Boolean);

  return {
    ok: true,
    assessment,
    questions,
    stage2Questions,
    fallbackInfo: checkLanguageFallbackStatus(assessment.requestedLang, previewReview),
  };
}

export function ensureOptionShuffles(
  existing: Record<string, Array<'A' | 'B' | 'C' | 'D'>>,
  questionIds: string[]
): Record<string, Array<'A' | 'B' | 'C' | 'D'>> {
  const next = { ...existing };
  for (const qId of questionIds) {
    if (!next[qId]) {
      next[qId] = shuffleOptions();
    }
  }
  return next;
}

export { resolveActivityUuid, QUIZ_CATEGORIES, QUIZ_ACTIVITIES, QUIZ_QUESTIONS };
