import {
  ALLOWED_LANGUAGES,
  cleanString,
  getSupabasePublic,
  jsonResponse,
  readJsonBody,
  type CfContext,
} from '../../_lib/cfQuiz';

export async function onRequestPost(context: CfContext): Promise<Response> {
  const { request, env } = context;
  const body = await readJsonBody(request);

  if (cleanString(body.website, 120).length > 0) {
    return jsonResponse({ ok: false, error: 'INVALID_FIELDS' }, 400);
  }

  const sb = getSupabasePublic(env);
  if (!sb) {
    return jsonResponse({ ok: false, error: 'AUTH_NOT_CONFIGURED' }, 503);
  }

  const email = cleanString(body.email, 160).toLowerCase();
  const name = cleanString(body.name, 100);
  const password = typeof body.password === 'string' ? body.password : '';
  const rawLang = cleanString(body.language, 10).toLowerCase();
  const language = ALLOWED_LANGUAGES.has(rawLang) ? rawLang : 'fr';

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) || name.length < 2) {
    return jsonResponse({ ok: false, error: 'INVALID_FIELDS' }, 400);
  }
  if (password.length < 8 || password.length > 128) {
    return jsonResponse({ ok: false, error: 'PASSWORD_TOO_SHORT' }, 400);
  }

  const { data, error } = await sb.auth.signUp({
    email,
    password,
    options: {
      data: { full_name: name, language },
    },
  });

  if (error) {
    const msg = error.message.toLowerCase();
    if (msg.includes('already') || msg.includes('exists') || msg.includes('registered')) {
      return jsonResponse({ ok: false, error: 'EMAIL_EXISTS' }, 409);
    }
    return jsonResponse({ ok: false, error: 'INVALID_FIELDS' }, 400);
  }

  const u = data.user;
  return jsonResponse(
    {
      ok: true,
      user: u
        ? {
            id: u.id,
            email: u.email || email,
            name,
            language,
            createdAt: u.created_at || new Date().toISOString(),
          }
        : undefined,
      token: data.session?.access_token,
      confirmationRequired: !data.session,
    },
    201
  );
}
