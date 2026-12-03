import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { LIMITS, formatPin } from '@wizary/shared';
import { bootEnv, makeClient } from './harness';
import type { Env } from '../src/env';
import { createPack, reserveMarking } from '../src/lib/access';

let env: Env;
let dispose: () => Promise<void>;
const NOW = Date.UTC(2027, 2, 1, 10);
const deps = { now: () => NOW };
let ipSeq = 0;
const freshIp = () => `198.51.100.${++ipSeq}`;

beforeAll(async () => {
  ({ env, dispose } = await bootEnv());
  env = { ...env, ADMIN_TOKEN: 'admin-token-for-tests-only-0001' };
});
afterAll(() => dispose());
beforeEach(async () => {
  await env.DB.batch([env.DB.prepare('DELETE FROM rate_limit'), env.DB.prepare('DELETE FROM free_use')]);
});

async function newPack(paid = true) {
  return createPack(env, { teacherRef: 'test', size: 25, priceIqd: 175000, paid, now: NOW });
}

describe('PIN redeem', () => {
  it('stores only hashes, never the PIN or the device token', async () => {
    const { pins } = await newPack();
    const c = makeClient(env, deps, freshIp());
    const r = await c.call('POST', '/api/pin/redeem', { pin: formatPin(pins[0]!) });
    expect(r.status).toBe(200);
    const cookie = c.jar.get('wz_dev')!;
    const dump = JSON.stringify([
      (await env.DB.prepare('SELECT * FROM pin').all()).results,
      (await env.DB.prepare('SELECT * FROM device').all()).results,
    ]);
    expect(dump).not.toContain(pins[0]);
    expect(dump).not.toContain(cookie);
  });

  it('sets an HttpOnly, SameSite=Lax cookie', async () => {
    const { pins } = await newPack();
    const c = makeClient(env, deps, freshIp());
    const r = await c.call('POST', '/api/pin/redeem', { pin: pins[0] });
    const sc = r.headers.getSetCookie().find((s) => s.startsWith('wz_dev='))!;
    expect(sc).toMatch(/HttpOnly/);
    expect(sc).toMatch(/SameSite=Lax/);
  });

  it('accepts lowercase, spaces and look-alike letters', async () => {
    const { pins } = await newPack();
    const messy = pins[0]!.toLowerCase().replace(/0/g, 'o').replace(/1/g, 'l');
    const r = await makeClient(env, deps, freshIp()).call('POST', '/api/pin/redeem', { pin: ` ${messy.slice(0, 5)} ${messy.slice(5)} ` });
    expect(r.status).toBe(200);
  });

  it('allows two devices and refuses a third until one is released', async () => {
    const { pins } = await newPack();
    const ip = freshIp();
    const a = makeClient(env, deps, ip);
    const b = makeClient(env, deps, ip);
    const third = makeClient(env, deps, ip);
    expect((await a.call('POST', '/api/pin/redeem', { pin: pins[1] })).status).toBe(200);
    expect((await b.call('POST', '/api/pin/redeem', { pin: pins[1] })).status).toBe(200);
    const refused = await third.call('POST', '/api/pin/redeem', { pin: pins[1] });
    expect(refused.status).toBe(409);
    expect(refused.json.code).toBe('pin_device_limit');
    // Re-redeeming on a device that already holds it is idempotent, not a third slot.
    expect((await a.call('POST', '/api/pin/redeem', { pin: pins[1] })).status).toBe(200);
    await a.call('POST', '/api/device/release');
    expect(a.jar.has('wz_dev')).toBe(false);
    expect((await third.call('POST', '/api/pin/redeem', { pin: pins[1] })).status).toBe(200);
  });

  it('cannot exceed 2 devices under a simultaneous race', async () => {
    const { pins } = await newPack();
    const ip = freshIp();
    const clients = Array.from({ length: 6 }, () => makeClient(env, deps, ip));
    const results = await Promise.all(clients.map((c) => c.call('POST', '/api/pin/redeem', { pin: pins[2] })));
    expect(results.filter((r) => r.status === 200).length).toBe(LIMITS.maxDevicesPerPin);
    const row = await env.DB.prepare(
      'SELECT MAX(n) AS m FROM (SELECT COUNT(*) AS n FROM device WHERE released_at IS NULL GROUP BY pin_id)',
    ).first<{ m: number }>();
    expect(row?.m).toBe(LIMITS.maxDevicesPerPin);
  });

  it('locks out an IP after 5 wrong PINs, even for a correct PIN', async () => {
    const { pins } = await newPack();
    const c = makeClient(env, deps, freshIp());
    for (let i = 0; i < LIMITS.pinFailsPerIp; i++) {
      const r = await c.call('POST', '/api/pin/redeem', { pin: 'ZZZZZ-ZZZZ' + i });
      expect(r.status).toBe(404);
    }
    const blocked = await c.call('POST', '/api/pin/redeem', { pin: pins[3] });
    expect(blocked.status).toBe(429);
    expect(blocked.json.code).toBe('too_many_attempts');
    expect(Number(blocked.headers.get('retry-after'))).toBeGreaterThan(0);
    // Another IP is unaffected.
    expect((await makeClient(env, deps, freshIp()).call('POST', '/api/pin/redeem', { pin: pins[3] })).status).toBe(200);
  });

  it('refuses malformed, locked (unpaid), revoked and expired PINs', async () => {
    const ip = freshIp();
    const c = makeClient(env, deps, ip);
    expect((await c.call('POST', '/api/pin/redeem', { pin: 'UUUUUUUUUU' })).json.code).toBe('pin_invalid');
    const unpaid = await newPack(false);
    expect((await c.call('POST', '/api/pin/redeem', { pin: unpaid.pins[0] })).json.code).toBe('pin_locked');
    const { pins, packId } = await newPack();
    await env.DB.prepare("UPDATE pin SET status = 'revoked' WHERE pack_id = ?1").bind(packId).run();
    expect((await c.call('POST', '/api/pin/redeem', { pin: pins[0] })).json.code).toBe('pin_revoked');
    const later = makeClient(env, { now: () => LIMITS.seasonEndsAt + 1 }, freshIp());
    const p2 = await newPack();
    expect((await later.call('POST', '/api/pin/redeem', { pin: p2.pins[0] })).json.code).toBe('pin_expired');
  });

  it('requires Turnstile when a secret is configured', async () => {
    const { pins } = await newPack();
    const withTs = { ...env, TURNSTILE_SECRET: 'x' };
    const bad = makeClient(withTs, { ...deps, turnstile: async () => false }, freshIp());
    expect((await bad.call('POST', '/api/pin/redeem', { pin: pins[4] })).json.code).toBe('turnstile_failed');
    const good = makeClient(withTs, { ...deps, turnstile: async (_s, t) => t === 'ok' }, freshIp());
    expect((await good.call('POST', '/api/pin/redeem', { pin: pins[4], turnstileToken: 'ok' })).status).toBe(200);
  });

  it('reports a PIN session; a released device falls back to free', async () => {
    const { pins } = await newPack();
    const c = makeClient(env, deps, freshIp());
    expect((await c.call('GET', '/api/session')).json.session.kind).toBe('free');
    await c.call('POST', '/api/pin/redeem', { pin: pins[5] });
    const s = (await c.call('GET', '/api/session')).json.session;
    expect(s).toMatchObject({ kind: 'pin', devicesUsed: 1, markingsLeftToday: LIMITS.pinMarkingsPerDay, markingsLeftSeason: LIMITS.pinMarkingsPerSeason });
    await c.call('POST', '/api/device/release');
    expect((await c.call('GET', '/api/session')).json.session.kind).toBe('free');
  });
});

