// Dates for the season screens, the way Iraqi students say them («الثلاثاء 25 أيار»), with English digits.
// Built by hand: the browser's Arabic date format would use Arabic-Indic digits.
import { addDays, baghdadDay, dayDiff, type ExamWindow } from '@wizary/shared';

const MONTHS = ['كانون الثاني', 'شباط', 'آذار', 'نيسان', 'أيار', 'حزيران', 'تموز', 'آب', 'أيلول', 'تشرين الأول', 'تشرين الثاني', 'كانون الأول'];
const WEEKDAYS = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];

/** 'YYYY-MM-DD' → «الثلاثاء 25 أيار». */
export function dayLabel(day: string, withWeekday = true): string {
  const d = new Date(`${day}T00:00:00Z`);
  const s = `${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]}`;
  return withWeekday ? `${WEEKDAYS[d.getUTCDay()]} ${s}` : s;
}

/** «اليوم», «غداً», «بعد 3 أيام» from today (Baghdad). */
export function whenLabel(day: string, now: number): string {
  const n = dayDiff(baghdadDay(now), day);
  if (n === 0) return 'اليوم';
  if (n === 1) return 'غداً';
  if (n === 2) return 'بعد يومين';
  if (n < 0) return 'مضى';
  return `بعد ${n} ${n <= 10 ? 'أيام' : 'يوماً'}`;
}

/** The internet-cut hours, or null when unknown. */
export const cutHours = (w: ExamWindow) => (w.cutFrom && w.cutTo ? { from: w.cutFrom, to: w.cutTo } : null);

export const tomorrow = (now: number) => addDays(baghdadDay(now), 1);
