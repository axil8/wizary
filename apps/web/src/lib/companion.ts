// The companion's own settings (Z20), kept in this browser only: the target average, the mark the student
// expects in each subject, how many minutes a day they want, and today's plan. None of it goes to the server.
import { useEffect, useState } from 'react';
import { DAILY_MINUTES, TARGET_MAX, TARGET_MIN, type DailyMinutes, type PlanTask } from '@wizary/shared';

const KEY = 'wz.companion';

export interface CompanionPrefs {
  /** Target average, e.g. 95.5. Null until the student sets one. */
  target: number | null;
  /** Expected mark per exam subject id (50-100). */
  expected: Record<string, number>;
  minutes: DailyMinutes;
  /** Today's plan, frozen for the Baghdad day it was made, so it does not reshuffle while the student works. */
  plan: { day: string; minutes: number; tasks: DeviceTask[] } | null;
}

/** A plan task with what the list shows, kept with it so it still reads right after the question is solved. */
export type DeviceTask = PlanTask & { textMd: string; marks: number; subjectAr: string };

const DEFAULTS: CompanionPrefs = { target: null, expected: {}, minutes: 25, plan: null };

const clampMark = (n: unknown, lo: number, hi: number) => (typeof n === 'number' && Number.isFinite(n) ? Math.min(hi, Math.max(lo, n)) : null);

export function readPrefs(): CompanionPrefs {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) ?? 'null') as Partial<CompanionPrefs> | null;
    if (!raw || typeof raw !== 'object') return DEFAULTS;
    const expected: Record<string, number> = {};
    for (const [k, v] of Object.entries(raw.expected ?? {})) {
      const m = clampMark(v, TARGET_MIN, 100);
      if (m !== null) expected[k] = Math.round(m);
    }
    const plan = raw.plan && typeof raw.plan.day === 'string' && Array.isArray(raw.plan.tasks) ? raw.plan : null;
    return {
      target: clampMark(raw.target, TARGET_MIN, TARGET_MAX),
      expected,
      minutes: (DAILY_MINUTES as readonly number[]).includes(raw.minutes as number) ? (raw.minutes as DailyMinutes) : 25,
      plan,
    };
  } catch {
    return DEFAULTS;
  }
}

function writePrefs(p: CompanionPrefs) {
  try {
    localStorage.setItem(KEY, JSON.stringify(p));
  } catch {
    /* private mode: works for this visit only */
  }
}

/** Prefs as React state, written through to the device on every change. */
export function usePrefs(): [CompanionPrefs, (change: Partial<CompanionPrefs>) => void] {
  const [p, setP] = useState<CompanionPrefs>(readPrefs);
  useEffect(() => writePrefs(p), [p]);
  return [p, (change) => setP((prev) => ({ ...prev, ...change }))];
}

/** Removes the companion's data from this device (used by "delete my data" in settings). */
export function clearPrefs() {
  try {
    localStorage.removeItem(KEY);
  } catch {
    /* nothing stored */
  }
}
