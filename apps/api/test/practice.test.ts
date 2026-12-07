import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { join } from 'node:path';
// @ts-expect-error plain ESM script, no types
import { buildLoad, readRun } from '../../../scripts/pipeline/load.mjs';
import { bootEnv, makeClient } from './harness';
import type { Env } from '../src/env';

let env: Env;
let dispose: () => Promise<void>;
const DAY = 86_400_000;
const T0 = Date.UTC(2027, 2, 1, 10);
const VARIANTS = join(import.meta.dirname, '../../../content/pipeline/variants-g9');

/** Loads the generated variants through the Z4 loader. They stay hidden until released (Zaid's approval). */
async function loadVariants(release: boolean) {
  const { sql } = buildLoad(readRun(VARIANTS), { now: T0 });
  for (let i = 0; i < sql.length; i += 50) await env.DB.batch(sql.slice(i, i + 50).map((x: string) => env.DB.prepare(x)));
  if (release) await env.DB.prepare('UPDATE pipeline_item SET released_at = ?1 WHERE run_id = ?2').bind(T0, 'variants-g9').run();
}

beforeAll(async () => {
  ({ env, dispose } = await bootEnv({ seed: true }));
  await loadVariants(false);
});
afterAll(() => dispose());

describe('self-check, notebook and spaced review', () => {
  it('records a self-check and clamps nothing above the marks', async () => {
    const c = makeClient(env, { now: () => T0 }, '10.0.0.1');
    expect((await c.call('POST', '/api/attempts', { questionId: 's-001', score: 3, source: 'self' })).status).toBe(200);
    expect((await c.call('POST', '/api/attempts', { questionId: 's-001', score: 9, source: 'self' })).status).toBe(400);
    expect((await c.call('POST', '/api/attempts', { questionId: 'nope', score: 1, source: 'self' })).status).toBe(404);
  });

  it('brings a lost step back after 3, 7 and 14 days, then out of the notebook (fake clock)', async () => {
    let now = T0;
    const c = makeClient(env, { now: () => now }, '10.0.0.2');
    await c.call('POST', '/api/attempts', { questionId: 's-009', score: 2, source: 'self', lostSteps: [1, 4] });
    let m = (await c.call('GET', '/api/mistakes')).json.items;
    expect(m).toHaveLength(1);
    expect(m[0]).toMatchObject({ box: 1, boxes: 3, due: false, dueAt: T0 + 3 * DAY, lastScore: 2 });
    expect(m[0].lostSteps.map((l: any) => l.order)).toEqual([1, 4]);
    expect(m[0].lostSteps[0].whyMd).toBeNull(); // step 1 has no stored note
    expect(m[0].lostSteps[1].whyMd).toContain('مجموعة الحل'); // step 4's stored "why" note
    now = T0 + 3 * DAY - 1;
    expect((await c.call('GET', '/api/mistakes')).json.items[0].due).toBe(false);
    now = T0 + 3 * DAY;
    expect((await c.call('GET', '/api/mistakes')).json.items[0].due).toBe(true);
    // Full marks: back after 7 days (box 2), then 14 days (box 3).
    const expectBox = [2, 3];
    const gap = [7, 14];
    for (let i = 0; i < 2; i++) {
      await c.call('POST', '/api/attempts', { questionId: 's-009', score: 5, source: 'self' });
      m = (await c.call('GET', '/api/mistakes')).json.items;
      expect(m[0]).toMatchObject({ box: expectBox[i], dueAt: now + gap[i]! * DAY, lostSteps: [] });
      now += gap[i]! * DAY;
    }
    // Full marks once more at the last box: it leaves the notebook.
    await c.call('POST', '/api/attempts', { questionId: 's-009', score: 5, source: 'self' });
    expect((await c.call('GET', '/api/mistakes')).json.items).toEqual([]);
  });

  it('keeps only real steps, and refuses a step list that is not whole numbers', async () => {
    const c = makeClient(env, { now: () => T0 }, '10.0.0.9');
    await c.call('POST', '/api/attempts', { questionId: 's-001', score: 1, source: 'self', lostSteps: [2, 3, 30] });
    const m = (await c.call('GET', '/api/mistakes')).json.items[0];
    expect(m.lostSteps.map((l: any) => l.order)).toEqual([2, 3]);
    expect((await c.call('POST', '/api/attempts', { questionId: 's-001', score: 1, source: 'self', lostSteps: [1.5] })).status).toBe(400);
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
    now = T0 + 3 * DAY;
    const p = (await c.call('GET', '/api/progress')).json;
    expect(p.today).toHaveLength(5);
    expect(p.today[0]).toMatchObject({ id: 's-020', reason: 'review' });
    expect(p.today.slice(1).every((q: any) => q.reason === 'new' && q.id !== 's-020')).toBe(true);
    expect(p.lastQuestionId).toBe('s-020');
    const ch6 = p.chapters.find((x: any) => x.no === 6);
    expect(ch6).toMatchObject({ total: 2, done: 1, score: 1, max: 4, readiness: 25 });
    // Variants are offered as similar questions, never as new work.
    expect(p.today.every((q: any) => !q.id.startsWith('g9v-'))).toBe(true);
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

describe('similar questions', () => {
  it('offers no variant before Zaid approves it, then links every variant to its parent', async () => {
    const c = makeClient(env, { now: () => T0 }, '10.0.1.0');
    const before = (await c.call('GET', '/api/similar/s-009?limit=10')).json.questions;
    expect(before.every((q: any) => q.reason === 'topic' && !q.id.startsWith('g9v-'))).toBe(true);
    const links = await env.DB.prepare('SELECT COUNT(*) AS n FROM question_variant').first<{ n: number }>();
    expect(links!.n).toBe(24);
    await loadVariants(true);
    await loadVariants(true); // loading twice adds nothing
    expect((await env.DB.prepare('SELECT COUNT(*) AS n FROM question_variant').first<{ n: number }>())!.n).toBe(24);
  });

  it('offers CAS-proven variants of the same question first, untried before tried', async () => {
    const c = makeClient(env, { now: () => T0 }, '10.0.1.1');
    const r = await c.call('GET', '/api/similar/s-009');
    expect(r.status).toBe(200);
    const qs = r.json.questions;
    expect(qs.length).toBe(3);
    expect(qs.slice(0, 2).every((q: any) => q.reason === 'variant' && q.id.startsWith('g9v-quadratic-factor-'))).toBe(true);
    expect(qs.every((q: any) => q.id !== 's-009' && q.sourceKind === 'sample' && q.year === null && q.tried === false)).toBe(true);
    // Once a variant is tried, an untried one comes before it.
    await c.call('POST', '/api/attempts', { questionId: qs[0].id, score: 5, source: 'self' });
    const again = (await c.call('GET', '/api/similar/s-009')).json.questions;
    expect(again[0].id).toBe(qs[1].id);
    expect(again.find((q: any) => q.id === qs[0].id)?.tried ?? true).toBe(true);
  });

  it('from a variant, offers its parent and siblings', async () => {
    const c = makeClient(env, { now: () => T0 }, '10.0.1.2');
    const qs = (await c.call('GET', '/api/similar/g9v-roots-1?limit=5')).json.questions;
    const ids = qs.map((q: any) => q.id);
    expect(ids).toContain('s-001');
    expect(ids).toContain('g9v-roots-2');
    expect(ids).not.toContain('g9v-roots-1');
  });

  it('falls back to the same topic, and 404s an unknown question', async () => {
    const c = makeClient(env, { now: () => T0 }, '10.0.1.3');
    const qs = (await c.call('GET', '/api/similar/s-011?limit=10')).json.questions; // s-011 has no variants
    expect(qs.length).toBeGreaterThan(0);
    expect(qs.every((q: any) => q.topicId === 'c3-quadratic')).toBe(true);
    expect((await c.call('GET', '/api/similar/nope')).status).toBe(404);
  });

  it('variants stay out of the bank list, the mock paper and the chapter totals', async () => {
    const c = makeClient(env, { now: () => T0 }, '10.0.1.4');
    const bank = (await c.call('GET', '/api/questions')).json.questions;
    expect(bank).toHaveLength(22);
    const mock = (await c.call('GET', '/api/mock')).json.questions;
    expect(mock.every((q: any) => q.id.startsWith('s-'))).toBe(true);
    const ch = (await c.call('GET', '/api/progress')).json.chapters;
    expect(ch.reduce((a: number, x: any) => a + x.total, 0)).toBe(22);
  });
});

describe('readiness comes only from marked work', () => {
  it('does not move on opening a question, hints, "I tried", or similar questions; moves on a marking', async () => {
    const c = makeClient(env, { now: () => T0 }, '10.0.1.5');
    const before = (await c.call('GET', '/api/progress')).json.chapters.find((x: any) => x.no === 3);
    expect(before).toMatchObject({ readiness: null, score: 0, max: 0 });
    await c.call('GET', '/api/questions/s-009');
    await c.call('POST', '/api/questions/s-009/hints', { rung: 1 });
    await c.call('POST', '/api/questions/s-009/attempted');
    await c.call('GET', '/api/similar/s-009');
    const same = (await c.call('GET', '/api/progress')).json.chapters.find((x: any) => x.no === 3);
    expect(same).toMatchObject({ readiness: null, score: 0, max: 0, done: 0 });
    // A marked variant counts toward readiness, but not toward the bank's done/total.
    await c.call('POST', '/api/attempts', { questionId: 'g9v-quadratic-factor-1', score: 4, source: 'self' });
    const after = (await c.call('GET', '/api/progress')).json.chapters.find((x: any) => x.no === 3);
    expect(after).toMatchObject({ readiness: 80, score: 4, max: 5, done: 0 });
  });
});

describe('our own grade-12 practice questions', () => {
  it('load into Zaid\'s queue with their topics, hidden from students until approved', async () => {
    const dir = join(import.meta.dirname, '../../../content/pipeline/practice-g12-math');
    const { sql, summary } = buildLoad(readRun(dir), { now: T0 });
    for (let i = 0; i < sql.length; i += 50) await env.DB.batch(sql.slice(i, i + 50).map((x: string) => env.DB.prepare(x)));
    expect(summary).toMatchObject({ kind: 'sample', exam: 'g12-sci-math', questions: 20, paperId: null });
    const topics = await env.DB.prepare("SELECT COUNT(DISTINCT chapter_no) AS n FROM topic WHERE exam_subject_id = 'g12-sci-math'").first<{ n: number }>();
    expect(topics!.n).toBe(6) // 5 chapters with questions + solid geometry (lessons only so far);
    const rows = await env.DB.prepare("SELECT status, source_kind, paper_id FROM question WHERE id LIKE 'g12p-%'").all<{ status: string; source_kind: string; paper_id: string | null }>();
    expect(rows.results).toHaveLength(20);
    expect(rows.results.every((r) => r.status === 'draft-sample' && r.source_kind === 'sample' && r.paper_id === null)).toBe(true);
    const c = makeClient(env, { now: () => T0 }, '10.0.2.1');
    expect((await c.call('GET', '/api/questions?exam=g12-sci-math')).json.questions).toEqual([]);
  });
});

