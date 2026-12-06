// Z1: the exam dimension (stage × branch × subject), four rounds, and PIN entitlements.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { getPlatformProxy } from 'wrangler';
import { bootEnv, makeClient, splitSql } from './harness';
import type { Env } from '../src/env';
import { createPack, grantEntitlements, isEntitled } from '../src/lib/access';

let env: Env;
let dispose: () => Promise<void>;
const NOW = Date.UTC(2027, 2, 1, 10);
let ipSeq = 0;
const ip = () => `192.0.2.${++ipSeq}`;
const auth = { authorization: 'Bearer admin-token-for-tests-only-0001' };

/** A grade-12 scientific maths topic and one sample question, plus a short-answer biology one. */
async function addGrade12() {
  await env.DB.batch([
    // A subject's questions are served only while its switch (exam_subject.live, ZF) is on.
    env.DB.prepare("UPDATE exam_subject SET live = 1 WHERE id = 'g12-sci-biology'"),
    env.DB.prepare("INSERT OR IGNORE INTO topic (id, exam_subject_id, chapter_no, chapter_name, name, sort) VALUES ('g12-c1-complex', 'g12-sci-math', 1, 'الأعداد المركبة', 'العمليات على الأعداد المركبة', 1)"),
    env.DB.prepare("INSERT OR IGNORE INTO topic (id, exam_subject_id, chapter_no, chapter_name, name, sort) VALUES ('g12-bio-c1', 'g12-sci-biology', 1, 'التكاثر', 'التكاثر في النبات', 1)"),
    env.DB.prepare(
      `INSERT OR IGNORE INTO question (id, topic_id, text_md, marks, difficulty, status, source_kind, created_at, updated_at)
       VALUES ('g12-s-001', 'g12-c1-complex', 'جد ناتج $(2+3i)(1-i)$', 3, 1, 'draft-sample', 'sample', 0, 0)`,
    ),
    env.DB.prepare("INSERT OR IGNORE INTO solution_step (question_id, ord, text_md, marks) VALUES ('g12-s-001', 1, '$2 - 2i + 3i - 3i^2$', 2), ('g12-s-001', 2, '$= 5 + i$', 1)"),
    env.DB.prepare(
      `INSERT OR IGNORE INTO question (id, topic_id, text_md, marks, difficulty, status, source_kind, created_at, updated_at)
       VALUES ('g12-bio-s-001', 'g12-bio-c1', 'علل: ...', 2, 1, 'draft-sample', 'sample', 0, 0)`,
    ),
    env.DB.prepare("INSERT OR IGNORE INTO solution_step (question_id, ord, text_md, marks) VALUES ('g12-bio-s-001', 1, 'لأن ...', 2)"),
  ]);
}

function jpeg(seed: number, size = 200) {
  const b = new Uint8Array(size);
  b.set([0xff, 0xd8, 0xff, 0xe0]);
  for (let i = 4; i < size; i++) b[i] = (seed * 17 + i * 5) & 0xff;
  return b;
}

async function markAs(c: ReturnType<typeof makeClient>, questionId: string, seed: number) {
  const u = await c.call('POST', '/api/uploads', { contentType: 'image/jpeg', bytes: 200 });
  expect(u.status).toBe(200);
  const put = await c.call('PUT', u.json.uploadUrl, jpeg(seed), { 'content-type': 'image/jpeg' });
  return c.call('POST', '/api/mark', { questionId, imageKey: put.json.imageKey });
}

async function pinClient(entitlements?: Parameters<typeof createPack>[1]['entitlements']) {
  const { pins } = await createPack(env, { teacherRef: 't', size: 25, priceIqd: 1, paid: true, now: NOW, entitlements });
  const c = makeClient(env, { now: () => NOW }, ip());
  expect((await c.call('POST', '/api/pin/redeem', { pin: pins[0] })).status).toBe(200);
  return c;
}

