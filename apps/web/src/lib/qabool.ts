// قبول (Z22) on the device: the branch, the seven marks and the student's list of colleges. Nothing of it goes
// to the server. Empty marks start from the companion's expected marks (هدفي), so the student types once.
import { useEffect, useState } from 'react';
import { ADMISSION_SUBJECTS, type AdmissionBranch } from '@wizary/shared';
import { readPrefs } from './companion';
import { readChoice } from './study';

const KEY = 'wz.qabool';

export interface QaboolPrefs {
  branch: AdmissionBranch;
  /** Mark per subject key (0-100), per branch. */
  marks: Record<AdmissionBranch, Record<string, number>>;
  /** Programme ids, in the order the student wants them. */
  saved: string[];
}

const clamp = (v: unknown) => (typeof v === 'number' && Number.isFinite(v) ? Math.min(100, Math.max(0, Math.round(v))) : null);

function cleanMarks(raw: unknown, branch: AdmissionBranch): Record<string, number> {
  const out: Record<string, number> = {};
  const r = raw && typeof raw === 'object' ? (raw as Record<string, unknown>) : {};
  for (const s of ADMISSION_SUBJECTS[branch]) {
    const v = clamp(r[s.key]);
    if (v !== null) out[s.key] = v;
  }
  return out;
}

/** Marks the student already gave the companion's target page, for a first visit. */
function fromGoal(branch: AdmissionBranch): Record<string, number> {
  const expected = readPrefs().expected;
  const prefix = branch === 'sci' ? 'g12-sci-' : 'g12-lit-';
  const out: Record<string, number> = {};
  for (const s of ADMISSION_SUBJECTS[branch]) {
    const v = expected[prefix + s.key];
    if (typeof v === 'number') out[s.key] = v;
  }
  return out;
}

export function readQabool(): QaboolPrefs {
  let raw: Partial<QaboolPrefs> | null = null;
  try {
    raw = JSON.parse(localStorage.getItem(KEY) ?? 'null') as Partial<QaboolPrefs> | null;
  } catch {
    raw = null;
  }
  const choice = readChoice();
  const fallbackBranch: AdmissionBranch = choice?.stage === 12 && choice.branch === 'literary' ? 'lit' : 'sci';
  const branch: AdmissionBranch = raw?.branch === 'sci' || raw?.branch === 'lit' ? raw.branch : fallbackBranch;
  const marks = {
    sci: raw?.marks ? cleanMarks(raw.marks.sci, 'sci') : fromGoal('sci'),
    lit: raw?.marks ? cleanMarks(raw.marks.lit, 'lit') : fromGoal('lit'),
  };
  const saved = Array.isArray(raw?.saved) ? [...new Set(raw!.saved.filter((x): x is string => typeof x === 'string'))].slice(0, 50) : [];
  return { branch, marks, saved };
}

export function useQabool(): [QaboolPrefs, (change: Partial<QaboolPrefs>) => void] {
  const [p, setP] = useState<QaboolPrefs>(readQabool);
  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(p));
    } catch {
      /* private mode: works for this visit only */
    }
  }, [p]);
  return [p, (change) => setP((prev) => ({ ...prev, ...change }))];
}

export function clearQabool() {
  try {
    localStorage.removeItem(KEY);
  } catch {
    /* nothing stored */
  }
}
