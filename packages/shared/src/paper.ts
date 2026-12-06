// Weekly paper and offline pack (Z13). Pure code shared by the Worker and the web app, so a paper built and
// marked in airplane mode is exactly the paper and the marks the server would give.
//
// - markSelfCheck: the free self-check's marking rules (moved here from routes/check.ts, unchanged).
// - buildWeeklyPaper: one full timed paper per exam subject per week, the same for everyone that week.
// - OfflinePack: one exam subject's whole visible bank with worked solutions, check keys and hints.
import * as v from 'valibot';
import { checkAnswer } from './equiv';
import type { ChoiceSpec, StepKey } from './stepkey';
import type {
  CheckExpect, CheckForm, CheckResult, CheckStepResult, ExamStage, ExamSubject, HintRung, QuestionSummary, SolutionStep, Stage, Topic,
} from './types';

// ---------------------------------------------------------------------------------------------------------
// Marking (no AI): typed step results by maths equivalence, ticks for prose steps and key points, choices.

export interface MarkableStep {
  order: number;
  marks: number;
  textMd: string;
  /** What earns a short-answer key point. */
  acceptMd: string | null;
  /** Checkable result of a worked step; null = a prose step the student ticks. */
  key: StepKey | null;
}

export interface Markable {
  id: string;
  textMd: string;
  marks: number;
  sourceKind: QuestionSummary['sourceKind'];
  mode: CheckForm['mode'];
  steps: MarkableStep[];
  choice: ChoiceSpec | null;
}

export interface CheckAnswerIn {
  order: number;
  value?: string;
  ticked?: boolean;
}

export type MarkOutcome =
  | { ok: true; result: CheckResult }
  | { ok: false; code: 'choice_required' }
  | { ok: false; code: 'answer_unreadable'; step: number };

function expectOf(k: StepKey): CheckExpect {
  if (k.kind === 'expr' || k.kind === 'none') return 'value';
  return k.kind;
}

/** The form the student fills in. It never carries the answer of a typed step. */
export function checkFormOf(q: Markable): CheckForm {
  return {
    questionId: q.id,
    textMd: q.textMd,
    marks: q.marks,
    sourceKind: q.sourceKind,
    mode: q.mode,
    choices: q.choice ? q.choice.options : null,
    steps:
      q.mode === 'choice'
        ? []
        : q.steps.map((s) =>
            q.mode === 'steps' && s.key
              ? { order: s.order, marks: s.marks, input: 'type' as const, expect: expectOf(s.key), tickMd: null }
              : { order: s.order, marks: s.marks, input: 'tick' as const, expect: null, tickMd: q.mode === 'short' ? (s.acceptMd ?? s.textMd) : s.textMd },
          ),
  };
}

/**
 * Marks one question. Worked steps stop at the first wrong, unticked or empty step, like the ministry's marking
 * scheme. A typed line that cannot be read is refused (nothing recorded) unless `unreadableAsWrong`, which a
 * finished paper uses: the time is over, so an unreadable line scores 0 like a wrong one.
 */
