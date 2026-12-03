import { createApp } from './app';
import type { Env } from './env';
import { sweep } from './lib/ratelimit';

const app = createApp();

export default {
  fetch: app.fetch,
  async scheduled(_event: ScheduledController, env: Env, ctx: ExecutionContext) {
    ctx.waitUntil(sweep(env.DB, Date.now()));
  },
} satisfies ExportedHandler<Env>;
