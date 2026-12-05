// Z3, the learning loop: hint ladder one rung at a time, the worked solution locked until an attempt or the
// last rung, stored "why this step loses marks" notes, help only for bank questions, and no model calls.
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { bootEnv, makeClient } from './harness';
import type { Env } from '../src/env';
import type { AiClient } from '../src/ai/client';

let env: Env;
let dispose: () => Promise<void>;
const NOW = Date.UTC(2027, 2, 1, 10);
let ipSeq = 0;
const ip = () => `198.51.100.${++ipSeq}`;

/** An AI client that counts calls and fails the test if anything reaches it. */
let modelCalls = 0;
const noModel: AiClient = {
  engine: 'must-not-be-called',
  mark: async () => { modelCalls++; throw new Error('model called on the help path'); },
  tutor: async () => { modelCalls++; throw new Error('model called on the help path'); },
};
const client = () => makeClient(env, { now: () => NOW, ai: () => noModel }, ip());

beforeAll(async () => ({ env, dispose } = await bootEnv({ seed: true })));
afterAll(() => dispose());

describe('hint ladder', () => {
  it('every seeded question has a full three-rung ladder in order nudge, goal, step', async () => {
    const { results } = await env.DB.prepare(
      "SELECT q.id, GROUP_CONCAT(h.kind, ',') AS kinds FROM question q JOIN (SELECT * FROM hint_rung ORDER BY rung) h ON h.question_id = q.id GROUP BY q.id",
    ).all<{ id: string; kinds: string }>();
    expect(results).toHaveLength(46); // 22 samples + 24 similar-question variants (Z7)
    for (const r of results) expect(r.kinds, r.id).toBe('nudge,goal,step');
  });

  it('serves rungs one at a time and refuses a skipped rung', async () => {
    const c = client();
    const start = await c.call('GET', '/api/questions/s-003');
    expect(start.json.question.help).toMatchObject({ rungTotal: 3, rungs: [], solutionUnlocked: false, unlockedBy: null });

    // Jumping straight to rung 2 or 3 is refused, and nothing is revealed.
    for (const rung of [2, 3]) {
      const r = await c.call('POST', '/api/questions/s-003/hints', { rung });
      expect(r.status).toBe(409);
      expect(r.json.code).toBe('hint_out_of_order');
    }
    expect((await c.call('GET', '/api/questions/s-003')).json.question.help.rungs).toEqual([]);

    const one = await c.call('POST', '/api/questions/s-003/hints', { rung: 1 });
    expect(one.status).toBe(200);
    expect(one.json.question.help.rungs.map((r: any) => r.kind)).toEqual(['nudge']);
    expect(one.json.question.steps).toEqual([]);

    // Repeating rung 1 or skipping to 3 is still refused.
    expect((await c.call('POST', '/api/questions/s-003/hints', { rung: 1 })).status).toBe(409);
    expect((await c.call('POST', '/api/questions/s-003/hints', { rung: 3 })).status).toBe(409);

    const two = await c.call('POST', '/api/questions/s-003/hints', { rung: 2 });
    expect(two.json.question.help.rungs.map((r: any) => r.rung)).toEqual([1, 2]);
    expect(two.json.question.help.solutionUnlocked).toBe(false);
    expect(two.json.question.steps).toEqual([]);
  });

  it('refuses malformed rungs', async () => {
    const c = client();
    for (const body of [{ rung: 0 }, { rung: 4 }, { rung: 1.5 }, {}, { rung: '1' }]) {
      expect((await c.call('POST', '/api/questions/s-001/hints', body)).status, JSON.stringify(body)).toBe(400);
    }
  });

  it('each caller has their own ladder', async () => {
    const a = client();
    const b = client();
    await a.call('POST', '/api/questions/s-005/hints', { rung: 1 });
    expect((await b.call('GET', '/api/questions/s-005')).json.question.help.rungs).toEqual([]);
    expect((await b.call('POST', '/api/questions/s-005/hints', { rung: 2 })).status).toBe(409);
  });
});