export function markSelfCheck(q: Markable, req: { answers?: CheckAnswerIn[]; choice?: number }, opts: { unreadableAsWrong?: boolean } = {}): MarkOutcome {
  const given = new Map((req.answers ?? []).map((a) => [a.order, a]));
  if (q.mode === 'choice') {
    const choice = q.choice!;
    if (req.choice === undefined || req.choice >= choice.options.length) {
      if (!opts.unreadableAsWrong) return { ok: false, code: 'choice_required' };
      return { ok: true, result: { questionId: q.id, score: 0, max: q.marks, mode: 'choice', stoppedAt: null, steps: [], choice: { picked: -1, correct: choice.correct } } };
    }
    const right = req.choice === choice.correct;
    return { ok: true, result: { questionId: q.id, score: right ? q.marks : 0, max: q.marks, mode: 'choice', stoppedAt: null, steps: [], choice: { picked: req.choice, correct: choice.correct } } };
  }
  if (q.mode === 'short') {
    // Key points are independent: each ticked point earns its marks.
    const out: CheckStepResult[] = q.steps.map((s) => {
      const t = given.get(s.order)?.ticked === true;
      return { order: s.order, max: s.marks, awarded: t ? s.marks : 0, status: t ? 'ticked' : 'unticked', typed: null, solutionMd: s.textMd };
    });
    return { ok: true, result: { questionId: q.id, score: sum(out), max: q.marks, mode: 'short', stoppedAt: null, steps: out, choice: null } };
  }
  let stoppedAt: number | null = null;
  const out: CheckStepResult[] = [];
  for (const s of q.steps) {
    const a = given.get(s.order);
    const base = { order: s.order, max: s.marks, solutionMd: s.textMd };
    if (stoppedAt !== null) { out.push({ ...base, awarded: 0, status: 'not-reached', typed: a?.value ?? null }); continue; }
    if (s.key) {
      const typed = (a?.value ?? '').trim();
      const verdict = typed ? checkAnswer(typed, s.key) : 'wrong';
      if (verdict === 'unreadable' && !opts.unreadableAsWrong) return { ok: false, code: 'answer_unreadable', step: s.order };
      if (verdict === 'match') out.push({ ...base, awarded: s.marks, status: 'right', typed });
      else { stoppedAt = s.order; out.push({ ...base, awarded: 0, status: 'wrong', typed: typed || null }); }
    } else if (a?.ticked) {
      out.push({ ...base, awarded: s.marks, status: 'ticked', typed: null });
    } else {
      stoppedAt = s.order;
      out.push({ ...base, awarded: 0, status: 'unticked', typed: null });
    }
  }
  return { ok: true, result: { questionId: q.id, score: sum(out), max: q.marks, mode: 'steps', stoppedAt, steps: out, choice: null } };
}

const sum = (xs: CheckStepResult[]) => xs.reduce((a, s) => a + s.awarded, 0);

/** True when a typed line can be read at all. Says nothing about whether it is right. */
export function isReadable(value: string, key: StepKey): boolean {
  return value.trim() === '' || checkAnswer(value, key) !== 'unreadable';
}

// ---------------------------------------------------------------------------------------------------------
// The offline pack: everything one exam subject needs in airplane mode.

export const PACK_FORMAT = 'wizary.pack/1';

export interface PackStep extends SolutionStep {
  acceptMd: string | null;
  key: StepKey | null;
}

export interface PackQuestion extends QuestionSummary {
  chapterNo: number;
  markingKind: ExamSubject['markingKind'];
  mode: CheckForm['mode'];
  hintMd: string | null;
  sourceNote: string | null;
  sourceUrl: string | null;
  /** The worked solution with check keys and why notes. The app keeps it hidden until an attempt, as online. */
  steps: PackStep[];
  hints: HintRung[];
  choice: ChoiceSpec | null;
}

export interface OfflinePack {
  format: typeof PACK_FORMAT;
  exam: ExamSubject;
  topics: (Topic & { questionCount: number })[];
  questions: PackQuestion[];
  /** SHA-256 of the questions: the same bank gives the same hash, so a refresh only downloads changes. */
  hash: string;
  builtAt: number;
}

export function markableOf(q: PackQuestion): Markable {
  return { id: q.id, textMd: q.textMd, marks: q.marks, sourceKind: q.sourceKind, mode: q.mode, steps: q.steps, choice: q.choice };
}

// ---------------------------------------------------------------------------------------------------------
// The weekly paper.

/**
 * Length of a full paper per stage, at PAPER_TARGET_MARKS. ASSUMED from the usual ministry papers (out of 100;
 * grade 12 three hours); not checked against this year's instructions. One place to change.
 */
export const PAPER_MINUTES: Record<ExamStage, number> = { 12: 180, 9: 150, 6: 120 };
/** Grades without a national exam (Z23): a school month-test length, ASSUMED. */
export const PAPER_MINUTES_OTHER = 60;
export const paperMinutes = (stage: Stage): number => (PAPER_MINUTES as Partial<Record<number, number>>)[stage] ?? PAPER_MINUTES_OTHER;
export const PAPER_TARGET_MARKS = 100;
export const PAPER_MIN_MINUTES = 20;

const DAY_MS = 86_400_000;
const WEEK_MS = 7 * DAY_MS;
/** Baghdad is UTC+3 all year. */
const BAGHDAD_MS = 3 * 3_600_000;
/** 1970-01-04 was a Sunday: weeks start Sunday 00:00 Baghdad time, the first school day of the Iraqi week. */
const SUNDAY_OFFSET_MS = 3 * DAY_MS;

/** Week number (weeks since 4 Jan 1970, starting Sunday 00:00 Baghdad). */
export function paperWeek(now: number): number {
  return Math.floor((now + BAGHDAD_MS - SUNDAY_OFFSET_MS) / WEEK_MS);
}