beforeAll(async () => {
  ({ env, dispose } = await bootEnv({ seed: true }));
  // TUTOR_LIVE: the entitlement test below also covers the live tutor, which is off by default.
  env = { ...env, ADMIN_TOKEN: 'admin-token-for-tests-only-0001', TUTOR_LIVE: '1', PHOTO_MARKING: '1' };

  // Z25: photo reading is off by default (switch and server setting); these tests need it on.
  await env.DB.prepare("INSERT INTO feature_switch (key, is_on, updated_at, updated_by) VALUES ('module:photo_marking', 1, 0, 'test') ON CONFLICT (key) DO UPDATE SET is_on = 1").run();
  // Z28: the Socratic tutor is off by default too.
  await env.DB.prepare("INSERT INTO feature_switch (key, is_on, updated_at, updated_by) VALUES ('module:tutor', 1, 0, 'test') ON CONFLICT (key) DO UPDATE SET is_on = 1").run();
  await addGrade12();
});
afterAll(() => dispose());
beforeEach(async () => {
  await env.DB.batch(['rate_limit', 'free_use', 'marking_cache', 'attempt', 'review_card', 'ai_usage'].map((t) => env.DB.prepare(`DELETE FROM ${t}`)));
});

describe('exam dimension', () => {
  it('lists every exam subject with its marking kind; the grade-9 samples sit under g9-math', async () => {
    const r = await makeClient(env).call('GET', '/api/exams');
    expect(r.status).toBe(200);
    const byId = Object.fromEntries(r.json.exams.map((e: any) => [e.id, e]));
    expect(byId['g9-math']).toMatchObject({ stage: 9, branch: 'general', subject: 'math', markingKind: 'steps', live: true, questionCount: 22 });
    expect(byId['g12-sci-math']).toMatchObject({ stage: 12, branch: 'scientific', markingKind: 'steps', live: true, questionCount: 1 });
    expect(byId['g12-lit-history']).toMatchObject({ stage: 12, branch: 'literary', markingKind: 'short', live: false });
    expect(byId['g6-science']).toMatchObject({ stage: 6, branch: 'general' });
    // Only 2023-24 onward branches: no احيائي / تطبيقي subjects.
    expect(r.json.exams.every((e: any) => ['general', 'scientific', 'literary'].includes(e.branch))).toBe(true);
  });

  it('existing grade-9 samples load under stage 9 unchanged', async () => {
    const c = makeClient(env);
    const all9 = await c.call('GET', '/api/questions?stage=9');
    expect(all9.json.questions).toHaveLength(22);
    expect(all9.json.questions.every((q: any) => q.examSubjectId === 'g9-math' && q.stage === 9 && q.branch === 'general' && q.subject === 'math')).toBe(true);
    const q = await c.call('GET', '/api/questions/s-001');
    expect(q.json.question).toMatchObject({ id: 's-001', topicId: 'c1-roots', examSubjectId: 'g9-math', markingKind: 'steps', status: 'draft-sample' });
    expect(q.json.question.stepCount).toBe(4); // the steps themselves stay locked until an attempt (help.test.ts)
    const topics = await c.call('GET', '/api/topics?exam=g9-math');
    expect(topics.json.topics).toHaveLength(13);
    expect(topics.json.topics.every((t: any) => t.examSubjectId === 'g9-math')).toBe(true);
  });

  it('filters questions and topics by stage, branch and subject', async () => {
    const c = makeClient(env);
    const sci = await c.call('GET', '/api/questions?stage=12&branch=scientific&subject=math');
    expect(sci.json.questions.map((q: any) => q.id)).toEqual(['g12-s-001']);
    expect((await c.call('GET', '/api/questions?stage=12&branch=literary')).json.questions).toHaveLength(0);
    expect((await c.call('GET', '/api/questions?subject=math')).json.questions).toHaveLength(23);
    expect((await c.call('GET', '/api/questions?exam=g12-sci-biology')).json.questions.map((q: any) => q.id)).toEqual(['g12-bio-s-001']);
    expect((await c.call('GET', '/api/topics?stage=12&branch=scientific')).json.topics.map((t: any) => t.id).sort()).toEqual(['g12-bio-c1', 'g12-c1-complex']);
    // Chapter numbers repeat across subjects; the chapter filter stays inside the chosen exam.
    expect((await c.call('GET', '/api/questions?exam=g12-sci-math&chapter=1')).json.questions).toHaveLength(1);
  });

  it('refuses malformed filters', async () => {
    const c = makeClient(env);
    expect((await c.call('GET', '/api/questions?stage=13')).status).toBe(400);
    expect((await c.call('GET', '/api/questions?branch=biology')).status).toBe(400);
    expect((await c.call('GET', '/api/topics?exam=DROP%20TABLE')).status).toBe(400);
    expect((await c.call('GET', '/api/map?stage=0')).status).toBe(400);
  });

  it('keeps a mock paper and the map inside one exam subject', async () => {
    const c = makeClient(env, { now: () => NOW });
    const mock9 = await c.call('GET', '/api/mock?exam=g9-math');
    expect(mock9.json.questions.length).toBe(7); // one per grade-9 chapter
    expect(mock9.json.questions.every((q: any) => q.examSubjectId === 'g9-math')).toBe(true);
    const mock12 = await c.call('GET', '/api/mock?exam=g12-sci-math');
    expect(mock12.json.questions.map((q: any) => q.id)).toEqual(['g12-s-001']);
    const map12 = await c.call('GET', '/api/map?exam=g12-sci-math');
    expect(map12.json.topics.map((t: any) => t.topicId)).toEqual(['g12-c1-complex']);
    const prog = await c.call('GET', '/api/progress?exam=g9-math');
    expect(prog.json.chapters.every((ch: any) => ch.exam === 'g9-math')).toBe(true);
  });
});

