import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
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
} from '../data/quizCatalog.ts';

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

export interface StoredQuizEvent {
  id: string;
  assessmentId: string | null;
  sessionToken: string | null;
  eventName:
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
  questionId: string | null;
  requestedLang: QuizLang | null;
  servedLang: QuizLang | null;
  durationMs: number | null;
  metadata: Record<string, unknown>;
  createdAt: string;
}

export interface TranslationOverrideRecord {
  prompt?: string;
  leak?: string;
  fix?: string;
  options?: [string, string, string, string];
  status: TranslationStatus;
  reviewedBy?: string;
  reviewedAt?: string;
}

interface QuizRuntimeStore {
  assessments: Record<string, StoredAssessment>;
  events: StoredQuizEvent[];
  translationOverrides: Record<string, TranslationOverrideRecord>; // key: `${qId}:${lang}:${isSolo ? 'solo' : 'std'}`
  settings: {
    leak_estimate_DA: {
      show_da_estimate: boolean;
      leak_rate_default: { low: number; high: number };
    };
    offer_block: typeof QUIZ_DEFAULT_SETTINGS.offer_block;
  };
}

const DATA_FILE = path.resolve(process.cwd(), 'data', 'quiz_runtime.json');

let memoryStore: QuizRuntimeStore | null = null;
let supabaseAdmin: SupabaseClient | null = null;
let activityUuidCache: Map<string, string> | null = null;

export function getSupabaseClient(): SupabaseClient | null {
  if (supabaseAdmin) return supabaseAdmin;
  const url = (process.env.SUPABASE_URL || '').trim();
  const key = (process.env.SUPABASE_SERVICE_ROLE_KEY || '').trim();
  if (!url || !key) return null;
  supabaseAdmin = createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  return supabaseAdmin;
}

async function resolveActivityUuid(slug: string | null): Promise<string | null> {
  if (!slug) return null;
  if (/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(slug)) {
    return slug;
  }
  const sb = getSupabaseClient();
  if (!sb) return null;
  if (!activityUuidCache) {
    try {
      const { data, error } = await sb.from('activities').select('id, slug');
      if (error || !data) return null;
      activityUuidCache = new Map<string, string>();
      for (const row of data) {
        if (row.slug && row.id) {
          activityUuidCache.set(String(row.slug), String(row.id));
        }
      }
    } catch {
      return null;
    }
  }
  return activityUuidCache.get(slug) ?? null;
}

export async function resolveSupabaseUserFromAuthHeader(
  authHeader: unknown
): Promise<{ userId: string; email: string | null; accountId: string | null } | null> {
  if (typeof authHeader !== 'string' || !authHeader.startsWith('Bearer ')) return null;
  const token = authHeader.slice(7).trim();
  if (!token || token.length < 20) return null;
  const sb = getSupabaseClient();
  if (!sb) return null;
  try {
    const { data, error } = await sb.auth.getUser(token);
    if (error || !data?.user?.id) return null;
    const userId = data.user.id;
    let accountId: string | null = null;
    const { data: acc } = await sb
      .from('accounts')
      .select('id')
      .eq('id', userId)
      .is('deleted_at', null)
      .maybeSingle();
    if (acc?.id) {
      accountId = String(acc.id);
    } else {
      const { data: staff } = await sb
        .from('staff')
        .select('account_id')
        .eq('auth_user_id', userId)
        .is('deleted_at', null)
        .order('is_active', { ascending: false })
        .limit(1)
        .maybeSingle();
      if (staff?.account_id) accountId = String(staff.account_id);
    }
    return {
      userId,
      email: data.user.email ?? null,
      accountId,
    };
  } catch {
    return null;
  }
}

export async function claimQuizSessionForUser(
  sessionToken: string,
  userId: string,
  accountId: string | null
): Promise<boolean> {
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(userId)) {
    return false;
  }
  const store = loadStore();
  const assessment = store.assessments[sessionToken];
  const sb = getSupabaseClient();
  if (!sb) return false;
  try {
    const query = assessment
      ? sb.from('assessments').select('id, user_id').eq('id', assessment.id).maybeSingle()
      : sb
          .from('assessments')
          .select('id, user_id')
          .eq('session_token', sessionToken)
          .maybeSingle();

    const { data: existing, error: selErr } = await query;
    if (selErr || !existing) return false;
    if (existing.user_id && existing.user_id !== userId) return false;

    const { error } = await sb
      .from('assessments')
      .update({ user_id: userId, account_id: accountId })
      .eq('id', existing.id);
    if (error) {
      console.warn('Supabase claimQuizSession failed:', error.message);
      return false;
    }
    return true;
  } catch (err) {
    console.warn('Supabase claimQuizSession skipped:', err);
    return false;
  }
}

