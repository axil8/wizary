// Learn first (Z29), modules `learn` and `daily_cards`, both off by default.
// Subject → chapter → topic → a short lesson (cards, worked example, spot the mistake, summary) → 3 easy tries
// → the bank's easiest questions on the topic. Daily flashcards come from the same lessons; their schedule and
// the streak live on the student's phone only. Stored content, no model call: $0 a use.
import { Hono } from 'hono';
import { flashcardId, type Lesson } from '@wizary/shared';
import type { AppEnv } from '../app';
import type { Env } from '../env';
import { fail } from '../lib/http';
import { QUESTION_SELECT, examOpenWhere, toSummary, visibleWhere, type QuestionRow } from '../lib/bank';
import { LEARN_FILES, learnFileFor, lessonFor } from '../learn/content';

export const learn = new Hono<AppEnv>();

/** Drafts show only where samples are on, labelled; approved lessons always. */
const lessonVisible = (env: Env, l: Lesson) => l.status === 'approved' || env.SHOW_SAMPLES === '1';

interface OpenExam { id: string; stage: number; branch: string; subject: string; name_ar: string }

async function openExams(env: Env, ids: string[]): Promise<OpenExam[]> {
  if (ids.length === 0) return [];
  const marks = ids.map((_, i) => `?${i + 1}`).join(', ');
  const { results } = await env.DB.prepare(
    `SELECT e.id, e.stage, e.branch, e.subject, e.name_ar FROM exam_subject e WHERE e.id IN (${marks}) AND ${examOpenWhere('e')} ORDER BY e.stage DESC, e.sort`,
  ).bind(...ids).all<OpenExam>();
  return results;
}

/** Subjects that have lessons and are switched on. */
learn.get('/learn', async (c) => {
  const withLessons = LEARN_FILES.filter((f) => f.lessons.some((l) => lessonVisible(c.env, l)));
  const exams = await openExams(c.env, withLessons.map((f) => f.examSubjectId));
  // A lesson counts only once its topic is in the database (a subject's topics arrive with its question bank).
  const topics = exams.length
    ? await c.env.DB.prepare(`SELECT id FROM topic WHERE exam_subject_id IN (${exams.map((_, i) => `?${i + 1}`).join(', ')})`).bind(...exams.map((e) => e.id)).all<{ id: string }>()
    : { results: [] };
  const have = new Set(topics.results.map((t) => t.id));
  return c.json({
    subjects: exams
      .map((e) => ({ id: e.id, stage: e.stage, branch: e.branch, nameAr: e.name_ar, lessons: learnFileFor(e.id)!.lessons.filter((l) => lessonVisible(c.env, l) && have.has(l.topicId)).length }))
      .filter((s) => s.lessons > 0),
  });
});

/** One subject: its chapters and topics, which have a lesson, and how many questions each topic has. */
learn.get('/learn/subject/:exam', async (c) => {
  const exam = c.req.param('exam');
  const [open] = await openExams(c.env, [exam]);
  const f = learnFileFor(exam);
  if (!open || !f || !f.lessons.some((l) => lessonVisible(c.env, l))) fail(404, 'not_found');
  const [topics, counts] = await Promise.all([
    c.env.DB.prepare('SELECT id, chapter_no AS no, chapter_name AS chapter, name, sort FROM topic WHERE exam_subject_id = ?1 ORDER BY chapter_no, sort')
      .bind(exam).all<{ id: string; no: number; chapter: string; name: string }>(),
    c.env.DB.prepare(`SELECT q.topic_id AS t, COUNT(*) AS n FROM question q JOIN topic t ON t.id = q.topic_id WHERE t.exam_subject_id = ?1 AND ${visibleWhere(c.env)} GROUP BY q.topic_id`)
      .bind(exam).all<{ t: string; n: number }>(),
  ]);
  const n = new Map(counts.results.map((r) => [r.t, r.n]));
  const lessons = new Map(f!.lessons.filter((l) => lessonVisible(c.env, l)).map((l) => [l.topicId, l]));
  if (!topics.results.some((t) => lessons.has(t.id))) fail(404, 'not_found'); // its topics are not loaded yet
  return c.json({
    exam: { id: open.id, stage: open.stage, branch: open.branch, nameAr: open.name_ar },
    topics: topics.results.map((t) => {
      const l = lessons.get(t.id);
      return { topicId: t.id, chapterNo: t.no, chapterName: t.chapter, name: t.name, minutes: l?.minutes ?? null, draft: l ? l.status === 'draft' : null, questions: n.get(t.id) ?? 0 };
    }),
  });
});