describe('database rules', () => {
  it('still refuses an approved sample and a past-paper question without a paper', async () => {
    const ins = (id: string, status: string, kind: string) =>
      env.DB.prepare(
        `INSERT INTO question (id, topic_id, text_md, marks, difficulty, status, source_kind, created_at, updated_at)
         VALUES (?1, 'g12-c1-complex', 'q', 2, 1, ?2, ?3, 0, 0)`,
      ).bind(id, status, kind).run();
    await expect(ins('bad-1', 'approved', 'sample')).rejects.toThrow();
    await expect(ins('bad-2', 'draft', 'past-paper')).rejects.toThrow();
  });

  it("refuses a past-paper question whose topic and paper are different exams", async () => {
    await env.DB.prepare("INSERT INTO paper (id, exam_subject_id, year, round, source_url, ingested_at) VALUES ('g12m-2025-r1', 'g12-sci-math', 2025, 1, 'https://example.org/x', 0)").run();
    const bad = env.DB.prepare(
      `INSERT INTO question (id, paper_id, topic_id, text_md, marks, difficulty, status, source_kind, created_at, updated_at)
       VALUES ('mix-1', 'g12m-2025-r1', 'c1-roots', 'q', 2, 1, 'draft', 'past-paper', 0, 0)`,
    ).run();
    await expect(bad).rejects.toThrow(/question_exam_mismatch/);
    const ok = await env.DB.prepare(
      `INSERT INTO question (id, paper_id, topic_id, text_md, marks, difficulty, status, source_kind, created_at, updated_at)
       VALUES ('ok-1', 'g12m-2025-r1', 'g12-c1-complex', 'q', 2, 1, 'draft', 'past-paper', 0, 0)`,
    ).run();
    expect(ok.success).toBe(true);
    await expect(env.DB.prepare("UPDATE question SET topic_id = 'c1-roots' WHERE id = 'ok-1'").run()).rejects.toThrow(/question_exam_mismatch/);
  });

  it('allows rounds 1 to 4 only, and one paper per exam, year and round', async () => {
    const ins = (id: string, round: number) =>
      env.DB.prepare("INSERT INTO paper (id, exam_subject_id, year, round, source_url, ingested_at) VALUES (?1, 'g9-math', 2026, ?2, 'https://example.org/p', 0)").bind(id, round).run();
    for (const r of [1, 2, 3, 4]) await ins(`g9r-${r}`, r);
    await expect(ins('g9r-5', 5)).rejects.toThrow();
    await expect(ins('g9r-dup', 1)).rejects.toThrow();
  });

  it('refuses grade 12 without a branch, and an entitlement whose subject is another stage', async () => {
    await expect(env.DB.prepare("INSERT INTO exam_subject (id, stage, branch, subject, name_ar, marking_kind, sort) VALUES ('x', 12, 'general', 'math', 'x', 'steps', 9)").run()).rejects.toThrow();
    const { pins } = await createPack(env, { teacherRef: 't', size: 25, priceIqd: 1, paid: true, now: NOW });
    const pin = await env.DB.prepare('SELECT id FROM pin ORDER BY created_at DESC LIMIT 1').first<{ id: string }>();
    expect(pins).toHaveLength(25);
    await expect(grantEntitlements(env, pin!.id, [{ stage: 9, branch: 'general', examSubjectId: 'g12-sci-math' }], 'admin', NOW)).rejects.toThrow(/entitlement_mismatch/);
  });
});

