// Weekly paper and offline mode (Z13), as one module. The Worker side is apps/api/src/routes/paper.ts behind
// MODULE_WEEKLY_PAPER; this is the app side. The offline answers in answer.ts are wired into lib/api.ts.
import { WEEKLY_PAPER_MODULE } from '@wizary/shared';
import { clearLocalPractice, flushOutbox, refreshPacks } from './store';

export { WeeklyPaper } from './Paper';
export { OfflineCard } from './OfflineCard';
export { clearLocalPractice };
export const weeklyPaperModule = { ...WEEKLY_PAPER_MODULE, path: '/paper' } as const;

/** At start-up and whenever the phone comes back online: send what was saved offline, refresh old packs. */
export function startOfflineSync() {
  const run = () => {
    if (!navigator.onLine) return;
    void flushOutbox().then(() => refreshPacks());
  };
  window.addEventListener('online', run);
  run();
}

/** The service worker keeps the app itself on the phone, so it opens with no connection. Production builds only. */
export function registerServiceWorker() {
  if (!import.meta.env.PROD || !('serviceWorker' in navigator)) return;
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch(() => undefined);
  });
}
