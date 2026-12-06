// Z28: guiding questions ("سؤال يقرّبك"): stored multiple-choice questions asked after a wrong step.
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { bootEnv, makeClient } from './harness';
import type { Env } from '../src/env';
import { givenAwayStep } from '../src/ai/socratic';
// @ts-expect-error the seed is plain JavaScript, read here only to check its guiding questions
import { probes, questions } from '../seed/content.mjs';

let env: Env;
let dispose: () => Promise<void>;

beforeAll(async () => {
  ({ env, dispose } = await bootEnv({ seed: true }));
});
afterAll(() => dispose());

describe('guiding questions', () => {
  it('are closed while the module is off (its default) and served in step order when on', async () => {
    const c = makeClient(env);
    expect((await c.call('GET', '/api/probes/s-003')).json.code).toBe('module_off');
    await env.DB.prepare("INSERT INTO feature_switch (key, is_on, updated_at, updated_by) VALUES ('module:guided', 1, 0, 'test') ON CONFLICT (key) DO UPDATE SET is_on = 1").run();
    const r = await c.call('GET', '/api/probes/s-003');
    expect(r.status).toBe(200);
    expect(r.json.probes.map((p: any) => [p.step, p.sort])).toEqual([[2, 1], [3, 1], [3, 2]]);
    expect(r.json.probes[1]).toMatchObject({ options: ['$-2 < -3$', '$-2 > -3$'], correct: 1 });
    expect((await c.call('GET', '/api/probes/s-002')).json.probes).toEqual([]);
    expect((await c.call('GET', '/api/probes/nope')).status).toBe(404);
  });

  it('the database refuses a third question on a step, a bad right option and too few options', async () => {
    const ins = (sort: number, opts: string, correct: number) =>
      env.DB.prepare("INSERT INTO step_probe (question_id, step_ord, sort, ask_md, options_json, correct, after_md) VALUES ('s-002', 1, ?1, 'س', ?2, ?3, 'لأن')").bind(sort, opts, correct).run();
    await expect(ins(3, '["a","b"]', 0)).rejects.toThrow();
    await expect(ins(1, '["a","b"]', 2)).rejects.toThrow();
    await expect(ins(1, '["a"]', 0)).rejects.toThrow();
    await expect(ins(1, 'not json', 0)).rejects.toThrow();
  });

  it('the seed questions explain the idea and never state the step they lead to', () => {
    for (const [id, list] of Object.entries(probes as Record<string, [number, string, string[], number, string][]>)) {
      const q = (questions as any[]).find((x) => x[0] === id)!;
      const steps = (q[5] as [string, number][]).map(([textMd, marks], i) => ({ order: i + 1, textMd, marks }));
      for (const [ord, ask, , , after] of list) {
        const step = steps.filter((s) => s.order === ord);
        expect(givenAwayStep(ask, step, [q[3]]), `${id} step ${ord} ask`).toBeNull();
        expect(givenAwayStep(after, step, [q[3]]), `${id} step ${ord} after`).toBeNull();
      }
    }
  });
});
