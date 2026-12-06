// Exam history (Z16): for every exam subject, which topic came in which year and round, with the exam date
// and the paper's public source. History only: it is built from approved past-paper questions and says
// nothing about what will come. Never call it a forecast (AGENTS.md: content integrity).
import type { Branch, Round, Stage } from './types';

/** One exam subject on the index, with how much verified history it has. */
export interface HistoryIndexEntry {
  examSubjectId: string;
  stage: Stage;
  branch: Branch;
  nameAr: string;
  papers: number;
  questions: number;
  firstYear: number | null;
  lastYear: number | null;
}

export interface HistoryPaper {
  id: string;
  year: number;
  round: Round;
  /** Pre-2023-24 grade-12 split on old papers ('biology' = احيائي, 'applied' = تطبيقي). */
  legacyBranch: string | null;
  /** YYYY-MM-DD when known. */
  examDate: string | null;
  sourceUrl: string;
  questions: number;
  marks: number;
}

/** One time a topic was asked: a question on one paper. */
export interface HistoryAppearance {
  questionId: string;
  paperId: string;
  year: number;
  round: Round;
  examDate: string | null;
  /** As printed on the paper, e.g. «2/أ». */
  number: string | null;
  marks: number;
}

export interface HistoryTopic {
  topicId: string;
  name: string;
  /** Newest first. */
  appearances: HistoryAppearance[];
  /** Sum of marks over all appearances. */
  marks: number;
}

export interface HistoryChapter {
  no: number;
  name: string;
  topics: HistoryTopic[];
}

export interface HistoryDetail {
  exam: { id: string; stage: Stage; branch: Branch; nameAr: string };
  /** Newest first. Empty when the subject has no approved paper yet. */
  papers: HistoryPaper[];
  chapters: HistoryChapter[];
}

/** Short round label for chips: «د1», «د2», «تكميلي», «د3». */
export const ROUND_SHORT_AR: Record<Round, string> = { 1: 'د1', 2: 'د2', 3: 'تكميلي', 4: 'د3' };

/** Newest paper first; inside a year, rounds in order. */
export function byNewest<T extends { year: number; round: number }>(a: T, b: T): number {
  return b.year - a.year || a.round - b.round;
}
