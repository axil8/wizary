// قبول (Z22): the free admission guide for grade 12. The student works out their average and sees which
// colleges took students at or below it in past years. Every minimum is a published number with its year and
// source; nothing here is a forecast. The student's marks and their list stay on the device.

export type AdmissionBranch = 'sci' | 'lit';
export type AdmissionGender = 'mixed' | 'male' | 'female';

/** The seven ministerial subjects of each branch, in the order the result slip prints them. */
export const ADMISSION_SUBJECTS: Record<AdmissionBranch, { key: string; nameAr: string }[]> = {
  sci: [
    { key: 'islamic', nameAr: 'التربية الإسلامية' },
    { key: 'arabic', nameAr: 'اللغة العربية' },
    { key: 'english', nameAr: 'اللغة الإنكليزية' },
    { key: 'math', nameAr: 'الرياضيات' },
    { key: 'physics', nameAr: 'الفيزياء' },
    { key: 'chemistry', nameAr: 'الكيمياء' },
    { key: 'biology', nameAr: 'الأحياء' },
  ],
  lit: [
    { key: 'islamic', nameAr: 'التربية الإسلامية' },
    { key: 'arabic', nameAr: 'اللغة العربية' },
    { key: 'english', nameAr: 'اللغة الإنكليزية' },
    { key: 'math', nameAr: 'الرياضيات' },
    { key: 'history', nameAr: 'التاريخ' },
    { key: 'geography', nameAr: 'الجغرافية' },
    { key: 'economics', nameAr: 'الاقتصاد' },
  ],
};

/** Where a number came from. `official` = the ministry's own file; `secondary` = a site quoting it, not yet checked against the file. */
export interface AdmissionSource {
  id: string;
  /** Academic year of admission, e.g. '2024-2025'. */
  year: string;
  titleAr: string;
  publisherAr: string;
  url: string;
  kind: 'official' | 'secondary';
}

/** One published minimum for one programme in one year. */
export interface AdmissionPoint {
  year: string;
  /** The published minimum average (can pass 100: the competitive average includes added marks). */
  avg: number;
  /** The published minimum total out of 700, when the source prints one. */
  total: number | null;
  /** Older years split the scientific branch into احيائي and تطبيقي; the row says which. */
  trackAr: string | null;
  source: string;
}

export interface AdmissionProgram {
  id: string;
  collegeAr: string;
  uniAr: string;
  govAr: string;
  branch: AdmissionBranch;
  gender: AdmissionGender;
  /** Newest year first. */
  history: AdmissionPoint[];
}

export interface AdmissionData {
  /** When the data was last gathered (desk research), ISO date. */
  gathered: string;
  /** Zaid has checked the numbers against the sources. The module stays off until he has. */
  approved: boolean;
  sources: AdmissionSource[];
  programs: AdmissionProgram[];
}

export type Standing = 'within' | 'edge' | 'above';

/** How close counts as "on the edge": within one point of the minimum either way. */
export const EDGE_BAND = 1;

/** Compares an average with a past minimum. Not a prediction: minimums move every year. */
export function standing(avg: number, minimum: number): Standing {
  const d = avg - minimum;
  if (d >= EDGE_BAND) return 'within';
  if (d > -EDGE_BAND) return 'edge';
  return 'above';
}

/** The newest published minimum of a programme. */
export const latest = (p: AdmissionProgram): AdmissionPoint | undefined => p.history[0];

export const GENDER_AR: Record<AdmissionGender, string> = { mixed: '', male: 'للذكور', female: 'للإناث' };
