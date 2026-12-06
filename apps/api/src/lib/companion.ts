// The exam-year companion's read (Z20), shared with exam season mode (Z27): per subject of the student's stage and
// branch, how much is solved, readiness from marked work, when they last worked on it, and the next questions to
// try; plus due mistakes and what was solved since the start of the day (so the plan can tick itself).
// Stored data only, no model call. The student's target and expected marks never come here: they stay on the device.
import type { Context } from 'hono';
import type { QuestionSummary } from '@wizary/shared';
import type { AppEnv } from '../app';
import { getCaller } from './caller';
import { fail } from './http';
import { QUESTION_SELECT, applyExamFilter, loadExamSubjects, parseExamFilter, toSummary, visibleWhere, type QuestionRow } from './bank';
import { NOT_VARIANT } from './practice';
export interface CompanionSubject {
  id: string;
  nameAr: string;
  /** The subject is switched on and its stage is open. */
  open: boolean;
  /** Questions available (variants not counted), how many the student has marked, and the marks of the latest attempts. */
  total: number;
  done: number;
  score: number;
  max: number;
  readiness: number | null;
  lastAt: number | null;
  next: QuestionSummary[];
}

const DAY = 86_400_000;

export async function companionData(c: Context<AppEnv>, only?: Set<string>) {
  const now = c.get('now');
  const caller = await getCaller(c);
  const filter = parseExamFilter((k) => c.req.query(k));
  if (!filter || filter.subject !== undefined || filter.examSubjectId !== undefined) fail(400, 'bad_request');
  const sinceRaw = c.req.query('since');
  const since = sinceRaw === undefined ? now - DAY : Number(sinceRaw);
  // Two days back at most: the plan only needs today's ticks.
  if (!Number.isInteger(since) || since > now || since < now - 2 * DAY) fail(400, 'bad_request');

  // ?1 = owner and ?2 = now in every query below; the exam predicates bind after them.
  const ew: string[] = [];
  const args: (string | number)[] = [caller.owner, now];
  applyExamFilter(filter, ew, args);
  const vis = [visibleWhere(c.env), NOT_VARIANT(), ...ew].join(' AND ');
  const db = c.env.DB;
  const [exams, stats, next, due, doneRows] = await Promise.all([
    loadExamSubjects(db),
    db.prepare(
      `SELECT e.id AS exam, COUNT(DISTINCT q.id) AS total, COUNT(DISTINCT a.question_id) AS done, MAX(a.created_at) AS last_at,
              COALESCE(SUM(CASE WHEN a.id = (SELECT MAX(id) FROM attempt b WHERE b.owner = a.owner AND b.question_id = a.question_id) THEN a.score END), 0) AS score,
              COALESCE(SUM(CASE WHEN a.id = (SELECT MAX(id) FROM attempt b WHERE b.owner = a.owner AND b.question_id = a.question_id) THEN a.max END), 0) AS max
         FROM question q JOIN topic t ON t.id = q.topic_id JOIN exam_subject e ON e.id = t.exam_subject_id
         LEFT JOIN attempt a ON a.question_id = q.id AND a.owner = ?1
        WHERE ?2 = ?2 AND ${vis} GROUP BY e.id`,
    ).bind(...args).all<{ exam: string; total: number; done: number; last_at: number | null; score: number; max: number }>(),
    // Two unattempted questions per subject: weakest topic first (lost marks), then easiest, then id.
    db.prepare(
      `SELECT * FROM (
         SELECT x.*, ROW_NUMBER() OVER (PARTITION BY x.exam_subject_id ORDER BY COALESCE(w.acc, 2), x.difficulty, x.id) AS rn
           FROM (${QUESTION_SELECT} WHERE ?2 = ?2 AND ${vis}
                   AND NOT EXISTS (SELECT 1 FROM attempt a WHERE a.owner = ?1 AND a.question_id = q.id)) x
           LEFT JOIN (SELECT q2.topic_id AS tid, 1.0 * SUM(a.score) / SUM(a.max) AS acc
                        FROM attempt a JOIN question q2 ON q2.id = a.question_id WHERE a.owner = ?1 GROUP BY q2.topic_id) w ON w.tid = x.topic_id
       ) WHERE rn <= 2`,
    ).bind(...args).all<QuestionRow>(),
    db.prepare(
      `${QUESTION_SELECT} JOIN review_card r ON r.question_id = q.id AND r.owner = ?1
        WHERE r.due_at <= ?2 AND ${vis} ORDER BY r.due_at, q.id LIMIT ${only ? 100 : 5}`,
    ).bind(...args).all<QuestionRow>(),
    db.prepare('SELECT DISTINCT question_id FROM attempt WHERE owner = ?1 AND created_at >= ?2').bind(caller.owner, since).all<{ question_id: string }>(),
  ]);

  const byExam = new Map(stats.results.map((r) => [r.exam, r]));
  const nextBy = new Map<string, QuestionSummary[]>();
  for (const r of next.results) nextBy.set(r.exam_subject_id, [...(nextBy.get(r.exam_subject_id) ?? []), toSummary(r)]);
  // Every subject of the stage and branch is listed, open or not, so the student sees the whole year.
  const subjects: CompanionSubject[] = exams
    .filter((e) => (filter.stage === undefined || e.stage === filter.stage) && (filter.branch === undefined || e.branch === filter.branch))
    .filter((e) => !only || only.has(e.id))
    .map((e) => {
      const s = byExam.get(e.id);
      const max = s?.max ?? 0;
      return {
        id: e.id,
        nameAr: e.nameAr,
        open: e.live,
        total: s?.total ?? 0,
        done: s?.done ?? 0,
        score: s?.score ?? 0,
        max,
        readiness: max > 0 ? Math.round((100 * (s?.score ?? 0)) / max) : null,
        lastAt: s?.last_at ?? null,
        next: nextBy.get(e.id) ?? [],
      };
    });
  const dueList = due.results.map(toSummary).filter((q) => !only || only.has(q.examSubjectId)).slice(0, 5);
  return { subjects, due: dueList, doneSince: doneRows.results.map((r) => r.question_id), since };
}
