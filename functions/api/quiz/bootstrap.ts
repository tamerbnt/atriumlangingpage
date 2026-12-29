import {
  getQuizBootstrapData,
  jsonResponse,
  parsePreviewFlag,
  parseQuizLang,
  type CfContext,
} from '../../_lib/cfQuiz';

export async function onRequestGet(context: CfContext): Promise<Response> {
  const url = new URL(context.request.url);
  const lang = parseQuizLang(url.searchParams.get('lang'));
  const previewReview = parsePreviewFlag(url.searchParams.get('preview'));
  return jsonResponse({ ok: true, ...getQuizBootstrapData(context.env, lang, previewReview) });
}
