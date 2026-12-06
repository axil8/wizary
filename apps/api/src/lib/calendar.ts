// The exam calendar (Z27, migration 0014): rounds per grade and their papers, read from D1 so the dates are
// settings Zaid edits on /dates, never code.
import type { ExamCalendar, ExamSitting, ExamWindow, Round } from '@wizary/shared';

interface WindowRow {
  stage: number; round: number; year: number; starts_on: string; ends_on: string; results_on: string | null;
  confirmed: number; source_url: string | null; results_url: string | null; cut_from: string | null; cut_to: string | null;
  updated_at: number; updated_by: string;
}

export const toWindow = (r: WindowRow): ExamWindow => ({
  stage: r.stage, round: r.round as Round, year: r.year, startsOn: r.starts_on, endsOn: r.ends_on, resultsOn: r.results_on,
  confirmed: r.confirmed === 1, sourceUrl: r.source_url, resultsUrl: r.results_url, cutFrom: r.cut_from, cutTo: r.cut_to,
});

/** Every round from `fromYear` on (all of them when omitted), with their papers. */
export async function loadCalendar(db: D1Database, fromYear = 0): Promise<ExamCalendar & { updated: { at: number; by: string }[] }> {
  const [w, s] = await Promise.all([
    db.prepare('SELECT * FROM exam_window WHERE year >= ?1 ORDER BY stage DESC, year, round').bind(fromYear).all<WindowRow>(),
    db.prepare('SELECT stage, round, year, exam_subject_id, day FROM exam_sitting WHERE year >= ?1 ORDER BY day, exam_subject_id')
      .bind(fromYear).all<{ stage: number; round: number; year: number; exam_subject_id: string; day: string }>(),
  ]);
  const sittings: ExamSitting[] = s.results.map((r) => ({ stage: r.stage, round: r.round as Round, year: r.year, day: r.day, examSubjectId: r.exam_subject_id }));
  return { windows: w.results.map(toWindow), sittings, updated: w.results.map((r) => ({ at: r.updated_at, by: r.updated_by })) };
}
