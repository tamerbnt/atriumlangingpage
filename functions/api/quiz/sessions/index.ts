import {
  checkLanguageFallbackStatus,
  getSupabaseAdmin,
  jsonResponse,
  parsePreviewFlag,
  parseQuizLang,
  randomHex,
  readJsonBody,
  type CfContext,
  type StoredAssessment,
} from '../../../_lib/cfQuiz';

export async function onRequestPost(context: CfContext): Promise<Response> {
  const { request, env } = context;
  const sb = getSupabaseAdmin(env);
  if (!sb) {
    return jsonResponse({ ok: false, error: 'SUPABASE_NOT_CONFIGURED' }, 503);
  }

  const body = await readJsonBody(request);
  const requestedLang = parseQuizLang(body.requestedLang);
  const previewReview = parsePreviewFlag(body.previewReview);
  const fallbackInfo = checkLanguageFallbackStatus(requestedLang, previewReview);
  const sessionToken = randomHex(12);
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

  const { error: aErr } = await sb.from('assessments').insert({
    id: assessment.id,
    session_token: sessionToken,
    requested_lang: requestedLang,
    served_lang: assessment.servedLang,
    fallback_notice_shown: assessment.fallbackNoticeShown,
    status: 'started',
  });

  if (aErr) {
    return jsonResponse({ ok: false, error: 'DB_ERROR' }, 500);
  }

  context.waitUntil(
    Promise.resolve(
      sb.from('events').insert({
        assessment_id: assessment.id,
        event_name: 'quiz_started',
        requested_lang: requestedLang,
        served_lang: assessment.servedLang,
        metadata: { previewReview },
      })
    )
  );

  return jsonResponse({ ok: true, assessment, fallbackInfo }, 201);
}
