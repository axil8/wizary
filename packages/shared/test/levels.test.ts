import { describe, expect, it } from 'vitest';
import { TOPIC_LEVEL_AR, dueForCheck, topicLevel, type LevelAttempt } from '../src/levels';

const D = 86_400_000;
const T0 = Date.UTC(2027, 0, 10, 9);
const a = (q: string, day: number, full = true, unaided = true, difficulty: 1 | 2 | 3 = 1): LevelAttempt => ({ questionId: q, full, unaided, difficulty, at: T0 + day * D });

describe('earned levels (Z28)', () => {
  it('reading and opening never raise a level; marked work does', () => {
    expect(topicLevel({ touched: 0, attempts: [] })).toBe(0);
    expect(topicLevel({ touched: 3, attempts: [] })).toBe(1);
    expect(topicLevel({ touched: 0, attempts: [a('q1', 0, false)] })).toBe(2);
    expect(topicLevel({ touched: 0, attempts: [a('q1', 0)] })).toBe(3);
  });

  it('level 4 needs two different questions, unaided, on two different days', () => {
    expect(topicLevel({ touched: 0, attempts: [a('q1', 0), a('q2', 0)] })).toBe(3); // same day
    expect(topicLevel({ touched: 0, attempts: [a('q1', 0), a('q1', 1)] })).toBe(3); // same question
    expect(topicLevel({ touched: 0, attempts: [a('q1', 0), a('q2', 1, true, false)] })).toBe(3); // second with a hint
    expect(topicLevel({ touched: 0, attempts: [a('q1', 0), a('q2', 1)] })).toBe(4);
  });

  it('level 5 needs a hard question and a recall a week later', () => {
    expect(topicLevel({ touched: 0, attempts: [a('q1', 0), a('q2', 1, true, true, 3)] })).toBe(4);
    expect(topicLevel({ touched: 0, attempts: [a('q1', 0), a('q2', 1, true, true, 3), a('q3', 8)] })).toBe(5);
  });

  it('a failed review brings the level back to 3', () => {
    expect(topicLevel({ touched: 0, attempts: [a('q1', 0), a('q2', 1, true, true, 3), a('q3', 8), a('q1', 15, false)] })).toBe(3);
  });

  it('a strong topic left alone for a week is due a check', () => {
    expect(dueForCheck(4, T0, T0 + 7 * D)).toBe(true);
    expect(dueForCheck(4, T0, T0 + 6 * D)).toBe(false);
    expect(dueForCheck(3, T0, T0 + 30 * D)).toBe(false);
    expect(Object.keys(TOPIC_LEVEL_AR)).toHaveLength(6);
  });
});