describe('entitlements', () => {
  it('a teacher pack holds all of grade 9 by default, and the session lists it', async () => {
    const c = await pinClient();
    const s = await c.call('GET', '/api/session');
    expect(s.json.session.entitlements).toEqual([{ stage: 9, branch: 'general', examSubjectId: null }]);
    expect((await markAs(c, 's-001', 1)).status).toBe(200);
  });

  it('a PIN without the entitlement is refused marking for that subject', async () => {
    const g9 = await pinClient();
    const r = await markAs(g9, 'g12-s-001', 2);
    expect(r.status).toBe(403);
    expect(r.json.code).toBe('subject_not_entitled');
    // Nothing was spent.
    expect((await env.DB.prepare("SELECT COUNT(*) AS n FROM ai_usage").first<{ n: number }>())!.n).toBe(0);

    const g12 = await pinClient([{ stage: 12, branch: 'scientific', examSubjectId: 'g12-sci-math' }]);
    expect((await markAs(g12, 'g12-s-001', 3)).status).toBe(200);
    const refused = await markAs(g12, 's-001', 4);
    expect(refused.json.code).toBe('subject_not_entitled');
    expect((await g12.call('POST', '/api/tutor', { questionId: 's-001', message: 'ليش؟' })).json.code).toBe('subject_not_entitled');
    expect((await g12.call('POST', '/api/tutor', { questionId: 'g12-s-001', message: 'ليش؟' })).status).toBe(200);
  });

  it('a branch pass covers every subject of its branch, including ones that go live later', async () => {
    const { pins } = await createPack(env, { teacherRef: 't', size: 25, priceIqd: 1, paid: true, now: NOW, entitlements: [{ stage: 12, branch: 'scientific', examSubjectId: null }] });
    expect(pins).toHaveLength(25);
    const pin = await env.DB.prepare('SELECT id FROM pin ORDER BY rowid DESC LIMIT 1').first<{ id: string }>();
    expect(await isEntitled(env.DB, pin!.id, 'g12-sci-math')).toBe(true);
    expect(await isEntitled(env.DB, pin!.id, 'g12-sci-physics')).toBe(true);
    expect(await isEntitled(env.DB, pin!.id, 'g12-lit-math')).toBe(false);
    expect(await isEntitled(env.DB, pin!.id, 'g9-math')).toBe(false);
  });

  it('the free tier may try any subject; short-answer subjects are not photo-marked yet', async () => {
    const free = makeClient(env, { now: () => NOW }, ip());
    expect((await markAs(free, 'g12-s-001', 5)).status).toBe(200);
    const r = await markAs(makeClient(env, { now: () => NOW }, ip()), 'g12-bio-s-001', 6); // a second device: one free reading a day
    expect(r.status).toBe(422);
    expect(r.json.code).toBe('marking_kind_unsupported');
  });

  it('a PIN lasts through the third round (November)', async () => {
    await createPack(env, { teacherRef: 't', size: 25, priceIqd: 1, paid: true, now: NOW });
    const row = await env.DB.prepare('SELECT expires_at FROM pin ORDER BY rowid DESC LIMIT 1').first<{ expires_at: number }>();
    expect(new Date(row!.expires_at).toISOString().slice(0, 7)).toBe('2027-11');
  });

  it('admin packs take entitlements and refuse invalid ones', async () => {
    const c = makeClient(env, { now: () => NOW }, ip());
    const ok = await c.call('POST', '/api/admin/packs', { teacherRef: 'x', size: 25, priceIqd: 1, paid: true, entitlements: [{ stage: 12, branch: 'scientific', examSubjectId: 'g12-sci-math' }] }, auth);
    expect(ok.status).toBe(200);
    const shape = await c.call('POST', '/api/admin/packs', { teacherRef: 'x', size: 25, priceIqd: 1, paid: true, entitlements: [{ stage: 12, branch: 'general', examSubjectId: null }] }, auth);
    expect(shape.status).toBe(400);
    const mismatch = await c.call('POST', '/api/admin/packs', { teacherRef: 'x', size: 25, priceIqd: 1, paid: true, entitlements: [{ stage: 9, branch: 'general', examSubjectId: 'g12-sci-math' }] }, auth);
    expect(mismatch.status).toBe(400);
    expect(mismatch.json.code).toBe('entitlement_invalid');
  });

  it('admin papers carry the exam subject, the special and third rounds, and the old branch tag', async () => {
    const c = makeClient(env, { now: () => NOW }, ip());
    const third = await c.call('POST', '/api/admin/papers', { examSubjectId: 'g12-sci-math', year: 2026, round: 4, sourceUrl: 'https://example.org/t.pdf' }, auth);
    expect(third.json.paperId).toBe('g12-sci-math-2026-r4');
    const old = await c.call('POST', '/api/admin/papers', { examSubjectId: 'g12-sci-math', year: 2022, round: 1, legacyBranch: 'applied', sourceUrl: 'https://example.org/o.pdf' }, auth);
    expect(old.json.paperId).toBe('g12-sci-math-2022-r1-applied');
    expect((await c.call('POST', '/api/admin/papers', { examSubjectId: 'g9-math', year: 2022, round: 1, legacyBranch: 'applied', sourceUrl: 'https://example.org/o.pdf' }, auth)).status).toBe(400);
    expect((await c.call('POST', '/api/admin/papers', { examSubjectId: 'g7-nope', year: 2022, round: 1, sourceUrl: 'https://example.org/o.pdf' }, auth)).status).toBe(404);
    const mixed = await c.call('POST', '/api/admin/questions', {
      paperId: 'g12-sci-math-2026-r4', topicId: 'c1-roots', textMd: 'q', difficulty: 1, steps: [{ textMd: 's', marks: 1 }],
    }, auth);
    expect(mixed.json.code).toBe('question_exam_mismatch');
  });
});

