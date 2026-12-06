// PIN codes, device binding and the free tier.
import { LIMITS, SEASON_ENDS_AT, generatePin, isValidPinShape, normalizePin, type Branch, type Entitlement, type ExamStage } from '@wizary/shared';
import type { Env } from '../env';
import { secret } from '../env';
import { encryptText, hmacHex, randomBytes, randomToken, sha256Hex } from './crypto';
import { bump, peek, windowStart } from './ratelimit';
import { dayStart } from './http';
import type { Caller } from './caller';
import { bonusBalance, refundBonus, spendBonus } from './referral';

export async function pinHash(env: Env, normalizedCode: string): Promise<string> {
  return hmacHex(secret(env, 'PIN_PEPPER'), `pin:${normalizedCode}`);
}

export type RedeemOutcome =
  | { ok: true; pinId: string; deviceToken: string | null; expiresAt: number }
  | { ok: false; code: 'pin_invalid' | 'pin_not_found' | 'pin_locked' | 'pin_revoked' | 'pin_expired' | 'pin_device_limit'; countsAsFailure: boolean };

/**
 * Binds this device to the PIN. At most LIMITS.maxDevicesPerPin active devices:
 * the insert is a single conditional statement, so two simultaneous redeems cannot both take the last slot.
 */
export async function redeemPin(env: Env, rawPin: string, existingDeviceHash: string | null, now: number): Promise<RedeemOutcome> {
  const code = normalizePin(rawPin);
  if (!isValidPinShape(code)) return { ok: false, code: 'pin_invalid', countsAsFailure: true };
  const pin = await env.DB.prepare('SELECT id, status, expires_at FROM pin WHERE code_hash = ?1')
    .bind(await pinHash(env, code))
    .first<{ id: string; status: string; expires_at: number }>();
  if (!pin) return { ok: false, code: 'pin_not_found', countsAsFailure: true };
  if (pin.status === 'locked') return { ok: false, code: 'pin_locked', countsAsFailure: false };
  if (pin.status === 'revoked') return { ok: false, code: 'pin_revoked', countsAsFailure: false };
  if (pin.expires_at <= now) return { ok: false, code: 'pin_expired', countsAsFailure: false };

  // Already bound on this device: idempotent.
  if (existingDeviceHash) {
    const same = await env.DB.prepare('SELECT 1 FROM device WHERE token_hash = ?1 AND pin_id = ?2 AND released_at IS NULL')
      .bind(existingDeviceHash, pin.id)
      .first();
    if (same) return { ok: true, pinId: pin.id, deviceToken: null, expiresAt: pin.expires_at };
  }

  const token = randomToken();
  const res = await env.DB.prepare(
    `INSERT INTO device (token_hash, pin_id, first_seen, last_seen)
     SELECT ?1, ?2, ?3, ?3
      WHERE (SELECT COUNT(*) FROM device WHERE pin_id = ?2 AND released_at IS NULL) < ?4`,
  )
    .bind(await sha256Hex(token), pin.id, now, LIMITS.maxDevicesPerPin)
    .run();
  if (!res.meta.changes) return { ok: false, code: 'pin_device_limit', countsAsFailure: false };
  await env.DB.prepare('UPDATE pin SET activated_at = COALESCE(activated_at, ?1) WHERE id = ?2').bind(now, pin.id).run();
  return { ok: true, pinId: pin.id, deviceToken: token, expiresAt: pin.expires_at };
}

// ---------- entitlements: which exam subjects a PIN paid for ----------

export type EntitlementSource = 'legacy' | 'pack' | 'pass' | 'admin';

/** Teacher packs were sold for grade 9; until a pack says otherwise, its PINs hold all of grade 9. */
export const DEFAULT_PACK_ENTITLEMENTS: Entitlement[] = [{ stage: 9, branch: 'general', examSubjectId: null }];

export function grantStatements(env: Env, pinId: string, ents: Entitlement[], source: EntitlementSource, now: number): D1PreparedStatement[] {
  return ents.map((g) =>
    env.DB.prepare(
      `INSERT INTO pin_entitlement (pin_id, stage, branch, exam_subject_id, source, granted_at) VALUES (?1, ?2, ?3, ?4, ?5, ?6)
       ON CONFLICT DO NOTHING`,
    ).bind(pinId, g.stage, g.branch, g.examSubjectId, source, now),
  );
}

/** Adds entitlements to a PIN (e.g. a student pass). Idempotent: a grant it already holds is skipped. */
export async function grantEntitlements(env: Env, pinId: string, ents: Entitlement[], source: EntitlementSource, now: number): Promise<void> {
  if (ents.length) await env.DB.batch(grantStatements(env, pinId, ents, source, now));
}

