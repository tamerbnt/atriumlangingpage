import {
  buildSessionResponsePayload,
  buildStage1QuestionIds,
  buildStage2QuestionIds,
  ensureOptionShuffles,
  getSupabaseAdmin,
  getTokenParam,
  isValidSessionToken,
  jsonResponse,
  loadAssessmentByToken,
  parsePreviewFlag,
  QUIZ_CATEGORIES,
  readJsonBody,
  type CfContext,
} from '../../../../_lib/cfQuiz';

export async function onRequestPost(context: CfContext): Promise<Response> {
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

  const categoryId = assessment.categoryId || QUIZ_CATEGORIES[0].id;
  const isSolo = assessment.teamSize === 'solo';

  if (assessment.questionOrderStage1.length === 0) {
    const s1Ids = buildStage1QuestionIds(categoryId, assessment.activityId);
    assessment.questionOrderStage1 = s1Ids;
    assessment.optionShuffles = ensureOptionShuffles(assessment.optionShuffles, s1Ids);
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
    assessment.optionShuffles = ensureOptionShuffles(assessment.optionShuffles, qIds);
  }

  const now = new Date().toISOString();
  if (assessment.status !== 'completed') {
    assessment.status = 'stage2_started';
  }
  assessment.updatedAt = now;

  const { error } = await sb
    .from('assessments')
    .update({
      branches: assessment.branches,
      main_pain: assessment.mainPain,
      question_order_stage1: assessment.questionOrderStage1,
      question_order_stage2: assessment.questionOrderStage2,
      option_shuffles: assessment.optionShuffles,
      status: assessment.status,
      updated_at: now,
    })
    .eq('id', assessment.id);

  if (error) {
    return jsonResponse({ ok: false, error: 'DB_ERROR' }, 500);
  }

  context.waitUntil(
    Promise.resolve(
      sb.from('events').insert({
        assessment_id: assessment.id,
        event_name: 'deepen_clicked',
        requested_lang: assessment.requestedLang,
        served_lang: assessment.servedLang,
        metadata: {
          branches: assessment.branches,
          mainPain: assessment.mainPain,
          stage2Count: assessment.questionOrderStage2.length,
        },
      })
    )
  );

  return jsonResponse(buildSessionResponsePayload(assessment, previewReview));
}