describe('free tier and budgets', () => {
  it('gives 3 markings per device per day; a new cookie on the same IP stops at 10', async () => {
    const ip = freshIp();
    const anon = { kind: 'free' as const, anonHash: 'a'.repeat(40), owner: 'd:x' };
    for (let i = 0; i < LIMITS.freeMarkingsPerDay; i++) expect((await reserveMarking(env, anon, ip, NOW)).ok).toBe(true);
    expect(await reserveMarking(env, anon, ip, NOW)).toEqual({ ok: false, code: 'free_limit' });
    // Clearing cookies (new anon hash each time) is capped per IP.
    let ok = LIMITS.freeMarkingsPerDay;
    for (let i = 0; i < 20; i++) {
      const r = await reserveMarking(env, { kind: 'free', anonHash: `n${i}`.padEnd(40, '0'), owner: 'd:y' }, ip, NOW);
      if (r.ok) ok++;
    }
    expect(ok).toBe(LIMITS.freeMarkingsPerIpPerDay);
    // Next UTC day resets.
    expect((await reserveMarking(env, anon, ip, NOW + 86_400_000)).ok).toBe(true);
  });

  it('parallel free reservations never exceed the limit', async () => {
    const anon = { kind: 'free' as const, anonHash: 'b'.repeat(40), owner: 'd:z' };
    const ip = freshIp();
    const rs = await Promise.all(Array.from({ length: 8 }, () => reserveMarking(env, anon, ip, NOW)));
    expect(rs.filter((r) => r.ok).length).toBe(LIMITS.freeMarkingsPerDay);
  });

  it('caps a PIN per day and per season, and refunds', async () => {
    await newPack();
    const pin = await env.DB.prepare('SELECT id FROM pin ORDER BY created_at DESC LIMIT 1').first<{ id: string }>();
    await env.DB.prepare('UPDATE pin SET markings_cap = 3, markings_used = 0 WHERE id = ?1').bind(pin!.id).run();
    const caller = { kind: 'pin' as const, pinId: pin!.id, deviceHash: 'h', owner: `p:${pin!.id}`, expiresAt: LIMITS.seasonEndsAt, markingsUsed: 0, markingsCap: 3 };
    const r1 = await reserveMarking(env, caller, 'ip', NOW);
    expect(r1.ok).toBe(true);
    if (r1.ok) await r1.refund!();
    for (let i = 0; i < 3; i++) expect((await reserveMarking(env, caller, 'ip', NOW)).ok).toBe(true);
    expect(await reserveMarking(env, caller, 'ip', NOW)).toEqual({ ok: false, code: 'pin_season_limit' });
  });

  it('admin endpoints refuse without the token and return formatted PINs with it', async () => {
    const c = makeClient(env, deps, freshIp());
    expect((await c.call('POST', '/api/admin/packs', { teacherRef: 't', size: 25, priceIqd: 1, paid: true })).status).toBe(401);
    const r = await c.call('POST', '/api/admin/packs', { teacherRef: 't', size: 25, priceIqd: 175000, paid: true }, { authorization: 'Bearer admin-token-for-tests-only-0001' });
    expect(r.status).toBe(200);
    expect(r.json.pins).toHaveLength(25);
    expect(r.json.pins[0]).toMatch(/^[0-9A-HJKMNP-TV-Z]{5}-[0-9A-HJKMNP-TV-Z]{5}$/);
    const none = makeClient({ ...env, ADMIN_TOKEN: undefined }, deps, freshIp());
    expect((await none.call('POST', '/api/admin/packs', {}, { authorization: 'Bearer ' })).status).toBe(401);
  });
});