describe('worked solution lock', () => {
  it('stays locked until the last rung, then unlocks with the mistake notes', async () => {
    const c = client();
    const locked = await c.call('GET', '/api/questions/s-010');
    expect(locked.json.question.steps).toEqual([]);
    expect(locked.json.question.hintMd).toBeNull();
    expect(locked.json.question.stepCount).toBe(5);
    await c.call('POST', '/api/questions/s-010/hints', { rung: 1 });
    const two = await c.call('POST', '/api/questions/s-010/hints', { rung: 2 });
    expect(two.json.question.steps).toEqual([]);
    const three = await c.call('POST', '/api/questions/s-010/hints', { rung: 3 });
    expect(three.json.question.help).toMatchObject({ solutionUnlocked: true, unlockedBy: 'ladder' });
    expect(three.json.question.steps).toHaveLength(5);
    const step2 = three.json.question.steps.find((s: any) => s.order === 2);
    expect(step2.mistakes.length).toBeGreaterThan(0);
    expect(step2.mistakes[0].whyMd.length).toBeGreaterThan(10);
    // Stays unlocked on the next visit.
    expect((await c.call('GET', '/api/questions/s-010')).json.question.steps).toHaveLength(5);
  });

  it('unlocks after the student says they tried, with no hints opened', async () => {
    const c = client();
    const r = await c.call('POST', '/api/questions/s-012/attempted');
    expect(r.status).toBe(200);
    expect(r.json.question.help).toMatchObject({ solutionUnlocked: true, unlockedBy: 'attempt', rungs: [] });
    expect(r.json.question.steps.length).toBeGreaterThan(0);
  });

  it('unlocks after any recorded attempt (self-check, mock or marking)', async () => {
    const c = client();
    expect((await c.call('GET', '/api/questions/s-013')).json.question.steps).toEqual([]);
    expect((await c.call('POST', '/api/attempts', { questionId: 's-013', score: 2, source: 'self' })).status).toBe(200);
    const r = await c.call('GET', '/api/questions/s-013');
    expect(r.json.question.help.unlockedBy).toBe('attempt');
    expect(r.json.question.steps).toHaveLength(3);
  });

  it('the hint ladder never contains the full solution ahead of the lock', async () => {
    // Rung 3 writes out only the next step: it must not equal the final step of the solution.
    const { results } = await env.DB.prepare(
      `SELECT h.question_id, h.text_md AS rung, s.text_md AS last FROM hint_rung h
         JOIN solution_step s ON s.question_id = h.question_id
        WHERE h.rung = 3 AND s.ord = (SELECT MAX(ord) FROM solution_step WHERE question_id = h.question_id)`,
    ).all<{ question_id: string; rung: string; last: string }>();
    expect(results).toHaveLength(46); // 22 samples + 24 similar-question variants (Z7)
    for (const r of results) expect(r.rung, r.question_id).not.toBe(r.last);
  });
});

describe('mistake notes', () => {
  it('every seeded question has at least one note, each on a real step', async () => {
    const { results } = await env.DB.prepare(
      'SELECT q.id, COUNT(m.step_ord) AS n FROM question q LEFT JOIN step_mistake m ON m.question_id = q.id GROUP BY q.id',
    ).all<{ id: string; n: number }>();
    for (const r of results) expect(r.n, r.id).toBeGreaterThan(0);
    // The composite foreign key refuses a note on a step that does not exist.
    await expect(
      env.DB.prepare("INSERT INTO step_mistake (question_id, step_ord, sort, mistake_md, why_md) VALUES ('s-001', 99, 1, 'x', 'y')").run(),
    ).rejects.toThrow();
  });

  it('the database refuses a rung whose kind does not match its number', async () => {
    await env.DB.prepare(
      "INSERT INTO question (id, paper_id, topic_id, text_md, marks, difficulty, status, source_kind, created_at, updated_at) VALUES ('s-kind', NULL, 'c1-roots', 'x', 2, 1, 'rejected', 'sample', 0, 0)",
    ).run();
    await expect(env.DB.prepare("INSERT INTO hint_rung (question_id, rung, kind, text_md) VALUES ('s-kind', 1, 'step', 'x')").run()).rejects.toThrow();
    await expect(env.DB.prepare("INSERT INTO hint_rung (question_id, rung, kind, text_md) VALUES ('s-kind', 3, 'nudge', 'x')").run()).rejects.toThrow();
    await env.DB.prepare("INSERT INTO hint_rung (question_id, rung, kind, text_md) VALUES ('s-kind', 1, 'nudge', 'x')").run();
  });
});