export async function loadEntitlements(db: D1Database, pinId: string): Promise<Entitlement[]> {
  const { results } = await db
    .prepare('SELECT stage, branch, exam_subject_id FROM pin_entitlement WHERE pin_id = ?1 ORDER BY stage DESC, branch DESC, exam_subject_id')
    .bind(pinId)
    .all<{ stage: ExamStage; branch: Branch; exam_subject_id: string | null }>();
  return results.map((r) => ({ stage: r.stage, branch: r.branch, examSubjectId: r.exam_subject_id }));
}

/** One query: does this PIN hold the exam subject, directly or through its stage-and-branch pass? */
export async function isEntitled(db: D1Database, pinId: string, examSubjectId: string): Promise<boolean> {
  const row = await db
    .prepare(
      `SELECT 1 FROM pin_entitlement g JOIN exam_subject e ON e.id = ?2
        WHERE g.pin_id = ?1 AND g.stage = e.stage AND g.branch = e.branch AND (g.exam_subject_id IS NULL OR g.exam_subject_id = e.id)
        LIMIT 1`,
    )
    .bind(pinId, examSubjectId)
    .first();
  return row !== null;
}

/** A PIN lasts until the latest season end among the stages it covers. */
export function seasonEndFor(ents: Entitlement[]): number {
  return ents.reduce((a, g) => Math.max(a, SEASON_ENDS_AT[g.stage]), 0) || LIMITS.seasonEndsAt;
}

/** Creates a pack and its PINs. Returns the plain PINs once; only hashes are stored. */
export async function createPack(
  env: Env,
  opts: {
    teacherRef: string; size: 25 | 50 | 100; priceIqd: number; paid: boolean; now: number; waylReference?: string;
    /** What every PIN in the pack may be marked in. Default: all of grade 9. */
    entitlements?: Entitlement[];
  },
): Promise<{ packId: string; viewToken: string; pins: string[] }> {
  const ents = opts.entitlements?.length ? opts.entitlements : DEFAULT_PACK_ENTITLEMENTS;
  const expiresAt = seasonEndFor(ents);
  const packId = `pk_${randomToken(9)}`;
  const viewToken = randomToken(24);
  const pins: string[] = [];
  const stmts: D1PreparedStatement[] = [
    env.DB.prepare(
      `INSERT INTO pack (id, teacher_ref, size, price_iqd, status, view_token_hash, wayl_reference, created_at, paid_at)
       VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9)`,
    ).bind(packId, opts.teacherRef, opts.size, opts.priceIqd, opts.paid ? 'paid' : 'pending', await sha256Hex(viewToken), opts.waylReference ?? null, opts.now, opts.paid ? opts.now : null),
  ];
  for (let i = 0; i < opts.size; i++) {
    const code = generatePin(randomBytes);
    const pinId = `pn_${randomToken(9)}`;
    pins.push(code);
    stmts.push(
      env.DB.prepare(
        `INSERT INTO pin (id, code_hash, code_enc, pack_id, status, created_at, expires_at, markings_cap) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8)`,
      ).bind(
        pinId, await pinHash(env, code), await encryptText(secret(env, 'PIN_PEPPER'), 'pin-copy', code),
        packId, opts.paid ? 'active' : 'locked', opts.now, expiresAt, LIMITS.pinMarkingsPerSeason,
      ),
      ...grantStatements(env, pinId, ents, 'pack', opts.now),
    );
  }
  await env.DB.batch(stmts); // one transaction: a pack never exists without all its PINs and their entitlements
  return { packId, viewToken, pins };
}

// ---------- marking allowance (free tier and PIN) ----------

export type Allowance = { ok: true; leftToday: number; leftSeason: number | null } | { ok: false; code: 'free_limit' | 'pin_day_limit' | 'pin_season_limit' };

