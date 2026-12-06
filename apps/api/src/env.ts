export interface Env {
  DB: D1Database;
  UPLOADS: R2Bucket;
  ASSETS?: Fetcher;
  SHOW_SAMPLES?: string;
  AI_MODE?: string;
  /** '1' turns on the paid photo-marking path (/api/uploads, /api/mark, /api/img). Off by default: the free self-check is the marking. */
  PHOTO_MARKING?: string;
  /** "1" turns the live AI tutor (POST /api/tutor) on. Off by default: the stored hint ladder replaces it. */
  TUTOR_LIVE?: string;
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
  /** Weekly paper and offline pack module (Z13): "0" turns it off; unset or anything else leaves it on. */
  MODULE_WEEKLY_PAPER?: string;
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
