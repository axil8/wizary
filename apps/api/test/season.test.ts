// Z27: exam season mode. The calendar is data (migration 0014) Zaid edits on /dates; the database refuses a wrong
// timetable; the season read covers only the subjects asked for; the module is off until Zaid switches it on.
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { bootEnv, makeClient } from './harness';
import type { Env } from '../src/env';

const TOKEN = 'season-admin-token-for-tests-0001';
const auth = { authorization: `Bearer ${TOKEN}` };
const T0 = Date.parse('2026-12-06T09:00:00Z');
let env: Env;
let dispose: () => Promise<void>;
beforeAll(async () => {
  ({ env, dispose } = await bootEnv({ seed: true }));
  env = { ...env, ADMIN_TOKEN: TOKEN };
});
afterAll(() => dispose());

const admin = () => makeClient(env, { now: () => T0 }, '10.2.0.1');
const g9r1 = { stage: 9, round: 1, year: 2027, startsOn: '2027-05-20', endsOn: '2027-06-01', resultsOn: '2027-07-05', confirmed: false, sourceUrl: null, resultsUrl: null, cutFrom: '06:00', cutTo: '08:00' };

describe('exam calendar', () => {
  it('is public, seeded with the assumed 2027 rounds, every one unconfirmed', async () => {
    const r = await makeClient(env, { now: () => T0 }).call('GET', '/api/calendar');
    expect(r.status).toBe(200);
    expect(r.headers.get('cache-control')).toContain('max-age');
    const keys = r.json.windows.map((w: any) => `${w.stage}-${w.round}`).sort();
    expect(keys).toEqual(['12-1', '12-2', '6-1', '6-2', '9-1', '9-2']);
    expect(r.json.windows.every((w: any) => w.confirmed === false && w.year === 2027)).toBe(true);
    // Round 1 matches the companion's assumed dates.
    expect(r.json.windows.find((w: any) => w.stage === 12 && w.round === 1).startsOn).toBe('2027-06-02');
    expect(r.json.sittings).toEqual([]);
  });

  it('needs the admin token to change', async () => {
    const c = makeClient(env, { now: () => T0 });
    expect((await c.call('GET', '/api/admin/calendar')).status).toBe(401);
    expect((await c.call('PUT', '/api/admin/calendar/window', g9r1)).status).toBe(401);
  });

  it('saves a round and a timetable, and the public read shows them', async () => {
    const a = admin();
    expect((await a.call('PUT', '/api/admin/calendar/window', { ...g9r1, startsOn: '2027-05-22' }, auth)).status).toBe(200);
    expect((await a.call('PUT', '/api/admin/calendar/sitting', { stage: 9, round: 1, year: 2027, examSubjectId: 'g9-math', day: '2027-05-24' }, auth)).status).toBe(200);
    // A second save of the same subject moves its day instead of adding a row.
    expect((await a.call('PUT', '/api/admin/calendar/sitting', { stage: 9, round: 1, year: 2027, examSubjectId: 'g9-math', day: '2027-05-25' }, auth)).status).toBe(200);
    const pub = await makeClient(env, { now: () => T0 }).call('GET', '/api/calendar');
    expect(pub.json.windows.find((w: any) => w.stage === 9 && w.round === 1).startsOn).toBe('2027-05-22');
    expect(pub.json.sittings).toEqual([{ stage: 9, round: 1, year: 2027, day: '2027-05-25', examSubjectId: 'g9-math' }]);
    const page = await a.call('GET', '/api/admin/calendar', undefined, auth);
    expect(page.json.subjects.some((s: any) => s.id === 'g9-math')).toBe(true);
    expect(page.json.subjects.every((s: any) => [6, 9, 12].includes(s.stage))).toBe(true);
    expect(page.json.windows.find((w: any) => w.stage === 9 && w.round === 1).updatedBy).toBe('zaid');
  });

  it('refuses a wrong round or paper with a reason', async () => {
    const a = admin();
    const put = (b: object) => a.call('PUT', '/api/admin/calendar/window', { ...g9r1, ...b }, auth);
    expect((await put({ endsOn: '2027-05-01' })).json.code).toBe('ends_before_start');
    expect((await put({ resultsOn: '2027-06-01' })).json.code).toBe('results_before_end');
    expect((await put({ confirmed: true })).json.code).toBe('confirmed_needs_source');
    expect((await put({ cutFrom: '08:00', cutTo: '06:00' })).json.code).toBe('bad_cut_hours');
    expect((await put({ cutFrom: '08:00', cutTo: null })).json.code).toBe('bad_cut_hours');
    expect((await put({ sourceUrl: 'http://example.com' })).status).toBe(400);
    expect((await put({ startsOn: '2027-13-01' })).status).toBe(400);
    expect((await put({ stage: 7 })).json.code).toBe('unknown_grade');
    // Moving the round away from its paper (25 May) is refused, so the timetable never goes wrong silently.
    expect((await put({ startsOn: '2027-05-26', endsOn: '2027-06-03' })).json.code).toBe('papers_outside_round');
    const sit = (b: object) => a.call('PUT', '/api/admin/calendar/sitting', { stage: 9, round: 1, year: 2027, examSubjectId: 'g9-math', day: '2027-05-25', ...b }, auth);
    expect((await sit({ day: '2027-06-10' })).json.code).toBe('sitting_outside_window');
    expect((await sit({ examSubjectId: 'g12-sci-math' })).json.code).toBe('sitting_outside_window');
    expect((await sit({ round: 3 })).json.code).toBe('sitting_outside_window');
    // Confirmed with its source is fine.
    expect((await put({ startsOn: '2027-05-22', confirmed: true, sourceUrl: 'https://example.com/table' })).status).toBe(200);
  });

  it('the database refuses what the page would refuse too', async () => {
    const db = env.DB;
    await expect(db.prepare(`INSERT INTO exam_window (stage, round, year, starts_on, ends_on, confirmed, updated_at, updated_by) VALUES (6, 3, 2027, '2027-10-01', '2027-09-01', 0, 0, 't')`).run()).rejects.toThrow();
    await expect(db.prepare(`INSERT INTO exam_window (stage, round, year, starts_on, ends_on, confirmed, updated_at, updated_by) VALUES (6, 3, 2027, '2027-10-01', '2027-10-05', 1, 0, 't')`).run()).rejects.toThrow();
    await expect(db.prepare(`INSERT INTO exam_sitting (stage, round, year, exam_subject_id, day) VALUES (9, 1, 2027, 'g9-math', '2027-09-01')`).run()).rejects.toThrow(/sitting_outside_window/);
  });

  it('deleting a round takes its papers with it', async () => {
    const a = admin();
    await a.call('PUT', '/api/admin/calendar/window', { ...g9r1, stage: 9, round: 3, startsOn: '2027-10-01', endsOn: '2027-10-05', resultsOn: null }, auth);
    expect((await a.call('PUT', '/api/admin/calendar/sitting', { stage: 9, round: 3, year: 2027, examSubjectId: 'g9-math', day: '2027-10-02' }, auth)).status).toBe(200);
    expect((await a.call('DELETE', '/api/admin/calendar/window', { stage: 9, round: 3, year: 2027 }, auth)).status).toBe(200);
    const n = await env.DB.prepare('SELECT COUNT(*) AS n FROM exam_sitting WHERE round = 3').first<{ n: number }>();
    expect(n!.n).toBe(0);
    expect((await a.call('DELETE', '/api/admin/calendar/window', { stage: 9, round: 3, year: 2027 }, auth)).status).toBe(404);
  });
});

