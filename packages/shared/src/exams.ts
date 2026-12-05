// Labels for the exam dimension, shared by the API and the web app.
import type { Branch, Round, Stage } from './types';

/** Arabic name of each exam round. 3 = special round (October), 4 = third round (November). */
export const ROUND_AR: Record<Round, string> = {
  1: 'الدور الأول',
  2: 'الدور الثاني',
  3: 'الدور التكميلي',
  4: 'الدور الثالث',
};

/** How students name their year: «السادس العلمي», «الثالث المتوسط», «السادس الابتدائي». */
export function stageAr(stage: Stage, branch: Branch): string {
  if (stage === 12) return branch === 'literary' ? 'السادس الأدبي' : 'السادس العلمي';
  return stage === 9 ? 'الثالث المتوسط' : 'السادس الابتدائي';
}
