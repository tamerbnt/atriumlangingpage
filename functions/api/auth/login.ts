import { cleanString, getSupabasePublic, jsonResponse, readJsonBody, type CfContext } from '../../_lib/cfQuiz';

export async function onRequestPost(context: CfContext): Promise<Response> {
  const { request, env } = context;
  const sb = getSupabasePublic(env);
  if (!sb) {
    return jsonResponse({ ok: false, error: 'AUTH_NOT_CONFIGURED' }, 503);
  }

  const body = await readJsonBody(request);
  const email = cleanString(body.email, 160).toLowerCase();
  const password = typeof body.password === 'string' ? body.password : '';

  if (!email || !password) {
    return jsonResponse({ ok: false, error: 'INVALID_CREDENTIALS' }, 401);
  }

  const { data, error } = await sb.auth.signInWithPassword({ email, password });
  if (error || !data.session?.user) {
    return jsonResponse({ ok: false, error: 'INVALID_CREDENTIALS' }, 401);
  }

  const u = data.session.user;
  const meta = (u.user_metadata || {}) as Record<string, unknown>;
  const lang = meta.language === 'ar' || meta.language === 'en' ? meta.language : 'fr';

  return jsonResponse({
    ok: true,
    user: {
      id: u.id,
      email: u.email || '',
      name: String(meta.full_name || meta.name || (u.email || '').split('@')[0] || 'Atrium').slice(0, 100),
      language: lang,
      createdAt: u.created_at || new Date().toISOString(),
    },
    token: data.session.access_token,
  });
}
