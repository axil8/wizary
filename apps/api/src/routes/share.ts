// Share and referral (Z26). Stored attempts and SQL only: no model call.
// - GET /api/share/week (module share_cards): the caller's own week, for the name-free card drawn on the phone.
// - /api/referral (module referral): the caller's code, friends and extras; entering a friend's code.
import { Hono } from 'hono';
import { vValidator } from '@hono/valibot-validator';
import * as v from 'valibot';
import {
  REFERRAL, SHARE_DAYS, baghdadDay, baghdadDayStart, makeReferralCode, normalizeReferralCode,
  type ReferralRedeemError, type ReferralStatus, type ShareWeek,
} from '@wizary/shared';
import type { AppEnv } from '../app';
import { getCaller, ipHash } from '../lib/caller';
import { randomBytes } from '../lib/crypto';
import { DAY_MS, fail } from '../lib/http';
import { examOpenWhere } from '../lib/bank';
import { bump, windowStart } from '../lib/ratelimit';
import { isModuleOn } from '../lib/modules';
import { bonusBalance } from '../lib/referral';

export const share = new Hono<AppEnv>();

// ---------- Share card ----------

share.get('/share/week', async (c) => {
  const now = c.get('now');
  const caller = await getCaller(c);
  const db = c.env.DB;
  const start = baghdadDayStart(now) - (SHARE_DAYS - 1) * DAY_MS;
  const [week, subject, fixed] = await Promise.all([
    db.prepare('SELECT question_id, created_at FROM attempt WHERE owner = ?1 AND created_at >= ?2 AND created_at <= ?3')
      .bind(caller.owner, start, now)
      .all<{ question_id: string; created_at: number }>(),
    db.prepare(
      `SELECT e.name_ar FROM attempt a JOIN question q ON q.id = a.question_id JOIN topic t ON t.id = q.topic_id
         JOIN exam_subject e ON e.id = t.exam_subject_id
        WHERE a.owner = ?1 AND a.created_at >= ?2 AND a.created_at <= ?3 AND ${examOpenWhere('e')}
        GROUP BY e.id ORDER BY COUNT(*) DESC, MAX(a.id) DESC LIMIT 1`,
    ).bind(caller.owner, start, now).first<{ name_ar: string }>(),
    // Fixed this week: the first full-marks attempt this week on a question whose attempt just before it lost
    // marks. Won back = its marks minus that earlier score.
    db.prepare(
      `SELECT f.max - (SELECT b.score FROM attempt b WHERE b.owner = ?1 AND b.question_id = f.question_id AND b.id < f.id ORDER BY b.id DESC LIMIT 1) AS won
         FROM (SELECT a.question_id, a.max, MIN(a.id) AS id FROM attempt a
                WHERE a.owner = ?1 AND a.created_at >= ?2 AND a.created_at <= ?3 AND a.score = a.max
                GROUP BY a.question_id) f
        WHERE (SELECT b.score < b.max FROM attempt b WHERE b.owner = ?1 AND b.question_id = f.question_id AND b.id < f.id ORDER BY b.id DESC LIMIT 1) = 1`,
    ).bind(caller.owner, start, now).all<{ won: number }>(),
  ]);
  const days = new Set(week.results.map((r) => Math.floor((r.created_at - start) / DAY_MS)));
  const body: ShareWeek = {
    from: baghdadDay(start),
    to: baghdadDay(now),
    subjectAr: subject?.name_ar ?? null,
    recovered: fixed.results.reduce((a, r) => a + Math.max(0, r.won), 0),
    fixed: fixed.results.length,
    questions: new Set(week.results.map((r) => r.question_id)).size,
    daysActive: days.size,
  };
  return c.json(body);
});

// ---------- Referral ----------

/** Extras are photo markings: worth nothing while photo marking is off, so referral stays closed with it. */
const referralOpen = (c: { env: AppEnv['Bindings'] }) => isModuleOn(c.env, 'photo_marking');

