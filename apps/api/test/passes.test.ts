import { createHmac } from 'node:crypto';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { PASS_PRICES_IQD } from '@wizary/shared';
import { bootEnv, makeClient } from './harness';
import type { Env } from '../src/env';
import { PaymentsNotConfigured, type WaylClient } from '../src/lib/wayl';

const FAKE_SECRET = 'fake-wayl-webhook-secret-for-tests';
const FAKE_KEY = 'fake-wayl-api-key-for-tests';
let base: Env;
let env: Env;
let dispose: () => Promise<void>;
const NOW = Date.UTC(2027, 1, 1);
let ipSeq = 0;
const ip = () => `100.65.0.${++ipSeq}`;
const links: { referenceId: string; amountIqd: number; redirectUrl: string }[] = [];
const fakeWayl: WaylClient = { async createLink(i) { links.push(i); return { url: `https://pay.example/${i.referenceId}` }; } };
const deps = { now: () => NOW, wayl: () => fakeWayl };

beforeAll(async () => {
  ({ env: base, dispose } = await bootEnv());
  env = { ...base, WAYL_WEBHOOK_SECRET: FAKE_SECRET, WAYL_API_KEY: FAKE_KEY };
});
afterAll(() => dispose());

async function webhook(body: object) {
  const raw = JSON.stringify(body);
  const sig = createHmac('sha256', FAKE_SECRET).update(raw).digest('hex');
  return makeClient(env, { now: () => NOW }, ip()).call('POST', '/api/webhooks/wayl', new TextEncoder().encode(raw), { 'x-wayl-signature-256': sig, 'content-type': 'application/json' });
}
const count = async (sql: string, ...args: unknown[]) => (await env.DB.prepare(sql).bind(...args).first<{ n: number }>())!.n;

describe('student passes: closed until wayl is set up', () => {
  it('says not open and refuses to sell without the wayl key', async () => {
    const c = makeClient({ ...base, WAYL_WEBHOOK_SECRET: FAKE_SECRET }, deps, ip());
    expect((await c.call('GET', '/api/passes')).json).toEqual({ open: false, prices: { 12: { subject: 25000, branch: 50000 }, 9: { subject: null, branch: 20000 }, 6: { subject: null, branch: 15000 } } });
    const r = await c.call('POST', '/api/passes', { kind: 'subject', examSubjectId: 'g12-sci-math' });
    expect(r.status).toBe(503);
    expect(r.json.code).toBe('passes_not_open');
    expect(await count('SELECT COUNT(*) AS n FROM pass')).toBe(0);
  });

  it('stays closed without the webhook secret, even with the key', async () => {
    const c = makeClient({ ...base, WAYL_API_KEY: FAKE_KEY }, deps, ip());
    expect((await c.call('GET', '/api/passes')).json.open).toBe(false);
    expect((await c.call('POST', '/api/passes', { kind: 'branch', stage: 12, branch: 'scientific' })).status).toBe(503);
  });

  it('with the key set but no real wayl client yet, refuses and leaves nothing behind', async () => {
    const c = makeClient(env, { now: () => NOW, wayl: () => ({ async createLink() { throw new PaymentsNotConfigured('x'); } }) }, ip());
    const r = await c.call('POST', '/api/passes', { kind: 'subject', examSubjectId: 'g12-sci-math' });
    expect(r.status).toBe(503);
    expect(await count('SELECT COUNT(*) AS n FROM pass')).toBe(0);
    expect(await count('SELECT COUNT(*) AS n FROM pin WHERE pack_id IS NULL')).toBe(0);
  });
});

