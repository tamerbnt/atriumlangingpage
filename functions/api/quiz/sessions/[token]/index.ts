import {
  buildSessionResponsePayload,
  getSupabaseAdmin,
  getTokenParam,
  isValidSessionToken,
  jsonResponse,
  loadAssessmentByToken,
  parsePreviewFlag,
  type CfContext,
} from '../../../../_lib/cfQuiz';

export async function onRequestGet(context: CfContext): Promise<Response> {
  const token = getTokenParam(context);
  if (!isValidSessionToken(token)) {
    return jsonResponse({ ok: false, error: 'INVALID_TOKEN' }, 400);
  }

  const sb = getSupabaseAdmin(context.env);
  if (!sb) {
    return jsonResponse({ ok: false, error: 'SUPABASE_NOT_CONFIGURED' }, 503);
  }

  const url = new URL(context.request.url);
  const previewReview = parsePreviewFlag(url.searchParams.get('preview'));
  const assessment = await loadAssessmentByToken(sb, token);
  if (!assessment) {
    return jsonResponse({ ok: false, error: 'SESSION_NOT_FOUND' }, 404);
  }

  return jsonResponse(buildSessionResponsePayload(assessment, previewReview));
}
