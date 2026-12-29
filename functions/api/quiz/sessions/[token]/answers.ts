import {
  cleanString,
  getSupabaseAdmin,
  getTokenParam,
  isValidSessionToken,
  jsonResponse,
  loadAssessmentByToken,
  parsePreviewFlag,
  QUIZ_QUESTIONS,
  readJsonBody,
  resolveQuestionForUser,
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

  const questionId = cleanString(body.questionId, 80);
  const isDontKnow = Boolean(body.isDontKnow);
  const optionKeyRaw = cleanString(body.optionKey, 4).toUpperCase();
  const optionKey =
    optionKeyRaw === 'A' || optionKeyRaw === 'B' || optionKeyRaw === 'C' || optionKeyRaw === 'D'
      ? optionKeyRaw
      : null;

  if (!questionId || (!isDontKnow && !optionKey)) {
    return jsonResponse({ ok: false, error: 'INVALID_ANSWER' }, 400);
  }

  const q = QUIZ_QUESTIONS.find((item) => item.id === questionId);
  if (!q) {
    return jsonResponse({ ok: false, error: 'ANSWER_NOT_SAVED' }, 404);
  }

  const assessment = await loadAssessmentByToken(sb, token);
  if (!assessment) {
    return jsonResponse({ ok: false, error: 'ANSWER_NOT_SAVED' }, 404);
  }

  const useSolo = assessment.teamSize === 'solo' && Boolean(q.solo);
  const canonicalOptions = useSolo && q.solo ? q.solo.options : q.options;

  let points: 0 | 1 | 2 | 3 = 0;
  if (!isDontKnow && optionKey) {
    const opt = canonicalOptions.find((o) => o.key === optionKey);
    points = opt ? opt.points : 0;
  }

  const resolved = resolveQuestionForUser(
    q,
    assessment.requestedLang,
    assessment.teamSize === 'solo',
    previewReview
  );
  const timeSpentMs = Math.max(0, Math.min(3600000, Math.round(Number(body.timeSpentMs) || 0)));
  const now = new Date().toISOString();

  assessment.answers[q.id] = {
    questionId: q.id,
    optionKey: isDontKnow ? null : optionKey,
    isDontKnow,
    points,
    servedLang: resolved.servedLang,
    timeSpentMs,
    answeredAt: now,
  };

  let statusChangedToStage1 = false;
  if (
    assessment.questionOrderStage1.length > 0 &&
    assessment.questionOrderStage1.every((id) => Boolean(assessment.answers[id])) &&
    assessment.status === 'started'
  ) {
    assessment.status = 'stage1_done';
    statusChangedToStage1 = true;
  }
  assessment.updatedAt = now;

  const { error: ansErr } = await sb.from('answers').upsert(
    {
      assessment_id: assessment.id,
      question_id: q.id,
      option_key: isDontKnow ? null : optionKey,
      is_dont_know: isDontKnow,
      points,
      served_lang: resolved.servedLang,
      time_spent_ms: timeSpentMs,
      answered_at: now,
    },
    { onConflict: 'assessment_id,question_id' }
  );

  if (ansErr) {
    return jsonResponse({ ok: false, error: 'DB_ERROR' }, 500);
  }

  if (statusChangedToStage1) {
    await sb
      .from('assessments')
      .update({ status: 'stage1_done', updated_at: now })
      .eq('id', assessment.id);
  }

  const sbEvents: Array<Record<string, unknown>> = [
    {
      assessment_id: assessment.id,
      event_name: 'question_answered',
      question_id: q.id,
      requested_lang: assessment.requestedLang,
      served_lang: resolved.servedLang,
      duration_ms: timeSpentMs,
    },
  ];
  if (statusChangedToStage1) {
    sbEvents.push({
      assessment_id: assessment.id,
      event_name: 'stage1_completed',
      requested_lang: assessment.requestedLang,
      served_lang: resolved.servedLang,
      metadata: {},
    });
  }
  context.waitUntil(Promise.resolve(sb.from('events').insert(sbEvents)));

  return jsonResponse({ ok: true, assessment });
}
