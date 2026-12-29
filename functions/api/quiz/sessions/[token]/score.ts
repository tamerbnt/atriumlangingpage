import {
  computeAssessmentScore,
  getSupabaseAdmin,
  getTokenParam,
  isValidSessionToken,
  jsonResponse,
  loadAssessmentByToken,
  parsePreviewFlag,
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
  const stage = body.stage === 'full' ? 'full' : 'partial';
  const previewReview = parsePreviewFlag(url.searchParams.get('preview') ?? body.previewReview);

  const assessment = await loadAssessmentByToken(sb, token);
  if (!assessment) {
    return jsonResponse({ ok: false, error: 'SESSION_NOT_FOUND' }, 404);
  }

  const score = computeAssessmentScore(assessment, stage, previewReview);
  const now = new Date().toISOString();

  let nextStatus = assessment.status;
  if (stage === 'partial') {
    if (assessment.status === 'stage1_done' || assessment.status === 'started') {
      nextStatus = 'partial_viewed';
    }
  } else {
    nextStatus = 'completed';
  }

  const viewEvent = stage === 'partial' ? 'partial_result_viewed' : 'full_result_viewed';

  context.waitUntil(
    Promise.all([
      sb.rpc('compute_assessment_scores', {
        p_assessment_id: assessment.id,
        p_stage: stage,
      }),
      sb.from('assessments').update({ status: nextStatus, updated_at: now }).eq('id', assessment.id),
      sb.from('events').insert({
        assessment_id: assessment.id,
        event_name: viewEvent,
        requested_lang: assessment.requestedLang,
        served_lang: assessment.servedLang,
        metadata: { overallScore: score.overallScore, band: score.band },
      }),
    ])
  );

  return jsonResponse({ ok: true, score });
}
