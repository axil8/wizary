import { Hono } from 'hono';
import { vValidator } from '@hono/valibot-validator';
import { MockSubmitSchema, SelfCheckSchema } from '@wizary/shared';
import type { AppEnv } from '../app';
import { getCaller } from '../lib/caller';
import { fail } from '../lib/http';
import { QUESTION_SELECT, applyExamFilter, parseExamFilter, toSummary, visibleWhere, type QuestionRow } from '../lib/bank';
import { LAST_BOX, NOT_VARIANT, findSimilar, loadLostSteps, recordAttempt } from '../lib/practice';

export const practice = new Hono<AppEnv>();
const bad = (r: { success: boolean }) => {
  if (!r.success) fail(400, 'bad_request');
};

/** Self-marking after reading the solution (no AI, no quota). */
practice.post('/attempts', vValidator('json', SelfCheckSchema, bad), async (c) => {
  const { questionId, score, source, lostSteps } = c.req.valid('json');
  const caller = await getCaller(c);
  const q = await c.env.DB.prepare(`SELECT q.marks FROM question q WHERE q.id = ?1 AND ${visibleWhere(c.env)}`).bind(questionId).first<{ marks: number }>();
  if (!q) fail(404, 'question_not_found');
  if (score > q.marks) fail(400, 'bad_request');
  await recordAttempt(c.env, { owner: caller.owner, questionId, source, score, max: q.marks, lostSteps, now: c.get('now') });
  return c.json({ ok: true });
});

/** Similar questions to practise after a lost step: CAS-proven variants first, then the same topic. Stored data only. */
practice.get('/similar/:id', async (c) => {
  const caller = await getCaller(c);
  const raw = Number(c.req.query('limit') ?? 3);
  const limit = Number.isInteger(raw) && raw >= 1 && raw <= 10 ? raw : 3;
  const questions = await findSimilar(c.env, caller.owner, c.req.param('id'), limit);
  if (!questions) fail(404, 'question_not_found');
  return c.json({ questions });
});

/** Home: progress per chapter, today's 5, and where to continue. */
practice.get('/progress', async (c) => {
  const now = c.get('now');
  const caller = await getCaller(c);
  const filter = parseExamFilter((k) => c.req.query(k));
  if (!filter) fail(400, 'bad_request');
  // ?1 = owner and ?2 = now in every query below; the exam predicates bind after them.
  const ew: string[] = [];
  const eargs: (string | number)[] = [caller.owner, now];
  applyExamFilter(filter, ew, eargs);
  const vis = [visibleWhere(c.env), ...ew].join(' AND ');
  const [chapters, due, latest, last] = await Promise.all([
    c.env.DB.prepare(
      `SELECT t.exam_subject_id AS exam, t.chapter_no AS no, t.chapter_name AS name,
              COUNT(DISTINCT CASE WHEN v.question_id IS NULL THEN q.id END) AS total,
              COUNT(DISTINCT CASE WHEN v.question_id IS NULL THEN a.question_id END) AS done,
              COALESCE(SUM(CASE WHEN a.id = (SELECT MAX(id) FROM attempt b WHERE b.owner = a.owner AND b.question_id = a.question_id) THEN a.score END), 0) AS score,
              COALESCE(SUM(CASE WHEN a.id = (SELECT MAX(id) FROM attempt b WHERE b.owner = a.owner AND b.question_id = a.question_id) THEN a.max END), 0) AS max
         FROM topic t JOIN exam_subject e ON e.id = t.exam_subject_id JOIN question q ON q.topic_id = t.id AND ${vis}
         LEFT JOIN question_variant v ON v.question_id = q.id
         LEFT JOIN attempt a ON a.question_id = q.id AND a.owner = ?1
        WHERE ?2 = ?2
        GROUP BY t.exam_subject_id, t.chapter_no, t.chapter_name ORDER BY e.stage DESC, e.branch DESC, e.sort, t.chapter_no`,
    ).bind(...eargs).all<{ exam: string; no: number; name: string; total: number; done: number; score: number; max: number }>(),
    c.env.DB.prepare(
      `${QUESTION_SELECT} JOIN review_card r ON r.question_id = q.id AND r.owner = ?1
        WHERE r.due_at <= ?2 AND ${vis} ORDER BY r.due_at LIMIT 5`,
    ).bind(...eargs).all<QuestionRow>(),
    // Unattempted questions, weakest topics first (topics with lost marks), then easiest first.
    c.env.DB.prepare(
      `${QUESTION_SELECT}
        LEFT JOIN (SELECT q2.topic_id AS tid, 1.0 * SUM(a.score) / SUM(a.max) AS acc
                     FROM attempt a JOIN question q2 ON q2.id = a.question_id WHERE a.owner = ?1 GROUP BY q2.topic_id) w ON w.tid = q.topic_id
        WHERE ?2 = ?2 AND ${vis} AND ${NOT_VARIANT()} AND NOT EXISTS (SELECT 1 FROM attempt a WHERE a.owner = ?1 AND a.question_id = q.id)
        ORDER BY COALESCE(w.acc, 2) ASC, q.difficulty ASC, q.id LIMIT 5`,
    ).bind(...eargs).all<QuestionRow>(),
    c.env.DB.prepare('SELECT question_id FROM attempt WHERE owner = ?1 ORDER BY id DESC LIMIT 1').bind(caller.owner).first<{ question_id: string }>(),
  ]);
  const seen = new Set<string>();
  const today = [...due.results.map((r) => ({ ...toSummary(r), reason: 'review' as const })), ...latest.results.map((r) => ({ ...toSummary(r), reason: 'new' as const }))]
    .filter((q) => (seen.has(q.id) ? false : (seen.add(q.id), true)))
    .slice(0, 5);
  // Readiness comes only from marked work: the latest marked attempt of each question in the chapter.
  const withReadiness = chapters.results.map((ch) => ({ ...ch, readiness: ch.max > 0 ? Math.round((100 * ch.score) / ch.max) : null }));
  return c.json({ chapters: withReadiness, today, lastQuestionId: last?.question_id ?? null });
});

