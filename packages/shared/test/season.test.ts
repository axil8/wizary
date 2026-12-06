import { describe, expect, it } from 'vitest';
import { average, baghdadDay, baghdadDayStart, buildPlan, daysUntilExam, marksToTarget, minutesFor, mostRoom, type PlanSubject } from '../src';

const DAY = 86_400_000;
const NOW = Date.parse('2026-12-06T09:00:00Z');

describe('season dates (Baghdad, UTC+3)', () => {
  it('counts days to the exam from the Baghdad day', () => {
    expect(daysUntilExam(12, Date.parse('2027-06-01T12:00:00Z'))).toBe(1);
    expect(daysUntilExam(12, Date.parse('2027-06-01T21:30:00Z'))).toBe(0); // 00:30 on 2 June in Baghdad
    expect(daysUntilExam(9, Date.parse('2027-05-21T09:00:00Z'))).toBe(-1);
    expect(daysUntilExam(6, NOW)).toBe(157);
  });
  it('days start at Baghdad midnight', () => {
    expect(baghdadDay(Date.parse('2026-12-06T20:59:00Z'))).toBe('2026-12-06');
    expect(baghdadDay(Date.parse('2026-12-06T21:00:00Z'))).toBe('2026-12-07');
    expect(baghdadDayStart(NOW)).toBe(Date.parse('2026-12-05T21:00:00Z'));
  });
});

describe('average and target', () => {
  it('is the mean of marks out of 100, to 2 decimals', () => {
    expect(average([78, 74, 81, 85, 83, 88, 94])).toBe(83.29);
    expect(average([])).toBe(0);
  });
  it('says how many marks are missing in total', () => {
    expect(marksToTarget([90, 90, 90, 90, 90, 90, 90], 95)).toBe(35);
    expect(marksToTarget([100, 90], 95)).toBe(0);
    expect(marksToTarget([99, 99, 99, 99, 99, 99, 99], 99.67)).toBe(5);
  });
  it('finds the subject with most room', () => {
    expect(mostRoom([80, 60, 95, 60])).toBe(1);
  });
});

describe('today plan', () => {
  const subj = (id: string, o: Partial<PlanSubject> = {}): PlanSubject => ({ id, readiness: null, lastAt: null, expected: null, next: [{ id: `${id}-q1`, marks: 4 }, { id: `${id}-q2`, marks: 4 }], ...o });

  it('puts due mistakes first, at most two', () => {
    const due = [1, 2, 3].map((i) => ({ id: `d${i}`, examSubjectId: 'm', marks: 2 }));
    const p = buildPlan({ subjects: [], due, minutes: 60, now: NOW });
    expect(p.map((t) => t.questionId)).toEqual(['d1', 'd2']);
    expect(p.every((t) => t.kind === 'review')).toBe(true);
  });

  it('then the subjects in need: untouched for a week, then lowest readiness, then most room', () => {
    const subjects = [
      subj('fresh', { lastAt: NOW - DAY, readiness: 10 }),
      subj('strong', { lastAt: NOW - 8 * DAY, readiness: 90 }),
      subj('weak', { lastAt: NOW - 9 * DAY, readiness: 40 }),
    ];
    const p = buildPlan({ subjects, due: [], minutes: 60, now: NOW });
    expect(p.map((t) => t.examSubjectId).slice(0, 3)).toEqual(['weak', 'strong', 'fresh']);
    const room = buildPlan({ subjects: [subj('a', { expected: 90 }), subj('b', { expected: 60 })], due: [], minutes: 60, now: NOW });
    expect(room[0]!.examSubjectId).toBe('b');
  });

  it('stays inside the daily minutes but always gives one task', () => {
    const subjects = ['a', 'b', 'c', 'd'].map((id) => subj(id));
    const p = buildPlan({ subjects, due: [], minutes: 25, now: NOW });
    expect(p.reduce((a, t) => a + t.minutes, 0)).toBeLessThanOrEqual(25);
    expect(p).toHaveLength(2);
    const tiny = buildPlan({ subjects: [subj('a', { next: [{ id: 'big', marks: 10 }] })], due: [], minutes: 15, now: NOW });
    expect(tiny.map((t) => t.questionId)).toEqual(['big']);
  });

  it('never plans the same question twice and skips subjects with nothing left', () => {
    const p = buildPlan({
      subjects: [subj('a', { next: [{ id: 'x', marks: 2 }] }), subj('b', { next: [] })],
      due: [{ id: 'x', examSubjectId: 'a', marks: 2 }],
      minutes: 60,
      now: NOW,
    });
    expect(p.map((t) => t.questionId)).toEqual(['x']);
  });

  it('takes a second question from a subject when time is left', () => {
    const p = buildPlan({ subjects: [subj('only')], due: [], minutes: 25, now: NOW });
    expect(p.map((t) => t.questionId)).toEqual(['only-q1', 'only-q2']);
  });

  it('rotates equal subjects by day', () => {
    const subjects = [subj('a'), subj('b')];
    const d1 = buildPlan({ subjects, due: [], minutes: 12, now: NOW })[0]!.examSubjectId;
    const d2 = buildPlan({ subjects, due: [], minutes: 12, now: NOW + DAY })[0]!.examSubjectId;
    expect(d1).not.toBe(d2);
  });

  it('estimates minutes from marks', () => {
    expect([1, 4, 10].map(minutesFor)).toEqual([5, 12, 20]);
  });
});
