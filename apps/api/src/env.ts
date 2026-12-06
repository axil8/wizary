export interface Env {
  DB: D1Database;
  UPLOADS: R2Bucket;
  /** Workers AI (free tier: 10,000 neurons a day, then it stops; never billed on the free plan). Used by photo reading and the tutor. */
  AI?: import('./ai/workers').WorkersAi;
  /** Photo reading engine: unset = the cheap Workers AI model (Z25); "claude" = Claude Sonnet (about 50× the price). */
  PHOTO_ENGINE?: string;
  ASSETS?: Fetcher;
  SHOW_SAMPLES?: string;
  AI_MODE?: string;
  /** '1' turns on the paid photo-marking path (/api/uploads, /api/mark, /api/img). Off by default: the free self-check is the marking. */
  PHOTO_MARKING?: string;
  /** "1" turns the live Socratic tutor (POST /api/tutor) on. Off by default: the stored hint ladder replaces it. */
  TUTOR_LIVE?: string;
  /** Tutor engine: unset = the cheap Workers AI model (Z28); "claude" = Claude Haiku. */
  TUTOR_ENGINE?: string;
  /** Public origin Claude can fetch images from (production only). Without it images go inline. */
  PUBLIC_ORIGIN?: string;
  /** Local dev only (.dev.vars): extra origins allowed to write, e.g. the Vite dev server. Never set in production. */
  DEV_ORIGINS?: string;
  /** Local dev and tests only: allow the public dev fallback for PIN_PEPPER / URL_SIGNING_KEY. Never set in production. */
  ALLOW_DEV_SECRETS?: string;
  PIN_PEPPER?: string;
  URL_SIGNING_KEY?: string;
  ADMIN_TOKEN?: string;
  ANTHROPIC_API_KEY?: string;
  TURNSTILE_SECRET?: string;
  WAYL_WEBHOOK_SECRET?: string;
  /** wayl API key for creating payment links. Unset: student passes show "not open yet" and no link is made. */
  WAYL_API_KEY?: string;
}

/** Dev fallback so `npm run dev` and tests work without secrets. Only used when ALLOW_DEV_SECRETS=1 (.dev.vars, tests). */
const DEV_FALLBACK = 'wizary-dev-only-not-a-secret';

export class MissingSecret extends Error {}

export function secret(env: Env, name: 'PIN_PEPPER' | 'URL_SIGNING_KEY'): string {
  const v = env[name];
  if (v && v.length >= 16) return v;
  if (env.ALLOW_DEV_SECRETS === '1') return DEV_FALLBACK;
  // A deployed Worker without real secrets must fail closed, never hash PINs with a public value.
  throw new MissingSecret(name);
}
