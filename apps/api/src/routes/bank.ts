import { Hono } from 'hono';
import type { AppEnv } from '../app';
import { fail } from '../lib/http';
import {
  QUESTION_SELECT, applyExamFilter, loadExamSubjects, loadQuestion, loadTopics, parseExamFilter, toSummary, visibleWhere,
  type QuestionRow,
} from '../lib/bank';

export const bank = new Hono<AppEnv>();

/** Every exam subject (stage × branch × subject) with its visible question count. */
bank.get('/exams', async (c) => {
  const exams = await loadExamSubjects(c.env.DB);
  const { results } = await c.env.DB.prepare(
    `SELECT t.exam_subject_id AS e, COUNT(*) AS n FROM question q JOIN topic t ON t.id = q.topic_id WHERE ${visibleWhere(c.env)} GROUP BY t.exam_subject_id`,
  ).all<{ e: string; n: number }>();
  const counts = Object.fromEntries(results.map((r) => [r.e, r.n]));
  return c.json({ exams: exams.map((e) => ({ ...e, questionCount: counts[e.id] ?? 0 })) });
});

bank.get('/topics', async (c) => {
  const filter = parseExamFilter((k) => c.req.query(k));
  if (!filter) fail(400, 'bad_request');
  const topics = await loadTopics(c.env.DB, filter);
  const { results } = await c.env.DB.prepare(
    `SELECT q.topic_id AS topic_id, COUNT(*) AS n FROM question q WHERE ${visibleWhere(c.env)} GROUP BY q.topic_id`,
  ).all<{ topic_id: string; n: number }>();
  const counts = Object.fromEntries(results.map((r) => [r.topic_id, r.n]));
  return c.json({ topics: topics.map((t) => ({ ...t, questionCount: counts[t.id] ?? 0 })) });
});

bank.get('/questions', async (c) => {
  const filter = parseExamFilter((k) => c.req.query(k));
  if (!filter) fail(400, 'bad_request');
  const where = [visibleWhere(c.env)];
  const args: (string | number)[] = [];
  applyExamFilter(filter, where, args);
  const topic = c.req.query('topic');
  const chapter = c.req.query('chapter');
  const year = c.req.query('year');
  const round = c.req.query('round');
  const difficulty = c.req.query('difficulty');
  if (topic) { args.push(topic); where.push(`q.topic_id = ?${args.length}`); }
  if (chapter) { args.push(Number(chapter)); where.push(`t.chapter_no = ?${args.length}`); }
  if (year) { args.push(Number(year)); where.push(`p.year = ?${args.length}`); }
  if (round) { args.push(Number(round)); where.push(`p.round = ?${args.length}`); }
  if (difficulty) { args.push(Number(difficulty)); where.push(`q.difficulty = ?${args.length}`); }
  const { results } = await c.env.DB.prepare(
    `${QUESTION_SELECT} WHERE ${where.join(' AND ')}
     ORDER BY e.stage DESC, e.branch DESC, e.sort, t.chapter_no, t.sort, q.difficulty, q.id LIMIT 200`,
  )
    .bind(...args)
    .all<QuestionRow>();
  return c.json({ questions: results.map(toSummary) });
});

bank.get('/questions/:id', async (c) => {
  const q = await loadQuestion(c.env, c.req.param('id'));
  if (!q) fail(404, 'question_not_found');
  return c.json({ question: q });
});