export async function syncBookingToSupabase(booking: {
  id: string;
  name: string;
  business: string;
  phone: string;
  email?: string;
  challenge: string;
  packageInterest: string;
  language: string;
  createdAt: string;
  userId?: string | null;
  accountId?: string | null;
}): Promise<boolean> {
  const sb = getSupabaseClient();
  if (!sb) return false;
  try {
    const { error } = await sb.from('web_diagnostic_bookings').upsert(
      {
        booking_ref: booking.id,
        user_id: booking.userId ?? null,
        account_id: booking.accountId ?? null,
        name: booking.name,
        business: booking.business,
        phone: booking.phone,
        email: booking.email ?? null,
        challenge: booking.challenge,
        package_interest: booking.packageInterest || 'diagnostic',
        language: booking.language || 'fr',
        created_at: booking.createdAt,
      },
      { onConflict: 'booking_ref' }
    );
    if (error) {
      console.warn('Supabase booking sync failed:', error.message);
      return false;
    }
    return true;
  } catch (err) {
    console.warn('Supabase booking sync skipped:', err);
    return false;
  }
}

function loadStore(): QuizRuntimeStore {
  if (memoryStore) return memoryStore;
  try {
    if (fs.existsSync(DATA_FILE)) {
      const parsed = JSON.parse(fs.readFileSync(DATA_FILE, 'utf8')) as Partial<QuizRuntimeStore>;
      memoryStore = {
        assessments: parsed.assessments || {},
        events: parsed.events || [],
        translationOverrides: parsed.translationOverrides || {},
        settings: parsed.settings || structuredClone(QUIZ_DEFAULT_SETTINGS),
      };
      return memoryStore;
    }
  } catch (err) {
    console.warn('Could not load quiz_runtime.json, starting fresh:', err);
  }
  memoryStore = {
    assessments: {},
    events: [],
    translationOverrides: {},
    settings: structuredClone(QUIZ_DEFAULT_SETTINGS),
  };
  return memoryStore;
}

let persistTimer: ReturnType<typeof setTimeout> | null = null;
let persistInFlight = false;
let persistQueued = false;

async function flushStoreAsync(store: QuizRuntimeStore): Promise<void> {
  if (persistInFlight) {
    persistQueued = true;
    return;
  }
  persistInFlight = true;
  try {
    await fs.promises.mkdir(path.dirname(DATA_FILE), { recursive: true });
    const tmpPath = `${DATA_FILE}.${crypto.randomBytes(4).toString('hex')}.tmp`;
    await fs.promises.writeFile(tmpPath, JSON.stringify(store), { encoding: 'utf8', mode: 0o600 });
    await fs.promises.rename(tmpPath, DATA_FILE);
  } catch (err) {
    console.warn('Could not persist quiz_runtime.json:', err instanceof Error ? err.message : 'unknown');
  } finally {
    persistInFlight = false;
    if (persistQueued) {
      persistQueued = false;
      void flushStoreAsync(store);
    }
  }
}

function persistStore(store: QuizRuntimeStore): void {
  // Keep in-memory map bounded for long-running processes; durable history lives in Supabase
  const keys = Object.keys(store.assessments);
  if (keys.length > 2000) {
    keys.sort((a, b) =>
      String(store.assessments[b].updatedAt || '').localeCompare(
        String(store.assessments[a].updatedAt || '')
      )
    );
    for (let i = 2000; i < keys.length; i++) {
      delete store.assessments[keys[i]];
    }
  }
  if (store.events.length > 5000) {
    store.events.length = 5000;
  }
  if (persistTimer) return;
  persistTimer = setTimeout(() => {
    persistTimer = null;
    void flushStoreAsync(store);
  }, 150);
  if (typeof persistTimer.unref === 'function') {
    persistTimer.unref();
  }
}

function warnSbError(context: string, error: { message?: string } | null | undefined): void {
  if (error) {
    console.warn(`Supabase ${context} failed:`, error.message || 'unknown error');
  }
}

async function resolveActivitySlug(uuid: string | null): Promise<string | null> {
  if (!uuid) return null;
  const sb = getSupabaseClient();
  if (!sb) return null;
  if (!activityUuidCache) {
    try {
      const { data } = await sb.from('activities').select('id, slug');
      if (data) {
        activityUuidCache = new Map<string, string>();
        for (const row of data) {
          if (row.slug && row.id) {
            activityUuidCache.set(String(row.slug), String(row.id));
          }
        }
      }
    } catch {
      return null;
    }
  }
  if (!activityUuidCache) return null;
  for (const [slug, id] of activityUuidCache.entries()) {
    if (id === uuid) return slug;
  }
  return null;
}

async function hydrateAssessmentFromSupabase(
  sessionToken: string,
  store: QuizRuntimeStore
): Promise<StoredAssessment | null> {
  const existing = store.assessments[sessionToken];
  if (existing) return existing;
  const sb = getSupabaseClient();
  if (!sb) return null;
  try {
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
      resolveActivitySlug(row.activity_id ? String(row.activity_id) : null),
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

    const hydrated: StoredAssessment = {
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
      const recomputed = computeAssessmentScoreInStore(hydrated, stage, false, store);
      if (stage === 'partial') hydrated.partialScore = recomputed;
      else hydrated.fullScore = recomputed;
    }

    store.assessments[sessionToken] = hydrated;
    return hydrated;
  } catch (err) {
    console.warn('Supabase hydrateAssessment skipped:', err instanceof Error ? err.message : 'unknown');
    return null;
  }
}

