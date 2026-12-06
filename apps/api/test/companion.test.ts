// Z20: the exam-year companion's read. Per subject of the stage and branch, what is solved, readiness from
// marked work, the next questions, due mistakes and today's ticks. Each caller sees only their own work.
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { bootEnv, makeClient } from './harness';
import type { Env } from '../src/env';

const TOKEN = 'companion-admin-token-for-tests-1';
const DAY = 86_400_000;
const T0 = Date.parse('2026-12-06T09:00:00Z');
let env: Env;
let dispose: () => Promise<void>;
beforeAll(async () => {
  ({ env, dispose } = await bootEnv({ seed: true }));
  env = { ...env, ADMIN_TOKEN: TOKEN };
});
afterAll(() => dispose());

const sw = (key: string, on: boolean) =>
  makeClient(env).call('POST', '/api/admin/switches', { key, on }, { authorization: `Bearer ${TOKEN}` });
const G9 = '/api/companion?stage=9&branch=general';

describe('companion module', () => {
  it('is off by default (waits for Zaid) and opens with its switch', async () => {
    const c = makeClient(env, { now: () => T0 }, '10.1.0.1');
    expect((await c.call('GET', '/api/modules')).json.modules.companion).toBe(false);
    expect((await c.call('GET', G9)).json.code).toBe('module_off');
    await sw('module:companion', true);
    expect((await c.call('GET', G9)).status).toBe(200);
  });

  it('lists every subject of the stage, with the next questions and nothing solved yet', async () => {
    const c = makeClient(env, { now: () => T0 }, '10.1.0.2');
    const r = await c.call('GET', G9);
    expect(r.status).toBe(200);
    const ids = r.json.subjects.map((s: any) => s.id);
    expect(ids).toContain('g9-math');
    expect(r.json.subjects.every((s: any) => s.id.startsWith('g9-'))).toBe(true);
    const math = r.json.subjects.find((s: any) => s.id === 'g9-math');
    expect(math).toMatchObject({ open: true, done: 0, readiness: null, lastAt: null });
    expect(math.total).toBeGreaterThan(0);
    expect(math.next).toHaveLength(2);
    // Subjects with no content yet are still listed, so the student sees the whole year.
    expect(r.json.subjects.filter((s: any) => s.total === 0).length).toBeGreaterThan(0);
    expect(r.json.due).toEqual([]);
    expect(r.json.doneSince).toEqual([]);
  });

  it('counts marked work, ticks today, and brings mistakes back when due', async () => {
    let now = T0;
    const c = makeClient(env, { now: () => now }, '10.1.0.3');
    const first = (await c.call('GET', G9)).json.subjects.find((s: any) => s.id === 'g9-math').next[0];
    expect((await c.call('POST', '/api/attempts', { questionId: first.id, score: 1, source: 'self' })).status).toBe(200);
    const r = await c.call('GET', `${G9}&since=${T0 - 1000}`);
    const math = r.json.subjects.find((s: any) => s.id === 'g9-math');
    expect(math).toMatchObject({ done: 1, score: 1, max: first.marks, lastAt: T0 });
    expect(math.readiness).toBe(Math.round(100 / first.marks));
    expect(math.next.map((q: any) => q.id)).not.toContain(first.id);
    expect(r.json.doneSince).toEqual([first.id]);
    // Lost marks: back in 3 days as a due mistake.
    now = T0 + 3 * DAY;
    const later = await c.call('GET', G9);
    expect(later.json.due.map((q: any) => q.id)).toEqual([first.id]);
    expect(later.json.doneSince).toEqual([]);
    // Another device sees none of it.
    const other = makeClient(env, { now: () => now }, '10.1.0.4');
    const o = (await other.call('GET', G9)).json;
    expect(o.subjects.find((s: any) => s.id === 'g9-math').done).toBe(0);
    expect(o.due).toEqual([]);
  });

  it('follows the stage and subject switches', async () => {
    const c = makeClient(env, { now: () => T0 }, '10.1.0.5');
    await sw('subject:g9-math', false);
    const off = (await c.call('GET', G9)).json.subjects.find((s: any) => s.id === 'g9-math');
    expect(off).toMatchObject({ open: false, total: 0, next: [] });
    await sw('subject:g9-math', true);
    await sw('stage:9', false);
    const st = (await c.call('GET', G9)).json.subjects;
    expect(st.every((s: any) => !s.open && s.total === 0)).toBe(true);
    await sw('stage:9', true);
  });

  it('refuses a bad filter or a since outside two days', async () => {
    const c = makeClient(env, { now: () => T0 }, '10.1.0.6');
    for (const q of ['?stage=13', '?subject=math', '?exam=g9-math', `?since=${T0 + 1}`, `?since=${T0 - 3 * DAY}`, '?since=abc']) {
      expect((await c.call('GET', `/api/companion${q}`)).status, q).toBe(400);
    }
  });
});
