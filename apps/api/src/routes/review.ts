// M5: internal ingest + review tooling (Bearer ADMIN_TOKEN, mounted under /api/admin).
// Only past-paper items can be approved (the database refuses an approved sample).
import { Hono } from 'hono';
import * as v from 'valibot';
import { vValidator } from '@hono/valibot-validator';
import type { AppEnv } from '../app';
import { fail } from '../lib/http';
import { randomToken } from '../lib/crypto';

export const review = new Hono<AppEnv>();
const bad = (r: { success: boolean }) => {
  if (!r.success) fail(400, 'bad_request');
};

const StepIn = v.object({ textMd: v.pipe(v.string(), v.minLength(1), v.maxLength(2000)), marks: v.pipe(v.number(), v.integer(), v.minValue(0), v.maxValue(50)) });

const PaperIn = v.object({
  /** e.g. 'g12-sci-math' (GET /api/exams lists them). */
  examSubjectId: v.pipe(v.string(), v.regex(/^[a-z0-9-]{2,40}$/)),
  year: v.pipe(v.number(), v.integer(), v.minValue(2000), v.maxValue(2100)),
  /** 1, 2, 3 = special round (التكميلي), 4 = third round (الدور الثالث). */
  round: v.picklist([1, 2, 3, 4]),
  /** Grade-12 papers from before 2023-24 only: the old احيائي / تطبيقي split. */
  legacyBranch: v.optional(v.picklist(['biology', 'applied'])),
  sourceUrl: v.pipe(v.string(), v.url(), v.startsWith('https://')),
  sourceNote: v.optional(v.pipe(v.string(), v.maxLength(500))),
  examDate: v.optional(v.pipe(v.string(), v.regex(/^\d{4}-\d{2}-\d{2}$/))),
});

review.post('/papers', vValidator('json', PaperIn, bad), async (c) => {
  const p = c.req.valid('json');
  const exam = await c.env.DB.prepare('SELECT stage FROM exam_subject WHERE id = ?1').bind(p.examSubjectId).first<{ stage: number }>();
  if (!exam) fail(404, 'exam_not_found');
  if (p.legacyBranch && exam.stage !== 12) fail(400, 'bad_request');
  const id = `${p.examSubjectId}-${p.year}-r${p.round}${p.legacyBranch ? `-${p.legacyBranch}` : ''}`;
  await c.env.DB.prepare(
    `INSERT INTO paper (id, exam_subject_id, year, round, legacy_branch, source_url, source_note, exam_date, ingested_at)
     VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9)
     ON CONFLICT (id) DO UPDATE SET source_url = ?6, source_note = ?7, exam_date = ?8`,
  ).bind(id, p.examSubjectId, p.year, p.round, p.legacyBranch ?? null, p.sourceUrl, p.sourceNote ?? null, p.examDate ?? null, c.get('now')).run();
  return c.json({ paperId: id });
});

const QuestionIn = v.object({
  paperId: v.string(),
  number: v.optional(v.pipe(v.string(), v.maxLength(20))),
  topicId: v.string(),
  textMd: v.pipe(v.string(), v.minLength(1), v.maxLength(4000)),
  hintMd: v.optional(v.pipe(v.string(), v.maxLength(1000))),
  difficulty: v.picklist([1, 2, 3]),
  steps: v.pipe(v.array(StepIn), v.minLength(1), v.maxLength(15)),
});

/** Ingest one past-paper question (e.g. from the vision pipeline) as a draft. Marks = sum of step marks. */
review.post('/questions', vValidator('json', QuestionIn, bad), async (c) => {
  const q = c.req.valid('json');
  const now = c.get('now');
  const paper = await c.env.DB.prepare('SELECT exam_subject_id AS e FROM paper WHERE id = ?1').bind(q.paperId).first<{ e: string }>();
  if (!paper) fail(404, 'paper_not_found');
  const topic = await c.env.DB.prepare('SELECT exam_subject_id AS e FROM topic WHERE id = ?1').bind(q.topicId).first<{ e: string }>();
  if (!topic) fail(404, 'topic_not_found');
  if (paper.e !== topic.e) fail(400, 'question_exam_mismatch'); // the database refuses it too
  const marks = q.steps.reduce((a, s) => a + s.marks, 0);
  if (marks <= 0) fail(400, 'bad_request');
  const id = `pp-${randomToken(8)}`;
  await c.env.DB.batch([
    c.env.DB.prepare(
      `INSERT INTO question (id, paper_id, number, topic_id, text_md, hint_md, marks, difficulty, status, source_kind, created_at, updated_at)
       VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, 'draft', 'past-paper', ?9, ?9)`,
    ).bind(id, q.paperId, q.number ?? null, q.topicId, q.textMd, q.hintMd ?? null, marks, q.difficulty, now),
    ...q.steps.map((s, i) => c.env.DB.prepare('INSERT INTO solution_step (question_id, ord, text_md, marks) VALUES (?1, ?2, ?3, ?4)').bind(id, i + 1, s.textMd, s.marks)),
  ]);
  return c.json({ questionId: id, marks });
});

