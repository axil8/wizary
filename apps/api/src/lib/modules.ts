// Module switches on the server (ZF). One middleware closes every API path of a switched-off module with a
// 404; the web app reads GET /api/modules and hides the module's screens and links.
import type { Context, Next } from 'hono';
import { MODULE_IDS, MODULES, moduleKey, type ModuleId, type ModuleState } from '@wizary/shared';
import type { AppEnv } from '../app';
import type { Env } from '../env';

/**
 * Which API paths (and public pages) each module owns. A path not listed here is core and always on:
 * health, exams, PIN and session, data delete, the wayl webhook (payments already made must land), admin.
 */
export const MODULE_ROUTES: Record<ModuleId, RegExp[]> = {
  bank: [/^\/api\/topics$/, /^\/api\/questions(\/.*)?$/, /^\/api\/attempts$/],
  self_check: [/^\/api\/check(\/.*)?$/],
  similar: [/^\/api\/similar(\/.*)?$/],
  progress: [/^\/api\/progress$/],
  notebook: [/^\/api\/mistakes$/],
  mock: [/^\/api\/mock(\/.*)?$/],
  map: [/^\/api\/map(\/.*)?$/],
  report: [/^\/api\/report$/],
  public_pages: [/^\/papers(\/.*)?$/, /^\/solution(\/.*)?$/, /^\/sitemap\.xml$/],
  teacher_packs: [/^\/api\/packs$/, /^\/api\/teacher(\/.*)?$/],
  passes: [/^\/api\/passes$/, /^\/api\/pass(\/.*)?$/],
  photo_marking: [/^\/api\/uploads(\/.*)?$/, /^\/api\/mark$/, /^\/api\/img(\/.*)?$/],
  tutor: [/^\/api\/tutor$/],
  guided: [/^\/api\/probes\/[^/]+$/],
  levels: [/^\/api\/levels$/],
  weekly_paper: [/^\/api\/offline\/pack$/, /^\/api\/paper(\/.*)?$/],
  family: [/^\/api\/family(\/.*)?$/],
  companion: [/^\/api\/companion$/],
  admission: [/^\/api\/admission$/],
  exam_history: [/^\/api\/history(\/.*)?$/],
  share_cards: [/^\/api\/share(\/.*)?$/],
  referral: [/^\/api\/referral(\/.*)?$/],
  exam_season: [/^\/api\/season(\/.*)?$/],
  learn: [/^\/api\/learn(\/.*)?$/],
  daily_cards: [/^\/api\/cards$/],
};

export function moduleForPath(path: string): ModuleId | null {
  for (const id of MODULE_IDS) if (MODULE_ROUTES[id].some((r) => r.test(path))) return id;
  return null;
}

/** The paid modules also need their server setting, so a switch alone never starts AI spending. */
export function envAllows(env: Env, id: ModuleId): boolean {
  const need = MODULES[id].needsEnv;
  return !need || env[need] === '1';
}

/** Zaid's stored switches, falling back to each module's default. */
export async function loadSwitches(db: D1Database): Promise<Map<string, boolean>> {
  const { results } = await db.prepare('SELECT key, is_on FROM feature_switch').all<{ key: string; is_on: number }>();
  return new Map(results.map((r) => [r.key, r.is_on === 1]));
}

export async function isModuleOn(env: Env, id: ModuleId): Promise<boolean> {
  if (!envAllows(env, id)) return false;
  const row = await env.DB.prepare('SELECT is_on FROM feature_switch WHERE key = ?1').bind(moduleKey(id)).first<{ is_on: number }>();
  return row ? row.is_on === 1 : MODULES[id].defaultOn;
}

export async function moduleState(env: Env): Promise<ModuleState> {
  const sw = await loadSwitches(env.DB);
  const modules = Object.fromEntries(
    MODULE_IDS.map((id) => [id, envAllows(env, id) && (sw.get(moduleKey(id)) ?? MODULES[id].defaultOn)]),
  ) as Record<ModuleId, boolean>;
  const { results } = await env.DB.prepare('SELECT stage, live FROM grade').all<{ stage: number; live: number }>();
  const stages = Object.fromEntries(results.map((g) => [String(g.stage), g.live === 1]));
  return { modules, stages };
}

/** Middleware: a path owned by a switched-off module answers 404 before any route runs. One row read. */
export async function moduleGate(c: Context<AppEnv>, next: Next) {
  const id = moduleForPath(c.req.path);
  if (id && !(await isModuleOn(c.env, id))) {
    if (c.req.path.startsWith('/api/')) return c.json({ error: 'not found', code: 'module_off' }, 404);
    return c.text('Not found', 404, { 'cache-control': 'no-store' });
  }
  await next();
}