function shuffleOptions(): Array<'A' | 'B' | 'C' | 'D'> {
  const arr: Array<'A' | 'B' | 'C' | 'D'> = ['A', 'B', 'C', 'D'];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = crypto.randomInt(0, i + 1);
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function getEffectiveTranslation(
  q: QuizQuestionRecord,
  lang: QuizLang,
  isSolo: boolean,
  store: QuizRuntimeStore
): {
  prompt: string;
  leak: string;
  fix: string;
  options: [string, string, string, string];
  status: TranslationStatus;
} {
  const useSolo = isSolo && Boolean(q.solo);
  const src = useSolo && q.solo ? q.solo : q;
  const overrideKey = `${q.id}:${lang}:${useSolo ? 'solo' : 'std'}`;
  const ov = store.translationOverrides[overrideKey];

  const baseStatus: TranslationStatus =
    lang === 'en' ? 'approved' : ov?.status || src.translationStatus[lang];

  return {
    prompt: ov?.prompt ?? src.prompt[lang],
    leak: ov?.leak ?? src.leak[lang],
    fix: ov?.fix ?? src.fix[lang],
    options: ov?.options ?? [
      src.options[0].text[lang],
      src.options[1].text[lang],
      src.options[2].text[lang],
      src.options[3].text[lang],
    ],
    status: baseStatus,
  };
}

// Native-first resolver:
// - EN & FR are 'approved' and served natively.
// - AR is 100% translated and flagged 'needs_review' until native sign-off; serve native AR RTL directly
//   (carrying status so UI/Admin tracks review status) instead of forcing Arabic users onto English.
export function resolveQuestionForUser(
  q: QuizQuestionRecord,
  requestedLang: QuizLang,
  isSolo: boolean,
  previewReview: boolean,
  store = loadStore()
): {
  servedLang: QuizLang;
  status: TranslationStatus;
  prompt: string;
  leak: string;
  fix: string;
  optionsByKey: Record<'A' | 'B' | 'C' | 'D', { text: string; points: 0 | 1 | 2 | 3 }>;
} {
  const order: QuizLang[] =
    requestedLang === 'ar'
      ? ['ar', 'fr', 'en']
      : requestedLang === 'fr'
        ? ['fr', 'en']
        : ['en'];

  let chosenLang: QuizLang = 'en';
  let chosenPack = getEffectiveTranslation(q, 'en', isSolo, store);

  if (previewReview) {
    chosenLang = requestedLang;
    chosenPack = getEffectiveTranslation(q, requestedLang, isSolo, store);
  } else {
    for (const candidate of order) {
      const pack = getEffectiveTranslation(q, candidate, isSolo, store);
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

export function checkLanguageFallbackStatus(
  requestedLang: QuizLang,
  previewReview: boolean
): {
  needsFallbackNotice: boolean;
  hasUnreviewedSelectedLang: boolean;
  fallbackTargetLang: QuizLang;
  approvedCounts: Record<QuizLang, number>;
} {
  const store = loadStore();
  const approvedCounts: Record<QuizLang, number> = { en: 0, fr: 0, ar: 0 };
  for (const q of QUIZ_QUESTIONS) {
    for (const lang of ['en', 'fr', 'ar'] as const) {
      if (getEffectiveTranslation(q, lang, false, store).status === 'approved') {
        approvedCounts[lang]++;
      }
    }
  }

  const hasUnreviewedSelectedLang =
    !previewReview && approvedCounts[requestedLang] < QUIZ_QUESTIONS.length;

  return {
    needsFallbackNotice: false,
    hasUnreviewedSelectedLang,
    fallbackTargetLang: requestedLang,
    approvedCounts,
  };
}

export function buildStage1QuestionIds(
  categoryId: string,
  activityId: string | null
): string[] {
  const category = QUIZ_CATEGORIES.find((c) => c.id === categoryId) || QUIZ_CATEGORIES[0];
  const activity = activityId ? QUIZ_ACTIVITIES.find((a) => a.id === activityId) : null;

  let catCust = category.stage1TrioDefault[0];
  let catFin = category.stage1TrioDefault[1];
  let catOps = category.stage1TrioDefault[2];

  // Ensure exact CUST / FIN / OPS slots from category trio or variant group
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

  // Exact flow.stage1 order:
  // category CUST, category OPS, U02 (MKT), U03 (PEOPLE), U05 (DATA), category FIN, U04 (STRAT+ROUT), U01 (FIN last)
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
  const isMultiSite = branches !== null && branches !== '1';
  if (isMultiSite) {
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

  // Fallback safeguard: fill any remaining dimension < 3 from remaining universal questions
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
  previewReview: boolean,
  store = loadStore()
) {
  const q = QUIZ_QUESTIONS.find((item) => item.id === questionId);
  if (!q) return null;
  const isSolo = assessment.teamSize === 'solo';
  const resolved = resolveQuestionForUser(q, assessment.requestedLang, isSolo, previewReview, store);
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

export function computeAssessmentScoreInStore(
  assessment: StoredAssessment,
  stage: 'partial' | 'full',
  previewReview: boolean,
  store = loadStore()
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

  // Top leaks: rank answered questions with points < 3 by (100 - q_score) * weight, max 2 per dimension, prefer 'S' on ties
  const leakCandidates: ComputedLeakItem[] = [];
  for (const ans of Object.values(assessment.answers)) {
    if (ans.points >= 3) continue;
    const q = QUIZ_QUESTIONS.find((item) => item.id === ans.questionId);
    if (!q) continue;
    const qPct = (ans.points / 3) * 100;
    const leakScore = Math.round((100 - qPct) * q.weight * 100) / 100;
    const resolved = resolveQuestionForUser(
      q,
      assessment.requestedLang,
      isSolo,
      previewReview,
      store
    );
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

  // Optional DA estimate (OFF by default)
  let daEstimate: { lowDa: number; highDa: number } | null = null;
  if (store.settings.leak_estimate_DA.show_da_estimate && assessment.salesBand) {
    const bandMidpoints: Record<string, number> = {
      'Under 500,000 DA': 250000,
      '500,000-2M DA': 1250000,
      '2M-10M DA': 6000000,
      '10M-50M DA': 30000000,
      'Over 50M DA': 75000000,
    };
    const val = bandMidpoints[assessment.salesBand] || 0;
    if (val > 0) {
      const { low, high } = store.settings.leak_estimate_DA.leak_rate_default;
      daEstimate = {
        lowDa: Math.round(val * low * (1 - overallScore / 100)),
        highDa: Math.round(val * high * (1 - overallScore / 100)),
      };
    }
  }

  // Priority-ordered routing rules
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
// Public Service Functions (Supabase-ready + local runtime fallback)
// ============================================================================

export function getQuizBootstrap(lang: QuizLang, previewReview: boolean) {
  const store = loadStore();
  const fallbackInfo = checkLanguageFallbackStatus(lang, previewReview);
  return {
    categories: QUIZ_CATEGORIES,
    activities: QUIZ_ACTIVITIES,
    dimensions: QUIZ_DIMENSIONS,
    uiStrings: QUIZ_UI_STRINGS,
    resultCopy: QUIZ_RESULT_COPY,
    profileOptions: QUIZ_PROFILE_OPTIONS,
    settings: store.settings,
    fallbackInfo,
    supabaseConnected: Boolean(getSupabaseClient()),
  };
}

export async function createQuizSession(
  requestedLang: QuizLang,
  previewReview: boolean
): Promise<{ assessment: StoredAssessment; fallbackInfo: ReturnType<typeof checkLanguageFallbackStatus> }> {
  const store = loadStore();
  const sessionToken = crypto.randomBytes(12).toString('hex');
  const fallbackInfo = checkLanguageFallbackStatus(requestedLang, previewReview);
  const now = new Date().toISOString();

  const assessment: StoredAssessment = {
    id: crypto.randomUUID(),
    sessionToken,
    requestedLang,
    servedLang: fallbackInfo.fallbackTargetLang,
    fallbackNoticeShown: fallbackInfo.needsFallbackNotice,
    fallbackChoice: null,
    status: 'started',
    categoryId: null,
    activityId: null,
    teamSize: null,
    teamSizeRaw: null,
    salesBand: null,
    branches: null,
    mainPain: null,
    questionOrderStage1: [],
    questionOrderStage2: [],
    optionShuffles: {},
    answers: {},
    partialScore: null,
    fullScore: null,
    lead: null,
    createdAt: now,
    updatedAt: now,
  };

  store.assessments[sessionToken] = assessment;
  store.events.unshift({
    id: crypto.randomUUID(),
    assessmentId: assessment.id,
    sessionToken,
    eventName: 'quiz_started',
    questionId: null,
    requestedLang,
    servedLang: assessment.servedLang,
    durationMs: null,
    metadata: { previewReview },
    createdAt: now,
  });
  persistStore(store);

  const sb = getSupabaseClient();
  if (sb) {
    try {
      const { error: aErr } = await sb.from('assessments').insert({
        id: assessment.id,
        session_token: sessionToken,
        requested_lang: requestedLang,
        served_lang: assessment.servedLang,
        fallback_notice_shown: assessment.fallbackNoticeShown,
        status: 'started',
      });
      warnSbError('createQuizSession.assessments', aErr);
      if (!aErr) {
        const { error: eErr } = await sb.from('events').insert({
          assessment_id: assessment.id,
          event_name: 'quiz_started',
          requested_lang: requestedLang,
          served_lang: assessment.servedLang,
          metadata: { previewReview },
        });
        warnSbError('createQuizSession.events', eErr);
      }
    } catch (err) {
      console.warn('Supabase createQuizSession sync skipped:', err);
    }
  }

  return { assessment, fallbackInfo };
}

export async function getQuizSessionByToken(sessionToken: string, previewReview: boolean) {
  const store = loadStore();
  const assessment = await hydrateAssessmentFromSupabase(sessionToken, store);
  if (!assessment) return null;

  const questions = assessment.questionOrderStage1
    .map((qId) => hydrateQuestionForClient(qId, assessment, previewReview, store))
    .filter(Boolean);

  const stage2Questions = (assessment.questionOrderStage2 || [])
    .map((qId) => hydrateQuestionForClient(qId, assessment, previewReview, store))
    .filter(Boolean);

  return {
    assessment,
    questions,
    stage2Questions,
    fallbackInfo: checkLanguageFallbackStatus(assessment.requestedLang, previewReview),
  };
}

export async function startQuizStage2(sessionToken: string, previewReview: boolean) {
  const store = loadStore();
  const assessment = await hydrateAssessmentFromSupabase(sessionToken, store);
  if (!assessment) return null;

  const categoryId = assessment.categoryId || QUIZ_CATEGORIES[0].id;
  const isSolo = assessment.teamSize === 'solo';
  if (assessment.questionOrderStage1.length === 0) {
    const s1Ids = buildStage1QuestionIds(categoryId, assessment.activityId);
    assessment.questionOrderStage1 = s1Ids;
    for (const qId of s1Ids) {
      if (!assessment.optionShuffles[qId]) {
        assessment.optionShuffles[qId] = shuffleOptions();
      }
    }
  }

  const hasStage2Answers = assessment.questionOrderStage2.some((id) => Boolean(assessment.answers[id]));
  if (assessment.questionOrderStage2.length === 0 || !hasStage2Answers) {
    const qIds = buildStage2QuestionIds(
      categoryId,
      assessment.activityId,
      isSolo,
      assessment.branches,
      assessment.questionOrderStage1
    );
    assessment.questionOrderStage2 = qIds;
    for (const qId of qIds) {
      if (!assessment.optionShuffles[qId]) {
        assessment.optionShuffles[qId] = shuffleOptions();
      }
    }
  }

  const now = new Date().toISOString();
  if (assessment.status !== 'completed') {
    assessment.status = 'stage2_started';
  }
  assessment.updatedAt = now;

  const alreadyLoggedDeepen = store.events.some(
    (e) => e.assessmentId === assessment.id && e.eventName === 'deepen_clicked'
  );
  if (!alreadyLoggedDeepen) {
    store.events.unshift({
      id: crypto.randomUUID(),
      assessmentId: assessment.id,
      sessionToken,
      eventName: 'deepen_clicked',
      questionId: null,
      requestedLang: assessment.requestedLang,
      servedLang: assessment.servedLang,
      durationMs: null,
      metadata: {
        branches: assessment.branches,
        mainPain: assessment.mainPain,
        stage2Count: assessment.questionOrderStage2.length,
      },
      createdAt: now,
    });
  }

  persistStore(store);

  const sb = getSupabaseClient();
  if (sb) {
    try {
      const { error: uErr } = await sb
        .from('assessments')
        .update({
          branches: assessment.branches,
          main_pain: assessment.mainPain,
          question_order_stage2: assessment.questionOrderStage2,
          option_shuffles: assessment.optionShuffles,
          status: assessment.status,
          updated_at: assessment.updatedAt,
        })
        .eq('id', assessment.id);
      warnSbError('startQuizStage2.assessments', uErr);
      if (!alreadyLoggedDeepen && !uErr) {
        const { error: eErr } = await sb.from('events').insert({
          assessment_id: assessment.id,
          event_name: 'deepen_clicked',
          requested_lang: assessment.requestedLang,
          served_lang: assessment.servedLang,
          metadata: {
            branches: assessment.branches,
            mainPain: assessment.mainPain,
            stage2Count: assessment.questionOrderStage2.length,
          },
        });
        warnSbError('startQuizStage2.events', eErr);
      }
    } catch (err) {
      console.warn('Supabase startQuizStage2 sync skipped:', err);
    }
  }

  return getQuizSessionByToken(sessionToken, previewReview);
}

export async function updateQuizSessionProfile(
  sessionToken: string,
  patch: {
    requestedLang?: QuizLang;
    fallbackChoice?: 'continue_fallback' | 'switched_fr' | 'switched_en';
    categoryId?: string;
    activityId?: string;
    teamSize?: 'solo' | 'team' | 'team6';
    teamSizeRaw?: string;
    salesBand?: string;
    branches?: string;
    mainPain?: string;
  },
  previewReview: boolean
) {
  const store = loadStore();
  const assessment = await hydrateAssessmentFromSupabase(sessionToken, store);
  if (!assessment) return null;

  if (patch.requestedLang) {
    assessment.requestedLang = patch.requestedLang;
    assessment.servedLang = checkLanguageFallbackStatus(patch.requestedLang, previewReview).fallbackTargetLang;
  }
  if (patch.fallbackChoice !== undefined) assessment.fallbackChoice = patch.fallbackChoice;
  if (patch.categoryId !== undefined && QUIZ_CATEGORIES.some((c) => c.id === patch.categoryId)) {
    assessment.categoryId = patch.categoryId;
  }
  if (patch.activityId !== undefined && QUIZ_ACTIVITIES.some((a) => a.id === patch.activityId)) {
    assessment.activityId = patch.activityId;
  }
  if (patch.teamSize !== undefined) assessment.teamSize = patch.teamSize;
  if (patch.teamSizeRaw !== undefined) assessment.teamSizeRaw = patch.teamSizeRaw;
  if (patch.salesBand !== undefined) assessment.salesBand = patch.salesBand;
  if (patch.branches !== undefined) assessment.branches = patch.branches;
  if (patch.mainPain !== undefined) assessment.mainPain = patch.mainPain;

  const profileSelectionChanged =
    patch.categoryId !== undefined || patch.activityId !== undefined || patch.teamSize !== undefined;

  if (
    assessment.categoryId &&
    assessment.teamSize &&
    (assessment.questionOrderStage1.length === 0 ||
      (profileSelectionChanged && Object.keys(assessment.answers).length === 0))
  ) {
    const qIds = buildStage1QuestionIds(assessment.categoryId, assessment.activityId);
    assessment.questionOrderStage1 = qIds;
    for (const qId of qIds) {
      if (!assessment.optionShuffles[qId]) {
        assessment.optionShuffles[qId] = shuffleOptions();
      }
    }
  }

  if (
    patch.branches !== undefined &&
    assessment.categoryId &&
    assessment.questionOrderStage2.length > 0 &&
    !assessment.questionOrderStage2.some((id) => Boolean(assessment.answers[id]))
  ) {
    const s2Ids = buildStage2QuestionIds(
      assessment.categoryId,
      assessment.activityId,
      assessment.teamSize === 'solo',
      assessment.branches,
      assessment.questionOrderStage1
    );
    assessment.questionOrderStage2 = s2Ids;
    for (const qId of s2Ids) {
      if (!assessment.optionShuffles[qId]) {
        assessment.optionShuffles[qId] = shuffleOptions();
      }
    }
  }

  assessment.updatedAt = new Date().toISOString();
  persistStore(store);

  const sb = getSupabaseClient();
  if (sb) {
    try {
      const activityUuid = await resolveActivityUuid(assessment.activityId);
      const { error } = await sb
        .from('assessments')
        .update({
          requested_lang: assessment.requestedLang,
          served_lang: assessment.servedLang,
          fallback_choice: assessment.fallbackChoice,
          category_id: assessment.categoryId,
          activity_id: activityUuid,
          team_size: assessment.teamSize,
          team_size_raw: assessment.teamSizeRaw,
          sales_band: assessment.salesBand,
          branches: assessment.branches,
          main_pain: assessment.mainPain,
          question_order_stage1: assessment.questionOrderStage1,
          option_shuffles: assessment.optionShuffles,
          updated_at: assessment.updatedAt,
        })
        .eq('id', assessment.id);
      if (error) console.warn('Supabase updateProfile sync failed:', error.message);
    } catch (err) {
      console.warn('Supabase updateProfile sync skipped:', err);
    }
  }

  return getQuizSessionByToken(sessionToken, previewReview);
}

export async function saveQuizAnswer(
  sessionToken: string,
  input: {
    questionId: string;
    optionKey: 'A' | 'B' | 'C' | 'D' | null;
    isDontKnow: boolean;
    timeSpentMs: number;
    servedLang: QuizLang;
  },
  previewReview: boolean
) {
  const store = loadStore();
  const assessment = await hydrateAssessmentFromSupabase(sessionToken, store);
  if (!assessment) return null;

  const q = QUIZ_QUESTIONS.find((item) => item.id === input.questionId);
  if (!q) return null;

  const useSolo = assessment.teamSize === 'solo' && Boolean(q.solo);
  const canonicalOptions = useSolo && q.solo ? q.solo.options : q.options;

  // Points strictly determined from canonical question option key (never from display position)
  let points: 0 | 1 | 2 | 3 = 0;
  if (!input.isDontKnow && input.optionKey) {
    const opt = canonicalOptions.find((o) => o.key === input.optionKey);
    points = opt ? opt.points : 0;
  }

  const resolved = resolveQuestionForUser(
    q,
    assessment.requestedLang,
    assessment.teamSize === 'solo',
    previewReview,
    store
  );
  const now = new Date().toISOString();

  assessment.answers[q.id] = {
    questionId: q.id,
    optionKey: input.isDontKnow ? null : input.optionKey,
    isDontKnow: input.isDontKnow,
    points,
    servedLang: resolved.servedLang,
    timeSpentMs: Math.max(0, Math.round(input.timeSpentMs || 0)),
    answeredAt: now,
  };

  if (
    assessment.questionOrderStage1.length > 0 &&
    assessment.questionOrderStage1.every((id) => Boolean(assessment.answers[id])) &&
    assessment.status === 'started'
  ) {
    assessment.status = 'stage1_done';
  }
  assessment.updatedAt = now;

  store.events.unshift({
    id: crypto.randomUUID(),
    assessmentId: assessment.id,
    sessionToken,
    eventName: 'question_answered',
    questionId: q.id,
    requestedLang: assessment.requestedLang,
    servedLang: resolved.servedLang,
    durationMs: Math.max(0, Math.round(input.timeSpentMs || 0)),
    metadata: { points, isDontKnow: input.isDontKnow },
    createdAt: now,
  });

  if (assessment.status === 'stage1_done') {
    const alreadyLoggedS1 = store.events.some(
      (e) => e.assessmentId === assessment.id && e.eventName === 'stage1_completed'
    );
    if (!alreadyLoggedS1) {
      store.events.unshift({
        id: crypto.randomUUID(),
        assessmentId: assessment.id,
        sessionToken,
        eventName: 'stage1_completed',
        questionId: null,
        requestedLang: assessment.requestedLang,
        servedLang: resolved.servedLang,
        durationMs: null,
        metadata: {},
        createdAt: now,
      });
    }
  }

  if (
    assessment.questionOrderStage2.length > 0 &&
    assessment.questionOrderStage2.every((id) => Boolean(assessment.answers[id]))
  ) {
    const alreadyLoggedS2 = store.events.some(
      (e) => e.assessmentId === assessment.id && e.eventName === 'stage2_completed'
    );
    if (!alreadyLoggedS2) {
      store.events.unshift({
        id: crypto.randomUUID(),
        assessmentId: assessment.id,
        sessionToken,
        eventName: 'stage2_completed',
        questionId: null,
        requestedLang: assessment.requestedLang,
        servedLang: resolved.servedLang,
        durationMs: null,
        metadata: { totalQuestions: assessment.questionOrderStage1.length + assessment.questionOrderStage2.length },
        createdAt: now,
      });
    }
  }

  persistStore(store);

  const sb = getSupabaseClient();
  if (sb) {
    try {
      const { error: ansErr } = await sb.from('answers').upsert(
        {
          assessment_id: assessment.id,
          question_id: q.id,
          option_key: input.isDontKnow ? null : input.optionKey,
          is_dont_know: input.isDontKnow,
          points,
          served_lang: resolved.servedLang,
          time_spent_ms: Math.max(0, Math.round(input.timeSpentMs || 0)),
          answered_at: now,
        },
        { onConflict: 'assessment_id,question_id' }
      );
      warnSbError('saveQuizAnswer.answers', ansErr);

      if (assessment.status === 'stage1_done') {
        const { error: stErr } = await sb
          .from('assessments')
          .update({ status: 'stage1_done', updated_at: now })
          .eq('id', assessment.id);
        warnSbError('saveQuizAnswer.status', stErr);
      }

      const sbEvents: Array<Record<string, unknown>> = [
        {
          assessment_id: assessment.id,
          event_name: 'question_answered',
          question_id: q.id,
          requested_lang: assessment.requestedLang,
          served_lang: resolved.servedLang,
          duration_ms: Math.max(0, Math.round(input.timeSpentMs || 0)),
        },
      ];
      if (
        store.events[0]?.assessmentId === assessment.id &&
        (store.events[0].eventName === 'stage1_completed' ||
          store.events[0].eventName === 'stage2_completed')
      ) {
        sbEvents.push({
          assessment_id: assessment.id,
          event_name: store.events[0].eventName,
          requested_lang: assessment.requestedLang,
          served_lang: resolved.servedLang,
          metadata: store.events[0].metadata || {},
        });
      }
      const { error: evErr } = await sb.from('events').insert(sbEvents);
      warnSbError('saveQuizAnswer.events', evErr);
    } catch (err) {
      console.warn('Supabase saveAnswer sync skipped:', err);
    }
  }

  return assessment;
}

export async function saveQuizLead(
  sessionToken: string,
  input: { name: string; phone: string; email?: string; origin: string }
) {
  const store = loadStore();
  const assessment = await hydrateAssessmentFromSupabase(sessionToken, store);
  if (!assessment) return null;

  const now = new Date().toISOString();
  const resumeUrl = `${input.origin}/scorecard?resume=${encodeURIComponent(sessionToken)}`;
  assessment.lead = {
    name: input.name.trim(),
    phone: input.phone.trim(),
    email: input.email?.trim() || null,
    whatsappResumeUrl: resumeUrl,
    bookingClicked: false,
    createdAt: now,
  };
  assessment.updatedAt = now;

  store.events.unshift({
    id: crypto.randomUUID(),
    assessmentId: assessment.id,
    sessionToken,
    eventName: 'phone_captured',
    questionId: null,
    requestedLang: assessment.requestedLang,
    servedLang: assessment.servedLang,
    durationMs: null,
    metadata: { hasEmail: Boolean(assessment.lead.email) },
    createdAt: now,
  });

  persistStore(store);

  const sb = getSupabaseClient();
  if (sb) {
    try {
      const { error: lErr } = await sb.from('leads').upsert(
        {
          assessment_id: assessment.id,
          name: assessment.lead.name,
          phone: assessment.lead.phone,
          email: assessment.lead.email,
          whatsapp_resume_url: resumeUrl,
        },
        { onConflict: 'assessment_id' }
      );
      warnSbError('saveQuizLead.leads', lErr);
      const { error: evErr } = await sb.from('events').insert({
        assessment_id: assessment.id,
        event_name: 'phone_captured',
        requested_lang: assessment.requestedLang,
        served_lang: assessment.servedLang,
      });
      warnSbError('saveQuizLead.events', evErr);
    } catch (err) {
      console.warn('Supabase saveLead sync skipped:', err);
    }
  }

  return assessment.lead;
}

export async function computeAndStoreScore(
  sessionToken: string,
  stage: 'partial' | 'full',
  previewReview: boolean
): Promise<ComputedScorePayload | null> {
  const store = loadStore();
  const assessment = await hydrateAssessmentFromSupabase(sessionToken, store);
  if (!assessment) return null;

  const computed = computeAssessmentScoreInStore(assessment, stage, previewReview, store);
  const now = new Date().toISOString();

  if (stage === 'partial') {
    assessment.partialScore = computed;
    if (assessment.status === 'stage1_done' || assessment.status === 'started') {
      assessment.status = 'partial_viewed';
    }
  } else {
    assessment.fullScore = computed;
    assessment.status = 'completed';
  }
  assessment.updatedAt = now;

  const viewEvent = stage === 'partial' ? 'partial_result_viewed' : 'full_result_viewed';
  store.events.unshift({
    id: crypto.randomUUID(),
    assessmentId: assessment.id,
    sessionToken,
    eventName: viewEvent,
    questionId: null,
    requestedLang: assessment.requestedLang,
    servedLang: assessment.servedLang,
    durationMs: null,
    metadata: { overallScore: computed.overallScore, band: computed.band },
    createdAt: now,
  });

  persistStore(store);

  const sb = getSupabaseClient();
  if (sb) {
    try {
      const { error: rpcErr } = await sb.rpc('compute_assessment_scores', {
        p_assessment_id: assessment.id,
        p_stage: stage,
      });
      warnSbError('computeAndStoreScore.rpc', rpcErr);
      const { error: stErr } = await sb
        .from('assessments')
        .update({ status: assessment.status, updated_at: now })
        .eq('id', assessment.id);
      warnSbError('computeAndStoreScore.status', stErr);
      const { error: evErr } = await sb.from('events').insert({
        assessment_id: assessment.id,
        event_name: viewEvent,
        requested_lang: assessment.requestedLang,
        served_lang: assessment.servedLang,
        metadata: { overallScore: computed.overallScore, band: computed.band },
      });
      warnSbError('computeAndStoreScore.events', evErr);
    } catch (err) {
      console.warn('Supabase computeScore RPC sync skipped:', err);
    }
  }

  return computed;
}

export async function logQuizEvent(
  sessionToken: string | null,
  eventName: StoredQuizEvent['eventName'],
  details?: { questionId?: string; durationMs?: number; metadata?: Record<string, unknown> }
) {
  const store = loadStore();
  const assessment = sessionToken
    ? await hydrateAssessmentFromSupabase(sessionToken, store)
    : undefined;
  const now = new Date().toISOString();

  const validQuestionId =
    details?.questionId && QUIZ_QUESTIONS.some((q) => q.id === details.questionId)
      ? details.questionId
      : null;

  if (assessment && eventName === 'diagnostic_booking_clicked' && assessment.lead) {
    assessment.lead.bookingClicked = true;
  }

  const ev: StoredQuizEvent = {
    id: crypto.randomUUID(),
    assessmentId: assessment?.id || null,
    sessionToken,
    eventName,
    questionId: validQuestionId,
    requestedLang: assessment?.requestedLang || null,
    servedLang: assessment?.servedLang || null,
    durationMs: details?.durationMs ?? null,
    metadata: details?.metadata || {},
    createdAt: now,
  };

  store.events.unshift(ev);
  persistStore(store);

  const sb = getSupabaseClient();
  if (sb) {
    try {
      if (assessment && eventName === 'diagnostic_booking_clicked') {
        const { error: bErr } = await sb
          .from('leads')
          .update({ booking_clicked: true })
          .eq('assessment_id', assessment.id);
        warnSbError('logQuizEvent.bookingClicked', bErr);
      }
      const { error: evErr } = await sb.from('events').insert({
        assessment_id: assessment?.id || null,
        event_name: eventName,
        question_id: validQuestionId,
        requested_lang: assessment?.requestedLang || null,
        served_lang: assessment?.servedLang || null,
        duration_ms: details?.durationMs ?? null,
        metadata: details?.metadata || {},
      });
      warnSbError('logQuizEvent.events', evErr);
    } catch (err) {
      console.warn('Supabase logEvent skipped:', err);
    }
  }
  return ev;
}