/** The queue: drafts first (oldest first), then anything students reported. */
review.get('/review/queue', async (c) => {
  const { results } = await c.env.DB.prepare(
    `SELECT q.id, q.status, q.source_kind, q.topic_id, t.exam_subject_id, q.text_md, q.marks, p.year, p.round,
            (SELECT COUNT(*) FROM review r WHERE r.question_id = q.id AND r.decision = 'report') AS reports
       FROM question q JOIN topic t ON t.id = q.topic_id LEFT JOIN paper p ON p.id = q.paper_id
      WHERE q.status = 'draft' OR EXISTS (SELECT 1 FROM review r WHERE r.question_id = q.id AND r.decision = 'report'
                                           AND r.created_at > COALESCE((SELECT MAX(created_at) FROM review r2 WHERE r2.question_id = q.id AND r2.decision != 'report'), 0))
      ORDER BY q.status = 'draft' DESC, q.created_at LIMIT 100`,
  ).all();
  return c.json({ items: results });
});

review.get('/review/:id', async (c) => {
  const id = c.req.param('id');
  const q = await c.env.DB.prepare('SELECT q.*, t.exam_subject_id, p.year, p.round, p.legacy_branch, p.source_url FROM question q JOIN topic t ON t.id = q.topic_id LEFT JOIN paper p ON p.id = q.paper_id WHERE q.id = ?1').bind(id).first();
  if (!q) fail(404, 'question_not_found');
  const [steps, history] = await Promise.all([
    c.env.DB.prepare('SELECT ord, text_md, marks FROM solution_step WHERE question_id = ?1 ORDER BY ord').bind(id).all(),
    c.env.DB.prepare('SELECT reviewer, decision, notes, created_at FROM review WHERE question_id = ?1 ORDER BY id DESC LIMIT 20').bind(id).all(),
  ]);
  return c.json({ question: q, steps: steps.results, history: history.results });
});

const DecisionIn = v.object({
  decision: v.picklist(['approve', 'reject', 'edit']),
  reviewer: v.pipe(v.string(), v.minLength(1), v.maxLength(40)),
  notes: v.optional(v.pipe(v.string(), v.maxLength(1000))),
  textMd: v.optional(v.pipe(v.string(), v.minLength(1), v.maxLength(4000))),
  hintMd: v.optional(v.nullable(v.pipe(v.string(), v.maxLength(1000)))),
  steps: v.optional(v.pipe(v.array(StepIn), v.minLength(1), v.maxLength(15))),
});

/**
 * approve: publish (past-paper only); edit: save changes, stays draft; reject: never shown.
 * Edits and approve can carry new text/steps; marks are recomputed from the steps. One batch.
 */
review.post('/review/:id', vValidator('json', DecisionIn, bad), async (c) => {
  const id = c.req.param('id');
  const d = c.req.valid('json');
  const now = c.get('now');
  const q = await c.env.DB.prepare('SELECT source_kind, status FROM question WHERE id = ?1').bind(id).first<{ source_kind: string; status: string }>();
  if (!q) fail(404, 'question_not_found');
  if (d.decision === 'approve' && q.source_kind !== 'past-paper') fail(409, 'sample_cannot_be_approved');
  const status = d.decision === 'approve' ? 'approved' : d.decision === 'reject' ? 'rejected' : q.source_kind === 'sample' ? q.status : 'draft';
  const stmts: D1PreparedStatement[] = [];
  if (d.steps) {
    const marks = d.steps.reduce((a, s) => a + s.marks, 0);
    if (marks <= 0) fail(400, 'bad_request');
    stmts.push(c.env.DB.prepare('DELETE FROM solution_step WHERE question_id = ?1').bind(id));
    d.steps.forEach((s, i) => stmts.push(c.env.DB.prepare('INSERT INTO solution_step (question_id, ord, text_md, marks) VALUES (?1, ?2, ?3, ?4)').bind(id, i + 1, s.textMd, s.marks)));
    stmts.push(c.env.DB.prepare('UPDATE question SET marks = ?2 WHERE id = ?1').bind(id, marks));
  }
  if (d.textMd !== undefined) stmts.push(c.env.DB.prepare('UPDATE question SET text_md = ?2 WHERE id = ?1').bind(id, d.textMd));
  if (d.hintMd !== undefined) stmts.push(c.env.DB.prepare('UPDATE question SET hint_md = ?2 WHERE id = ?1').bind(id, d.hintMd));
  stmts.push(
    c.env.DB.prepare('UPDATE question SET status = ?2, updated_at = ?3 WHERE id = ?1').bind(id, status, now),
    c.env.DB.prepare('INSERT INTO review (question_id, reviewer, decision, notes, created_at) VALUES (?1, ?2, ?3, ?4, ?5)').bind(id, d.reviewer, d.decision, d.notes ?? null, now),
    // Cached markings were made against the old mark scheme.
    c.env.DB.prepare('DELETE FROM marking_cache WHERE question_id = ?1').bind(id),
  );
  await c.env.DB.batch(stmts);
  return c.json({ ok: true, status });
});