describe('migration 0003 on a live grade-9 database', () => {
  it('moves topics, papers and questions under g9-math and gives existing PINs all of grade 9', async () => {
    const root = join(import.meta.dirname, '..');
    const proxy = await getPlatformProxy<Env>({ configPath: join(root, 'wrangler.jsonc'), persist: false, remoteBindings: false });
    const db = proxy.env.DB;
    try {
      const run = async (file: string) => {
        for (const s of splitSql(readFileSync(join(root, 'migrations', file), 'utf8'))) await db.prepare(s).run();
      };
      await run('0001_init.sql');
      await run('0002_pack_checkout.sql');
      // Shapes as they were before 0003.
      await db.batch([
        db.prepare("INSERT INTO topic (id, chapter_no, chapter_name, name, sort) VALUES ('c1-roots', 1, 'ف1', 'الجذور', 1)"),
        db.prepare("INSERT INTO paper (id, year, round, source_url, ingested_at) VALUES ('math9-2024-r1', 2024, 1, 'https://example.org/p', 0)"),
        db.prepare(`INSERT INTO question (id, paper_id, topic_id, text_md, marks, difficulty, status, source_kind, created_at, updated_at)
                    VALUES ('pp-1', 'math9-2024-r1', 'c1-roots', 'q', 4, 1, 'approved', 'past-paper', 0, 0)`),
        db.prepare("INSERT INTO pin (id, code_hash, status, created_at, expires_at, markings_cap) VALUES ('pn_old', 'h', 'active', 5, 9, 400)"),
      ]);
      // As wrangler applies it: the whole file in one transaction, foreign keys checked at commit.
      const m3 = readFileSync(join(root, 'migrations', '0003_exams.sql'), 'utf8');
      await db.batch([db.prepare('PRAGMA defer_foreign_keys = true'), ...splitSql(m3).map((s) => db.prepare(s))]);
      expect(await db.prepare("SELECT exam_subject_id AS e FROM topic WHERE id = 'c1-roots'").first()).toEqual({ e: 'g9-math' });
      expect(await db.prepare("SELECT exam_subject_id AS e, year, round FROM paper WHERE id = 'math9-2024-r1'").first()).toEqual({ e: 'g9-math', year: 2024, round: 1 });
      expect(await db.prepare("SELECT paper_id, topic_id FROM question WHERE id = 'pp-1'").first()).toEqual({ paper_id: 'math9-2024-r1', topic_id: 'c1-roots' });
      expect(await db.prepare("SELECT stage, branch, exam_subject_id, source FROM pin_entitlement WHERE pin_id = 'pn_old'").first())
        .toEqual({ stage: 9, branch: 'general', exam_subject_id: null, source: 'legacy' });
      const fk = await db.prepare('PRAGMA foreign_key_check').all();
      expect(fk.results).toEqual([]);
    } finally {
      await proxy.dispose();
    }
  });
});