/** The notebook: every question with lost marks still in review, with the steps lost at the latest attempt. */
practice.get('/mistakes', async (c) => {
  const now = c.get('now');
  const caller = await getCaller(c);
  const { results } = await c.env.DB.prepare(
    `SELECT x.*, r.box, r.due_at, r.lapses,
            (SELECT score FROM attempt a WHERE a.owner = r.owner AND a.question_id = x.id ORDER BY a.id DESC LIMIT 1) AS last_score
       FROM review_card r JOIN (${QUESTION_SELECT} WHERE ${visibleWhere(c.env)}) x ON x.id = r.question_id
      WHERE r.owner = ?1 ORDER BY r.due_at, x.id`,
  ).bind(caller.owner).all<QuestionRow & { box: number; due_at: number; lapses: number; last_score: number | null }>();
  const lost = await loadLostSteps(c.env, caller.owner);
  return c.json({
    items: results.map((r) => ({
      question: toSummary(r), box: r.box, boxes: LAST_BOX, dueAt: r.due_at, due: r.due_at <= now, lapses: r.lapses, lastScore: r.last_score,
      lostSteps: lost.get(r.id) ?? [],
    })),
  });
});

/** A mock paper: one question per chapter, rotating daily so a retake is a different paper. */
practice.get('/mock', async (c) => {
  const now = c.get('now');
  const seed = Math.floor(now / 86_400_000);
  // A mock paper is one exam subject: ?exam=<id>, or else the first exam subject that has visible questions.
  const filter = parseExamFilter((k) => c.req.query(k));
  if (!filter) fail(400, 'bad_request');
  const where = [visibleWhere(c.env), NOT_VARIANT()];
  const args: (string | number)[] = [];
  applyExamFilter(filter, where, args);
  const { results } = await c.env.DB.prepare(`${QUESTION_SELECT} WHERE ${where.join(' AND ')} ORDER BY e.stage DESC, e.branch DESC, e.sort, t.chapter_no, q.id`)
    .bind(...args)
    .all<QuestionRow & { chapter_no: number }>();
  const exam = results[0]?.exam_subject_id;
  const byChapter = new Map<number, QuestionRow[]>();
  for (const r of results) {
    if (r.exam_subject_id !== exam) continue;
    byChapter.set(r.chapter_no, [...(byChapter.get(r.chapter_no) ?? []), r]);
  }
  const picked = [...byChapter.values()].map((list) => list[seed % list.length]!).map(toSummary);
  const marks = picked.reduce((a, q) => a + q.marks, 0);
  return c.json({ questions: picked, marks, minutes: Math.max(20, Math.round(marks * 3)) });
});

practice.post('/mock/submit', vValidator('json', MockSubmitSchema, bad), async (c) => {
  const now = c.get('now');
  const caller = await getCaller(c);
  const { answers } = c.req.valid('json');
  let score = 0;
  let max = 0;
  for (const a of answers) {
    const q = await c.env.DB.prepare(`SELECT q.marks FROM question q WHERE q.id = ?1 AND ${visibleWhere(c.env)}`).bind(a.questionId).first<{ marks: number }>();
    if (!q) continue;
    score += await recordAttempt(c.env, { owner: caller.owner, questionId: a.questionId, source: 'mock', score: a.score, max: q.marks, now });
    max += q.marks;
  }
  return c.json({ score, max });
});
