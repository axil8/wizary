// Exam history (Z16). The past papers here are FAKE fixtures that exist only inside this test database.
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { bootEnv, makeClient } from './harness';
import type { Env } from '../src/env';

const TOKEN = 'history-admin-token-for-tests-01';
const auth = { authorization: `Bearer ${TOKEN}` };
let env: Env;
let dispose: () => Promise<void>;
beforeAll(async () => {
  ({ env, dispose } = await bootEnv({ seed: true }));
  env = { ...env, ADMIN_TOKEN: TOKEN };
  await makeClient(env).call('POST', '/api/admin/switches', { key: 'module:exam_history', on: true }, auth);
});
afterAll(() => dispose());

async function paper(id: string, year: number, round: number, examDate: string | null) {
  await env.DB.prepare("INSERT INTO paper (id, exam_subject_id, year, round, source_url, exam_date, ingested_at) VALUES (?1, 'g9-math', ?2, ?3, ?4, ?5, 0)")
    .bind(id, year, round, `https://example.org/fixture/${id}`, examDate).run();
}
async function q(id: string, paperId: string, topic: string, number: string, marks: number, status = 'approved') {
  await env.DB.prepare(
    `INSERT INTO question (id, paper_id, number, topic_id, text_md, marks, difficulty, status, source_kind, created_at, updated_at)
     VALUES (?1, ?2, ?3, ?4, 'fixture', ?5, 1, ?6, 'past-paper', 0, 0)`,
  ).bind(id, paperId, number, topic, marks, status).run();
}

const BANNED = /(predicted|leak|مرشحات|مرشحة|توقعات|تسريب)/i;

describe('exam history', () => {
  it('is closed while its switch is off (the default)', async () => {
    const plain = await bootEnv({ seed: true });
    try {
      const r = await makeClient(plain.env).call('GET', '/api/history');
      expect(r.status).toBe(404);
      expect(r.json.code).toBe('module_off');
    } finally {
      await plain.dispose();
    }
  });

  it('lists every open subject, with no history while only samples exist', async () => {
    const r = await makeClient(env).call('GET', '/api/history');
    expect(r.status).toBe(200);
    const g9 = r.json.subjects.find((s: any) => s.examSubjectId === 'g9-math');
    expect(g9).toMatchObject({ papers: 0, questions: 0, firstYear: null, lastYear: null });
    expect(r.json.subjects.every((s: any) => s.papers === 0)).toBe(true);
    const d = await makeClient(env).call('GET', '/api/history/g9-math');
    expect(d.status).toBe(200);
    expect(d.json.papers).toEqual([]);
    expect(d.json.chapters.length).toBeGreaterThan(0);
    expect(d.json.chapters.flatMap((c: any) => c.topics).every((t: any) => t.appearances.length === 0)).toBe(true);
  });

  it('shows which topic came in which year and round, newest first, approved past papers only', async () => {
    await paper('h-2023-r1', 2023, 1, '2023-06-10');
    await paper('h-2024-r1', 2024, 1, '2024-06-08');
    await paper('h-2024-r2', 2024, 2, null);
    await paper('h-2025-r1', 2025, 1, '2025-06-07');
    await q('h-2023-r1-1', 'h-2023-r1', 'c3-quadratic', '1', 10);
    await q('h-2023-r1-2', 'h-2023-r1', 'c1-roots', '2', 5);
    await q('h-2024-r1-10', 'h-2024-r1', 'c3-quadratic', '10/ب', 6);
    await q('h-2024-r1-3', 'h-2024-r1', 'c3-quadratic', '3/أ', 4);
    await q('h-2024-r2-1', 'h-2024-r2', 'c3-quadratic', '1', 7);
    await q('h-2025-r1-1', 'h-2025-r1', 'c3-quadratic', '1', 9, 'draft'); // not approved: never shown
    const d = await makeClient(env).call('GET', '/api/history/g9-math');
    expect(d.json.papers.map((p: any) => `${p.year}-${p.round}`)).toEqual(['2024-1', '2024-2', '2023-1']);
    expect(d.json.papers[0]).toMatchObject({ examDate: '2024-06-08', questions: 2, marks: 10, sourceUrl: 'https://example.org/fixture/h-2024-r1' });
    const topics = d.json.chapters.flatMap((c: any) => c.topics);
    const quad = topics.find((t: any) => t.topicId === 'c3-quadratic');
    expect(quad.appearances.map((a: any) => `${a.year}-${a.round}-${a.number}`)).toEqual(['2024-1-3/أ', '2024-1-10/ب', '2024-2-1', '2023-1-1']);
    expect(quad.marks).toBe(27);
    expect(topics.find((t: any) => t.topicId === 'c7-prob').appearances).toEqual([]);
    expect(JSON.stringify(d.json)).not.toContain('h-2025');

    const idx = await makeClient(env).call('GET', '/api/history');
    expect(idx.json.subjects.find((s: any) => s.examSubjectId === 'g9-math')).toMatchObject({ papers: 3, questions: 5, firstYear: 2023, lastYear: 2024 });
  });

  it('leaves out pipeline items Zaid has not released', async () => {
    await env.DB.prepare(
      `INSERT INTO pipeline_item (question_id, run_id, run_title, content_hash, verdict, queue_why, review_json, loaded_at)
       VALUES ('h-2023-r1-2', 'fx', 'fixture', 'x', 'verified', 'none', '{}', 0)`,
    ).run();
    const d = await makeClient(env).call('GET', '/api/history/g9-math');
    const roots = d.json.chapters.flatMap((c: any) => c.topics).find((t: any) => t.topicId === 'c1-roots');
    expect(roots.appearances).toEqual([]);
    expect(d.json.papers.find((p: any) => p.id === 'h-2023-r1').questions).toBe(1);
  });

  it('hides a switched-off stage and refuses unknown subjects', async () => {
    const c = makeClient(env);
    expect((await c.call('GET', '/api/history/nope-subject')).status).toBe(404);
    expect((await c.call('GET', '/api/history/BAD!')).status).toBe(400);
    await c.call('POST', '/api/admin/switches', { key: 'stage:9', on: false }, auth);
    expect((await c.call('GET', '/api/history/g9-math')).status).toBe(404);
    expect((await c.call('GET', '/api/history')).json.subjects.some((s: any) => s.stage === 9)).toBe(false);
    await c.call('POST', '/api/admin/switches', { key: 'stage:9', on: true }, auth);
    expect((await c.call('GET', '/api/history/g9-math')).status).toBe(200);
  });

  it('never uses the banned wording', async () => {
    const c = makeClient(env);
    expect(JSON.stringify((await c.call('GET', '/api/history')).json)).not.toMatch(BANNED);
    expect(JSON.stringify((await c.call('GET', '/api/history/g9-math')).json)).not.toMatch(BANNED);
  });
});
