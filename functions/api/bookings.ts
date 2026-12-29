import {
  ALLOWED_LANGUAGES,
  ALLOWED_PACKAGES,
  cleanString,
  dispatchResendEmail,
  dispatchWebhook,
  getSupabaseAdmin,
  jsonResponse,
  readJsonBody,
  resolveSupabaseUserFromAuthHeader,
  type CfContext,
} from '../_lib/cfQuiz';

export async function onRequestPost(context: CfContext): Promise<Response> {
  const { request, env } = context;
  const body = await readJsonBody(request);

  if (cleanString(body.website, 120).length > 0) {
    return jsonResponse(
      {
        ok: true,
        bookingId: `ATR-${Date.now().toString(36).toUpperCase()}`,
        emailDispatched: false,
        webhookDispatched: false,
        persisted: false,
      },
      201
    );
  }

  const name = cleanString(body.name, 120);
  const business = cleanString(body.business, 160);
  const phone = cleanString(body.phone, 40);
  const rawEmail = cleanString(body.email, 160).toLowerCase();
  const email = rawEmail && /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(rawEmail) ? rawEmail : '';
  const challenge = cleanString(body.challenge ?? body.message, 1200);
  const rawPackage = cleanString(body.packageInterest, 80);
  const packageInterest = ALLOWED_PACKAGES.has(rawPackage) ? rawPackage : 'diagnostic';
  const rawLang = cleanString(body.language, 10) || 'fr';
  const language = ALLOWED_LANGUAGES.has(rawLang) ? rawLang : 'fr';
  const phoneDigits = phone.replace(/[^\d]/g, '');

  if (
    name.length < 2 ||
    business.length < 2 ||
    phoneDigits.length < 7 ||
    challenge.length < 5 ||
    (rawEmail.length > 0 && !email)
  ) {
    return jsonResponse({ ok: false, error: 'INVALID_FIELDS' }, 400);
  }

  const booking = {
    id: `ATR-${Date.now().toString(36).toUpperCase()}`,
    name,
    business,
    phone,
    email: email || undefined,
    challenge,
    packageInterest,
    language,
    createdAt: new Date().toISOString(),
  };

  const emailBody = [
    `Référence : ${booking.id}`,
    `Nom : ${booking.name}`,
    `Entreprise : ${booking.business}`,
    `Téléphone : ${booking.phone}`,
    `Email / WhatsApp : ${booking.email || 'Non renseigné'}`,
    `Formule : ${booking.packageInterest || 'diagnostic'}`,
    `Langue : ${booking.language}`,
    `Message : ${booking.challenge}`,
    `Date : ${booking.createdAt}`,
  ].join('\n');

  const authIdentity = await resolveSupabaseUserFromAuthHeader(
    env,
    request.headers.get('authorization')
  );

  const persistBooking = async (): Promise<boolean> => {
    const sb = getSupabaseAdmin(env);
    if (!sb) return false;
    try {
      const { error } = await sb.from('web_diagnostic_bookings').upsert(
        {
          booking_ref: booking.id,
          user_id: authIdentity?.userId ?? null,
          account_id: authIdentity?.accountId ?? null,
          name: booking.name,
          business: booking.business,
          phone: booking.phone,
          email: booking.email ?? null,
          challenge: booking.challenge,
          package_interest: booking.packageInterest || 'diagnostic',
          language: booking.language || 'fr',
          created_at: booking.createdAt,
        },
        { onConflict: 'booking_ref' }
      );
      return !error;
    } catch {
      return false;
    }
  };

  const [supabaseSaved, emailDispatched, webhookDispatched] = await Promise.all([
    persistBooking(),
    dispatchResendEmail(env, `Nouveau diagnostic demandé : ${booking.business}`, emailBody),
    dispatchWebhook(env, 'booking.created', booking),
  ]);

  const whatsappDigits =
    (env.VITE_WHATSAPP_NUMBER || '21323481200').replace(/[^\d]/g, '') || '21323481200';
  const whatsappMessage = `Bonjour Atrium (${booking.id}) - ${booking.name} / ${booking.business}. Tel: ${booking.phone}. Message: ${booking.challenge}`;
  const whatsappUrl = `https://wa.me/${whatsappDigits}?text=${encodeURIComponent(whatsappMessage)}`;

  return jsonResponse(
    {
      ok: true,
      bookingId: booking.id,
      emailDispatched,
      webhookDispatched,
      persisted: supabaseSaved,
      whatsappUrl,
    },
    201
  );
}
