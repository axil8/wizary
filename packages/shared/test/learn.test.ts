import { describe, expect, it } from 'vitest';
import { nextCardState, pickDailyCards, streakAfter } from '../src/learn';

describe('daily cards (Z29)', () => {
  it('moves a known card up a box and sends a miss back to tomorrow', () => {
    const a = nextCardState(undefined, true, 100);
    expect(a).toEqual({ box: 1, due: 101 });
    const b = nextCardState(a, true, 101);
    expect(b).toEqual({ box: 2, due: 103 });
    expect(nextCardState(b, false, 103)).toEqual({ box: 1, due: 104 });
    let s = b;
    for (let i = 0; i < 10; i++) s = nextCardState(s, true, 200);
    expect(s.box).toBe(5);
  });

  it('due cards first, then new ones from lessons already opened, at most 10', () => {
    const ids = Array.from({ length: 20 }, (_, i) => ({ id: `t${i % 4}:${i}`, topicId: `t${i % 4}` }));
    const state = { 't1:5': { box: 2, due: 99 }, 't2:6': { box: 1, due: 101 }, 't3:7': { box: 1, due: 98 } };
    const pick = pickDailyCards(ids, state, new Set(['t2']), 100);
    expect(pick.length).toBe(10);
    expect(pick.slice(0, 2)).toEqual(['t3:7', 't1:5']);
    expect(pick).not.toContain('t2:6'); // not due yet
    expect(pick[2]!.startsWith('t2:')).toBe(true); // a new card from an opened lesson comes next
  });
});

describe('forgiving streak (Z29)', () => {
  it('counts days, forgives one missed day, restarts after two', () => {
    expect(streakAfter([], 10)).toBe(0);
    expect(streakAfter([8, 9, 10], 10)).toBe(3);
    expect(streakAfter([8, 9], 10)).toBe(2); // today not done yet: not a miss
    expect(streakAfter([6, 7, 9, 10], 10)).toBe(4); // day 8 was a rest day
    expect(streakAfter([5, 6, 9, 10], 10)).toBe(2); // two missed in a row
    expect(streakAfter([7], 10)).toBe(0);
  });
});