describe('help exists only for bank questions', () => {
  it('refuses unknown, draft and hidden questions', async () => {
    await env.DB.prepare(
      "INSERT INTO paper (id, exam_subject_id, year, round, source_url, ingested_at) VALUES ('ph', 'g9-math', 2024, 1, 'https://example.org/ph', 0)",
    ).run();
    await env.DB.prepare(
      "INSERT INTO question (id, paper_id, topic_id, text_md, marks, difficulty, status, source_kind, created_at, updated_at) VALUES ('d-help', 'ph', 'c1-roots', 'draft', 4, 1, 'draft', 'past-paper', 0, 0)",
    ).run();
    await env.DB.prepare("INSERT INTO hint_rung (question_id, rung, kind, text_md) VALUES ('d-help', 1, 'nudge', 'secret')").run();
    const c = client();
    for (const id of ['nope', 'd-help']) {
      expect((await c.call('POST', `/api/questions/${id}/hints`, { rung: 1 })).status, id).toBe(404);
      expect((await c.call('POST', `/api/questions/${id}/attempted`)).status, id).toBe(404);
    }
    const hidden = makeClient({ ...env, SHOW_SAMPLES: '0' }, { now: () => NOW, ai: () => noModel }, ip());
    expect((await hidden.call('POST', '/api/questions/s-001/hints', { rung: 1 })).status).toBe(404);
  });

  it('a bank question without a ladder says so', async () => {
    await env.DB.prepare(
      "INSERT INTO question (id, paper_id, topic_id, text_md, marks, difficulty, status, source_kind, created_at, updated_at) VALUES ('s-bare', NULL, 'c1-roots', 'x', 2, 1, 'draft-sample', 'sample', 0, 0)",
    ).run();
    const r = await client().call('POST', '/api/questions/s-bare/hints', { rung: 1 });
    expect(r.status).toBe(404);
    expect(r.json.code).toBe('no_hints');
  });
});

describe('privacy', () => {
  it('deleting my data also clears my hint progress', async () => {
    const c = client();
    await c.call('POST', '/api/questions/s-007/hints', { rung: 1 });
    expect((await c.call('POST', '/api/data/delete')).status).toBe(200);
    expect((await c.call('GET', '/api/questions/s-007')).json.question.help.rungs).toEqual([]);
  });
});

describe('the live AI tutor', () => {
  it('is off by default', async () => {
    const r = await client().call('POST', '/api/tutor', { questionId: 's-009', message: 'ليش؟' });
    expect(r.status).toBe(404);
  });
});

describe('no model calls', () => {
  it('a full learning loop calls no model and logs no AI usage', async () => {
    const c = client();
    await c.call('GET', '/api/questions/s-020');
    for (const rung of [1, 2, 3]) await c.call('POST', '/api/questions/s-020/hints', { rung });
    await c.call('POST', '/api/questions/s-021/attempted');
    await c.call('GET', '/api/questions/s-021');
    await c.call('POST', '/api/tutor', { questionId: 's-020', message: 'ليش؟' });
    expect(modelCalls).toBe(0);
    expect((await env.DB.prepare('SELECT COUNT(*) AS n FROM ai_usage').first<{ n: number }>())!.n).toBe(0);
  });
});
