import {
  ALLOWED_LANGUAGES,
  cleanString,
  dispatchResendEmail,
  dispatchWebhook,
  jsonResponse,
  readJsonBody,
  type CfContext,
} from '../_lib/cfQuiz';

export async function onRequestPost(context: CfContext): Promise<Response> {
  const { request, env } = context;
  const body = await readJsonBody(request);

  if (cleanString(body.website, 120).length > 0) {
    return jsonResponse({ ok: true, scorecardId: `SC-${Date.now().toString(36).toUpperCase()}` }, 201);
  }

  const name = cleanString(body.name, 120);
  const phone = cleanString(body.phone, 40);
  const email = cleanString(body.email, 160);
  const rawLang = cleanString(body.language, 10) || 'fr';
  const language = ALLOWED_LANGUAGES.has(rawLang) ? rawLang : 'fr';
  const rawOverallScore = Number(body.overallScore);
  const overallScore = Number.isFinite(rawOverallScore)
    ? Math.max(0, Math.min(100, Math.round(rawOverallScore)))
    : 0;
  const bandKey = cleanString(body.bandKey, 30) || 'developing';

  const rawProfile =
    body.profile && typeof body.profile === 'object'
      ? (body.profile as Record<string, unknown>)
      : {};
  const profile = {
    sectorId: cleanString(rawProfile.sectorId, 40),
    companySize: cleanString(rawProfile.companySize, 40),
    branchCount: cleanString(rawProfile.branchCount, 40),
    mainPain: cleanString(rawProfile.mainPain, 80),
  };

  const rawDims = Array.isArray(body.dimensionScores) ? body.dimensionScores : [];
  const dimensionScores = rawDims.slice(0, 8).map((item) => {
    const obj = item && typeof item === 'object' ? (item as Record<string, unknown>) : {};
    return {
      id: cleanString(obj.id, 30),
      score: Math.max(0, Math.min(100, Number(obj.score) || 0)),
    };
  });

  if (name.length < 2 || phone.replace(/[^\d]/g, '').length < 7) {
    return jsonResponse({ ok: false, error: 'INVALID_FIELDS' }, 400);
  }

  const record = {
    id: `SC-${Date.now().toString(36).toUpperCase()}`,
    name,
    phone,
    email,
    language,
    overallScore,
    bandKey,
    profile,
    dimensionScores,
    createdAt: new Date().toISOString(),
  };

  const emailBody = [
    `Scorecard ID : ${record.id}`,
    `Nom : ${record.name}`,
    `Téléphone : ${record.phone}`,
    `Email : ${record.email}`,
    `Score global : ${record.overallScore}/100 (${record.bandKey})`,
    `Profil : secteur=${record.profile.sectorId}, taille=${record.profile.companySize}, agences=${record.profile.branchCount}, douleur=${record.profile.mainPain}`,
    `Date : ${record.createdAt}`,
  ].join('\n');

  const [emailDispatched, webhookDispatched] = await Promise.all([
    dispatchResendEmail(
      env,
      `Nouveau Scorecard complété (${record.overallScore}/100) — ${record.name}`,
      emailBody
    ),
    dispatchWebhook(env, 'scorecard.created', record),
  ]);

  return jsonResponse(
    {
      ok: true,
      scorecardId: record.id,
      persisted: false,
      emailDispatched,
      webhookDispatched,
    },
    201
  );
}
