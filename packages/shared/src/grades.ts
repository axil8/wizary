// Grades 1 to 12 (Z23). The list of grades, their tracks, their switch and their age band is data (D1 table
// `grade`, served in GET /api/catalog and GET /api/modules). This file only knows how Iraqi school years are
// named and what each age band changes, so a grade or subject is switched on, or added, by data alone.
import type { Branch, ExamStage, Stage } from './types';

export type GradeLevel = 'primary' | 'intermediate' | 'preparatory';

/**
 * How the app talks and how large it writes, by age. early = grades 1-3 (a parent usually reads along),
 * primary = 4-6, teen = 7-9, senior = 10-12 (today's wording and sizes).
 */
export type Band = 'early' | 'primary' | 'teen' | 'senior';
export const BANDS: readonly Band[] = ['early', 'primary', 'teen', 'senior'];

/** One school year, as the API serves it. */
export interface GradeInfo {
  stage: Stage;
  level: GradeLevel;
  /** Tracks this year has, in the order students see them: ['general'] or ['scientific', 'literary']. */
  branches: Branch[];
  /** Has a national (وزاري) exam: grades 6, 9 and 12. Passes, exam dates and the paper timer exist only for these. */
  ministerial: boolean;
  band: Band;
  /** The grade's switch: off = its subjects disappear everywhere students look. */
  live: boolean;
  sort: number;
}

export const LEVEL_AR: Record<GradeLevel, string> = { primary: 'الابتدائي', intermediate: 'المتوسط', preparatory: 'الإعدادي' };
/** The school stage as a group heading: «المرحلة الابتدائية». */
export const LEVEL_GROUP_AR: Record<GradeLevel, string> = { primary: 'الابتدائية', intermediate: 'المتوسطة', preparatory: 'الإعدادية' };

/** Ordinal of the year inside its level, masculine (الصف …): 1 → الأول. */
const ORDINAL_AR = ['', 'الأول', 'الثاني', 'الثالث', 'الرابع', 'الخامس', 'السادس'] as const;

export const BRANCH_AR: Record<Branch, string> = { scientific: 'العلمي', literary: 'الأدبي', general: '' };

/** The level a grade number belongs to in the Iraqi system (6 + 3 + 3). */
export function levelOf(stage: Stage): GradeLevel {
  return stage <= 6 ? 'primary' : stage <= 9 ? 'intermediate' : 'preparatory';
}

/** The age band a grade number gets when its row does not say otherwise. */
export function defaultBand(stage: Stage): Band {
  return stage <= 3 ? 'early' : stage <= 6 ? 'primary' : stage <= 9 ? 'teen' : 'senior';
}

/** Year inside the level: grade 9 → 3 (الثالث المتوسط), grade 12 → 6 (السادس الإعدادي). */
function yearInLevel(stage: Stage): number {
  return stage <= 6 ? stage : stage - 6;
}

/** Full name of a school year: «الرابع الابتدائي», «الثاني المتوسط», «الخامس الإعدادي». */
export function gradeLabel(stage: Stage): string {
  const ord = ORDINAL_AR[yearInLevel(stage)];
  return ord ? `${ord} ${LEVEL_AR[levelOf(stage)]}` : `الصف ${stage}`;
}

/**
 * How students name their year: «السادس العلمي», «الخامس الأدبي», «الثالث المتوسط», «الرابع الابتدائي».
 * A preparatory year with a branch is named by the branch, the way students say it.
 */
export function stageAr(stage: Stage, branch: Branch): string {
  if (branch !== 'general') return `${ORDINAL_AR[yearInLevel(stage)] ?? ''} ${BRANCH_AR[branch]}`.trim();
  return gradeLabel(stage);
}

/** One line under the grade in the welcome flow. */
export function gradeNote(g: Pick<GradeInfo, 'stage' | 'ministerial' | 'branches'>): string {
  if (g.ministerial) return g.branches.length > 1 ? 'البكالوريا: العلمي أو الأدبي' : `امتحان ${gradeLabel(g.stage)} الوزاري`;
  return g.branches.length > 1 ? 'العلمي أو الأدبي · تدريب على مواد السنة' : 'تدريب على مواد السنة';
}

export const isExamStage = (n: number): n is ExamStage => n === 6 || n === 9 || n === 12;

/** Grade numbers the API accepts in filters. A grade with no row simply matches nothing. */
export const isGradeNumber = (n: number) => Number.isInteger(n) && n >= 1 && n <= 12;

/**
 * Grades in the order the welcome flow lists them: the three ministerial years first (the reason most students
 * come), then the others from the top down. Only switched-on grades are passed in.
 */
export function sortGrades<T extends Pick<GradeInfo, 'sort' | 'stage'>>(grades: T[]): T[] {
  return [...grades].sort((a, b) => a.sort - b.sort || b.stage - a.stage);
}

/** The grades the app ships knowing about before /api/catalog answers: today's three ministerial years. */
export const FALLBACK_GRADES: GradeInfo[] = [
  { stage: 12, level: 'preparatory', branches: ['scientific', 'literary'], ministerial: true, band: 'senior', live: true, sort: 1 },
  { stage: 9, level: 'intermediate', branches: ['general'], ministerial: true, band: 'teen', live: true, sort: 2 },
  { stage: 6, level: 'primary', branches: ['general'], ministerial: true, band: 'primary', live: true, sort: 3 },
];
