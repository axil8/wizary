// The exam-year companion (Z20): countdown, target average and today's plan. Pure functions only, shared by
// the API tests and the web app. Nothing here is personal: the target and expected marks stay on the device.
import type { ExamStage, Stage } from './types';

/**
 * First day of round 1 of the ministerial exam, per stage. The 2027 timetable is not announced yet (the 2026
 * one came out on 11 Apr 2026), so these are ASSUMED from the 2026 pattern (docs/product/PLAN-2027.md §A) and
 * the screen says «موعد تقديري». When the ministry announces, change the date, set confirmed and the source.
 * Grade 12 uses the earlier end of the 2–13 June range, so a countdown is never longer than the real one.
 */
export const EXAM_DATES: Record<ExamStage, { round1: string; confirmed: boolean; sourceUrl: string | null }> = {
  6: { round1: '2027-05-12', confirmed: false, sourceUrl: null },
  9: { round1: '2027-05-20', confirmed: false, sourceUrl: null },
  12: { round1: '2027-06-02', confirmed: false, sourceUrl: null },
};

const DAY = 86_400_000;
/** Iraq has no daylight saving: Baghdad is UTC+3 all year. */
const BAGHDAD = 3 * 3_600_000;

/** The calendar day in Baghdad, as 'YYYY-MM-DD'. Plans and ticks are per Baghdad day, not per UTC day. */
export function baghdadDay(now: number): string {
  return new Date(now + BAGHDAD).toISOString().slice(0, 10);
}

/** Midnight in Baghdad that starts the day containing `now`, as epoch ms. */
export function baghdadDayStart(now: number): number {
  return Math.floor((now + BAGHDAD) / DAY) * DAY - BAGHDAD;
}

/** Whole days from today (Baghdad) to the exam day; 0 on the day itself, negative after it. */
export function daysUntilExam(stage: Stage, now: number): number | null {
  const date = (EXAM_DATES as Partial<Record<number, { round1: string }>>)[stage];
  if (!date) return null; // grades without a national exam (Z23) have no countdown
  const exam = Date.parse(`${date.round1}T00:00:00Z`) - BAGHDAD;
  return Math.round((exam - baghdadDayStart(now)) / DAY);
}

/** The ministerial average: every subject is out of 100, the average is their mean, to 2 decimals. */
export function average(marks: number[]): number {
  if (!marks.length) return 0;
  return Math.round((100 * marks.reduce((a, b) => a + b, 0)) / marks.length) / 100;
}

/** Marks short of the target in total (0 when already there). One mark more in any subject lifts the average 1/n. */
export function marksToTarget(marks: number[], target: number): number {
  if (!marks.length) return 0;
  return Math.max(0, Math.ceil(target * marks.length - marks.reduce((a, b) => a + b, 0) - 1e-9));
}

export const TARGET_MIN = 50;
export const TARGET_MAX = 100;
export const DAILY_MINUTES = [15, 25, 40, 60] as const;
export type DailyMinutes = (typeof DAILY_MINUTES)[number];

/** Rough time a question takes, from its marks (the mock exam uses 3 minutes a mark). */
export const minutesFor = (marks: number) => Math.min(20, Math.max(5, Math.round(marks * 3)));

/** What the plan needs to know about one subject. */
export interface PlanSubject {
  id: string;
  /** Readiness from marked work only (0-100), null when nothing marked yet. */
  readiness: number | null;
  /** Last marked attempt in this subject, epoch ms, or null. */
  lastAt: number | null;
  /** The mark the student expects in this subject (their own estimate on the target screen), or null. */
  expected: number | null;
  /** Unattempted questions to offer, best first. */
  next: { id: string; marks: number }[];
}

export interface PlanTask {
  kind: 'review' | 'new';
  questionId: string;
  examSubjectId: string;
  minutes: number;
}

/**
 * Today's plan: due mistakes first (at most two), then new questions, one per subject per round, the subjects
 * ordered by need: not touched for a week, then lowest readiness, then the most room to the full mark. Stops at the
 * daily minutes, but always gives at least one task when there is anything to do. Missing a day costs
 * nothing: tomorrow's plan is simply built again from where the student is.
 */
export function buildPlan(input: {
  subjects: PlanSubject[];
  due: { id: string; examSubjectId: string; marks: number }[];
  minutes: number;
  now: number;
}): PlanTask[] {
  const tasks: PlanTask[] = [];
  let left = input.minutes;
  const add = (t: PlanTask) => {
    if (tasks.length && t.minutes > left) return false;
    tasks.push(t);
    left -= t.minutes;
    return true;
  };
  for (const d of input.due.slice(0, 2)) add({ kind: 'review', questionId: d.id, examSubjectId: d.examSubjectId, minutes: minutesFor(d.marks) });
  const week = input.now - 7 * DAY;
  // Ties rotate by day, so two equal subjects take turns instead of one always winning.
  const day = Math.floor(input.now / DAY);
  const ranked = input.subjects
    .filter((s) => s.next.length > 0)
    .map((s, i) => ({ s, stale: s.lastAt === null || s.lastAt < week ? 0 : 1, ready: s.readiness ?? 0, room: 100 - (s.expected ?? 100), turn: (i + day) % input.subjects.length }))
    .sort((a, b) => a.stale - b.stale || a.ready - b.ready || b.room - a.room || a.turn - b.turn);
  const planned = new Set(tasks.map((t) => t.questionId));
  // Rounds: one question from each subject in order of need, then a second round if time is left (so a year
  // with one subject ready still gets a full plan).
  const rounds = Math.max(0, ...ranked.map((r) => r.s.next.length));
  for (let round = 0; round < rounds && left > 0; round++) {
    for (const { s } of ranked) {
      const q = s.next.filter((n) => !planned.has(n.id))[0];
      if (!q || s.next.indexOf(q) > round) continue;
      if (!add({ kind: 'new', questionId: q.id, examSubjectId: s.id, minutes: minutesFor(q.marks) })) continue;
      planned.add(q.id);
      if (left <= 0) break;
    }
  }
  return tasks;
}

/** The subject with the most room to gain (lowest expected mark), for the tip on the target screen. */
export function mostRoom(marks: number[]): number {
  let lo = 0;
  marks.forEach((m, i) => {
    if (m < marks[lo]!) lo = i;
  });
  return lo;
}