share.get('/referral', async (c) => {
  const now = c.get('now');
  const caller = await getCaller(c);
  const [open, code, friends, bonus] = await Promise.all([
    referralOpen(c),
    c.env.DB.prepare('SELECT code FROM referral_code WHERE owner = ?1').bind(caller.owner).first<{ code: string }>(),
    c.env.DB.prepare('SELECT COUNT(*) AS n FROM referral_use WHERE holder = ?1').bind(caller.owner).first<{ n: number }>(),
    bonusBalance(c.env.DB, caller.owner, now),
  ]);
  const body: ReferralStatus = {
    open,
    code: code?.code ?? null,
    friends: friends?.n ?? 0,
    rewarded: bonus.rewarded,
    bonusLeft: caller.kind === 'pin' ? 0 : bonus.left,
    usedCode: bonus.invited,
    pin: caller.kind === 'pin',
  };
  return c.json(body);
});

/** Makes this device's code, or returns the one it has. One code per device. */
share.post('/referral/code', async (c) => {
  if (!(await referralOpen(c))) fail(409, 'referral_closed');
  const caller = await getCaller(c);
  const db = c.env.DB;
  for (let i = 0; i < 5; i++) {
    const res = await db.prepare('INSERT INTO referral_code (code, owner, created_at) VALUES (?1, ?2, ?3) ON CONFLICT DO NOTHING')
      .bind(makeReferralCode(randomBytes), caller.owner, c.get('now'))
      .run();
    const row = await db.prepare('SELECT code FROM referral_code WHERE owner = ?1').bind(caller.owner).first<{ code: string }>();
    if (row) return c.json({ code: row.code });
    if (res.meta.changes) break;
  }
  fail(500, 'internal');
});

const fails = (code: ReferralRedeemError, status: 400 | 404 | 409 = 409): never => fail(status, code);

share.post('/referral/redeem', vValidator('json', v.object({ code: v.pipe(v.string(), v.maxLength(32)) })), async (c) => {
  const now = c.get('now');
  if (!(await referralOpen(c))) fails('referral_closed');
  // A brake on guessing codes and on farming with cleared cookies: right or wrong, entries count per IP.
  const n = await bump(c.env.DB, `ref:${await ipHash(c)}`, windowStart(now, 86_400));
  if (n > REFERRAL.redeemsPerIpPerDay) fail(429, 'rate_limited');
  const code = normalizeReferralCode(c.req.valid('json').code);
  if (!code) fails('code_invalid', 400);
  const caller = await getCaller(c);
  if (caller.kind === 'pin') fails('pin_holder');
  const db = c.env.DB;
  // One statement: the code exists, is not the caller's own, has room, and the caller has never entered one.
  const res = await db.prepare(
    `INSERT INTO referral_use (invitee, code, holder, created_at)
     SELECT ?1, r.code, r.owner, ?3 FROM referral_code r
      WHERE r.code = ?2 AND r.owner <> ?1 AND (SELECT COUNT(*) FROM referral_use WHERE code = ?2) < ?4
     ON CONFLICT (invitee) DO NOTHING`,
  ).bind(caller.owner, code, now, REFERRAL.usesPerCodeMax).run();
  if (!res.meta.changes) {
    const [mine, owner] = await Promise.all([
      db.prepare('SELECT 1 FROM referral_use WHERE invitee = ?1').bind(caller.owner).first(),
      db.prepare('SELECT owner FROM referral_code WHERE code = ?1').bind(code).first<{ owner: string }>(),
    ]);
    if (mine) fails('already_used');
    if (!owner) return fails('code_not_found', 404);
    if (owner.owner === caller.owner) fails('own_code');
    fails('code_full');
  }
  const bonus = await bonusBalance(db, caller.owner, now);
  return c.json({ ok: true, bonusLeft: bonus.left });
});
