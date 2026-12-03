// Who is calling. Students have no accounts: a caller is either a PIN-bound device
// or an anonymous free-tier device. Both are identified only by random cookies, stored hashed.
import type { Context } from 'hono';
import { getCookie, setCookie, deleteCookie } from 'hono/cookie';
import { hmacHex, randomToken, sha256Hex } from './crypto';
import { secret } from '../env';
import type { AppEnv } from '../app';

export const PIN_COOKIE = 'wz_dev';
export const ANON_COOKIE = 'wz_anon';
const YEAR_SEC = 365 * 86_400;

export type Caller =
  | { kind: 'pin'; pinId: string; deviceHash: string; owner: string; expiresAt: number; markingsUsed: number; markingsCap: number }
  | { kind: 'free'; anonHash: string; owner: string };

function cookieOpts(c: Context<AppEnv>) {
  const secure = new URL(c.req.url).protocol === 'https:';
  return { httpOnly: true, secure, sameSite: 'Lax' as const, path: '/', maxAge: YEAR_SEC };
}

export function setPinCookie(c: Context<AppEnv>, token: string) {
  setCookie(c, PIN_COOKIE, token, cookieOpts(c));
}

export function clearPinCookie(c: Context<AppEnv>) {
  deleteCookie(c, PIN_COOKIE, { path: '/' });
}

/** Hash of the caller's IP, keyed so the table cannot be reversed with a rainbow table. */
export async function ipHash(c: Context<AppEnv>): Promise<string> {
  const ip = c.req.header('cf-connecting-ip') ?? c.req.header('x-real-ip') ?? 'unknown';
  return (await hmacHex(secret(c.env, 'PIN_PEPPER'), `ip:${ip}`)).slice(0, 32);
}

/** Resolves the caller, creating an anonymous device cookie when there is none. */
export async function getCaller(c: Context<AppEnv>): Promise<Caller> {
  const now = c.get('now');
  const devToken = getCookie(c, PIN_COOKIE);
  if (devToken) {
    const deviceHash = await sha256Hex(devToken);
    const row = await c.env.DB.prepare(
      `SELECT p.id, p.expires_at, p.status, p.markings_used, p.markings_cap
         FROM device d JOIN pin p ON p.id = d.pin_id
        WHERE d.token_hash = ?1 AND d.released_at IS NULL`,
    )
      .bind(deviceHash)
      .first<{ id: string; expires_at: number; status: string; markings_used: number; markings_cap: number }>();
    if (row && row.status === 'active' && row.expires_at > now) {
      // Touch last_seen at most once an hour to save D1 writes.
      await c.env.DB.prepare('UPDATE device SET last_seen = ?1 WHERE token_hash = ?2 AND last_seen < ?1 - 3600000')
        .bind(now, deviceHash)
        .run();
      return {
        kind: 'pin',
        pinId: row.id,
        deviceHash,
        owner: `p:${row.id}`,
        expiresAt: row.expires_at,
        markingsUsed: row.markings_used,
        markingsCap: row.markings_cap,
      };
    }
    // Stale cookie (released, expired or revoked): fall through to free tier.
  }
  let anon = getCookie(c, ANON_COOKIE);
  if (!anon || anon.length < 32) {
    anon = randomToken();
    setCookie(c, ANON_COOKIE, anon, cookieOpts(c));
  }
  const anonHash = (await sha256Hex(anon)).slice(0, 40);
  return { kind: 'free', anonHash, owner: `d:${anonHash}` };
}
