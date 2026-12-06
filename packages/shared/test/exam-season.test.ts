import { describe, expect, it } from 'vitest';
import { AFTER_DAYS, addDays, dayDiff, failedSubjects, roundOneStart, seasonPhase, type ExamCalendar, type ExamWindow } from '../src';

const win = (round: 1 | 2, o: Partial<ExamWindow> = {}): ExamWindow => ({
  stage: 12, round, year: 2027, confirmed: false, sourceUrl: null, resultsUrl: null, cutFrom: '06:00', cutTo: '08:00',
  ...(round === 1 ? { startsOn: '2027-06-02', endsOn: '2027-06-26', resultsOn: '2027-07-28' } : { startsOn: '2027-08-26', endsOn: '2027-09-08', resultsOn: null }),
  ...o,
});
const cal: ExamCalendar = {
  windows: [win(2), win(1), { ...win(1), stage: 9, startsOn: '2027-05-20', endsOn: '2027-06-01', resultsOn: '2027-07-05' }],
  sittings: [
    { stage: 12, round: 1, year: 2027, day: '2027-06-02', examSubjectId: 'g12-sci-islamic' },
    { stage: 12, round: 1, year: 2027, day: '2027-06-05', examSubjectId: 'g12-sci-math' },
    { stage: 12, round: 1, year: 2027, day: '2027-06-05', examSubjectId: 'g12-lit-math' },
    { stage: 12, round: 2, year: 2027, day: '2027-08-28', examSubjectId: 'g12-sci-math' },
    { stage: 12, round: 2, year: 2027, day: '2027-08-30', examSubjectId: 'g12-sci-physics' },
  ],
};
const SCI = ['g12-sci-islamic', 'g12-sci-math', 'g12-sci-physics'];
// Noon in Baghdad on a day.
const at = (day: string) => Date.parse(`${day}T09:00:00Z`);
const phase = (day: string, results = {}, subjects = SCI) => seasonPhase({ calendar: cal, stage: 12, subjects, results, now: at(day) });

describe('day arithmetic', () => {
  it('counts whole days', () => {
    expect(dayDiff('2027-06-01', '2027-06-02')).toBe(1);
    expect(dayDiff('2027-06-02', '2027-05-31')).toBe(-2);
    expect(addDays('2027-02-28', 1)).toBe('2027-03-01');
  });
  it('uses the Baghdad day: 23:30 UTC is already tomorrow in Baghdad', () => {
    const p = seasonPhase({ calendar: cal, stage: 12, subjects: SCI, results: {}, now: Date.parse('2027-06-04T21:30:00Z') });
    expect(p.kind === 'quiet' && p.today?.examSubjectId).toBe('g12-sci-math');
  });
});

describe('season phase', () => {
  it('leaves the usual home alone before the quiet week', () => {
    expect(phase('2026-12-06').kind).toBe('none');
    expect(phase('2027-05-25').kind).toBe('none'); // 8 days before
  });

  it('goes quiet a week before the first paper, with only the student\'s own papers', () => {
    const p = phase('2027-05-26');
    expect(p.kind).toBe('quiet');
    if (p.kind !== 'quiet') return;
    expect(p.daysToStart).toBe(7);
    expect(p.today).toBeNull();
    expect(p.next?.examSubjectId).toBe('g12-sci-islamic');
    // The literary maths paper on the same day is not theirs.
    expect(p.papers.map((x) => x.examSubjectId)).toEqual(['g12-sci-islamic', 'g12-sci-math']);
  });

  it('knows today\'s paper and the next one during the round', () => {
    const p = phase('2027-06-02');
    expect(p.kind === 'quiet' && [p.today?.examSubjectId, p.next?.examSubjectId]).toEqual(['g12-sci-islamic', 'g12-sci-math']);
    const q = phase('2027-06-20');
    expect(q.kind === 'quiet' && [q.today, q.next]).toEqual([null, null]); // still inside the round, no papers left
  });

  it('waits for the results, then asks for the marks until the next round is over', () => {
    expect(phase('2027-06-27').kind).toBe('waiting');
    expect(phase('2027-07-27').kind).toBe('waiting');
    const r = phase('2027-07-28');
    expect(r.kind === 'results' && r.next?.round).toBe(2);
    expect(phase('2027-09-08').kind).toBe('results');
    expect(phase('2027-09-09').kind).toBe('none');
  });

  it('waits for ever while the results day is unknown', () => {
    const c = { ...cal, windows: [win(1, { resultsOn: null })] };
    expect(seasonPhase({ calendar: c, stage: 12, subjects: SCI, results: {}, now: at('2027-09-30') }).kind).toBe('waiting');
  });

  it('says well done for a month when nothing is left, and never shows round 2', () => {
    const passed = { '2027-1': { marks: { 'g12-sci-math': 90 }, retake: [] } };
    expect(phase('2027-07-30', passed).kind).toBe('passed');
    expect(phase(addDays('2027-07-28', AFTER_DAYS + 1), passed).kind).toBe('none');
    expect(phase('2027-08-27', passed).kind).toBe('passed'); // round 2 is not theirs
    expect(phase('2027-09-01', passed).kind).toBe('none');
  });

  it('opens the round-2 track by itself, then its quiet week with only the subjects to sit again', () => {
    const retake = { '2027-1': { marks: { 'g12-sci-math': 41, 'g12-sci-physics': 77 }, retake: ['g12-sci-math'] } };
    const t = phase('2027-07-30', retake);
    expect(t).toMatchObject({ kind: 'retake', subjects: ['g12-sci-math'], daysToStart: 27 });
    expect(t.kind === 'retake' && t.next?.round).toBe(2);
    const q = phase('2027-08-20', retake);
    expect(q.kind === 'quiet' && q.window.round).toBe(2);
    expect(q.kind === 'quiet' && q.papers.map((p) => p.examSubjectId)).toEqual(['g12-sci-math']);
    expect(phase('2027-09-09', retake).kind).toBe('waiting'); // round 2 results day unknown
  });

  it('keeps the track without dates when round 2 has none yet', () => {
    const c = { ...cal, windows: [win(1)] };
    const p = seasonPhase({ calendar: c, stage: 12, subjects: SCI, results: { '2027-1': { marks: {}, retake: ['g12-sci-math'] } }, now: at('2027-08-01') });
    expect(p).toMatchObject({ kind: 'retake', next: null, daysToStart: null });
  });

  it('a grade with no rounds has no season', () => {
    expect(seasonPhase({ calendar: cal, stage: 4, subjects: [], results: {}, now: at('2027-06-02') }).kind).toBe('none');
  });
});

describe('helpers', () => {
  it('subjects under 50 go to the next round', () => {
    expect(failedSubjects({ a: 49, b: 50, c: 12 })).toEqual(['a', 'c']);
  });
  it('reads round 1 from the calendar for the countdown', () => {
    expect(roundOneStart(cal, 9, at('2026-12-06'))).toEqual({ day: '2027-05-20', confirmed: false });
    expect(roundOneStart(cal, 12, at('2027-07-01'))).toBeNull();
    expect(roundOneStart(null, 12, at('2026-12-06'))).toBeNull();
  });
});
