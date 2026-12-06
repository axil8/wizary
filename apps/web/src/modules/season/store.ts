// Exam season on the phone (Z27): the marks the student types after a round's results, and the last lists the
// season screens showed (tonight's review, the next round's plan), so they still open with the internet cut.
// Nothing here goes to the server.
import { useEffect, useState } from 'react';
import type { DeviceResults, PlanTask, RoundResult } from '@wizary/shared';

const KEY = 'wz.season';

/** A list row with what it shows, kept so it still reads right offline. */
export type SeasonTask = PlanTask & { textMd: string; marks: number; subjectAr: string };

export interface SeasonStore {
  results: DeviceResults;
  /** Last list per screen and Baghdad day: 'quiet:<exam>' or 'retake'. */
  lists: Record<string, { day: string; tasks: SeasonTask[] }>;
  /** Names of the student's exam subjects, kept for offline (no personal data). */
  names: Record<string, string>;
}

const EMPTY: SeasonStore = { results: {}, lists: {}, names: {} };

const cleanResult = (r: unknown): RoundResult | null => {
  if (!r || typeof r !== 'object') return null;
  const x = r as Partial<RoundResult>;
  const marks: Record<string, number> = {};
  for (const [k, v] of Object.entries(x.marks ?? {})) if (typeof v === 'number' && v >= 0 && v <= 100) marks[k] = Math.round(v);
  const retake = Array.isArray(x.retake) ? x.retake.filter((s): s is string => typeof s === 'string') : [];
  return { marks, retake };
};

export function readSeason(): SeasonStore {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) ?? 'null') as Partial<SeasonStore> | null;
    if (!raw || typeof raw !== 'object') return EMPTY;
    const results: DeviceResults = {};
    for (const [k, v] of Object.entries(raw.results ?? {})) {
      const r = cleanResult(v);
      if (r && /^\d{4}-[1-4]$/.test(k)) results[k] = r;
    }
    const names: Record<string, string> = {};
    for (const [k, v] of Object.entries(raw.names ?? {})) if (typeof v === 'string') names[k] = v;
    return { results, lists: raw.lists && typeof raw.lists === 'object' ? raw.lists : {}, names };
  } catch {
    return EMPTY;
  }
}

export function writeSeason(s: SeasonStore) {
  try {
    localStorage.setItem(KEY, JSON.stringify(s));
  } catch {
    /* private mode: this visit only */
  }
}

export function useSeasonStore(): [SeasonStore, (change: (prev: SeasonStore) => SeasonStore) => void] {
  const [s, setS] = useState<SeasonStore>(readSeason);
  useEffect(() => writeSeason(s), [s]);
  return [s, setS];
}

/** Removes the season's data from this phone ("delete my data" in settings). */
export function clearSeason() {
  try {
    localStorage.removeItem(KEY);
  } catch {
    /* nothing stored */
  }
}
