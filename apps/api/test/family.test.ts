// Z21: the family card. A student shares a link; a parent opens it with no account and sees effort only.
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { bootEnv, makeClient } from './harness';
import type { Env } from '../src/env';

let env: Env;
let dispose: () => Promise<void>;
const DAY = 86_400_000;
// Wednesday 3 March 2027, 12:00 Baghdad (09:00 UTC).
const T0 = Date.UTC(2027, 2, 3, 9);
let now = T0;
const clock = { now: () => now };
const marks = new Map<string, number>();

beforeAll(async () => {
  ({ env, dispose } = await bootEnv({ seed: true }));
  const { results } = await env.DB.prepare("SELECT id, marks FROM question WHERE id LIKE 's-0%'").all<{ id: string; marks: number }>();
  for (const r of results) marks.set(r.id, r.marks);
});
afterAll(() => dispose());

const switchOn = (on: boolean) =>
  env.DB.prepare("INSERT INTO feature_switch (key, is_on, updated_at, updated_by) VALUES ('module:family', ?1, 0, 'test') ON CONFLICT (key) DO UPDATE SET is_on = ?1")
    .bind(on ? 1 : 0).run();

describe('family card', () => {
  it('is off until Zaid switches it on', async () => {
    const c = makeClient(env, clock);
    const r = await c.call('GET', '/api/family/link');
    expect(r.status).toBe(404);
    expect(r.json.code).toBe('module_off');
    expect((await c.call('GET', '/api/modules')).json.modules.family).toBe(false);
    await switchOn(true);
    expect((await c.call('GET', '/api/family/link')).json).toEqual({ link: null });
  });

  it('shows a week of effort, the fixed mistake as tonight\'s question, and no identity', async () => {
    now = T0 - 20 * DAY;
    const student = makeClient(env, clock, '10.1.0.1');
    // Old work, before the week: a slip on s-002.
    await student.call('POST', '/api/attempts', { questionId: 's-002', score: 1, source: 'self', lostSteps: [2] });
    // This week: Monday two questions, Wednesday the slip fixed with full marks.
    now = T0 - 2 * DAY;
    await student.call('POST', '/api/attempts', { questionId: 's-001', score: marks.get('s-001')!, source: 'self' });
    await student.call('POST', '/api/attempts', { questionId: 's-003', score: 0, source: 'self', lostSteps: [1] });
    now = T0;
    await student.call('POST', '/api/attempts', { questionId: 's-002', score: marks.get('s-002')!, source: 'self' });

    const made = await student.call('POST', '/api/family/link');
    expect(made.status).toBe(200);
    expect(made.json.token).toMatch(/^[A-Za-z0-9_-]{43}$/);
    // Stored hashed only.
    const stored = await env.DB.prepare('SELECT token_hash FROM family_link').first<{ token_hash: string }>();
    expect(stored!.token_hash).not.toContain(made.json.token);

    const parent = makeClient(env, clock, '10.2.0.1');
    const r = await parent.call('GET', `/api/family/card/${made.json.token}`);
    expect(r.status).toBe(200);
    const card = r.json;
    expect(card).toMatchObject({ stage: 9, branch: 'general', from: '2027-02-25', to: '2027-03-03', daysActive: 2, questions: 3, fixed: 1, reviewTogether: true });
    expect(card.days.map((d: any) => d.questions)).toEqual([0, 0, 0, 0, 2, 0, 1]);
    expect(card.touched).toEqual([{ examSubjectId: 'g9-math', nameAr: 'الرياضيات' }]);
    expect(card.untouched).toEqual([]);
    expect(card.night).toMatchObject({ questionId: 's-002', kind: 'fixed', subjectAr: 'الرياضيات' });
    expect(card.lastActiveAt).toBe(T0);
    // Nothing that points at the student or the device.
    const text = JSON.stringify(card);
    expect(text).not.toMatch(/"owner"|d:[0-9a-f]{8}|p:/);

    // The student sees that the card was opened.
    expect((await student.call('GET', '/api/family/link')).json.link).toEqual({ createdAt: T0, lastViewedAt: T0 });
  });

  it('names a subject left alone and the open notebook question when nothing was fixed', async () => {
    now = T0 - 10 * DAY;
    const student = makeClient(env, clock, '10.1.0.2');
    await student.call('POST', '/api/attempts', { questionId: 's-004', score: 0, source: 'self' });
    const token = (await student.call('POST', '/api/family/link')).json.token;
    now = T0;
    const card = (await makeClient(env, clock, '10.2.0.2').call('GET', `/api/family/card/${token}`)).json;
    expect(card).toMatchObject({ daysActive: 0, questions: 0, fixed: 0, touched: [] });
    expect(card.untouched).toEqual([{ examSubjectId: 'g9-math', nameAr: 'الرياضيات', daysSince: 10 }]);
    expect(card.night).toMatchObject({ questionId: 's-004', kind: 'open' });
  });

  it('gives an empty card before any work', async () => {
    const student = makeClient(env, clock, '10.1.0.3');
    const token = (await student.call('POST', '/api/family/link')).json.token;
    const card = (await makeClient(env, clock).call('GET', `/api/family/card/${token}`)).json;
    expect(card).toMatchObject({ stage: null, daysActive: 0, questions: 0, night: null, lastActiveAt: null, reviewTogether: false, untouched: [] });
    expect(card.days).toHaveLength(7);
  });

  it('review together: answers for the parent, and "later" puts the question in the notebook', async () => {
    now = T0;
    const student = makeClient(env, clock, '10.1.0.4');
    await student.call('POST', '/api/attempts', { questionId: 's-001', score: marks.get('s-001')!, source: 'self' });
    const token = (await student.call('POST', '/api/family/link')).json.token;
    const parent = makeClient(env, clock, '10.2.0.4');
    const r = await parent.call('GET', `/api/family/review/${token}`);
    expect(r.status).toBe(200);
    expect(r.json.questions).toHaveLength(5);
    for (const q of r.json.questions) {
      expect(q.answerMd.length).toBeGreaterThan(0);
      expect(q.questionId).not.toBe('s-001'); // already done
    }
    const pick = r.json.questions[0].questionId;
    expect((await parent.call('POST', `/api/family/review/${token}/later`, { questionId: pick })).status).toBe(200);
    const nb = (await student.call('GET', '/api/mistakes')).json.items;
    expect(nb.map((i: any) => i.question.id)).toEqual([pick]);
    expect(nb[0]).toMatchObject({ box: 1, dueAt: T0 + 3 * DAY });
    // No attempt or mark was recorded for it.
    expect((await env.DB.prepare('SELECT COUNT(*) AS n FROM attempt WHERE question_id = ?1 AND created_at = ?2').bind(pick, T0).first<{ n: number }>())!.n).toBe(0);
    expect((await parent.call('POST', `/api/family/review/${token}/later`, { questionId: 'nope' })).status).toBe(404);
  });

  it('a new link stops the old one; the student can stop it; deleting the record stops it', async () => {
    const student = makeClient(env, clock, '10.1.0.5');
    const parent = makeClient(env, clock, '10.2.0.5');
    const a = (await student.call('POST', '/api/family/link')).json.token;
    const b = (await student.call('POST', '/api/family/link')).json.token;
    expect((await parent.call('GET', `/api/family/card/${a}`)).json.code).toBe('link_not_found');
    expect((await parent.call('GET', `/api/family/card/${b}`)).status).toBe(200);
    await student.call('DELETE', '/api/family/link');
    expect((await parent.call('GET', `/api/family/card/${b}`)).status).toBe(404);
    expect((await student.call('GET', '/api/family/link')).json.link).toBeNull();
    const c2 = (await student.call('POST', '/api/family/link')).json.token;
    await student.call('POST', '/api/data/delete');
    expect((await parent.call('GET', `/api/family/review/${c2}`)).status).toBe(404);
    expect((await parent.call('GET', '/api/family/card/short')).status).toBe(404);
  });

  it('switched off, the parent\'s link answers not found and nothing is deleted', async () => {
    const student = makeClient(env, clock, '10.1.0.6');
    const token = (await student.call('POST', '/api/family/link')).json.token;
    await switchOn(false);
    expect((await makeClient(env, clock).call('GET', `/api/family/card/${token}`)).json.code).toBe('module_off');
    await switchOn(true);
    expect((await makeClient(env, clock).call('GET', `/api/family/card/${token}`)).status).toBe(200);
  });

  it('brakes scripted guessing per IP', async () => {
    const parent = makeClient(env, clock, '10.9.9.9');
    let last = 0;
    for (let i = 0; i < 121; i++) last = (await parent.call('GET', `/api/family/card/${'x'.repeat(43)}`)).status;
    expect(last).toBe(429);
  });
});
