import {
  cleanString,
  dispatchResendEmail,
  dispatchWebhook,
  getSupabaseAdmin,
  getTokenParam,
  isValidSessionToken,
  jsonResponse,
  loadAssessmentByToken,
  readJsonBody,
  resolveSafeResumeOrigin,
  type CfContext,
} from '../../../../_lib/cfQuiz';

export async function onRequestPost(context: CfContext): Promise<Response> {
  const { request, env } = context;
  const token = getTokenParam(context);
  if (!isValidSessionToken(token)) {
    return jsonResponse({ ok: false, error: 'INVALID_TOKEN' }, 400);
  }

  const body = await readJsonBody(request);
  if (cleanString(body.website, 120).length > 0) {
    return jsonResponse({ ok: true, lead: { name: 'Verified', phone: '', whatsappResumeUrl: '' } }, 201);
  }

  const name = cleanString(body.name, 120);
  const phone = cleanString(body.phone, 40);
  const rawEmail = cleanString(body.email, 160).toLowerCase();
  const email = rawEmail && /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(rawEmail) ? rawEmail : '';
  if (name.length < 2 || phone.replace(/[^\d]/g, '').length < 7 || (rawEmail.length > 0 && !email)) {
    return jsonResponse({ ok: false, error: 'INVALID_FIELDS' }, 400);
  }

  const sb = getSupabaseAdmin(env);
  if (!sb) {
    return jsonResponse({ ok: false, error: 'SUPABASE_NOT_CONFIGURED' }, 503);
  }

  const assessment = await loadAssessmentByToken(sb, token);
  if (!assessment) {
    return jsonResponse({ ok: false, error: 'SESSION_NOT_FOUND' }, 404);
  }

  const origin = resolveSafeResumeOrigin(request, env);
  const whatsappResumeUrl = `${origin}/scorecard?resume=${encodeURIComponent(token)}`;
  const now = new Date().toISOString();

  const lead = {
    name,
    phone,
    email: email || null,
    whatsappResumeUrl,
    bookingClicked: false,
    createdAt: now,
  };

  const { error } = await sb.from('leads').upsert(
    {
      assessment_id: assessment.id,
      name: lead.name,
      phone: lead.phone,
      email: lead.email,
      whatsapp_resume_url: whatsappResumeUrl,
    },
    { onConflict: 'assessment_id' }
  );

  if (error) {
    return jsonResponse({ ok: false, error: 'DB_ERROR' }, 500);
  }

  context.waitUntil(
    Promise.all([
      sb.from('events').insert({
        assessment_id: assessment.id,
        event_name: 'phone_captured',
        requested_lang: assessment.requestedLang,
        served_lang: assessment.servedLang,
      }),
      dispatchResendEmail(
        env,
        `Profit Leak Score — Lead (${name})`,
        `Name: ${lead.name}\nPhone: ${lead.phone}\nEmail: ${lead.email || '-'}\nResume: ${lead.whatsappResumeUrl}`
      ),
      dispatchWebhook(env, 'quiz.lead_captured', { sessionToken: token, ...lead }),
    ])
  );

  return jsonResponse({ ok: true, lead }, 201);
}
