// Weekly paper and offline pack (Z13): the pack carries everything airplane mode needs, the paper is the same
// for everyone in a week, a handed-in paper is re-marked here from our own keys, and nothing calls a model.
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { PAPER_MINUTES, PAPER_TARGET_MARKS, buildWeeklyPaper, markSelfCheck, markableOf, paperWeek, weekSpan, type OfflinePack } from '@wizary/shared';
import { bootEnv, makeClient } from './harness';
import type { Env } from '../src/env';
import type { AiClient } from '../src/ai/client';

let env: Env;
let dispose: () => Promise<void>;
let ipSeq = 0;
const NOW = Date.UTC(2026, 11, 6, 9); // Sunday 6 Dec 2026, 12:00 Baghdad
const noAi = (): AiClient => {
  throw new Error('the weekly paper must never build an AI client');
};
const client = (e: Env = env, now = NOW) => makeClient(e, { ai: noAi, now: () => now }, `198.51.100.${++ipSeq}`);

beforeAll(async () => {
  ({ env, dispose } = await bootEnv({ seed: true }));
  // A rejected question must never reach a pack.
  await env.DB.prepare(`INSERT INTO question (id, topic_id, text_md, marks, difficulty, status, source_kind, created_at, updated_at) VALUES ('hidden-2', 'c1-roots', 'x', 2, 1, 'rejected', 'sample', 1, 1)`).run();
});
afterAll(() => dispose());

async function pack(): Promise<OfflinePack> {
  const r = await client().call('GET', '/api/offline/pack?exam=g9-math');
  expect(r.status).toBe(200);
  return r.json;
}

describe('the offline pack', () => {
  it('carries every visible bank question with solution, keys, why notes and hints', async () => {
    const p = await pack();
    expect(p.format).toBe('wizary.pack/1');
    expect(p.exam.id).toBe('g9-math');
    const bank = await client().call('GET', '/api/questions?exam=g9-math');
    expect(p.questions.map((q) => q.id).sort()).toEqual(bank.json.questions.map((q: any) => q.id).sort());
    expect(p.questions.some((q) => q.id.startsWith('hidden-'))).toBe(false);
    const s016 = p.questions.find((q) => q.id === 's-016')!;
    expect(s016.steps.length).toBe(4);
    expect(s016.steps[0]!.key).not.toBeNull();
    expect(s016.steps[2]!.key).toBeNull(); // prose step, ticked
    expect(p.questions.some((q) => q.hints.length === 3)).toBe(true);
    expect(p.questions.some((q) => q.steps.some((s) => (s.mistakes ?? []).length > 0))).toBe(true);
    expect(p.topics.reduce((a, t) => a + t.questionCount, 0)).toBe(p.questions.length);
  });
  it('answers 304 when the device already has this bank', async () => {
    const first = await client().call('GET', '/api/offline/pack?exam=g9-math');
    const etag = first.headers.get('etag')!;
    expect(etag).toBe(`"${first.json.hash}"`);
    const again = await client().call('GET', '/api/offline/pack?exam=g9-math', undefined, { 'if-none-match': etag });
    expect(again.status).toBe(304);
  });
  it('404 for a subject with no questions, 400 for a bad id', async () => {
    expect((await client().call('GET', '/api/offline/pack?exam=g12-sci-physics')).status).toBe(404);
    expect((await client().call('GET', '/api/offline/pack?exam=../x')).status).toBe(400);
  });
  it('marks offline exactly as the server does', async () => {
    const p = await pack();
    const q = p.questions.find((x) => x.id === 's-016')!;
    const local = markSelfCheck(markableOf(q), { answers: [{ order: 1, value: '1' }] });
    const online = await client().call('POST', '/api/check', { questionId: 's-016', answers: [{ order: 1, value: '1' }] });
    expect(local.ok && local.result).toEqual(online.json.result);
  });
});

