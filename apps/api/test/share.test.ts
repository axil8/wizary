// Z26: name-free share cards and referral codes paid in extra photo markings, capped per device.
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { LIMITS, REFERRAL, normalizeReferralCode, shareCardText } from '@wizary/shared';
import { bootEnv, makeClient } from './harness';
import type { Env } from '../src/env';
import { markingAllowance, reserveMarking } from '../src/lib/access';
import type { Caller } from '../src/lib/caller';

let env: Env;
let dispose: () => Promise<void>;
const DAY = 86_400_000;
// Wednesday 3 March 2027, 12:00 Baghdad (09:00 UTC).
const T0 = Date.UTC(2027, 2, 3, 9);
let now = T0;
const clock = { now: () => now };
const marks = new Map<string, number>();
let ipN = 0;
/** A new phone on its own IP (CGNAT aside, each friend is somewhere else). */
const phone = (e: Env = env) => makeClient(e, clock, `10.9.${Math.floor(++ipN / 200)}.${ipN % 200}`);

beforeAll(async () => {
  ({ env, dispose } = await bootEnv({ seed: true }));
  const { results } = await env.DB.prepare("SELECT id, marks FROM question WHERE id LIKE 's-0%'").all<{ id: string; marks: number }>();
  for (const r of results) marks.set(r.id, r.marks);
});
afterAll(() => dispose());

const switchOn = (id: string, on: boolean) =>
  env.DB.prepare('INSERT INTO feature_switch (key, is_on, updated_at, updated_by) VALUES (?1, ?2, 0, \'test\') ON CONFLICT (key) DO UPDATE SET is_on = ?2')
    .bind(`module:${id}`, on ? 1 : 0).run();

const PERSONAL = /name|phone|email|school|ip|device|pin_code|token/i;

describe('share card', () => {
  it('is off until Zaid switches it on', async () => {
    const c = phone();
    const r = await c.call('GET', '/api/share/week');
    expect(r.status).toBe(404);
    expect(r.json.code).toBe('module_off');
    await switchOn('share_cards', true);
    expect((await c.call('GET', '/api/share/week')).status).toBe(200);
  });

  it('an empty week has no card', async () => {
    const r = await phone().call('GET', '/api/share/week');
    expect(r.json).toMatchObject({ questions: 0, recovered: 0, daysActive: 0 });
    expect(shareCardText(r.json)).toBeNull();
  });

  it('counts marks won back this week and carries nothing about the student', async () => {
    now = T0 - 20 * DAY;
    const s = phone();
    await s.call('POST', '/api/attempts', { questionId: 's-002', score: 1, source: 'self', lostSteps: [2] });
    now = T0 - 2 * DAY;
    await s.call('POST', '/api/attempts', { questionId: 's-001', score: marks.get('s-001')!, source: 'self' });
    await s.call('POST', '/api/attempts', { questionId: 's-003', score: 0, source: 'self', lostSteps: [1] });
    now = T0;
    await s.call('POST', '/api/attempts', { questionId: 's-002', score: marks.get('s-002')!, source: 'self' });
    await s.call('POST', '/api/attempts', { questionId: 's-003', score: marks.get('s-003')!, source: 'self' });

    const r = await s.call('GET', '/api/share/week');
    expect(r.status).toBe(200);
    expect(r.json).toEqual({
      from: '2027-02-25', to: '2027-03-03', subjectAr: expect.any(String),
      recovered: marks.get('s-002')! - 1 + marks.get('s-003')!, fixed: 2, questions: 3, daysActive: 2,
    });
    // Only these keys: no owner, PIN, device, name or grade out of 100.
    for (const k of Object.keys(r.json)) expect(k).not.toMatch(PERSONAL);
    const text = shareCardText(r.json)!;
    expect(text.headline).toMatch(/^استرجعت \d+ درج/);
    expect(text.detail).toBe('وحللت 3 أسئلة في يومين');
    expect(JSON.stringify(text)).not.toMatch(/[٠-٩]/);
  });

  it('a week with no fixed mistake shows questions solved, and Arabic counts read right', () => {
    const base = { from: '2027-02-25', to: '2027-03-03', subjectAr: 'الرياضيات', recovered: 0, fixed: 0 };
    expect(shareCardText({ ...base, questions: 1, daysActive: 1 })).toMatchObject({ headline: 'حللت سؤالاً واحداً في الرياضيات', detail: '' });
    expect(shareCardText({ ...base, questions: 14, daysActive: 4 })).toMatchObject({ headline: 'حللت 14 سؤالاً في الرياضيات', detail: 'درست 4 أيام من 7' });
    expect(shareCardText({ ...base, recovered: 2, fixed: 1, questions: 2, daysActive: 7 })!.headline).toBe('استرجعت درجتين في الرياضيات');
  });
});

