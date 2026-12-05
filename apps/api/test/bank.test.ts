import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { bootEnv, makeClient } from './harness';
import type { Env } from '../src/env';

let env: Env;
let dispose: () => Promise<void>;
beforeAll(async () => ({ env, dispose } = await bootEnv({ seed: true })));
afterAll(() => dispose());

describe('bank', () => {
  it('lists topics with visible question counts', async () => {
    const r = await makeClient(env).call('GET', '/api/topics');
    expect(r.status).toBe(200);
    expect(r.json.topics.length).toBe(13);
    const total = r.json.topics.reduce((a: number, t: any) => a + t.questionCount, 0);
    expect(total).toBe(22);
  });

  it('every seeded question is a labelled sample with no year or round', async () => {
    const r = await makeClient(env).call('GET', '/api/questions');
    expect(r.json.questions.length).toBe(22);
    for (const q of r.json.questions) {
      expect(q.status).toBe('draft-sample');
      expect(q.sourceKind).toBe('sample');
      expect(q.year).toBeNull();
      expect(q.round).toBeNull();
    }
  });

  it('step marks add up to the question marks for every item', async () => {
    const { results } = await env.DB.prepare(
      'SELECT q.id, q.marks, SUM(s.marks) AS total, COUNT(s.ord) AS n FROM question q JOIN solution_step s ON s.question_id = q.id GROUP BY q.id',
    ).all<{ id: string; marks: number; total: number; n: number }>();
    expect(results.length).toBe(46); // 22 samples + 24 similar-question variants (Z7)
    for (const r of results) {
      expect(r.total, r.id).toBe(r.marks);
      expect(r.n).toBeGreaterThanOrEqual(2);
    }
  });

  it('filters by chapter and topic', async () => {
    const c = makeClient(env);
    const byChapter = await c.call('GET', '/api/questions?chapter=3');
    expect(byChapter.json.questions.every((q: any) => q.topicId.startsWith('c3-'))).toBe(true);
    const byTopic = await c.call('GET', '/api/questions?topic=c4-line');
    expect(byTopic.json.questions.map((q: any) => q.id).sort()).toEqual(['s-015', 's-016']);
  });

  it('returns a question with ordered steps once the solution is unlocked', async () => {
    const c = makeClient(env);
    const locked = await c.call('GET', '/api/questions/s-010');
    expect(locked.json.question.steps).toEqual([]);
    expect(locked.json.question.stepCount).toBe(5);
    await c.call('POST', '/api/questions/s-010/attempted');
    const r = await c.call('GET', '/api/questions/s-010');
    expect(r.status).toBe(200);
    expect(r.json.question.steps.map((s: any) => s.order)).toEqual([1, 2, 3, 4, 5]);
    expect(r.json.question.hintMd).toContain('\\sqrt');
    // The legacy hint is held back with the solution while locked (help.test.ts).
    expect(locked.json.question.hintMd).toBeNull();
  });

  it('never serves drafts, and hides samples when SHOW_SAMPLES is off', async () => {
    await env.DB.prepare(
      "INSERT INTO paper (id, exam_subject_id, year, round, source_url, ingested_at) VALUES ('p1', 'g9-math', 2024, 1, 'https://example.org/p1', 0)",
    ).run();
    await env.DB.prepare(
      "INSERT INTO question (id, paper_id, topic_id, text_md, marks, difficulty, status, source_kind, created_at, updated_at) VALUES ('d-1', 'p1', 'c1-roots', 'draft', 4, 1, 'draft', 'past-paper', 0, 0)",
    ).run();
    const c = makeClient(env);
    expect((await c.call('GET', '/api/questions/d-1')).status).toBe(404);
    const off = makeClient({ ...env, SHOW_SAMPLES: '0' });
    expect((await off.call('GET', '/api/questions')).json.questions).toEqual([]);
    expect((await off.call('GET', '/api/questions/s-001')).status).toBe(404);
  });
});
