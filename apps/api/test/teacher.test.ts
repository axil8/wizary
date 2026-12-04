import { createHmac } from 'node:crypto';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { PACK_PRICES_IQD } from '@wizary/shared';
import { bootEnv, makeClient } from './harness';
import type { Env } from '../src/env';
import type { WaylClient } from '../src/lib/wayl';

const FAKE_SECRET = 'fake-wayl-webhook-secret-for-tests';
let env: Env;
let dispose: () => Promise<void>;
const NOW = Date.UTC(2027, 1, 1);
let ipSeq = 0;
const ip = () => `100.64.0.${++ipSeq}`;
const links: { referenceId: string; amountIqd: number }[] = [];
const fakeWayl: WaylClient = { async createLink(i) { links.push(i); return { url: `https://pay.example/${i.referenceId}` }; } };

beforeAll(async () => {
  ({ env, dispose } = await bootEnv());
  env = { ...env, WAYL_WEBHOOK_SECRET: FAKE_SECRET };
});
afterAll(() => dispose());

function sign(body: string, secretValue = FAKE_SECRET) {
  return createHmac('sha256', secretValue).update(body).digest('hex');
}
async function webhook(body: object, sig?: string) {
  const raw = JSON.stringify(body);
  const c = makeClient(env, { now: () => NOW }, ip());
  return c.call('POST', '/api/webhooks/wayl', new TextEncoder().encode(raw), { 'x-wayl-signature-256': sig ?? sign(raw), 'content-type': 'application/json' });
}
async function checkout(size = 25) {
  const c = makeClient(env, { now: () => NOW, wayl: () => fakeWayl }, ip());
  const r = await c.call('POST', '/api/packs', { size, teacherRef: 'صف الصباح' });
  return { ...r.json, reference: links[links.length - 1]!.referenceId, c };
}

describe('teacher pack checkout + wayl webhook', () => {
  it('creates a pending pack with locked, hidden PINs and a pay link at our price', async () => {
    const { teacherLink, payUrl, priceIqd, c } = await checkout();
    expect(payUrl).toMatch(/^https:\/\/pay\.example\/wz_/);
    expect(priceIqd).toBe(PACK_PRICES_IQD[25]);
    expect(links.at(-1)!.amountIqd).toBe(PACK_PRICES_IQD[25]);
    const page = await c.call('GET', `/api${teacherLink}`);
    expect(page.json.pack.status).toBe('pending');
    expect(page.json.pins).toHaveLength(25);
    expect(page.json.pins.every((p: any) => p.code === null && p.status === 'locked')).toBe(true);
  });

  it('works without wayl configured (no pay link, pack stays pending)', async () => {
    const r = await makeClient(env, { now: () => NOW }, ip()).call('POST', '/api/packs', { size: 50, teacherRef: '' });
    expect(r.status).toBe(200);
    expect(r.json.payUrl).toBeNull();
  });

  it('rejects a missing or wrong signature before touching anything', async () => {
    const { reference } = await checkout();
    expect((await webhook({ referenceId: reference, status: 'Complete' }, 'deadbeef')).status).toBe(401);
    const raw = JSON.stringify({ referenceId: reference, status: 'Complete' });
    expect((await webhook({ referenceId: reference, status: 'Complete' }, sign(raw, 'another-secret'))).status).toBe(401);
    const c = makeClient(env, { now: () => NOW }, ip());
    expect((await c.call('POST', '/api/webhooks/wayl', new TextEncoder().encode(raw))).status).toBe(401);
    const n = await env.DB.prepare('SELECT COUNT(*) AS n FROM webhook_event WHERE reference_id = ?1').bind(reference).first<{ n: number }>();
    expect(n?.n).toBe(0);
  });

  it('a signed Complete event pays the pack, activates PINs and reveals them to the teacher', async () => {
    const { reference, teacherLink, c } = await checkout();
    const r = await webhook({ referenceId: reference, status: 'Complete', total: PACK_PRICES_IQD[25] });
    expect(r.json).toEqual({ ok: true });
    const page = await c.call('GET', `/api${teacherLink}`);
    expect(page.json.pack.status).toBe('paid');
    expect(page.json.pins[0].code).toMatch(/^[0-9A-Z]{5}-[0-9A-Z]{5}$/);
    // A student can now redeem one of them, and the teacher sees it activated.
    const student = makeClient(env, { now: () => NOW }, ip());
    expect((await student.call('POST', '/api/pin/redeem', { pin: page.json.pins[0].code })).status).toBe(200);
    const after = await c.call('GET', `/api${teacherLink}`);
    expect(after.json.activated).toBe(1);
    expect(after.json.pins[0]).toMatchObject({ activated: true, devices: 1 });
  });

  it('is idempotent on replays', async () => {
    const { reference } = await checkout();
    await webhook({ referenceId: reference, status: 'Complete' });
    const again = await webhook({ referenceId: reference, status: 'Complete' });
    expect(again.json.duplicate).toBe(true);
  });

  it('ignores an amount that does not match our price, unknown references and non-final statuses', async () => {
    const { reference, teacherLink, c } = await checkout(100);
    expect((await webhook({ referenceId: reference, status: 'Complete', total: 1000 })).json.ignored).toBe('amount_mismatch');
    expect((await c.call('GET', `/api${teacherLink}`)).json.pack.status).toBe('pending');
    expect((await webhook({ referenceId: 'wz_unknown', status: 'Complete' })).json.ignored).toBe('unknown_reference');
    const p2 = await checkout();
    expect((await webhook({ referenceId: p2.reference, status: 'Pending' })).json.ignored).toBe('status');
  });

  it('refuses webhooks when no secret is configured, and unknown teacher links', async () => {
    const c = makeClient({ ...env, WAYL_WEBHOOK_SECRET: undefined }, { now: () => NOW }, ip());
    expect((await c.call('POST', '/api/webhooks/wayl', new TextEncoder().encode('{}'))).status).toBe(503);
    expect((await c.call('GET', '/api/teacher/not-a-real-token')).status).toBe(404);
  });

  it('limits checkouts per IP', async () => {
    const c = makeClient(env, { now: () => NOW, wayl: () => fakeWayl }, '100.64.9.9');
    for (let i = 0; i < 5; i++) expect((await c.call('POST', '/api/packs', { size: 25, teacherRef: '' })).status).toBe(200);
    expect((await c.call('POST', '/api/packs', { size: 25, teacherRef: '' })).status).toBe(429);
  });
});