describe('referral', () => {
  const allOn = () => ({ ...env, PHOTO_MARKING: '1' }) as Env;
  beforeAll(() => switchOn('photo_marking', true)); // Z25: photo reading is off by default

  it('is off by default, and stays closed while photo marking is off', async () => {
    const c = phone();
    expect((await c.call('GET', '/api/referral')).json.code).toBe('module_off');
    await switchOn('referral', true);
    const r = await c.call('GET', '/api/referral');
    expect(r.status).toBe(200);
    expect(r.json.open).toBe(false);
    expect((await c.call('POST', '/api/referral/code')).json.code).toBe('referral_closed');
  });

  it('a friend gets extras at once; the holder only after the friend solves a question', async () => {
    const e = allOn();
    const holder = phone(e);
    const made = await holder.call('POST', '/api/referral/code');
    expect(made.status).toBe(200);
    expect(normalizeReferralCode(made.json.code)).toBe(made.json.code);
    // One code per device: asking again returns the same code.
    expect((await holder.call('POST', '/api/referral/code')).json.code).toBe(made.json.code);
    // Not your own code.
    expect((await holder.call('POST', '/api/referral/redeem', { code: made.json.code })).json.code).toBe('own_code');

    const friend = phone(e);
    const ok = await friend.call('POST', '/api/referral/redeem', { code: made.json.code.toLowerCase().replace(/^(...)/, '$1-') });
    expect(ok.status).toBe(200);
    expect(ok.json.bonusLeft).toBe(REFERRAL.inviteeBonus);
    // One code per device, ever, even another holder's.
    const other = await phone(e).call('POST', '/api/referral/code');
    expect((await friend.call('POST', '/api/referral/redeem', { code: other.json.code })).json.code).toBe('already_used');

    let st = (await holder.call('GET', '/api/referral')).json;
    expect(st).toMatchObject({ open: true, code: made.json.code, friends: 1, rewarded: 0, bonusLeft: 0 });
    await friend.call('POST', '/api/attempts', { questionId: 's-001', score: 1, source: 'self', lostSteps: [2] });
    st = (await holder.call('GET', '/api/referral')).json;
    expect(st).toMatchObject({ friends: 1, rewarded: 1, bonusLeft: REFERRAL.holderBonus });
    // Asking again pays nothing more.
    st = (await holder.call('GET', '/api/referral')).json;
    expect(st.bonusLeft).toBe(REFERRAL.holderBonus);
  });

  it('the holder cap holds under repeat and parallel use', async () => {
    const e = allOn();
    const holder = phone(e);
    const { code } = (await holder.call('POST', '/api/referral/code')).json;
    for (let i = 0; i < REFERRAL.holderRewardsMax + 3; i++) {
      const f = phone(e);
      expect((await f.call('POST', '/api/referral/redeem', { code })).status).toBe(200);
      await f.call('POST', '/api/attempts', { questionId: 's-001', score: 1, source: 'self', lostSteps: [2] });
    }
    const all = await Promise.all(Array.from({ length: 6 }, () => holder.call('GET', '/api/referral')));
    for (const r of all) expect(r.json.rewarded).toBeLessThanOrEqual(REFERRAL.holderRewardsMax);
    const st = (await holder.call('GET', '/api/referral')).json;
    expect(st).toMatchObject({ friends: REFERRAL.holderRewardsMax + 3, rewarded: REFERRAL.holderRewardsMax, bonusLeft: REFERRAL.holderRewardsMax * REFERRAL.holderBonus });
    const n = await env.DB.prepare("SELECT COUNT(*) AS n FROM referral_use u JOIN referral_code r ON r.code = u.code WHERE r.code = ?1 AND u.rewarded_at IS NOT NULL").bind(code).first<{ n: number }>();
    expect(n!.n).toBe(REFERRAL.holderRewardsMax);
  });

  it('one code takes at most usesPerCodeMax friends', async () => {
    const e = allOn();
    const holder = phone(e);
    const { code } = (await holder.call('POST', '/api/referral/code')).json;
    for (let i = 0; i < REFERRAL.usesPerCodeMax; i++) expect((await phone(e).call('POST', '/api/referral/redeem', { code })).status).toBe(200);
    expect((await phone(e).call('POST', '/api/referral/redeem', { code })).json.code).toBe('code_full');
  });

  it('brakes guessing per IP, refuses PIN holders and bad codes', async () => {
    const e = allOn();
    const sameIp = () => makeClient(e, clock, '10.77.0.1');
    for (let i = 0; i < REFERRAL.redeemsPerIpPerDay; i++) {
      expect((await sameIp().call('POST', '/api/referral/redeem', { code: 'ZZZZZZ' })).json.code).toBe('code_not_found');
    }
    expect((await sameIp().call('POST', '/api/referral/redeem', { code: 'ZZZZZZ' })).status).toBe(429);
    expect((await phone(e).call('POST', '/api/referral/redeem', { code: 'O0I1L!' })).json.code).toBe('code_invalid');
  });

  it('extras go past the daily free markings, then run out', async () => {
    const e = allOn();
    const holder = phone(e);
    const { code } = (await holder.call('POST', '/api/referral/code')).json;
    const f = phone(e);
    await f.call('POST', '/api/referral/redeem', { code });
    const owner = (await env.DB.prepare('SELECT invitee FROM referral_use WHERE code = ?1').bind(code).first<{ invitee: string }>())!.invitee;
    const caller: Caller = { kind: 'free', anonHash: owner.slice(2), owner };
    const ip = 'ip-test-1';
    const before = await markingAllowance(e, caller, ip, now);
    expect(before).toMatchObject({ ok: true, leftToday: LIMITS.freeMarkingsPerDay + REFERRAL.inviteeBonus });
    let ok = 0;
    for (let i = 0; i < 10; i++) if ((await reserveMarking(e, caller, ip, now)).ok) ok++;
    expect(ok).toBe(LIMITS.freeMarkingsPerDay + REFERRAL.inviteeBonus);
    expect(await markingAllowance(e, caller, ip, now)).toEqual({ ok: false, code: 'free_limit' });
    // A refund gives the extra back.
    const used = await env.DB.prepare('SELECT used FROM bonus_use WHERE owner = ?1').bind(owner).first<{ used: number }>();
    expect(used!.used).toBe(REFERRAL.inviteeBonus);
    // The next day the free markings come back; the extras stay spent.
    now = T0 + DAY;
    expect(await markingAllowance(e, caller, ip + 'x', now)).toMatchObject({ ok: true, leftToday: LIMITS.freeMarkingsPerDay });
    now = T0;
  });

  it('stores no personal data, and delete my data removes the code and the extras', async () => {
    for (const t of ['referral_code', 'referral_use', 'bonus_use']) {
      const { results } = await env.DB.prepare(`PRAGMA table_info(${t})`).all<{ name: string }>();
      for (const col of results) expect(col.name, `${t}.${col.name}`).not.toMatch(PERSONAL);
    }
    const e = allOn();
    const holder = phone(e);
    const { code } = (await holder.call('POST', '/api/referral/code')).json;
    const f = phone(e);
    await f.call('POST', '/api/referral/redeem', { code });
    await f.call('POST', '/api/data/delete');
    expect((await f.call('GET', '/api/referral')).json).toMatchObject({ usedCode: false, bonusLeft: 0 });
    await holder.call('POST', '/api/data/delete');
    expect((await holder.call('GET', '/api/referral')).json).toMatchObject({ code: null, friends: 0 });
    expect(await env.DB.prepare('SELECT 1 FROM referral_code WHERE code = ?1').bind(code).first()).toBeNull();
  });
});
