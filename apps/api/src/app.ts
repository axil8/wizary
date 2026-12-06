import { Hono } from 'hono';
import { secureHeaders } from 'hono/secure-headers';
import type { Env } from './env';
import { MissingSecret } from './env';
import { HttpError, errorResponse } from './lib/http';
import type { TurnstileVerifier } from './lib/turnstile';
import { verifyTurnstile } from './lib/turnstile';
import type { AiClient } from './ai/client';
import { pickAiClient } from './ai/pick';
import { bank } from './routes/bank';
import { check } from './routes/check';
import { access } from './routes/access';
import { admin } from './routes/admin';
import { marking } from './routes/marking';
import { map } from './routes/map';
import { practice } from './routes/practice';
import { levels } from './routes/levels';
import { learn } from './routes/learn';
import { companion } from './routes/companion';
import { teacher } from './routes/teacher';
import { publicPages } from './routes/public';
import { passes } from './routes/passes';
import { catalog } from './routes/catalog';
import { paper } from './routes/paper';
import { admission } from './routes/admission';
import { family } from './routes/family';
import { history } from './routes/history';
import { share } from './routes/share';
import { season } from './routes/season';
import { noWayl, type WaylClient } from './lib/wayl';
import { moduleGate, moduleState } from './lib/modules';

export interface AppDeps {
  /** Clock, injectable for tests. */
  now?: () => number;
  /** AI client factory, injectable for tests. Defaults to mock unless ANTHROPIC_API_KEY is set. */
  ai?: (env: Env) => AiClient;
  turnstile?: TurnstileVerifier;
  /** wayl client factory, injectable for tests. Defaults to "not configured". */
  wayl?: (env: Env) => WaylClient;
}

export type AppEnv = {
  Bindings: Env;
  Variables: { now: number; ai: () => AiClient; turnstile: TurnstileVerifier; wayl: (env: Env) => WaylClient };
};

export function createApp(deps: AppDeps = {}) {
  const app = new Hono<AppEnv>();

  app.use(
    '/api/*',
    secureHeaders({
      referrerPolicy: 'no-referrer',
      xFrameOptions: 'DENY',
      permissionsPolicy: { camera: ['self'] },
    }),
  );

  app.use('/api/*', async (c, next) => {
    c.set('now', deps.now ? deps.now() : Date.now());
    let client: AiClient | undefined;
    c.set('ai', () => (client ??= (deps.ai ?? pickAiClient)(c.env)));
    c.set('turnstile', deps.turnstile ?? verifyTurnstile);
    c.set('wayl', deps.wayl ?? (() => noWayl));
    c.header('Cache-Control', 'no-store');
    // CSRF: browsers always send Origin on cross-site writes; refuse any that is not ours.
    // Server-to-server calls (the wayl webhook) send no Origin and are checked by signature instead.
    if (c.req.method !== 'GET' && c.req.method !== 'HEAD') {
      const origin = c.req.header('origin');
      const allowed = [new URL(c.req.url).origin, ...(c.env.DEV_ORIGINS?.split(',').map((s) => s.trim()) ?? [])];
      if (origin && !allowed.includes(origin)) {
        return c.json({ error: 'cross-origin request refused', code: 'bad_origin' }, 403);
      }
    }
    await next();
  });

  // Module switches (ZF): a path owned by a switched-off module answers 404 here, before its route.
  // The live AI tutor and photo marking are modules that also need TUTOR_LIVE / PHOTO_MARKING = "1".
  app.use('*', moduleGate);

  app.get('/api/health', (c) => c.json({ ok: true, service: 'wizary', time: c.get('now') }));
  // What the web app may show: every module's effective state and the stage switches. No caching, so a
  // switch shows on the next screen load.
  app.get('/api/modules', async (c) => c.json(await moduleState(c.env)));

  app.route('/api', bank);
  app.route('/api', access);
  app.route('/api', check);
  app.route('/api', marking);
  app.route('/api', map);
  app.route('/api', practice);
  app.route('/api', levels);
  app.route('/api', learn);
  app.route('/api', companion);
  app.route('/api', teacher);
  app.route('/api', passes);
  app.route('/api', catalog);
  // Weekly paper and offline pack (Z13), module weekly_paper.
  app.route('/api', paper);
  app.route('/api', admission);
  // Family card (Z21), module family: the student's share link and the parent's weekly card.
  app.route('/api', family);
  // Exam history by year and round (Z16), module exam_history.
  app.route('/api', history);
  // Share cards and referral codes (Z26), modules share_cards and referral.
  app.route('/api', share);
  app.route('/api', season);
  app.route('/api/admin', admin);
  // Public question pages, sitemap and robots.txt (server-rendered HTML, approved past-paper questions only).
  app.route('/', publicPages);

  app.notFound((c) => c.json({ error: 'not found', code: 'not_found' }, 404));
  app.onError((err, c) => {
    if (err instanceof HttpError) return errorResponse(c, err);
    if (err instanceof MissingSecret) {
      console.error('missing secret', err.message);
      return c.json({ error: 'service not configured', code: 'not_configured' }, 503);
    }
    console.error('unhandled', err);
    return c.json({ error: 'internal error', code: 'internal' }, 500);
  });

  return app;
}

export type App = ReturnType<typeof createApp>;