/** When week `w` starts and ends (ms UTC). */
export function weekSpan(w: number): { start: number; end: number } {
  const start = w * WEEK_MS + SUNDAY_OFFSET_MS - BAGHDAD_MS;
  return { start, end: start + WEEK_MS };
}

export interface PaperCandidate {
  id: string;
  chapterNo: number;
  marks: number;
  difficulty: 1 | 2 | 3;
}

export interface WeeklyPaper {
  examSubjectId: string;
  week: number;
  questionIds: string[];
  marks: number;
  minutes: number;
}

function fnv1a(s: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

function mulberry32(seed: number): () => number {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * One full paper: every chapter is covered, taking questions chapter by chapter in turn until the paper reaches
 * PAPER_TARGET_MARKS (or the bank runs out). Seeded by subject and week, so everyone gets the same paper this
 * week and a new one next week. Time scales with the marks: a 50-mark paper gets half the full time.
 */
export function buildWeeklyPaper(candidates: PaperCandidate[], examSubjectId: string, stage: Stage, week: number): WeeklyPaper {
  const rand = mulberry32(fnv1a(`${examSubjectId}:${week}`));
  const byChapter = new Map<number, PaperCandidate[]>();
  for (const c of [...candidates].sort((a, b) => a.chapterNo - b.chapterNo || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0))) {
    byChapter.set(c.chapterNo, [...(byChapter.get(c.chapterNo) ?? []), c]);
  }
  const queues = [...byChapter.values()].map((list) => {
    const l = [...list];
    for (let i = l.length - 1; i > 0; i--) {
      const j = Math.floor(rand() * (i + 1));
      [l[i], l[j]] = [l[j]!, l[i]!];
    }
    return l;
  });
  const picked: PaperCandidate[] = [];
  let marks = 0;
  while (marks < PAPER_TARGET_MARKS && queues.some((q) => q.length > 0)) {
    for (const q of queues) {
      if (marks >= PAPER_TARGET_MARKS) break;
      const next = q.shift();
      if (!next) continue;
      picked.push(next);
      marks += next.marks;
    }
  }
  picked.sort((a, b) => a.chapterNo - b.chapterNo || a.difficulty - b.difficulty || (a.id < b.id ? -1 : 1));
  const full = paperMinutes(stage);
  const minutes = marks === 0 ? 0 : Math.min(full, Math.max(PAPER_MIN_MINUTES, Math.round((full * marks) / PAPER_TARGET_MARKS)));
  return { examSubjectId, week, questionIds: picked.map((p) => p.id), marks, minutes };
}

/** The paper of week `week` from a saved pack: what the app uses online and in airplane mode alike. */
export function paperFromPack(pack: OfflinePack, week: number): WeeklyPaper {
  return buildWeeklyPaper(pack.questions, pack.exam.id, pack.exam.stage, week);
}

// ---------------------------------------------------------------------------------------------------------
// Handing a finished paper in (marked again on the server from its own copy of the keys).

const AnswerIn = v.object({
  order: v.pipe(v.number(), v.integer(), v.minValue(1), v.maxValue(40)),
  value: v.optional(v.pipe(v.string(), v.maxLength(200))),
  ticked: v.optional(v.boolean()),
});

export const PaperSubmitSchema = v.object({
  examSubjectId: v.pipe(v.string(), v.regex(/^[a-z0-9-]{2,40}$/)),
  week: v.pipe(v.number(), v.integer(), v.minValue(0)),
  /** When the student finished (ms). Recorded as the attempt time, and makes a resend harmless. */
  finishedAt: v.pipe(v.number(), v.integer(), v.minValue(0)),
  questions: v.pipe(
    v.array(v.object({
      questionId: v.pipe(v.string(), v.minLength(1), v.maxLength(64)),
      answers: v.optional(v.pipe(v.array(AnswerIn), v.maxLength(40)), []),
      choice: v.optional(v.pipe(v.number(), v.integer(), v.minValue(0), v.maxValue(5))),
    })),
    v.minLength(1),
    v.maxLength(60),
  ),
});
export type PaperSubmit = v.InferOutput<typeof PaperSubmitSchema>;

export interface PaperSubmitResult {
  score: number;
  max: number;
  results: CheckResult[];
  /** Questions recorded now; 0 when this paper was already handed in (a resend after a lost reply). */
  recorded: number;
}
