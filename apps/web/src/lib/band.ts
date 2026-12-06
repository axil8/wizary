// The student's age band (Z23): how big the app writes and how plainly it talks. It comes from the grade they
// picked (the `band` of its row in the catalogue), is kept on this device next to the study choice, and is
// applied as <html data-band="…"> (type sizes in styles/wizary.css) plus the band's wording (lib/strings.ts).
import { useSyncExternalStore } from 'react';
import { BANDS, defaultBand, type Band } from '@wizary/shared';
import { applyBandWords } from './strings';
import { readChoice } from './study';

const KEY = 'wz.band';
const listeners = new Set<() => void>();

function stored(): Band {
  try {
    const b = localStorage.getItem(KEY);
    if (b && (BANDS as readonly string[]).includes(b)) return b as Band;
  } catch { /* private mode */ }
  const c = readChoice();
  return c ? defaultBand(c.stage) : 'senior';
}

let band: Band = stored();

function apply(b: Band) {
  applyBandWords(b);
  if (typeof document !== 'undefined') document.documentElement.dataset.band = b;
}
apply(band);

export function setBand(b: Band) {
  try { localStorage.setItem(KEY, b); } catch { /* private mode */ }
  if (b === band) return;
  band = b;
  apply(b);
  listeners.forEach((l) => l());
}

const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};

export function useBand(): Band {
  return useSyncExternalStore(subscribe, () => band, () => band);
}
