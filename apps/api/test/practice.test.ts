import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { bootEnv, makeClient } from './harness';
import type { Env } from '../src/env';

let env: Env;
let dispose: () => Promise<void>;
const DAY = 86_400_000;
const T0 = Date.UTC(2027, 2, 1, 10);
beforeAll(async () => ({ env, dispose } = await bootEnv({ seed: true })));
afterAll(() => dispose());

describe('self-check, notebook and spaced review', () => {
  it('records a self-check and clamps nothing above the marks', async () => {
    const c = makeClient(env, { now: () => T0 }, '10.0.0.1');
    expect((await c.call('POST', '/api/attempts', { questionId: 's-001', score: 3, source: 'self' })).status).toBe(200);
    expect((await c.call('POST', '/api/attempts', { questionId: 's-001', score: 9, source: 'self' })).status).toBe(400);
    expect((await c.call('POST', '/api/attempts', { questionId: 'nope', score: 1, source: 'self' })).status).toBe(404);
  });

  it('moves a mistake through the Leitner boxes and out of the notebook', async () => {
    let now = T0;
    const c = makeClient(env, { now: () => now }, '10.0.0.2');
    await c.call('POST', '/api/attempts', { questionId: 's-009', score: 2, source: 'self' });
    let m = (await c.call('GET', '/api/mistakes')).json.items;
    expect(m).toHaveLength(1);
    expect(m[0]).toMatchObject({ box: 1, due: false, dueAt: T0 + DAY, lastScore: 2 });
    now = T0 + DAY;
    expect((await c.call('GET', '/api/mistakes')).json.items[0].due).toBe(true);
    // Full marks: box 2 (3 days), then 3 (7), 4 (14), 5 (30), then out.
    const expectBox = [2, 3, 4, 5];
    const gap = [3, 7, 14, 30];
    for (let i = 0; i < 4; i++) {
      await c.call('POST', '/api/attempts', { questionId: 's-009', score: 5, source: 'self' });
      m = (await c.call('GET', '/api/mistakes')).json.items;
      expect(m[0]).toMatchObject({ box: expectBox[i], dueAt: now + gap[i]! * DAY });
      now += gap[i]! * DAY;
    }
    await c.call('POST', '/api/attempts', { questionId: 's-009', score: 5, source: 'self' });
    expect((await c.call('GET', '/api/mistakes')).json.items).toEqual([]);
  });

  it('a new slip sends the card back to box 1', async () => {
    const c = makeClient(env, { now: () => T0 }, '10.0.0.3');
    await c.call('POST', '/api/attempts', { questionId: 's-012', score: 1, source: 'self' });
    await c.call('POST', '/api/attempts', { questionId: 's-012', score: 6, source: 'self' });
    await c.call('POST', '/api/attempts', { questionId: 's-012', score: 0, source: 'self' });
    const m = (await c.call('GET', '/api/mistakes')).json.items[0];
    expect(m).toMatchObject({ box: 1, lapses: 2 });
  });

  it("keeps each device's notebook separate", async () => {
    const a = makeClient(env, { now: () => T0 }, '10.0.0.4');
    const b = makeClient(env, { now: () => T0 }, '10.0.0.4');
    await a.call('POST', '/api/attempts', { questionId: 's-013', score: 0, source: 'self' });
    expect((await b.call('GET', '/api/mistakes')).json.items).toEqual([]);
  });
});

describe('home and mock exam', () => {
  it("today's 5 puts due reviews first, then unattempted questions", async () => {
    let now = T0;
    const c = makeClient(env, { now: () => now }, '10.0.0.5');
    await c.call('POST', '/api/attempts', { questionId: 's-020', score: 1, source: 'self' });
    now = T0 + 2 * DAY;
    const p = (await c.call('GET', '/api/progress')).json;
    expect(p.today).toHaveLength(5);
    expect(p.today[0]).toMatchObject({ id: 's-020', reason: 'review' });
    expect(p.today.slice(1).every((q: any) => q.reason === 'new' && q.id !== 's-020')).toBe(true);
    expect(p.lastQuestionId).toBe('s-020');
    const ch6 = p.chapters.find((x: any) => x.no === 6);
    expect(ch6).toMatchObject({ total: 2, done: 1, score: 1, max: 4 });
  });

  it('builds a mock paper with one question per chapter and records it', async () => {
    const c = makeClient(env, { now: () => T0 }, '10.0.0.6');
    const mock = (await c.call('GET', '/api/mock')).json;
    expect(mock.questions).toHaveLength(7);
    expect(new Set(mock.questions.map((q: any) => q.topicId.split('-')[0])).size).toBe(7);
    expect(mock.marks).toBe(mock.questions.reduce((a: number, q: any) => a + q.marks, 0));
    const answers = mock.questions.map((q: any) => ({ questionId: q.id, score: q.marks + 5 })); // over-claims get clamped
    const r = await c.call('POST', '/api/mock/submit', { answers });
    expect(r.json).toEqual({ score: mock.marks, max: mock.marks });
  });
});