export async function markingAllowance(env: Env, caller: Caller, ipH: string, now: number): Promise<Allowance> {
  const day = dayStart(now);
  if (caller.kind === 'pin') {
    const used = await peek(env.DB, `mark:p:${caller.pinId}`, day);
    const leftSeason = caller.markingsCap - caller.markingsUsed;
    if (leftSeason <= 0) return { ok: false, code: 'pin_season_limit' };
    if (used >= LIMITS.pinMarkingsPerDay) return { ok: false, code: 'pin_day_limit' };
    return { ok: true, leftToday: Math.min(LIMITS.pinMarkingsPerDay - used, leftSeason), leftSeason };
  }
  const dayKey = new Date(day).toISOString().slice(0, 10);
  const { results } = await env.DB.prepare('SELECT subject_hash, count FROM free_use WHERE day = ?1 AND subject_hash IN (?2, ?3)')
    .bind(dayKey, `d:${caller.anonHash}`, `ip:${ipH}`)
    .all<{ subject_hash: string; count: number }>();
  const dev = results.find((r) => r.subject_hash.startsWith('d:'))?.count ?? 0;
  const ip = results.find((r) => r.subject_hash.startsWith('ip:'))?.count ?? 0;
  // Referral extras (Z26) go past the device's daily limit, never past the per-IP line or the global cap.
  const bonus = (await bonusBalance(env.DB, caller.owner, now)).left;
  const devLeft = Math.max(0, LIMITS.freeMarkingsPerDay - dev) + bonus;
  if (devLeft <= 0 || ip >= LIMITS.freeMarkingsPerIpPerDay) return { ok: false, code: 'free_limit' };
  return { ok: true, leftToday: Math.min(devLeft, LIMITS.freeMarkingsPerIpPerDay - ip), leftSeason: null };
}

/**
 * Reserves one marking. Counters move first (atomic upserts) and are checked after, so two parallel
 * requests can never both slip under a limit; a request that overshoots is refunded and refused.
 */
export async function reserveMarking(env: Env, caller: Caller, ipH: string, now: number): Promise<Allowance & { refund?: () => Promise<void> }> {
  const day = dayStart(now);
  if (caller.kind === 'pin') {
    const season = await env.DB.prepare('UPDATE pin SET markings_used = markings_used + 1 WHERE id = ?1 AND markings_used < markings_cap')
      .bind(caller.pinId)
      .run();
    if (!season.meta.changes) return { ok: false, code: 'pin_season_limit' };
    const today = await bump(env.DB, `mark:p:${caller.pinId}`, day);
    const refund = async () => {
      await env.DB.batch([
        env.DB.prepare('UPDATE pin SET markings_used = markings_used - 1 WHERE id = ?1 AND markings_used > 0').bind(caller.pinId),
        env.DB.prepare('UPDATE rate_limit SET count = count - 1 WHERE key = ?1 AND window_start = ?2 AND count > 0').bind(`mark:p:${caller.pinId}`, day),
      ]);
    };
    if (today > LIMITS.pinMarkingsPerDay) {
      await refund();
      return { ok: false, code: 'pin_day_limit' };
    }
    return { ok: true, leftToday: LIMITS.pinMarkingsPerDay - today, leftSeason: caller.markingsCap - caller.markingsUsed - 1, refund };
  }
  const dayKey = new Date(day).toISOString().slice(0, 10);
  const up = (subject: string) =>
    env.DB.prepare(
      `INSERT INTO free_use (subject_hash, day, count) VALUES (?1, ?2, 1)
       ON CONFLICT (subject_hash, day) DO UPDATE SET count = count + 1 RETURNING count`,
    ).bind(subject, dayKey);
  const [d, i] = await env.DB.batch<{ count: number }>([up(`d:${caller.anonHash}`), up(`ip:${ipH}`)]);
  const dev = d?.results[0]?.count ?? 1;
  const ip = i?.results[0]?.count ?? 1;
  const refundCounters = async () => {
    await env.DB.prepare('UPDATE free_use SET count = count - 1 WHERE day = ?1 AND subject_hash IN (?2, ?3) AND count > 0')
      .bind(dayKey, `d:${caller.anonHash}`, `ip:${ipH}`)
      .run();
  };
  if (ip > LIMITS.freeMarkingsPerIpPerDay) {
    await refundCounters();
    return { ok: false, code: 'free_limit' };
  }
  if (dev > LIMITS.freeMarkingsPerDay) {
    // Past the device's free markings for today: a referral extra (Z26) pays for this one, if any is left.
    if (!(await spendBonus(env.DB, caller.owner, now))) {
      await refundCounters();
      return { ok: false, code: 'free_limit' };
    }
    const refund = async () => {
      await refundCounters();
      await refundBonus(env.DB, caller.owner);
    };
    const left = (await bonusBalance(env.DB, caller.owner, now)).left;
    return { ok: true, leftToday: Math.min(left, LIMITS.freeMarkingsPerIpPerDay - ip), leftSeason: null, refund };
  }
  return { ok: true, leftToday: Math.min(LIMITS.freeMarkingsPerDay - dev, LIMITS.freeMarkingsPerIpPerDay - ip), leftSeason: null, refund: refundCounters };
}

/** Global spend ceiling on AI calls per UTC day. */
export async function reserveGlobalAi(env: Env, now: number): Promise<boolean> {
  const n = await bump(env.DB, 'ai:global', dayStart(now));
  return n <= LIMITS.globalAiCallsPerDay;
}

export { windowStart };
