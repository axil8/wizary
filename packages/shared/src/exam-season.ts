// Exam season mode (Z27): what the app should be on a given Baghdad day of the exam season. Pure functions only,
// shared by the API tests and the web app. The dates are settings Zaid edits on /dates (D1 `exam_window`,
// `exam_sitting`, migration 0014), never code. Marks the student types after the results stay on the device.
import { baghdadDay } from './season';
import type { Round } from './types';

/** One round of the national exam for one grade, as stored in `exam_window`. Days are Baghdad 'YYYY-MM-DD'. */
export interface ExamWindow {
  stage: number;
  round: Round;
  year: number;
  startsOn: string;
  endsOn: string;
  /** Day the results come out; null while unknown. */
  resultsOn: string | null;
  /** The ministry announced it (with a source). Unconfirmed dates show «موعد تقديري». */
  confirmed: boolean;
  sourceUrl: string | null;
  /** Where students look up their results, when known. */
  resultsUrl: string | null;
  /** Hours the internet is usually cut on exam mornings, Baghdad time 'HH:MM'; null when unknown. */
  cutFrom: string | null;
  cutTo: string | null;
}

/** One paper of a round: which exam subject is sat on which day. */
export interface ExamSitting {
  stage: number;
  round: Round;
  year: number;
  day: string;
  examSubjectId: string;
}

export interface ExamCalendar {
  windows: ExamWindow[];
  sittings: ExamSitting[];
}

/** What the student typed after a round's results: marks out of 100 and the subjects they sit again. */
export interface RoundResult {
  marks: Record<string, number>;
  retake: string[];
}
/** Keyed by `${year}-${round}` (resultKey). */
export type DeviceResults = Record<string, RoundResult>;
export const resultKey = (w: Pick<ExamWindow, 'year' | 'round'>) => `${w.year}-${w.round}`;

/** Quiet mode starts this many days before a round's first paper. ASSUMED: one week; Zaid can change it here. */
export const QUIET_DAYS = 7;
/** The results and "well done" screens stay this long after results day, then the normal home comes back. */
export const AFTER_DAYS = 30;
/** A subject under this mark goes to the next round. ASSUMED: 50 out of 100 for every grade. */
export const PASS_MARK = 50;

export const DATE_RE = /^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/;
export const TIME_RE = /^([01]\d|2[0-3]):[0-5]\d$/;

/** Whole days from `a` to `b` (both 'YYYY-MM-DD'). */
export function dayDiff(a: string, b: string): number {
  return Math.round((Date.parse(`${b}T00:00:00Z`) - Date.parse(`${a}T00:00:00Z`)) / 86_400_000);
}
export const addDays = (d: string, n: number) => new Date(Date.parse(`${d}T00:00:00Z`) + n * 86_400_000).toISOString().slice(0, 10);

export type SeasonPhase =
  | { kind: 'none' }
  /** From QUIET_DAYS before the first paper to the last one: no new work, only tomorrow's subject. */
  | { kind: 'quiet'; window: ExamWindow; daysToStart: number; today: ExamSitting | null; next: ExamSitting | null; papers: ExamSitting[] }
  /** The round is over, the results are not out yet. */
  | { kind: 'waiting'; window: ExamWindow }
  /** Results day has come and the student has not typed their marks yet. */
  | { kind: 'results'; window: ExamWindow; next: ExamWindow | null }
  /** Marks typed, nothing to sit again. */
  | { kind: 'passed'; window: ExamWindow; result: RoundResult }
  /** Marks typed with subjects to sit again: the next round's track, open by itself. `next` null = no dates yet. */
  | { kind: 'retake'; from: ExamWindow; next: ExamWindow | null; subjects: string[]; daysToStart: number | null };

/**
 * The phase for one student. Round 1 applies to every student of the grade; a later round applies only when the
 * student typed subjects to sit again after the round before it. Branch only filters which papers are theirs.
 */
export function seasonPhase(input: {
  calendar: ExamCalendar;
  stage: number;
  /** The student's exam subjects (their stage and branch); papers of other subjects are not theirs. */
  subjects: string[];
  results: DeviceResults;
  now: number;
}): SeasonPhase {
  const today = baghdadDay(input.now);
  const windows = input.calendar.windows
    .filter((w) => w.stage === input.stage)
    .sort((a, b) => a.year - b.year || a.round - b.round);
  const mine = new Set(input.subjects);
  const nextOf = (w: ExamWindow) => windows.find((x) => x.year === w.year && x.round === w.round + 1) ?? null;
  const prevResult = (w: ExamWindow) => input.results[resultKey({ year: w.year, round: (w.round - 1) as Round })];

  for (const w of windows) {
    let theirs: Set<string> = mine;
    if (w.round > 1) {
      const prev = prevResult(w);
      if (!prev || prev.retake.length === 0) continue; // not their round
      theirs = new Set(prev.retake);
    }
    // Before the quiet week: a later round is the retake track; round 1 leaves the normal home alone.
    if (dayDiff(today, w.startsOn) > QUIET_DAYS) {
      if (w.round > 1) {
        const from = windows.find((x) => x.year === w.year && x.round === w.round - 1)!;
        return { kind: 'retake', from, next: w, subjects: [...theirs], daysToStart: dayDiff(today, w.startsOn) };
      }
      return { kind: 'none' };
    }
    if (today <= w.endsOn) {
      const papers = input.calendar.sittings
        .filter((s) => s.stage === w.stage && s.year === w.year && s.round === w.round && theirs.has(s.examSubjectId))
        .sort((a, b) => a.day.localeCompare(b.day));
      return {
        kind: 'quiet', window: w, daysToStart: dayDiff(today, w.startsOn), papers,
        today: papers.find((p) => p.day === today) ?? null,
        next: papers.find((p) => p.day > today) ?? null,
      };
    }
    if (!w.resultsOn || today < w.resultsOn) return { kind: 'waiting', window: w };
    const mineResult = input.results[resultKey(w)];
    const next = nextOf(w);
    if (!mineResult) {
      // The results screen stays while there is a next round to plan for, or for AFTER_DAYS.
      if (dayDiff(w.resultsOn, today) <= AFTER_DAYS || (next && today <= next.endsOn)) return { kind: 'results', window: w, next };
      continue;
    }
    if (mineResult.retake.length === 0) {
      if (dayDiff(w.resultsOn, today) <= AFTER_DAYS) return { kind: 'passed', window: w, result: mineResult };
      continue;
    }
    if (!next) {
      if (dayDiff(w.resultsOn, today) <= AFTER_DAYS) return { kind: 'retake', from: w, next: null, subjects: mineResult.retake, daysToStart: null };
      continue;
    }
    // A next round with dates: the loop reaches it and returns its retake track or quiet week.
  }
  return { kind: 'none' };
}

/** The subjects to sit again from typed marks: every subject under PASS_MARK. */
export const failedSubjects = (marks: Record<string, number>) =>
  Object.entries(marks).filter(([, m]) => m < PASS_MARK).map(([id]) => id);

/** Round 1's first day for a grade from the calendar (the companion's countdown), or null when it has none. */
export function roundOneStart(calendar: ExamCalendar | null, stage: number, now: number): { day: string; confirmed: boolean } | null {
  if (!calendar) return null;
  const today = baghdadDay(now);
  const w = calendar.windows
    .filter((x) => x.stage === stage && x.round === 1 && x.endsOn >= today)
    .sort((a, b) => a.startsOn.localeCompare(b.startsOn))[0];
  return w ? { day: w.startsOn, confirmed: w.confirmed } : null;
}
