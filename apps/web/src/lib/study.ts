// The student's study choice (stage, branch, subjects), kept in this browser only. It never goes to the
// server: there is nothing personal in it, and the bank only uses it to open on the right subject.
import { cleanChoice, type ExamSubject, type StudyChoice } from '@wizary/shared';

const KEY = 'wz.study';

/** The stored choice as saved, not yet checked against the catalogue. */
export function readChoice(): StudyChoice | null {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) ?? 'null') as StudyChoice | null;
    return raw && typeof raw === 'object' ? raw : null;
  } catch {
    return null;
  }
}

/** The stored choice with anything the catalogue no longer has dropped. */
export function choiceFor(all: Pick<ExamSubject, 'id' | 'stage' | 'branch'>[]): StudyChoice | null {
  return cleanChoice(readChoice(), all);
}

export function saveChoice(c: StudyChoice) {
  try {
    localStorage.setItem(KEY, JSON.stringify(c));
  } catch {
    /* private mode: the flow still works, it just asks again next time */
  }
}

/**
 * Narrows a subject list to the student's own: the subjects they picked, else their grade's, else everything
 * (no choice yet). Used where a grade-6 pupil must not be offered grade-12 physics (weekly paper, offline saves).
 */
export function mySubjects<T extends Pick<ExamSubject, 'id' | 'stage'>>(list: T[]): T[] {
  const c = readChoice();
  if (!c) return list;
  const picked = list.filter((e) => c.subjects?.includes(e.id));
  if (picked.length) return picked;
  const grade = list.filter((e) => e.stage === c.stage);
  return grade.length ? grade : list;
}
