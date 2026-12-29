import { jsonResponse, type CfContext, type CfEnv } from '../functions/_lib/cfQuiz';
import { onRequestGet as healthGet } from '../functions/api/health';
import { onRequestPost as analyticsPost } from '../functions/api/analytics';
import { onRequestPost as bookingsPost } from '../functions/api/bookings';
import { onRequestPost as scorecardsPost } from '../functions/api/scorecards';
import { onRequestPost as authLoginPost } from '../functions/api/auth/login';
import { onRequestPost as authRegisterPost } from '../functions/api/auth/register';
import { onRequestGet as authMeGet } from '../functions/api/auth/me';
import { onRequestGet as quizBootstrapGet } from '../functions/api/quiz/bootstrap';
import { onRequestPost as quizSessionsPost } from '../functions/api/quiz/sessions/index';
import { onRequestGet as quizSessionGet } from '../functions/api/quiz/sessions/[token]/index';
import { onRequestPatch as quizSessionProfilePatch } from '../functions/api/quiz/sessions/[token]/profile';
import { onRequestPost as quizSessionAnswersPost } from '../functions/api/quiz/sessions/[token]/answers';
import { onRequestPost as quizSessionLeadPost } from '../functions/api/quiz/sessions/[token]/lead';
import { onRequestPost as quizSessionScorePost } from '../functions/api/quiz/sessions/[token]/score';
import { onRequestPost as quizSessionStage2Post } from '../functions/api/quiz/sessions/[token]/stage2';
import { onRequestPost as quizSessionEventsPost } from '../functions/api/quiz/sessions/[token]/events';
import { onRequestPost as quizSessionClaimPost } from '../functions/api/quiz/sessions/[token]/claim';

interface AssetsBinding {
  fetch(request: Request): Promise<Response>;
}

interface WorkerEnv extends CfEnv {
  ASSETS: AssetsBinding;
}

interface WorkerExecutionContext {
  waitUntil(promise: Promise<unknown>): void;
}

function makeContext(
  request: Request,
  env: WorkerEnv,
  ctx: WorkerExecutionContext,
  params: Record<string, string> = {}
): CfContext {
  return {
    request,
    env,
    params,
    waitUntil: (promise) => ctx.waitUntil(promise),
  };
}

export default {
  async fetch(
    request: Request,
    env: WorkerEnv,
    ctx: WorkerExecutionContext
  ): Promise<Response> {
    const url = new URL(request.url);
    const pathname = url.pathname.replace(/\/+$/, '') || '/';
    const method = request.method.toUpperCase();

    if (pathname.startsWith('/api/')) {
      try {
        if (pathname === '/api/health' && method === 'GET') {
          return await healthGet(makeContext(request, env, ctx));
        }
        if (pathname === '/api/analytics' && method === 'POST') {
          return await analyticsPost(makeContext(request, env, ctx));
        }
        if (pathname === '/api/bookings' && method === 'POST') {
          return await bookingsPost(makeContext(request, env, ctx));
        }
        if (pathname === '/api/scorecards' && method === 'POST') {
          return await scorecardsPost(makeContext(request, env, ctx));
        }
        if (pathname === '/api/auth/login' && method === 'POST') {
          return await authLoginPost(makeContext(request, env, ctx));
        }
        if (pathname === '/api/auth/register' && method === 'POST') {
          return await authRegisterPost(makeContext(request, env, ctx));
        }
        if (pathname === '/api/auth/me' && method === 'GET') {
          return await authMeGet(makeContext(request, env, ctx));
        }
        if (pathname === '/api/quiz/bootstrap' && method === 'GET') {
          return await quizBootstrapGet(makeContext(request, env, ctx));
        }
        if (pathname === '/api/quiz/sessions' && method === 'POST') {
          return await quizSessionsPost(makeContext(request, env, ctx));
        }

        const sessionMatch = pathname.match(/^\/api\/quiz\/sessions\/([^/]+)(?:\/([^/]+))?$/);
        if (sessionMatch) {
          const token = decodeURIComponent(sessionMatch[1]);
          const action = sessionMatch[2] || '';
          const c = makeContext(request, env, ctx, { token });

          if (!action && method === 'GET') return await quizSessionGet(c);
          if (action === 'profile' && method === 'PATCH') return await quizSessionProfilePatch(c);
          if (action === 'answers' && method === 'POST') return await quizSessionAnswersPost(c);
          if (action === 'lead' && method === 'POST') return await quizSessionLeadPost(c);
          if (action === 'score' && method === 'POST') return await quizSessionScorePost(c);
          if (action === 'stage2' && method === 'POST') return await quizSessionStage2Post(c);
          if (action === 'events' && method === 'POST') return await quizSessionEventsPost(c);
          if (action === 'claim' && method === 'POST') return await quizSessionClaimPost(c);
        }

        return jsonResponse({ ok: false, error: 'NOT_FOUND' }, 404);
      } catch {
        return jsonResponse({ ok: false, error: 'INTERNAL_ERROR' }, 500);
      }
    }

    return env.ASSETS.fetch(request);
  },
};
