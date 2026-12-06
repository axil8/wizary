// Zaid's exam dates page (Z27): every round of every exam grade, and its papers, edited from his phone on /dates.
// Mounted under /api/admin, so Bearer ADMIN_TOKEN is already checked. The database checks the rules too
// (migration 0014): dates in order, confirmed needs a source, a paper inside its round and of its grade.
import { Hono } from 'hono';
import * as v from 'valibot';
import { vValidator } from '@hono/valibot-validator';
import { DATE_RE, TIME_RE, type ExamWindow } from '@wizary/shared';
import type { AppEnv } from '../app';
import { fail } from '../lib/http';
import { loadCalendar } from '../lib/calendar';

export const dates = new Hono<AppEnv>();

const Day = v.pipe(v.string(), v.regex(DATE_RE));
const Https = v.nullable(v.pipe(v.string(), v.maxLength(300), v.regex(/^https:\/\/[^\s"'<>]+$/)));
const Time = v.nullable(v.pipe(v.string(), v.regex(TIME_RE)));
const Key = { stage: v.pipe(v.number(), v.integer(), v.minValue(1), v.maxValue(12)), round: v.picklist([1, 2, 3, 4]), year: v.pipe(v.number(), v.integer(), v.minValue(2024), v.maxValue(2100)) };

const WindowIn = v.object({
  ...Key,
  startsOn: Day,
  endsOn: Day,
  resultsOn: v.nullable(Day),
  confirmed: v.boolean(),
  sourceUrl: Https,
  resultsUrl: Https,
  cutFrom: Time,
  cutTo: Time,
});
const SittingIn = v.object({ ...Key, examSubjectId: v.pipe(v.string(), v.regex(/^[a-z0-9-]{2,40}$/)), day: Day });
const SittingKey = v.object({ ...Key, examSubjectId: v.pipe(v.string(), v.regex(/^[a-z0-9-]{2,40}$/)) });
const bad = (r: { success: boolean }) => { if (!r.success) fail(400, 'bad_request'); };

/** Why a round cannot be saved, in plain words for the page; null when it can. */
export function windowProblem(w: v.InferOutput<typeof WindowIn>): string | null {
  if (w.endsOn < w.startsOn) return 'ends_before_start';
  if (w.resultsOn && w.resultsOn <= w.endsOn) return 'results_before_end';
  if (w.confirmed && !w.sourceUrl) return 'confirmed_needs_source';
  if ((w.cutFrom === null) !== (w.cutTo === null) || (w.cutFrom && w.cutTo && w.cutTo <= w.cutFrom)) return 'bad_cut_hours';
  return null;
}

dates.get('/calendar', async (c) => {
  const cal = await loadCalendar(c.env.DB);
  const { results } = await c.env.DB.prepare(
    `SELECT e.id, e.stage, e.branch, e.name_ar FROM exam_subject e JOIN grade g ON g.stage = e.stage
      WHERE g.ministerial = 1 ORDER BY e.stage DESC, e.branch DESC, e.sort`,
  ).all<{ id: string; stage: number; branch: string; name_ar: string }>();
  return c.json({
    windows: cal.windows.map((w, i) => ({ ...w, updatedAt: cal.updated[i]!.at, updatedBy: cal.updated[i]!.by })),
    sittings: cal.sittings,
    subjects: results.map((s) => ({ id: s.id, stage: s.stage, branch: s.branch, nameAr: s.name_ar })),
  });
});

dates.put('/calendar/window', vValidator('json', WindowIn, bad), async (c) => {
  const w = c.req.valid('json');
  const problem = windowProblem(w);
  if (problem) fail(400, problem);
  if (!(await c.env.DB.prepare('SELECT 1 FROM grade WHERE stage = ?1 AND ministerial = 1').bind(w.stage).first())) fail(404, 'unknown_grade');
  // Moving a round must not leave a paper outside it: say so instead of keeping a wrong timetable.
  const outside = await c.env.DB.prepare(
    'SELECT COUNT(*) AS n FROM exam_sitting WHERE stage = ?1 AND round = ?2 AND year = ?3 AND (day < ?4 OR day > ?5)',
  ).bind(w.stage, w.round, w.year, w.startsOn, w.endsOn).first<{ n: number }>();
  if ((outside?.n ?? 0) > 0) fail(409, 'papers_outside_round');
  await c.env.DB.prepare(
    `INSERT INTO exam_window (stage, round, year, starts_on, ends_on, results_on, confirmed, source_url, results_url, cut_from, cut_to, updated_at, updated_by)
     VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11, ?12, 'zaid')
     ON CONFLICT(stage, round, year) DO UPDATE SET starts_on = excluded.starts_on, ends_on = excluded.ends_on, results_on = excluded.results_on,
       confirmed = excluded.confirmed, source_url = excluded.source_url, results_url = excluded.results_url, cut_from = excluded.cut_from,
       cut_to = excluded.cut_to, updated_at = excluded.updated_at, updated_by = excluded.updated_by`,
  ).bind(w.stage, w.round, w.year, w.startsOn, w.endsOn, w.resultsOn, w.confirmed ? 1 : 0, w.sourceUrl, w.resultsUrl, w.cutFrom, w.cutTo, c.get('now')).run();
  return c.json({ ok: true });
});

dates.delete('/calendar/window', vValidator('json', v.object(Key), bad), async (c) => {
  const k = c.req.valid('json');
  // Papers go with their round (ON DELETE CASCADE).
  const r = await c.env.DB.prepare('DELETE FROM exam_window WHERE stage = ?1 AND round = ?2 AND year = ?3').bind(k.stage, k.round, k.year).run();
  if (!r.meta.changes) fail(404, 'not_found');
  return c.json({ ok: true });
});

dates.put('/calendar/sitting', vValidator('json', SittingIn, bad), async (c) => {
  const s = c.req.valid('json');
  const db = c.env.DB;
  const ok = await db.prepare(
    `SELECT 1 FROM exam_window w JOIN exam_subject e ON e.id = ?4 AND e.stage = w.stage
      WHERE w.stage = ?1 AND w.round = ?2 AND w.year = ?3 AND ?5 BETWEEN w.starts_on AND w.ends_on`,
  ).bind(s.stage, s.round, s.year, s.examSubjectId, s.day).first();
  if (!ok) fail(400, 'sitting_outside_window');
  // One day per subject per round: replace the old day, if any.
  await db.batch([
    db.prepare('DELETE FROM exam_sitting WHERE stage = ?1 AND round = ?2 AND year = ?3 AND exam_subject_id = ?4').bind(s.stage, s.round, s.year, s.examSubjectId),
    db.prepare('INSERT INTO exam_sitting (stage, round, year, exam_subject_id, day) VALUES (?1, ?2, ?3, ?4, ?5)').bind(s.stage, s.round, s.year, s.examSubjectId, s.day),
  ]);
  return c.json({ ok: true });
});

dates.delete('/calendar/sitting', vValidator('json', SittingKey, bad), async (c) => {
  const s = c.req.valid('json');
  const r = await c.env.DB.prepare('DELETE FROM exam_sitting WHERE stage = ?1 AND round = ?2 AND year = ?3 AND exam_subject_id = ?4')
    .bind(s.stage, s.round, s.year, s.examSubjectId).run();
  if (!r.meta.changes) fail(404, 'not_found');
  return c.json({ ok: true });
});

export type AdminWindow = ExamWindow & { updatedAt: number; updatedBy: string };