describe('season module', () => {
  const PATH = `/api/season/subjects?stage=9&branch=general&since=${T0 - 1000}&exams=g9-math`;
  it('is off by default and opens with its switch; the calendar stays open either way', async () => {
    const c = makeClient(env, { now: () => T0 }, '10.2.0.2');
    expect((await c.call('GET', '/api/modules')).json.modules.exam_season).toBe(false);
    expect((await c.call('GET', PATH)).json.code).toBe('module_off');
    expect((await c.call('GET', '/api/calendar')).status).toBe(200);
    await admin().call('POST', '/api/admin/switches', { key: 'module:exam_season', on: true }, auth);
    expect((await c.call('GET', PATH)).status).toBe(200);
  });

  it('covers only the subjects asked for, mistakes included', async () => {
    const c = makeClient(env, { now: () => T0 }, '10.2.0.3');
    const r = await c.call('GET', PATH);
    expect(r.json.subjects.map((s: any) => s.id)).toEqual(['g9-math']);
    expect(r.json.subjects[0].next.length).toBeGreaterThan(0);
    const other = await c.call('GET', `/api/season/subjects?stage=9&branch=general&since=${T0 - 1000}&exams=g9-nosuch`);
    expect(other.json.subjects).toEqual([]);
  });

  it('refuses a bad subject list', async () => {
    const c = makeClient(env, { now: () => T0 }, '10.2.0.4');
    expect((await c.call('GET', '/api/season/subjects?stage=9&branch=general')).status).toBe(400);
    expect((await c.call('GET', '/api/season/subjects?stage=9&branch=general&exams=G9;DROP')).status).toBe(400);
    const many = Array.from({ length: 21 }, (_, i) => `g9-s${i}`).join(',');
    expect((await c.call('GET', `/api/season/subjects?stage=9&branch=general&exams=${many}`)).status).toBe(400);
  });
});
