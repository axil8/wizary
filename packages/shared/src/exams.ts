// Labels for the exam dimension, shared by the API and the web app.
import type { Round } from './types';

/** Arabic name of each exam round. 3 = special round (October), 4 = third round (November). */
export const ROUND_AR: Record<Round, string> = {
  1: 'الدور الأول',
  2: 'الدور الثاني',
  3: 'الدور التكميلي',
  4: 'الدور الثالث',
};

// stageAr (how students name their year) moved to grades.ts with grades 1-12 (Z23).
