import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { bootEnv, makeClient } from './harness';
import type { Env } from '../src/env';

let env: Env;
let dispose: () => Promise<void>;
beforeAll(async () => ({ env, dispose } = await bootEnv()));
afterAll(() => dispose());

describe('skeleton', () => {
  it('answers health with security headers and no-store', async () => {
    const { call } = makeClient(env);
    const r = await call('GET', '/api/health');
    expect(r.status).toBe(200);
    expect(r.json.ok).toBe(true);
    expect(r.headers.get('x-content-type-options')).toBe('nosniff');
    expect(r.headers.get('cache-control')).toBe('no-store');
  });

  it('refuses cross-origin writes', async () => {
    const { call } = makeClient(env);
    const r = await call('POST', '/api/health', {}, { origin: 'https://evil.example' });
    expect(r.status).toBe(403);
    expect(r.json.code).toBe('bad_origin');
  });

  it('fails closed without real secrets outside dev', async () => {
    const prod = makeClient({ ...env, ALLOW_DEV_SECRETS: undefined, PIN_PEPPER: undefined });
    const r = await prod.call('POST', '/api/pin/redeem', { pin: 'ABCDE-12345' });
    expect(r.status).toBe(503);
    expect(r.json.code).toBe('not_configured');
    const ok = makeClient({ ...env, ALLOW_DEV_SECRETS: undefined, PIN_PEPPER: 'a-real-secret-of-32-characters!!', URL_SIGNING_KEY: 'another-real-secret-32-characters' });
    expect((await ok.call('POST', '/api/pin/redeem', { pin: 'ABCDE-12345' })).status).toBe(404);
  });

  it('has the schema applied on a real local D1', async () => {
    const row = await env.DB.prepare("SELECT COUNT(*) AS n FROM sqlite_master WHERE type='table' AND name='question'").first<{ n: number }>();
    expect(row?.n).toBe(1);
  });

  it('rejects an approved sample question at the database level', async () => {
    await env.DB.prepare("INSERT INTO topic VALUES ('t1', 'g9-math', 1, 'c', 't', 1)").run();
    const bad = env.DB.prepare(
      "INSERT INTO question (id, topic_id, text_md, marks, difficulty, status, source_kind, created_at, updated_at) VALUES ('x', 't1', 'q', 5, 1, 'approved', 'sample', 0, 0)",
    ).run();
    await expect(bad).rejects.toThrow();
  });
});
