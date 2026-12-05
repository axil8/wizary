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

export interface QuestionDetail extends QuestionSummary {
  hintMd: string | null;
  steps: SolutionStep[];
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
