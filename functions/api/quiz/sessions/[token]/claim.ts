import {
  getSupabaseAdmin,
  getTokenParam,
  isValidSessionToken,
  jsonResponse,
  resolveSupabaseUserFromAuthHeader,
  type CfContext,
} from '../../../../_lib/cfQuiz';

export async function onRequestPost(context: CfContext): Promise<Response> {
  const token = getTokenParam(context);
  if (!isValidSessionToken(token)) {
    return jsonResponse({ ok: false, error: 'INVALID_TOKEN' }, 400);
  }

  const authIdentity = await resolveSupabaseUserFromAuthHeader(
    context.env,
    context.request.headers.get('authorization')
  );
  if (!authIdentity) {
    return jsonResponse({ ok: false, error: 'UNAUTHORIZED' }, 401);
  }

  const sb = getSupabaseAdmin(context.env);
  if (!sb) {
    return jsonResponse({ ok: false, error: 'SUPABASE_NOT_CONFIGURED' }, 503);
  }

  const { data: existing, error: selErr } = await sb
    .from('assessments')
    .select('id, user_id')
    .eq('session_token', token)
    .maybeSingle();

  if (selErr || !existing) {
    return jsonResponse({ ok: false }, 404);
  }
  if (existing.user_id && existing.user_id !== authIdentity.userId) {
    return jsonResponse({ ok: false }, 404);
  }

  const { error } = await sb
    .from('assessments')
    .update({ user_id: authIdentity.userId, account_id: authIdentity.accountId })
    .eq('id', existing.id);

  if (error) {
    return jsonResponse({ ok: false }, 500);
  }

  return jsonResponse({ ok: true });
}
