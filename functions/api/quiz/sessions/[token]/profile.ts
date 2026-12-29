import {
  buildSessionResponsePayload,
  buildStage1QuestionIds,
  buildStage2QuestionIds,
  checkLanguageFallbackStatus,
  cleanString,
  ensureOptionShuffles,
  getSupabaseAdmin,
  getTokenParam,
  isValidSessionToken,
  jsonResponse,
  loadAssessmentByToken,
  parsePreviewFlag,
  parseQuizLang,
  QUIZ_ACTIVITIES,
  QUIZ_CATEGORIES,
  readJsonBody,
  resolveActivityUuid,
  type CfContext,
} from '../../../../_lib/cfQuiz';

export async function onRequestPatch(context: CfContext): Promise<Response> {
  const token = getTokenParam(context);
  if (!isValidSessionToken(token)) {
    return jsonResponse({ ok: false, error: 'INVALID_TOKEN' }, 400);
  }

  const sb = getSupabaseAdmin(context.env);
  if (!sb) {
    return jsonResponse({ ok: false, error: 'SUPABASE_NOT_CONFIGURED' }, 503);
  }

  const url = new URL(context.request.url);
  const body = await readJsonBody(context.request);
  const previewReview = parsePreviewFlag(url.searchParams.get('preview') ?? body.previewReview);

  const assessment = await loadAssessmentByToken(sb, token);
  if (!assessment) {
    return jsonResponse({ ok: false, error: 'SESSION_NOT_FOUND' }, 404);
  }

  if (body.requestedLang !== undefined) {
    assessment.requestedLang = parseQuizLang(body.requestedLang);
    assessment.servedLang = checkLanguageFallbackStatus(
      assessment.requestedLang,
      previewReview
    ).fallbackTargetLang;
  }
  if (
    body.fallbackChoice === 'continue_fallback' ||
    body.fallbackChoice === 'switched_fr' ||
    body.fallbackChoice === 'switched_en'
  ) {
    assessment.fallbackChoice = body.fallbackChoice;
  }
  if (typeof body.categoryId === 'string') {
    const cid = cleanString(body.categoryId, 60);
    if (QUIZ_CATEGORIES.some((c) => c.id === cid)) assessment.categoryId = cid;
  }
  if (typeof body.activityId === 'string') {
    const aid = cleanString(body.activityId, 120);
    if (QUIZ_ACTIVITIES.some((a) => a.id === aid)) assessment.activityId = aid;
  }
  if (body.teamSize === 'solo' || body.teamSize === 'team' || body.teamSize === 'team6') {
    assessment.teamSize = body.teamSize;
  }
  if (typeof body.teamSizeRaw === 'string') {
    assessment.teamSizeRaw = cleanString(body.teamSizeRaw, 40);
  }
  if (typeof body.salesBand === 'string') {
    assessment.salesBand = cleanString(body.salesBand, 60);
  }
  if (typeof body.branches === 'string') {
    assessment.branches = cleanString(body.branches, 40);
  }
  if (typeof body.mainPain === 'string') {
    assessment.mainPain = cleanString(body.mainPain, 120);
  }

  const profileSelectionChanged =
    body.categoryId !== undefined || body.activityId !== undefined || body.teamSize !== undefined;

  if (
    assessment.categoryId &&
    assessment.teamSize &&
    (assessment.questionOrderStage1.length === 0 ||
      (profileSelectionChanged && Object.keys(assessment.answers).length === 0))
  ) {
    const qIds = buildStage1QuestionIds(assessment.categoryId, assessment.activityId);
    assessment.questionOrderStage1 = qIds;
    assessment.optionShuffles = ensureOptionShuffles(assessment.optionShuffles, qIds);
  }

  if (
    body.branches !== undefined &&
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
    assessment.optionShuffles = ensureOptionShuffles(assessment.optionShuffles, s2Ids);
  }

  assessment.updatedAt = new Date().toISOString();
  const activityUuid = await resolveActivityUuid(sb, assessment.activityId);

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
      question_order_stage2: assessment.questionOrderStage2,
      option_shuffles: assessment.optionShuffles,
      updated_at: assessment.updatedAt,
    })
    .eq('id', assessment.id);

  if (error) {
    return jsonResponse({ ok: false, error: 'DB_ERROR' }, 500);
  }

  return jsonResponse(buildSessionResponsePayload(assessment, previewReview));
}
