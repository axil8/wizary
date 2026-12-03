// Wire types shared by the API and the web app.

export type QuestionStatus = 'draft' | 'draft-sample' | 'approved' | 'rejected';
export type SourceKind = 'sample' | 'past-paper';
export type Round = 1 | 2;

export interface Topic {
  id: string;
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
}

export interface ApiError {
  error: string;
  /** Machine code the UI turns into Arabic copy. */
  code: string;
  retryAfterSec?: number;
}
