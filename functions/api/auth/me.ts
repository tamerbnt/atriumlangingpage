import { jsonResponse, resolveSupabaseUserFromAuthHeader, type CfContext } from '../../_lib/cfQuiz';

export async function onRequestGet(context: CfContext): Promise<Response> {
  const user = await resolveSupabaseUserFromAuthHeader(
    context.env,
    context.request.headers.get('authorization')
  );
  if (!user) {
    return jsonResponse({ ok: false, error: 'UNAUTHORIZED' }, 401);
  }
  return jsonResponse({ ok: true, user });
}
