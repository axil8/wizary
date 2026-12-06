// M5: internal ingest + review tooling (Bearer ADMIN_TOKEN, mounted under /api/admin).
// Only past-paper items can be approved (the database refuses an approved sample).
// Z4: items loaded from the content pipeline (scripts/pipeline/load.mjs) carry a pipeline_item row and stay
// hidden until Zaid lets them through: the ones the checks could not prove and a random 10% one by one
// (the queue), the rest of a run in one go once its queue is done. A sample is let through without
// becoming 'approved': it stays a labelled «نموذج تجريبي».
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

/**
 * The queue: pipeline items the checks could not prove, then the random spot checks, then other drafts
 * (oldest first), then anything students reported. A pipeline item the checks proved and that was not
 * picked for a spot check is not listed: it waits for "approve the rest" of its run.
 */
review.get('/review/queue', async (c) => {
  const { results } = await c.env.DB.prepare(
    `SELECT q.id, q.status, q.source_kind, q.topic_id, t.exam_subject_id, q.text_md, q.marks, q.number, p.year, p.round,
            pi.run_id, pi.queue_why, pi.verdict,
            (SELECT COUNT(*) FROM review r WHERE r.question_id = q.id AND r.decision = 'report') AS reports
       FROM question q JOIN topic t ON t.id = q.topic_id LEFT JOIN paper p ON p.id = q.paper_id
       LEFT JOIN pipeline_item pi ON pi.question_id = q.id
      WHERE (pi.question_id IS NULL AND q.status = 'draft')
         OR (pi.queue_why != 'none' AND pi.released_at IS NULL AND q.status != 'rejected')
         OR EXISTS (SELECT 1 FROM review r WHERE r.question_id = q.id AND r.decision = 'report'
                     AND r.created_at > COALESCE((SELECT MAX(created_at) FROM review r2 WHERE r2.question_id = q.id AND r2.decision != 'report'), 0))
      ORDER BY CASE pi.queue_why WHEN 'unproven' THEN 0 WHEN 'spot-check' THEN 1 ELSE 2 END, q.status = 'draft' DESC, q.created_at, q.id LIMIT 100`,
  ).all();
  return c.json({ items: results });
});

/** SQL for one run's counts. `open` = not yet let through and not rejected. */
const RUN_COUNTS = `SELECT pi.run_id, MAX(pi.run_title) AS run_title, MAX(q.source_kind) AS source_kind, MAX(t.exam_subject_id) AS exam_subject_id,
    COUNT(*) AS total,
    SUM(pi.queue_why != 'none') AS queued,
    SUM(pi.queue_why != 'none' AND pi.released_at IS NULL AND q.status != 'rejected') AS queue_open,
    SUM(pi.queue_why = 'none' AND pi.released_at IS NULL AND q.status != 'rejected') AS rest_open,
    SUM(pi.released_at IS NOT NULL AND q.status != 'rejected') AS released,
    SUM(q.status = 'rejected') AS rejected,
    MAX(pi.loaded_at) AS loaded_at
  FROM pipeline_item pi JOIN question q ON q.id = pi.question_id JOIN topic t ON t.id = q.topic_id`;

interface RunRow { run_id: string; run_title: string; source_kind: string; exam_subject_id: string; total: number; queued: number; queue_open: number; rest_open: number; released: number; rejected: number; loaded_at: number }

/** Every loaded pipeline run, newest first, with how far Zaid's review of it has got. */
review.get('/review/runs', async (c) => {
  const { results } = await c.env.DB.prepare(`${RUN_COUNTS} GROUP BY pi.run_id ORDER BY loaded_at DESC LIMIT 50`).all<RunRow>();
  return c.json({ runs: results });
});

const ReviewerIn = v.object({ reviewer: v.pipe(v.string(), v.minLength(1), v.maxLength(40)) });

/**
 * Lets through every item of a run that the checks proved and that was not in the queue. Refused while
 * the run's queue still has open items: the spot checks are how Zaid trusts the rest.
 */
review.post('/review/runs/:runId/approve-rest', vValidator('json', ReviewerIn, bad), async (c) => {
  const runId = c.req.param('runId');
  const { reviewer } = c.req.valid('json');
  const now = c.get('now');
  const run = await c.env.DB.prepare(`${RUN_COUNTS} WHERE pi.run_id = ?1 GROUP BY pi.run_id`).bind(runId).first<RunRow>();
  if (!run) fail(404, 'run_not_found');
  if (run.queue_open > 0) fail(409, 'queue_not_done');
  const open = `SELECT pi.question_id FROM pipeline_item pi JOIN question q ON q.id = pi.question_id
                 WHERE pi.run_id = ?1 AND pi.queue_why = 'none' AND pi.released_at IS NULL AND q.status != 'rejected'`;
  const db = c.env.DB;
  await db.batch([
    db.prepare(`INSERT INTO review (question_id, reviewer, decision, notes, created_at) SELECT question_id, ?2, 'approve', 'proved by the checks; approved with the rest of the run', ?3 FROM (${open})`).bind(runId, reviewer, now),
    // Release first, then publish: the database refuses an approved item that is not released.
    db.prepare(`UPDATE pipeline_item SET released_at = ?2 WHERE question_id IN (${open})`).bind(runId, now),
    db.prepare(
      `UPDATE question SET status = 'approved', updated_at = ?2 WHERE source_kind = 'past-paper' AND status != 'rejected'
          AND id IN (SELECT question_id FROM pipeline_item WHERE run_id = ?1 AND queue_why = 'none' AND released_at = ?2)`,
    ).bind(runId, now),
  ]);
  return c.json({ ok: true, released: run.rest_open });
});

