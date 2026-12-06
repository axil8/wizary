// The exam calendar on the phone (Z27): GET /api/calendar once per page load, and the last copy kept in this
// browser, so the quiet exam-week screen and the countdown still work while the internet is cut.
import { useSyncExternalStore } from 'react';
import type { ExamCalendar } from '@wizary/shared';

const KEY = 'wz.calendar';

function stored(): ExamCalendar | null {
  try {
    const c = JSON.parse(localStorage.getItem(KEY) ?? 'null') as ExamCalendar | null;
    return c && Array.isArray(c.windows) && Array.isArray(c.sittings) ? c : null;
  } catch {
    return null;
  }
}

let calendar: ExamCalendar | null = stored();
let asked = false;
const listeners = new Set<() => void>();

export function refreshCalendar(): Promise<void> {
  asked = true;
  return fetch('/api/calendar', { credentials: 'same-origin' })
    .then((r) => (r.ok ? (r.json() as Promise<ExamCalendar>) : null))
    .then((c) => {
      if (!c) return;
      calendar = { windows: c.windows, sittings: c.sittings };
      try {
        localStorage.setItem(KEY, JSON.stringify(calendar));
      } catch {
        /* private mode: this visit only */
      }
      listeners.forEach((l) => l());
    })
    .catch(() => undefined); // offline: keep the copy on the phone
}

const subscribe = (l: () => void) => {
  listeners.add(l);
  if (!asked) void refreshCalendar();
  return () => listeners.delete(l);
};

/** The calendar as last known on this phone; null until it has been read once. */
export function useCalendar(): ExamCalendar | null {
  return useSyncExternalStore(subscribe, () => calendar, () => calendar);
}
