// Z28: earned levels per topic from marked work, and the unannounced check on a strong topic.
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { bootEnv, makeClient } from './harness';
import type { Env } from '../src/env';

let env: Env;
let dispose: () => Promise<void>;
const D = 86_400_000;
const T0 = Date.UTC(2027, 0, 10, 9);
let now = T0;

beforeAll(async () => {
  ({ env, dispose } = await bootEnv({ seed: true }));
});
afterAll(() => dispose());

const quad = (r: any) => r.json.topics.find((t: any) => t.topicId === 'c3-quadratic');

describe('earned levels', () => {
  it('is closed while off, then rises only with unaided full marks on different questions and days', async () => {
    const c = makeClient(env, { now: () => now });
    expect((await c.call('GET', '/api/levels')).json.code).toBe('module_off');
    await env.DB.prepare("INSERT INTO feature_switch (key, is_on, updated_at, updated_by) VALUES ('module:levels', 1, 0, 'test') ON CONFLICT (key) DO UPDATE SET is_on = 1").run();
    const first = await c.call('GET', '/api/levels');
    expect(first.status, JSON.stringify(first.json)).toBe(200);
    expect(quad(first)).toMatchObject({ level: 0, levelName: 'لم تبدأ' });

    await c.call('POST', '/api/questions/s-010/hints', { rung: 1 });
    expect(quad(await c.call('GET', '/api/levels')).level).toBe(1); // opening help is not marked work

    await c.call('POST', '/api/attempts', { questionId: 's-009', score: 5, source: 'self' });
    expect(quad(await c.call('GET', '/api/levels')).level).toBe(3);

    now = T0 + D;
    await c.call('POST', '/api/attempts', { questionId: 's-011', score: 5, source: 'self' }); // difficulty 3
    expect(quad(await c.call('GET', '/api/levels'))).toMatchObject({ level: 4, levelName: 'تحلّ وحدك' });

    now = T0 + 9 * D; // a week later, but with a hint opened first: not unprompted recall
    await c.call('POST', '/api/attempts', { questionId: 's-010', score: 6, source: 'self' });
    expect(quad(await c.call('GET', '/api/levels')).level).toBe(4);

    now = T0 + 20 * D; // left alone for 11 days: one question comes back, unannounced
    const r = await c.call('GET', '/api/levels');
    expect(r.json.check).toMatchObject({ topicId: 'c3-quadratic' });

    await c.call('POST', '/api/attempts', { questionId: 's-009', score: 5, source: 'self' });
    expect(quad(await c.call('GET', '/api/levels')).level).toBe(5); // hard question + unaided recall 19 days on

    await c.call('POST', '/api/attempts', { questionId: 's-011', score: 2, source: 'self' });
    expect(quad(await c.call('GET', '/api/levels')).level).toBe(3); // a failed review lowers it
  });
});
