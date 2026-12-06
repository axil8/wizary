// Test harness: a real local D1 and R2 (workerd via wrangler's getPlatformProxy),
// fresh per test file, with every migration applied.
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { getPlatformProxy } from 'wrangler';
import { createApp, type AppDeps } from '../src/app';
import type { Env } from '../src/env';

const root = join(import.meta.dirname, '..');

export function splitSql(sql: string): string[] {
  const noComments = sql
    .split('\n')
    .map((l) => l.replace(/--.*$/, ''))
    .join('\n');
  return noComments
    .split(/;\s*(?:\n|$)/)
    .map((s) => s.trim())
    .filter((s) => s && !/^PRAGMA/i.test(s));
}

export async function applySqlFile(db: D1Database, path: string) {
  const stmts = splitSql(readFileSync(path, 'utf8'));
  for (let i = 0; i < stmts.length; i += 50) {
    await db.batch(stmts.slice(i, i + 50).map((s) => db.prepare(s)));
  }
}

export async function bootEnv(opts: { seed?: boolean } = {}) {
  const proxy = await getPlatformProxy<Env>({ configPath: join(root, 'wrangler.jsonc'), persist: false, remoteBindings: false });
  const env = proxy.env as Env;
  const dir = join(root, 'migrations');
  for (const f of readdirSync(dir).filter((f) => f.endsWith('.sql')).sort()) await applySqlFile(env.DB, join(dir, f));
  if (opts.seed) await applySqlFile(env.DB, join(root, 'seed', 'seed.sql'));
  return { env: { ...env, SHOW_SAMPLES: '1', AI_MODE: 'mock', ALLOW_DEV_SECRETS: '1' } as Env, dispose: () => proxy.dispose() };
}

/** A tiny client that keeps cookies like a browser would. */
export function makeClient(env: Env, deps: AppDeps = {}, ip = '203.0.113.7') {
  const app = createApp(deps);
  const jar = new Map<string, string>();
  async function call(method: string, path: string, body?: unknown, headers: Record<string, string> = {}) {
    const h = new Headers(headers);
    h.set('cf-connecting-ip', ip);
    if (jar.size) h.set('cookie', [...jar].map(([k, v]) => `${k}=${v}`).join('; '));
    let payload: BodyInit | undefined;
    if (body instanceof Uint8Array) payload = body;
    else if (body !== undefined) { payload = JSON.stringify(body); h.set('content-type', 'application/json'); }
    const res = await app.request(`http://localhost${path}`, { method, headers: h, body: payload }, env);
    for (const sc of res.headers.getSetCookie()) {
      const [pair] = sc.split(';');
      const [k, ...rest] = pair!.split('=');
      const val = rest.join('=');
      if (/Max-Age=0/i.test(sc) || val === '') jar.delete(k!.trim());
      else jar.set(k!.trim(), val);
    }
    const text = await res.text();
    let json: any = null;
    try { json = JSON.parse(text); } catch { /* not json */ }
    return { status: res.status, json, headers: res.headers };
  }
  return { call, jar, app };
}
