import { Hono } from 'hono';
import { vValidator } from '@hono/valibot-validator';
import { getCookie } from 'hono/cookie';
import { LIMITS, RedeemPinSchema, type SessionInfo } from '@wizary/shared';
import type { AppEnv } from '../app';
import { PIN_COOKIE, clearPinCookie, getCaller, ipHash, setPinCookie } from '../lib/caller';
import { loadEntitlements, markingAllowance, redeemPin } from '../lib/access';
import { sha256Hex } from '../lib/crypto';
import { fail } from '../lib/http';
import { bump, peek, windowStart } from '../lib/ratelimit';

export const access = new Hono<AppEnv>();

const invalid = (r: { success: boolean }) => {
  if (!r.success) fail(400, 'bad_request');
};

access.post('/pin/redeem', vValidator('json', RedeemPinSchema, invalid), async (c) => {
  const now = c.get('now');
  const { pin, turnstileToken } = c.req.valid('json');
  const ipH = await ipHash(c);
  const failKey = `pinfail:${ipH}`;
  const win = windowStart(now, LIMITS.pinFailWindowSec);

  // Refuse before even looking the PIN up when this IP already failed too often: no brute force.
  if ((await peek(c.env.DB, failKey, win)) >= LIMITS.pinFailsPerIp) {
    fail(429, 'too_many_attempts', undefined, Math.ceil((win + LIMITS.pinFailWindowSec * 1000 - now) / 1000));
  }
  if (c.env.TURNSTILE_SECRET) {
    const ok = await c.get('turnstile')(c.env.TURNSTILE_SECRET, turnstileToken, c.req.header('cf-connecting-ip'));
    if (!ok) fail(403, 'turnstile_failed');
  }

  const existing = getCookie(c, PIN_COOKIE);
  const outcome = await redeemPin(c.env, pin, existing ? await sha256Hex(existing) : null, now);
  if (!outcome.ok) {
    if (outcome.countsAsFailure) await bump(c.env.DB, failKey, win);
    const status = outcome.code === 'pin_device_limit' ? 409 : outcome.code === 'pin_invalid' ? 400 : outcome.code === 'pin_not_found' ? 404 : 403;
    fail(status, outcome.code);
  }
  if (outcome.deviceToken) setPinCookie(c, outcome.deviceToken);
  return c.json({ ok: true, expiresAt: outcome.expiresAt });
});

access.get('/session', async (c) => {
  const now = c.get('now');
  const caller = await getCaller(c);
  const allowance = await markingAllowance(c.env, caller, await ipHash(c), now);
  let devicesUsed: number | null = null;
  let entitlements: SessionInfo['entitlements'] = null;
  if (caller.kind === 'pin') {
    const [row, ents] = await Promise.all([
      c.env.DB.prepare('SELECT COUNT(*) AS n FROM device WHERE pin_id = ?1 AND released_at IS NULL').bind(caller.pinId).first<{ n: number }>(),
      loadEntitlements(c.env.DB, caller.pinId),
    ]);
    devicesUsed = row?.n ?? 1;
    entitlements = ents;
  }
  const info: SessionInfo = {
    kind: caller.kind,
    expiresAt: caller.kind === 'pin' ? caller.expiresAt : null,
    markingsLeftToday: allowance.ok ? allowance.leftToday : 0,
    markingsLeftSeason: caller.kind === 'pin' ? caller.markingsCap - caller.markingsUsed : null,
    devicesUsed,
    entitlements,
  };
  return c.json({ session: info, maxDevices: LIMITS.maxDevicesPerPin });
});

/** Frees this device's slot on its PIN (so the PIN can move to another phone). */
access.post('/device/release', async (c) => {
  const now = c.get('now');
  const token = getCookie(c, PIN_COOKIE);
  if (token) {
    await c.env.DB.prepare('UPDATE device SET released_at = ?1 WHERE token_hash = ?2 AND released_at IS NULL')
      .bind(now, await sha256Hex(token))
      .run();
  }
  clearPinCookie(c);
  return c.json({ ok: true });
});

/** Deletes everything this caller has stored: attempts, review cards, and (for a PIN device) frees the slot. */
access.post('/data/delete', async (c) => {
  const caller = await getCaller(c);
  await c.env.DB.batch([
    c.env.DB.prepare('DELETE FROM attempt WHERE owner = ?1').bind(caller.owner),
    c.env.DB.prepare('DELETE FROM review_card WHERE owner = ?1').bind(caller.owner),
    c.env.DB.prepare('DELETE FROM help_state WHERE owner = ?1').bind(caller.owner),
    // A parent's link stops showing anything once the record is gone (Z21).
    c.env.DB.prepare('DELETE FROM family_link WHERE owner = ?1').bind(caller.owner),
    // Referral (Z26): the code (friends' entries go with it), the code this device entered, and its extras.
    c.env.DB.prepare('DELETE FROM referral_use WHERE invitee = ?1').bind(caller.owner),
    c.env.DB.prepare('DELETE FROM referral_code WHERE owner = ?1').bind(caller.owner),
    c.env.DB.prepare('DELETE FROM bonus_use WHERE owner = ?1').bind(caller.owner),
  ]);
  return c.json({ ok: true });
});
