import { cleanString, getSupabaseAdmin, jsonResponse, type CfContext } from '../_lib/cfQuiz';

export async function onRequestGet(context: CfContext): Promise<Response> {
  const { env } = context;
  const emailConfigured = Boolean(
    cleanString(env.RESEND_API_KEY, 200) && cleanString(env.BOOKING_NOTIFICATION_EMAIL, 200)
  );
  const webhookConfigured = Boolean(cleanString(env.BOOKING_WEBHOOK_URL, 500));

  return jsonResponse({
    ok: true,
    runtime: 'cloudflare-pages-functions',
    environment: 'production',
    delivery: {
      emailConfigured,
      webhookConfigured,
      supabaseConfigured: Boolean(getSupabaseAdmin(env)),
      fileBackupEnabled: false,
    },
  });
}
