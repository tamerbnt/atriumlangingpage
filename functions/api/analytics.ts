import { ALLOWED_LANGUAGES, cleanString, jsonResponse, readJsonBody, type CfContext } from '../_lib/cfQuiz';

export async function onRequestPost(context: CfContext): Promise<Response> {
  const body = await readJsonBody(context.request);
  const eventName = cleanString(body.eventName, 50);
  const page = cleanString(body.page, 40);
  const rawLang = cleanString(body.language, 10) || 'fr';
  const language = ALLOWED_LANGUAGES.has(rawLang) ? rawLang : 'fr';

  if (!eventName || !page) {
    return jsonResponse({ ok: false }, 400);
  }

  return jsonResponse({ ok: true, eventName, page, language });
}
