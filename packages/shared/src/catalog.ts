// The subject catalogue as the landing page and the welcome flow see it, and the student's study choice.
import type { Branch, ExamSubject, Stage } from './types';

/** One exam subject with how much content it has, by kind. */
export interface CatalogEntry extends ExamSubject {
  /** Approved questions students can use (released by Zaid when they came through the pipeline). */
  approved: number;
  /** Approved past-paper questions with a public page under /papers. */
  published: number;
  /** «نموذج تجريبي» questions, shown only while SHOW_SAMPLES is on. Never counted as approved. */
  samples: number;
}

/** The three stages in the order students see them, with the branches each one has. */
export const STAGE_CHOICES: { stage: Stage; label: string; note: string; branches: Branch[] }[] = [
  { stage: 12, label: 'السادس الإعدادي', note: 'البكالوريا: العلمي أو الأدبي', branches: ['scientific', 'literary'] },
  { stage: 9, label: 'الثالث المتوسط', note: 'امتحان الثالث المتوسط الوزاري', branches: ['general'] },
  { stage: 6, label: 'السادس الابتدائي', note: 'امتحان السادس الابتدائي الوزاري', branches: ['general'] },
];

export const BRANCH_AR: Record<Branch, string> = { scientific: 'العلمي', literary: 'الأدبي', general: '' };

/** What the student told the welcome flow. Kept on the device only: no name, no school, nothing personal. */
export interface StudyChoice {
  stage: Stage;
  branch: Branch;
  /** exam_subject ids, e.g. ['g12-sci-math', 'g12-sci-physics']. */
  subjects: string[];
}

/** Subjects of one stage and branch, in book order. */
export function subjectsFor<T extends Pick<ExamSubject, 'stage' | 'branch' | 'sort'>>(all: T[], stage: Stage, branch: Branch): T[] {
  return all.filter((e) => e.stage === stage && e.branch === branch).sort((a, b) => a.sort - b.sort);
}

/** Has usable content: approved questions, or samples while samples are shown. */
export const hasContent = (e: Pick<CatalogEntry, 'approved' | 'samples'>) => e.approved > 0 || e.samples > 0;

/**
 * Checks a stored choice against the catalogue and drops anything that no longer fits (a subject that
 * was renamed, a branch that does not exist for the stage). Null when nothing usable is left.
 */
export function cleanChoice(raw: unknown, all: Pick<ExamSubject, 'id' | 'stage' | 'branch'>[]): StudyChoice | null {
  if (!raw || typeof raw !== 'object') return null;
  const r = raw as Record<string, unknown>;
  const st = STAGE_CHOICES.find((s) => s.stage === r.stage);
  if (!st || typeof r.branch !== 'string' || !st.branches.includes(r.branch as Branch)) return null;
  const branch = r.branch as Branch;
  const ids = new Set(all.filter((e) => e.stage === st.stage && e.branch === branch).map((e) => e.id));
  const subjects = Array.isArray(r.subjects) ? [...new Set(r.subjects.filter((s): s is string => typeof s === 'string' && ids.has(s)))] : [];
  return { stage: st.stage, branch, subjects };
}