describe('student passes: buying and paying (mocked wayl)', () => {
  it('a subject pass costs 25,000 and a branch set 50,000, priced by us', async () => {
    const c = makeClient(env, deps, ip());
    const a = await c.call('POST', '/api/passes', { kind: 'subject', examSubjectId: 'g12-sci-math' });
    expect(a.status).toBe(200);
    expect(a.json).toMatchObject({ priceIqd: PASS_PRICES_IQD[12].subject, kind: 'subject', addsToCurrentPin: false });
    expect(links.at(-1)!.amountIqd).toBe(25_000);
    expect(a.json.payUrl).toBe(`https://pay.example/${links.at(-1)!.referenceId}`);
    expect(links.at(-1)!.redirectUrl).toBe(`http://localhost${a.json.passLink}`);
    const b = await makeClient(env, deps, ip()).call('POST', '/api/passes', { kind: 'branch', stage: 12, branch: 'scientific' });
    expect(b.json.priceIqd).toBe(50_000);
    expect(links.at(-1)!.amountIqd).toBe(50_000);
    // Grade 9 sells one pass for the whole grade at 20,000; no single-subject pass.
    const g9 = await makeClient(env, deps, ip()).call('POST', '/api/passes', { kind: 'branch', stage: 9, branch: 'general' });
    expect(g9.json.priceIqd).toBe(20_000);
    const g9one = await makeClient(env, deps, ip()).call('POST', '/api/passes', { kind: 'subject', examSubjectId: 'g9-math' });
    expect(g9one.status).toBe(400);
    expect(g9one.json.code).toBe('pass_kind_not_sold');
  });

  it('refuses subjects that are not live, unknown, or a stage with nothing live', async () => {
    const c = makeClient(env, deps, ip());
    expect((await c.call('POST', '/api/passes', { kind: 'subject', examSubjectId: 'nope' })).status).toBe(404);
    const notLive = await env.DB.prepare('SELECT id FROM exam_subject WHERE live = 0 LIMIT 1').first<{ id: string }>();
    expect((await c.call('POST', '/api/passes', { kind: 'subject', examSubjectId: notLive!.id })).status).toBe(404);
    expect((await c.call('POST', '/api/passes', { kind: 'branch', stage: 6, branch: 'general' })).status).toBe(404);
    expect((await c.call('POST', '/api/passes', { kind: 'branch', stage: 12, branch: 'general' })).status).toBe(404);
    expect((await c.call('POST', '/api/passes', { kind: 'subject', examSubjectId: 'g12-sci-math', priceIqd: 1 })).status).toBe(200); // extra fields ignored, price is ours
    expect(links.at(-1)!.amountIqd).toBe(25_000);
  });

  it('pending: the pass page shows no code and the PIN cannot be used', async () => {
    const c = makeClient(env, deps, ip());
    const { passLink } = (await c.call('POST', '/api/passes', { kind: 'subject', examSubjectId: 'g12-sci-math' })).json;
    const page = await c.call('GET', `/api${passLink}`);
    expect(page.json.pass).toMatchObject({ status: 'pending', kind: 'subject', examSubjectId: 'g12-sci-math', priceIqd: 25_000 });
    expect(page.json.code).toBeNull();
    expect((await c.call('GET', '/api/pass/not-a-real-token')).status).toBe(404);
  });

  it('paid subject pass: a new PIN opens, holds that subject only, and the student can use it', async () => {
    const c = makeClient(env, deps, ip());
    const { passLink } = (await c.call('POST', '/api/passes', { kind: 'subject', examSubjectId: 'g12-sci-math' })).json;
    const ref = links.at(-1)!.referenceId;
    expect((await webhook({ referenceId: ref, status: 'Complete', total: 25_000 })).json).toEqual({ ok: true });
    const page = await c.call('GET', `/api${passLink}`);
    expect(page.json.pass.status).toBe('paid');
    expect(page.json.code).toMatch(/^[0-9A-Z]{5}-[0-9A-Z]{5}$/);
    expect((await c.call('POST', '/api/pin/redeem', { pin: page.json.code })).status).toBe(200);
    const s = await c.call('GET', '/api/session');
    expect(s.json.session.kind).toBe('pin');
    expect(s.json.session.entitlements).toEqual([{ stage: 12, branch: 'scientific', examSubjectId: 'g12-sci-math' }]);
    // A replay changes nothing.
    expect((await webhook({ referenceId: ref, status: 'Complete', total: 25_000 })).json.duplicate).toBe(true);
    const pinId = (await env.DB.prepare('SELECT pin_id FROM pass WHERE wayl_reference = ?1').bind(ref).first<{ pin_id: string }>())!.pin_id;
    expect(await count("SELECT COUNT(*) AS n FROM pin_entitlement WHERE pin_id = ?1 AND source = 'pass'", pinId)).toBe(1);
  });

  it('a wrong amount or a non-final status does not open the pass', async () => {
    const c = makeClient(env, deps, ip());
    const { passLink } = (await c.call('POST', '/api/passes', { kind: 'branch', stage: 12, branch: 'scientific' })).json;
    const ref = links.at(-1)!.referenceId;
    expect((await webhook({ referenceId: ref, status: 'Complete', total: 25_000 })).json.ignored).toBe('amount_mismatch');
    expect((await webhook({ referenceId: ref, status: 'Pending' })).json.ignored).toBe('status');
    expect((await c.call('GET', `/api${passLink}`)).json.pass.status).toBe('pending');
    // Then the real payment arrives.
    await webhook({ referenceId: ref, status: 'Paid', total: 50_000 });
    expect((await c.call('GET', `/api${passLink}`)).json.pass.status).toBe('paid');
  });

  it('a student already on a PIN gets the branch set added to that PIN, no new code', async () => {
    const c = makeClient(env, deps, ip());
    // First pass: maths only.
    const first = (await c.call('POST', '/api/passes', { kind: 'subject', examSubjectId: 'g12-sci-math' })).json;
    await webhook({ referenceId: links.at(-1)!.referenceId, status: 'Complete' });
    const code = (await c.call('GET', `/api${first.passLink}`)).json.code;
    await c.call('POST', '/api/pin/redeem', { pin: code });
    // Same subject again: refused, nobody pays twice.
    expect((await c.call('POST', '/api/passes', { kind: 'subject', examSubjectId: 'g12-sci-math' })).json.code).toBe('already_entitled');
    // Upgrade to the whole branch.
    const up = await c.call('POST', '/api/passes', { kind: 'branch', stage: 12, branch: 'scientific' });
    expect(up.json.addsToCurrentPin).toBe(true);
    await webhook({ referenceId: links.at(-1)!.referenceId, status: 'Complete', total: 50_000 });
    const page = await c.call('GET', `/api${up.json.passLink}`);
    expect(page.json).toMatchObject({ code: null, addedToExistingPin: true });
    const ents = (await c.call('GET', '/api/session')).json.session.entitlements;
    expect(ents).toContainEqual({ stage: 12, branch: 'scientific', examSubjectId: null });
    expect(await count('SELECT COUNT(*) AS n FROM pin WHERE pack_id IS NULL AND id IN (SELECT pin_id FROM pass WHERE wayl_reference = ?1)', links.at(-1)!.referenceId)).toBe(1);
    expect((await c.call('POST', '/api/passes', { kind: 'branch', stage: 12, branch: 'scientific' })).json.code).toBe('already_entitled');
  });

  it('the database refuses a pass whose subject does not match its stage and branch', async () => {
    const pin = await env.DB.prepare('SELECT id FROM pin LIMIT 1').first<{ id: string }>();
    await expect(
      env.DB.prepare(
        `INSERT INTO pass (id, kind, stage, branch, exam_subject_id, price_iqd, status, pin_id, new_pin, view_token_hash, wayl_reference, created_at)
         VALUES ('ps_x', 'subject', 9, 'general', 'g12-sci-math', 25000, 'pending', ?1, 0, 'h', 'r', 1)`,
      ).bind(pin!.id).run(),
    ).rejects.toThrow(/pass_mismatch/);
    await expect(
      env.DB.prepare(
        `INSERT INTO pass (id, kind, stage, branch, exam_subject_id, price_iqd, status, pin_id, new_pin, view_token_hash, wayl_reference, created_at)
         VALUES ('ps_y', 'branch', 12, 'scientific', 'g12-sci-math', 50000, 'pending', ?1, 0, 'h2', 'r2', 1)`,
      ).bind(pin!.id).run(),
    ).rejects.toThrow();
  });

  it('limits checkouts to 5 an hour per network', async () => {
    const c = makeClient(env, deps, ip());
    for (let i = 0; i < 5; i++) expect((await c.call('POST', '/api/passes', { kind: 'branch', stage: 9, branch: 'general' })).status).toBe(200);
    expect((await c.call('POST', '/api/passes', { kind: 'branch', stage: 9, branch: 'general' })).status).toBe(429);
  });
});
