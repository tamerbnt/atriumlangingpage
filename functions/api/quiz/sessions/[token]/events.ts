import {
  ALLOWED_EVENTS,
  cleanString,
  getSupabaseAdmin,
  getTokenParam,
  isValidSessionToken,
  jsonResponse,
  loadAssessmentByToken,
  QUIZ_QUESTIONS,
  readJsonBody,
  type CfContext,
  type QuizEventName,
} from '../../../../_lib/cfQuiz';

export async function onRequestPost(context: CfContext): Promise<Response> {
  const token = getTokenParam(context);
  if (!isValidSessionToken(token)) {
    return jsonResponse({ ok: false, error: 'INVALID_TOKEN' }, 400);
  }

  const body = await readJsonBody(context.request);
  const eventName = cleanString(body.eventName, 50) as QuizEventName;
  if (!ALLOWED_EVENTS.has(eventName)) {
    return jsonResponse({ ok: false, error: 'INVALID_EVENT' }, 400);
  }

  const rawDuration =
    typeof body.durationMs === 'number' && Number.isFinite(body.durationMs)
      ? Math.max(0, Math.min(3600000, Math.round(body.durationMs)))
      : null;

  let safeMetadata: Record<string, unknown> = {};
  if (body.metadata && typeof body.metadata === 'object' && !Array.isArray(body.metadata)) {
    if (JSON.stringify(body.metadata).length <= 4096) {
      safeMetadata = body.metadata as Record<string, unknown>;
    }
  }

  const questionIdRaw = cleanString(body.questionId, 80);
  const validQuestionId =
    questionIdRaw && QUIZ_QUESTIONS.some((q) => q.id === questionIdRaw) ? questionIdRaw : null;

  const sb = getSupabaseAdmin(context.env);
  const assessment = sb ? await loadAssessmentByToken(sb, token) : null;

  const ev = {
    id: crypto.randomUUID(),
    assessmentId: assessment?.id || null,
    sessionToken: token,
    eventName,
    questionId: validQuestionId,
    requestedLang: assessment?.requestedLang || null,
    servedLang: assessment?.servedLang || null,
    durationMs: rawDuration,
    metadata: safeMetadata,
    createdAt: new Date().toISOString(),
  };

  if (sb) {
    const tasks: Array<PromiseLike<unknown>> = [
      sb.from('events').insert({
        assessment_id: assessment?.id || null,
        event_name: eventName,
        question_id: validQuestionId,
        requested_lang: assessment?.requestedLang || null,
        served_lang: assessment?.servedLang || null,
        duration_ms: rawDuration,
        metadata: safeMetadata,
      }),
    ];
    if (assessment && eventName === 'diagnostic_booking_clicked') {
      tasks.push(
        sb.from('leads').update({ booking_clicked: true }).eq('assessment_id', assessment.id)
      );
    }
    context.waitUntil(Promise.all(tasks));
  }

  return jsonResponse({ ok: true, event: ev }, 201);
}