describe('the weekly paper', () => {
  it('is the same all week, covers every chapter, and changes next week', async () => {
    const p = await pack();
    const w = paperWeek(NOW);
    const a = buildWeeklyPaper(p.questions, 'g9-math', 9, w);
    const b = buildWeeklyPaper([...p.questions].reverse(), 'g9-math', 9, w);
    expect(a).toEqual(b);
    const chapters = new Set(p.questions.map((q) => q.chapterNo));
    const got = new Set(a.questionIds.map((id) => p.questions.find((q) => q.id === id)!.chapterNo));
    expect(got).toEqual(chapters);
    expect(new Set(a.questionIds).size).toBe(a.questionIds.length);
    const next = buildWeeklyPaper(p.questions, 'g9-math', 9, w + 1);
    expect(next.questionIds).not.toEqual(a.questionIds);
    // Time follows the marks, capped at the full paper's time.
    const total = p.questions.reduce((s, q) => s + q.marks, 0);
    expect(a.marks).toBe(Math.min(total, a.marks));
    expect(a.marks >= Math.min(total, PAPER_TARGET_MARKS)).toBe(true);
    expect(a.minutes).toBeLessThanOrEqual(PAPER_MINUTES[9]);
    expect(a.minutes).toBeGreaterThanOrEqual(20);
  });
  it('the server builds the same paper as the device', async () => {
    const p = await pack();
    const r = await client().call('GET', '/api/paper/weekly?exam=g9-math');
    expect(r.status).toBe(200);
    expect(r.json.questionIds).toEqual(buildWeeklyPaper(p.questions, 'g9-math', 9, paperWeek(NOW)).questionIds);
  });
  it('weeks start Sunday 00:00 Baghdad', () => {
    const w = paperWeek(NOW);
    const { start, end } = weekSpan(w);
    expect(new Date(start).toISOString()).toBe('2026-12-05T21:00:00.000Z'); // Sun 6 Dec 00:00 Baghdad
    expect(end - start).toBe(7 * 86_400_000);
    expect(paperWeek(start - 1)).toBe(w - 1);
  });
});

describe('handing in', () => {
  it('re-marks from our keys, records mock attempts, and ignores a resend', async () => {
    const c = client();
    const body = {
      examSubjectId: 'g9-math',
      week: paperWeek(NOW),
      finishedAt: NOW - 60_000,
      questions: [
        { questionId: 's-016', answers: [{ order: 1, value: '2' }, { order: 2, value: '((' }] },
        { questionId: 's-001', answers: [] },
      ],
    };
    const r = await c.call('POST', '/api/paper/submit', body);
    expect(r.status).toBe(200);
    expect(r.json.recorded).toBe(2);
    expect(r.json.results.length).toBe(2);
    // An unreadable line after the time is over scores 0 instead of being sent back.
    const s016 = r.json.results.find((x: any) => x.questionId === 's-016');
    expect(s016.steps[1].status).toBe('wrong');
    expect(r.json.max).toBe(r.json.results.reduce((a: number, x: any) => a + x.max, 0));
    const again = await c.call('POST', '/api/paper/submit', body);
    expect(again.status).toBe(200);
    expect(again.json.recorded).toBe(0);
    const { results } = await env.DB.prepare("SELECT source, created_at FROM attempt WHERE question_id = 's-001'").all<{ source: string; created_at: number }>();
    expect(results).toEqual([{ source: 'mock', created_at: NOW - 60_000 }]);
  });
  it('refuses a week from the future and a bad body', async () => {
    const c = client();
    expect((await c.call('POST', '/api/paper/submit', { examSubjectId: 'g9-math', week: paperWeek(NOW) + 1, finishedAt: NOW, questions: [{ questionId: 's-001' }] })).status).toBe(400);
    expect((await c.call('POST', '/api/paper/submit', { examSubjectId: 'g9-math', week: 1, finishedAt: NOW, questions: [] })).status).toBe(400);
  });
});

describe('switches', () => {
  it('a subject switched off leaves no pack to download', async () => {
    await env.DB.prepare("UPDATE exam_subject SET live = 0 WHERE id = 'g9-math'").run();
    expect((await client().call('GET', '/api/offline/pack?exam=g9-math')).status).toBe(404);
    await env.DB.prepare("UPDATE exam_subject SET live = 1 WHERE id = 'g9-math'").run();
    expect((await client().call('GET', '/api/offline/pack?exam=g9-math')).status).toBe(200);
  });
});
