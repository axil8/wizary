export interface Env {
  DB: D1Database;
  UPLOADS: R2Bucket;
  ASSETS?: Fetcher;
  SHOW_SAMPLES?: string;
  AI_MODE?: string;
  /** Public origin Claude can fetch images from (production only). Without it images go inline. */
  PUBLIC_ORIGIN?: string;
  /** Local dev only (.dev.vars): extra origins allowed to write, e.g. the Vite dev server. Never set in production. */
  DEV_ORIGINS?: string;
  PIN_PEPPER?: string;
  URL_SIGNING_KEY?: string;
  ADMIN_TOKEN?: string;
  ANTHROPIC_API_KEY?: string;
  TURNSTILE_SECRET?: string;
  WAYL_WEBHOOK_SECRET?: string;
}

/** Dev fallbacks so `npm run dev` works without secrets. Production must set real ones (checked in `requireSecret`). */
const DEV_FALLBACK = 'wizary-dev-only-not-a-secret';

export function secret(env: Env, name: 'PIN_PEPPER' | 'URL_SIGNING_KEY'): string {
  return env[name] ?? DEV_FALLBACK;
}
