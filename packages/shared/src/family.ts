// The family card (Z21, module `family`): a parent-facing weekly view of a student's effort, opened from a
// link the student shares. Effort only: days, questions worked, mistakes fixed, subjects touched. Never a
// rank, a predicted grade or a name. Everything here is computed from stored attempts: no AI.
// Baghdad days: `baghdadDay` and `baghdadDayStart` in season.ts.
import { gradeLabel, isGradeNumber } from './grades';

export const FAMILY_DAYS = 7;
/** Questions in one "review together" session (younger students, a parent reading aloud). */
export const FAMILY_REVIEW_SIZE = 5;
/**
 * Stages offered "review together": the parent reads the question aloud. Every grade up to 9 (Z23 widened it
 * from 6 and 9); grades 10-12 study alone.
 */
export const FAMILY_REVIEW_STAGES = [1, 2, 3, 4, 5, 6, 7, 8, 9] as const;

export interface FamilyLinkStatus {
  /** null when the student has no live link. The link itself is shown only once, when made. */
  link: { createdAt: number; lastViewedAt: number | null } | null;
}

export interface FamilyLinkCreated {
  token: string;
  createdAt: number;
}

export interface FamilyDay {
  /** Baghdad date, YYYY-MM-DD. */
  date: string;
  /** Questions marked that day (self-check, weekly paper or mock). */
  questions: number;
}

export interface FamilySubject {
  examSubjectId: string;
  nameAr: string;
}

export interface FamilyUntouched extends FamilySubject {
  /** Whole days since the last marked question in this subject; null when never opened. */
  daysSince: number | null;
}

export interface FamilyNightQuestion {
  questionId: string;
  subjectAr: string;
  chapterName: string;
  textMd: string;
  /** 'fixed': lost marks earlier, full marks this week. 'open': still in the mistakes notebook. */
  kind: 'fixed' | 'open';
}

export interface FamilyCard {
  /** The student's main year, from where most of their work is; null before any work. */
  stage: number | null;
  branch: 'general' | 'scientific' | 'literary' | null;
  from: string;
  to: string;
  days: FamilyDay[];
  daysActive: number;
  questions: number;
  /** Questions that lost marks before and got full marks this week. */
  fixed: number;
  touched: FamilySubject[];
  untouched: FamilyUntouched[];
  night: FamilyNightQuestion | null;
  /** Last marked work, any time (ms), or null. */
  lastActiveAt: number | null;
  reviewTogether: boolean;
}

export interface FamilyReviewQuestion {
  questionId: string;
  subjectAr: string;
  textMd: string;
  /** The answer to show the parent: the correct choice or the final worked step. */
  answerMd: string;
  isSample: boolean;
}

export const familyStageAr = (stage: number | null, branch?: string | null): string => {
  // Z23: any grade 1-12, named from its number.
  if (stage === null || !isGradeNumber(stage)) return 'طالب';
  const tag = branch === 'literary' ? ' · أدبي' : branch === 'scientific' ? ' · علمي' : '';
  return `${gradeLabel(stage)}${tag}`;
};