/** One topic's lesson, its textbook method, and the bank's 3 easiest questions on it. */
learn.get('/learn/topic/:topic', async (c) => {
  const topicId = c.req.param('topic');
  const hit = lessonFor(topicId);
  if (!hit || !lessonVisible(c.env, hit.lesson)) fail(404, 'not_found');
  const t = await c.env.DB.prepare(
    `SELECT t.id, t.name, t.chapter_no AS no, t.chapter_name AS chapter, t.exam_subject_id AS exam FROM topic t JOIN exam_subject e ON e.id = t.exam_subject_id WHERE t.id = ?1 AND ${examOpenWhere('e')}`,
  ).bind(topicId).first<{ id: string; name: string; no: number; chapter: string; exam: string }>();
  if (!t) fail(404, 'not_found');
  const { results } = await c.env.DB.prepare(`${QUESTION_SELECT} WHERE q.topic_id = ?1 AND ${visibleWhere(c.env)} ORDER BY q.difficulty, q.marks, q.id LIMIT 3`)
    .bind(topicId).all<QuestionRow>();
  const { lesson, file } = hit;
  const book = file.books.find((b) => b.id === lesson.bookId)!;
  // Next topic in the subject, so the lesson ends with somewhere to go.
  const next = await c.env.DB.prepare(
    'SELECT id, name FROM topic WHERE exam_subject_id = ?1 AND (chapter_no > ?2 OR (chapter_no = ?2 AND sort > (SELECT sort FROM topic WHERE id = ?3))) ORDER BY chapter_no, sort LIMIT 1',
  ).bind(t.exam, t.no, t.id).first<{ id: string; name: string }>();
  return c.json({
    topic: { id: t.id, name: t.name, chapterNo: t.no, chapterName: t.chapter, examSubjectId: t.exam },
    lesson: { minutes: lesson.minutes, draft: lesson.status === 'draft', cards: lesson.cards, tries: lesson.tries, flashcards: lesson.flashcards.length },
    method: { ...lesson.method, book: { titleAr: book.titleAr, editionYear: book.editionYear, confirmed: book.confirmed, noteAr: book.noteAr } },
    questions: results.map(toSummary),
    next: next && lessonFor(next.id) && lessonVisible(c.env, lessonFor(next.id)!.lesson) ? next : null,
  });
});

/** Daily cards: every flashcard of the chosen subjects' visible lessons. The phone picks today's and keeps score. */
learn.get('/cards', async (c) => {
  const ids = (c.req.query('exams') ?? '').split(',').map((s) => s.trim()).filter(Boolean).slice(0, 20);
  const open = await openExams(c.env, ids.length ? ids : LEARN_FILES.map((f) => f.examSubjectId));
  const names = new Map<string, string>();
  const topicRows = open.length
    ? await c.env.DB.prepare(`SELECT id, name FROM topic WHERE exam_subject_id IN (${open.map((_, i) => `?${i + 1}`).join(', ')})`).bind(...open.map((e) => e.id)).all<{ id: string; name: string }>()
    : { results: [] };
  for (const r of topicRows.results) names.set(r.id, r.name);
  const cards = open.flatMap((e) =>
    (learnFileFor(e.id)?.lessons ?? []).filter((l) => lessonVisible(c.env, l) && names.has(l.topicId)).flatMap((l) =>
      l.flashcards.map((f, i) => ({ id: flashcardId(l.topicId, i), topicId: l.topicId, topicName: names.get(l.topicId)!, examSubjectId: e.id, frontMd: f.frontMd, backMd: f.backMd, draft: l.status === 'draft' })),
    ),
  );
  return c.json({ cards });
});
