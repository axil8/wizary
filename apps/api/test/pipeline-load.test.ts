// Z4: the pipeline loader (scripts/pipeline/load.mjs) and Zaid's review of what it loads.
import { cpSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
// @ts-expect-error plain ESM script, no types
import { buildLoad, readRun, reasonAr, pretty } from '../../../scripts/pipeline/load.mjs';
import { bootEnv, makeClient } from './harness';
import type { Env } from '../src/env';

const TOKEN = 'pipeline-admin-token-for-tests-01';
const auth = { authorization: `Bearer ${TOKEN}` };
const SAMPLES = join(import.meta.dirname, '../../../content/pipeline/samples-g9');
let env: Env;
let dispose: () => Promise<void>;

async function load(dir: string, now = 1_765_000_000_000) {
  const { sql, summary } = buildLoad(readRun(dir), { now });
  for (let i = 0; i < sql.length; i += 50) await env.DB.batch(sql.slice(i, i + 50).map((s: string) => env.DB.prepare(s)));
  return summary;
}
const count = async (sql: string) => (await env.DB.prepare(sql).first<{ n: number }>())!.n;
const snapshot = async () => ({
  questions: await count('SELECT COUNT(*) AS n FROM question'),
  steps: await count('SELECT COUNT(*) AS n FROM solution_step'),
  keyed: await count('SELECT COUNT(*) AS n FROM solution_step WHERE check_json IS NOT NULL'),
  rungs: await count('SELECT COUNT(*) AS n FROM hint_rung'),
  mistakes: await count('SELECT COUNT(*) AS n FROM step_mistake'),
  items: await count('SELECT COUNT(*) AS n FROM pipeline_item'),
  papers: await count('SELECT COUNT(*) AS n FROM paper'),
});

/** A past-paper copy of the sample run: grade-12 scientific maths, one item the checks could not prove. */
function pastPaperRun(sourceUrl: string | null = 'https://example.org/g12-math-2025-r1.jpg') {
  const dir = mkdtempSync(join(tmpdir(), 'wz-run-'));
  cpSync(SAMPLES, dir, { recursive: true });
  const edit = (f: string, fn: (d: any) => void) => {
    const d = JSON.parse(readFileSync(join(dir, f), 'utf8'));
    fn(d);
    writeFileSync(join(dir, f), JSON.stringify(d));
  };
  const keep = new Set(['g9s-001', 'g9s-003', 'g9s-009']);
  const paper = { id: 'g12-math-2025-r1', kind: 'past-paper', subject: 'math', stage: 12, branch: 'scientific', year: 2025, round: 1, source_url: sourceUrl, source_note: 'test fixture', retrieved_at: '2026-12-05', title: 'G12 maths 2025 round 1' };
  edit('questions.json', (d) => {
    d.paper = paper;
    d.questions = d.questions.filter((q: any) => keep.has(q.id)).map((q: any) => ({ ...q, bank_id: undefined, topic: 'g12-c1-test' }));
  });
  edit('rubric.json', (d) => { d.items = d.items.filter((i: any) => keep.has(i.question_id)); });
  edit('report.json', (d) => {
    d.items = d.items.filter((i: any) => keep.has(i.id));
    const bad = d.items.find((i: any) => i.id === 'g9s-003');
    bad.verdict = 'needs-review';
    bad.reasons = ['A and B disagree on the final answer (numeric)', '1 of B\'s steps fail the CAS check'];
  });
  writeFileSync(join(dir, 'topics.json'), JSON.stringify([{ id: 'g12-c1-test', chapter_no: 1, chapter_name: 'الأعداد المركبة', name: 'تجربة', sort: 1 }]));
  return dir;
}

beforeAll(async () => {
  ({ env, dispose } = await bootEnv({ seed: true }));
  env = { ...env, ADMIN_TOKEN: TOKEN };
});
afterAll(() => dispose());

describe('loading the sample run', () => {
  it('loads onto the 22 sample rows with steps, checkable results, hints and why notes', async () => {
    const before = await snapshot();
    const s = await load(SAMPLES);
    expect(s).toMatchObject({ questions: 22, kind: 'sample', exam: 'g9-math', queue: { unproven: 0, 'spot-check': 5, none: 17 } });
    const after = await snapshot();
    expect(after.questions).toBe(before.questions); // same ids as the seed: no duplicates
    expect(after.items).toBe(22);
    expect(after.keyed).toBe(90);
    expect(after.rungs).toBe(66);
    expect(after.mistakes).toBeGreaterThan(22);
    const step = await env.DB.prepare("SELECT check_json, accept_md FROM solution_step WHERE question_id = 's-001' AND ord = 1").first<{ check_json: string; accept_md: string }>();
    expect(JSON.parse(step!.check_json)).toMatchObject({ kind: 'expr', values: [[7.0710678119, 0]] });
    expect(step!.accept_md).toContain('5\\sqrt{2}');
  });

  it('a second load creates nothing new and changes nothing', async () => {
    const before = await snapshot();
    const marked = await env.DB.prepare("SELECT updated_at FROM question WHERE id = 's-002'").first<{ updated_at: number }>();
    await load(SAMPLES, 1_765_000_999_999);
    expect(await snapshot()).toEqual(before);
    expect((await env.DB.prepare("SELECT updated_at FROM question WHERE id = 's-002'").first<{ updated_at: number }>())!.updated_at).toBe(marked!.updated_at);
  });

  it('never serves an item Zaid has not approved, even with samples switched on', async () => {
    const c = makeClient(env);
    expect((await c.call('GET', '/api/questions/s-001')).status).toBe(404);
    expect((await c.call('GET', '/api/questions?topic=c1-roots')).json.questions).toEqual([]);
    const off = makeClient({ ...env, SHOW_SAMPLES: '0' });
    expect((await off.call('GET', '/api/questions/s-001')).status).toBe(404);
    // The database rule for samples still holds: a sample can never be 'approved'.
    await expect(env.DB.prepare("UPDATE question SET status = 'approved' WHERE id = 's-001'").run()).rejects.toThrow();
  });

  it('queues the 10% spot check, and lets the rest through only after the queue is done', async () => {
    const c = makeClient(env);
    const runs = (await c.call('GET', '/api/admin/review/runs', undefined, auth)).json.runs;
    expect(runs).toEqual([expect.objectContaining({ run_id: 'samples-g9', total: 22, queued: 5, queue_open: 5, rest_open: 17, released: 0 })]);
    const queue = (await c.call('GET', '/api/admin/review/queue', undefined, auth)).json.items.filter((i: any) => i.run_id === 'samples-g9');
    expect(queue.map((i: any) => i.id)).toEqual(['s-008', 's-009', 's-011', 's-015', 's-019']);
    expect(queue.every((i: any) => i.queue_why === 'spot-check')).toBe(true);

    expect((await c.call('POST', '/api/admin/review/runs/samples-g9/approve-rest', { reviewer: 'zaid' }, auth)).json.code).toBe('queue_not_done');

    const detail = (await c.call('GET', '/api/admin/review/s-009', undefined, auth)).json;
    expect(detail.pipeline).toMatchObject({ runId: 'samples-g9', queueWhy: 'spot-check', verdict: 'verified', released: false });
    expect(detail.pipeline.review.A.final).toBe('{2, 3}');
    expect(detail.pipeline.review.B.final).toBe('{2, 3}');
    expect(detail.pipeline.review.cas).toBe('{2, 3}');
    expect(detail.pipeline.review.A.steps[0]).toMatchObject({ state: 'proved' });

    for (const id of ['s-008', 's-009', 's-011', 's-015']) {
      expect((await c.call('POST', `/api/admin/review/${id}`, { decision: 'approve', reviewer: 'zaid' }, auth)).json.status).toBe('draft-sample');
    }
    expect((await c.call('POST', '/api/admin/review/s-019', { decision: 'reject', reviewer: 'zaid', notes: 'wording' }, auth)).json.status).toBe('rejected');
    const rest = await c.call('POST', '/api/admin/review/runs/samples-g9/approve-rest', { reviewer: 'zaid' }, auth);
    expect(rest.json).toEqual({ ok: true, released: 17 });

    const q = await c.call('GET', '/api/questions/s-001');
    expect(q.status).toBe(200);
    expect(q.json.question).toMatchObject({ stage: 9, branch: 'general', subject: 'math', sourceKind: 'sample', year: null });
    expect((await c.call('GET', '/api/questions/s-019')).status).toBe(404); // rejected
    expect((await makeClient({ ...env, SHOW_SAMPLES: '0' }).call('GET', '/api/questions/s-001')).status).toBe(404); // still a sample
  });
});

describe('loading a past paper', () => {
  it('refuses a past paper without a public https source', () => {
    expect(() => readRun(pastPaperRun(null))).toThrow(/source_url/);
    expect(() => readRun(pastPaperRun('http://example.org/x.jpg'))).toThrow(/source_url/);
  });

  it('writes a paper row and drafts; approved items appear with their stage, branch and subject', async () => {
    const dir = pastPaperRun();
    const s = await load(dir);
    expect(s).toMatchObject({ paperId: 'g12-sci-math-2025-r1', questions: 3, queue: { unproven: 1 } });
    const paper = await env.DB.prepare("SELECT * FROM paper WHERE id = 'g12-sci-math-2025-r1'").first<any>();
    expect(paper).toMatchObject({ exam_subject_id: 'g12-sci-math', year: 2025, round: 1, source_url: 'https://example.org/g12-math-2025-r1.jpg' });
    const ids = s.ids as string[];
    expect(ids).toEqual(['g12-sci-math-2025-r1-g9s-001', 'g12-sci-math-2025-r1-g9s-003', 'g12-sci-math-2025-r1-g9s-009']);
    const c = makeClient(env);
    for (const id of ids) expect((await c.call('GET', `/api/questions/${id}`)).status).toBe(404);

    // The database refuses to publish a loaded item that Zaid has not let through.
    await expect(env.DB.prepare(`UPDATE question SET status = 'approved' WHERE id = '${ids[0]}'`).run()).rejects.toThrow(/pipeline_item_not_released/);

    const unproven = (await c.call('GET', `/api/admin/review/${ids[1]}`, undefined, auth)).json.pipeline;
    expect(unproven).toMatchObject({ queueWhy: 'unproven', verdict: 'needs-review' });
    expect(unproven.review.reasons.map((r: any) => r.ar)).toEqual(['الحلّان يختلفان في الجواب النهائي', '1 من خطوات الحل الثاني خاطئة حسب فاحص الرياضيات']);

    const run = 'g12-math-2025-r1';
    const queued = (await c.call('GET', '/api/admin/review/queue', undefined, auth)).json.items.filter((i: any) => i.run_id === run).map((i: any) => i.id);
    for (const id of queued) await c.call('POST', `/api/admin/review/${id}`, { decision: 'approve', reviewer: 'zaid' }, auth);
    expect((await c.call('POST', `/api/admin/review/runs/${run}/approve-rest`, { reviewer: 'zaid' }, auth)).json.ok).toBe(true);
    for (const id of ids) {
      const q = await c.call('GET', `/api/questions/${id}`);
      expect(q.status).toBe(200);
      expect(q.json.question).toMatchObject({ stage: 12, branch: 'scientific', subject: 'math', examSubjectId: 'g12-sci-math', sourceKind: 'past-paper', year: 2025, round: 1, status: 'approved' });
    }
    const list = await c.call('GET', '/api/questions?exam=g12-sci-math');
    expect(list.json.questions.map((q: any) => q.id).sort()).toEqual(ids);
  });

  it('a changed item goes back to unapproved on reload; an unchanged one stays approved', async () => {
    const dir = pastPaperRun();
    const q = JSON.parse(readFileSync(join(dir, 'questions.json'), 'utf8'));
    q.questions[0].text_md += ' (معدّل)';
    writeFileSync(join(dir, 'questions.json'), JSON.stringify(q));
    await load(dir, 1_765_100_000_000);
    const rows = (await env.DB.prepare("SELECT q.id, q.status, pi.released_at FROM question q JOIN pipeline_item pi ON pi.question_id = q.id WHERE pi.run_id = 'g12-math-2025-r1' ORDER BY q.id").all<any>()).results;
    expect(rows.map((r) => [r.status, r.released_at !== null])).toEqual([['draft', false], ['approved', true], ['approved', true]]);
    expect((await makeClient(env).call('GET', `/api/questions/${rows[0].id}`)).status).toBe(404);
  });
});

describe('helpers', () => {
  it('turns answers and reasons into something Zaid can read', () => {
    expect(pretty('Interval.Ropen(-2, 3)')).toBe('[-2, 3)');
    expect(pretty('Interval.open(-4, oo)')).toBe('(-4, ∞)');
    expect(pretty('8*sqrt(2)')).toBe('8√(2)');
    expect(pretty('x**2+3*x')).toBe('x^2+3x');
    expect(reasonAr("A's step marks add to 5, the question is worth 6")).toBe('درجات خطوات الحل الأول مجموعها 5، والسؤال من 6');
    expect(reasonAr('something new')).toBe('something new');
  });
});
