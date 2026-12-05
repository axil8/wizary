// Wire types shared by the API and the web app.

export type QuestionStatus = 'draft' | 'draft-sample' | 'approved' | 'rejected';
export type SourceKind = 'sample' | 'past-paper';
/** 1 = الدور الأول, 2 = الدور الثاني, 3 = special round (التكميلي, Oct), 4 = third round (الدور الثالث, Nov). */
export type Round = 1 | 2 | 3 | 4;
export type Stage = 6 | 9 | 12;
/** Grades 6 and 9 have one track; grade 12 is علمي or أدبي (the احيائي/تطبيقي split ended in 2023-24). */
export type Branch = 'general' | 'scientific' | 'literary';
/** How a subject is marked: worked steps, short answers (keyword rubric), multiple choice (no AI), essay (not in 2027). */
export type MarkingKind = 'steps' | 'short' | 'choice' | 'essay';

/** One examined subject of one stage and branch, e.g. grade-12 scientific maths. */
export interface ExamSubject {
  id: string;
  stage: Stage;
  branch: Branch;
  subject: string;
  nameAr: string;
  markingKind: MarkingKind;
  /** Open to students (content and marking exist). */
  live: boolean;
  sort: number;
}

/**
 * What a PIN paid for: one exam subject, or (examSubjectId null) every subject of a stage and branch,
 * including subjects that go live later.
 */
export interface Entitlement {
  stage: Stage;
  branch: Branch;
  examSubjectId: string | null;
}

export interface Topic {
  id: string;
  examSubjectId: string;
  chapterNo: number;
  chapterName: string;
  name: string;
  sort: number;
}

export interface SolutionStep {
  order: number;
  textMd: string;
  marks: number;
  /** Common errors on this step and why they lose its marks. Sent only once the solution is unlocked. */
  mistakes?: StepMistake[];
}

/** A stored "why this step loses marks" note: what students write, and why the marker takes the mark. */
export interface StepMistake {
  mistakeMd: string;
  whyMd: string;
}

/** 1 'nudge' (where to start), 2 'goal' (what the next step must achieve), 3 'step' (the next step written out). */
export type HintKind = 'nudge' | 'goal' | 'step';

export interface HintRung {
  rung: 1 | 2 | 3;
  kind: HintKind;
  textMd: string;
}

/**
 * Where this caller is on one question's help. Rungs come one at a time and in order; the worked solution
 * unlocks after an attempt (any marked attempt, or the student saying they tried) or after the last rung.
 */
export interface HelpState {
  /** Rungs this question has (0 when it has no ladder yet). */
  rungTotal: number;
  /** Rungs this caller has opened, in order. */
  rungs: HintRung[];
  solutionUnlocked: boolean;
  /** Why it is unlocked: an attempt, or the whole ladder. Null while locked. */
  unlockedBy: 'attempt' | 'ladder' | null;
}

export interface QuestionSummary {
  id: string;
  topicId: string;
  examSubjectId: string;
  stage: Stage;
  branch: Branch;
  subject: string;
  textMd: string;
  marks: number;
  difficulty: 1 | 2 | 3;
  status: QuestionStatus;
  sourceKind: SourceKind;
  /** Only set for past-paper items with a recorded source. */
  year: number | null;
  round: Round | null;
}

/** A question offered after a lost step: a CAS-proven variant of the same question first, else one from the same topic. */
export interface SimilarQuestion extends QuestionSummary {
  reason: 'variant' | 'topic';
  /** True when this caller already has a marked attempt on it. */
  tried: boolean;
}

/** A lost step in the notebook, with the first stored "why it loses marks" note for that step. */
export interface LostStep {
  order: number;
  whyMd: string | null;
}

export interface QuestionDetail extends QuestionSummary {
  /** Legacy single hint. Served only once the solution is unlocked; the ladder replaces it. */
  hintMd: string | null;
  /** The worked solution. Empty until the solution is unlocked for this caller (see `help`). */
  steps: SolutionStep[];
  /** Number of solution steps, known even while the solution is locked. */
  stepCount?: number;
  /** This caller's hint ladder and lock state. Set on GET /api/questions/:id. */
  help?: HelpState;
  sourceNote: string | null;
  sourceUrl: string | null;
  /** How this question's subject is marked; photo marking exists only for 'steps'. */
  markingKind: MarkingKind;
}

export interface StepVerdict {
  order: number;
  awarded: number;
  max: number;
  ok: boolean;
  reason: string;
  fix: string | null;
}

export interface MarkingResult {
  questionId: string;
  score: number;
  max: number;
  steps: StepVerdict[];
  summary: string;
  /** True when the photo could not be read; score is 0 and steps are empty. */
  unreadable: boolean;
  cached: boolean;
  /** Which engine produced it: "mock" in dev/tests, a model id in production. */
  engine: string;
}

export interface SessionInfo {
  kind: 'pin' | 'free';
  /** PIN holders only. */
  expiresAt: number | null;
  markingsLeftToday: number;
  markingsLeftSeason: number | null;
  devicesUsed: number | null;
  /** PIN holders only: the exam subjects this PIN may be marked in. */
  entitlements: Entitlement[] | null;
}

export interface ApiError {
  error: string;
  /** Machine code the UI turns into Arabic copy. */
  code: string;
  retryAfterSec?: number;
}