review.get('/review/:id', async (c) => {
  const id = c.req.param('id');
  const q = await c.env.DB.prepare(
    `SELECT q.*, t.exam_subject_id, e.stage, e.branch, e.subject, e.name_ar AS subject_ar, p.year, p.round, p.legacy_branch, p.source_url
       FROM question q JOIN topic t ON t.id = q.topic_id JOIN exam_subject e ON e.id = t.exam_subject_id LEFT JOIN paper p ON p.id = q.paper_id WHERE q.id = ?1`,
  ).bind(id).first();
  if (!q) fail(404, 'question_not_found');
  const [steps, history, pi] = await Promise.all([
    c.env.DB.prepare('SELECT ord, text_md, marks, accept_md, check_json IS NOT NULL AS checkable FROM solution_step WHERE question_id = ?1 ORDER BY ord').bind(id).all(),
    c.env.DB.prepare('SELECT reviewer, decision, notes, created_at FROM review WHERE question_id = ?1 ORDER BY id DESC LIMIT 20').bind(id).all(),
    c.env.DB.prepare('SELECT run_id, run_title, verdict, queue_why, review_json, released_at FROM pipeline_item WHERE question_id = ?1').bind(id)
      .first<{ run_id: string; run_title: string; verdict: string; queue_why: string; review_json: string; released_at: number | null }>(),
  ]);
  const pipeline = pi
    ? { runId: pi.run_id, runTitle: pi.run_title, verdict: pi.verdict, queueWhy: pi.queue_why, released: pi.released_at !== null, review: JSON.parse(pi.review_json) }
    : null;
  return c.json({ question: q, steps: steps.results, history: history.results, pipeline });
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
  const q = await c.env.DB.prepare('SELECT q.source_kind, q.status, pi.question_id IS NOT NULL AS piped, (SELECT COUNT(*) FROM solution_step s WHERE s.question_id = q.id) AS n FROM question q LEFT JOIN pipeline_item pi ON pi.question_id = q.id WHERE q.id = ?1')
    .bind(id).first<{ source_kind: string; status: string; piped: number; n: number }>();
  if (!q) fail(404, 'question_not_found');
  // A pipeline sample is let through as a labelled sample; any other sample cannot be approved.
  if (d.decision === 'approve' && q.source_kind !== 'past-paper' && !q.piped) fail(409, 'sample_cannot_be_approved');
  const status = d.decision === 'reject' ? 'rejected' : d.decision === 'approve' ? (q.source_kind === 'past-paper' ? 'approved' : 'draft-sample') : q.source_kind === 'sample' ? 'draft-sample' : 'draft';
  const stmts: D1PreparedStatement[] = [];
  if (d.steps) {
    const marks = d.steps.reduce((a, s) => a + s.marks, 0);
    if (marks <= 0) fail(400, 'bad_request');
    if (d.steps.length === q.n) {
      // Same number of steps: edit in place, so each step keeps its checkable result and "why" notes.
      d.steps.forEach((s, i) => stmts.push(c.env.DB.prepare('UPDATE solution_step SET text_md = ?3, marks = ?4 WHERE question_id = ?1 AND ord = ?2').bind(id, i + 1, s.textMd, s.marks)));
    } else {
      stmts.push(c.env.DB.prepare('DELETE FROM solution_step WHERE question_id = ?1').bind(id));
      d.steps.forEach((s, i) => stmts.push(c.env.DB.prepare('INSERT INTO solution_step (question_id, ord, text_md, marks) VALUES (?1, ?2, ?3, ?4)').bind(id, i + 1, s.textMd, s.marks)));
    }
    stmts.push(c.env.DB.prepare('UPDATE question SET marks = ?2 WHERE id = ?1').bind(id, marks));
  }
  // Release before the status changes: the database refuses an approved pipeline item that is not released.
  if (d.decision === 'approve' && q.piped) stmts.push(c.env.DB.prepare('UPDATE pipeline_item SET released_at = COALESCE(released_at, ?2) WHERE question_id = ?1').bind(id, now));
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
