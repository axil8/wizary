// Z29: what the student has learnt, kept on this phone only (like the companion's plan). Nothing here goes to
// the server: lessons finished, flashcard boxes, and the days with some study for the forgiving streak.
import { nextCardState, streakAfter, type CardState } from '@wizary/shared';

const K = { done: 'wz.learn.done', cards: 'wz.learn.cards', days: 'wz.learn.days' } as const;

function read<T>(key: string, fallback: T): T {
  try {
    const v = JSON.parse(localStorage.getItem(key) ?? 'null') as T | null;
    return v ?? fallback;
  } catch {
    return fallback;
  }
}
function write(key: string, v: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(v));
  } catch {
    /* private mode: works for this visit only */
  }
}

/** Local day number, so "today" turns over at the student's midnight, not UTC's. */
export function today(now = new Date()): number {
  return Math.floor((now.getTime() - now.getTimezoneOffset() * 60_000) / 86_400_000);
}

function markDay() {
  const days = read<number[]>(K.days, []);
  const t = today();
  if (!days.includes(t)) write(K.days, [...days.filter((d) => d > t - 120), t]);
}

/** Lessons finished: topic id → the day. */
export const doneLessons = () => read<Record<string, number>>(K.done, {});
export function finishLesson(topicId: string) {
  write(K.done, { ...doneLessons(), [topicId]: today() });
  markDay();
}

export const cardStates = () => read<Record<string, CardState>>(K.cards, {});
export function answerCard(id: string, knew: boolean) {
  const all = cardStates();
  write(K.cards, { ...all, [id]: nextCardState(all[id], knew, today()) });
  markDay();
}

export const streak = () => streakAfter(read<number[]>(K.days, []), today());
export const studiedToday = () => read<number[]>(K.days, []).includes(today());
