// Referral extras (Z26): what a device has earned and spent. Earned is always counted from referral_use, so it
// can never exceed the rules in REFERRAL; spent is one counter per owner, moved by conditional updates only.
import { REFERRAL } from '@wizary/shared';

/**
 * Rewards the holder for friends who have now solved a question. Each update re-checks the cap inside the
 * statement, so repeat or parallel calls can never reward more than REFERRAL.holderRewardsMax friends.
 */
export async function settleRewards(db: D1Database, holder: string, now: number): Promise<void> {
  const { results } = await db
    .prepare(
      `SELECT u.invitee FROM referral_use u
        WHERE u.holder = ?1 AND u.rewarded_at IS NULL AND EXISTS (SELECT 1 FROM attempt a WHERE a.owner = u.invitee)
        ORDER BY u.created_at LIMIT ?2`,
    )
    .bind(holder, REFERRAL.holderRewardsMax)
    .all<{ invitee: string }>();
  for (const r of results) {
    const res = await db
      .prepare(
        `UPDATE referral_use SET rewarded_at = ?1
          WHERE invitee = ?2 AND rewarded_at IS NULL
            AND (SELECT COUNT(*) FROM referral_use WHERE holder = ?3 AND rewarded_at IS NOT NULL) < ?4`,
      )
      .bind(now, r.invitee, holder, REFERRAL.holderRewardsMax)
      .run();
    if (!res.meta.changes) break; // cap reached
  }
}

export interface Bonus { earned: number; used: number; left: number; rewarded: number; invited: boolean }

/** Extras earned (as a friend and as a holder) and spent by this owner. Settles holder rewards first. */
export async function bonusBalance(db: D1Database, owner: string, now: number): Promise<Bonus> {
  await settleRewards(db, owner, now);
  const row = await db
    .prepare(
      `SELECT
         (SELECT COUNT(*) FROM referral_use WHERE invitee = ?1) AS invited,
         (SELECT COUNT(*) FROM referral_use WHERE holder = ?1 AND rewarded_at IS NOT NULL) AS rewarded,
         (SELECT used FROM bonus_use WHERE owner = ?1) AS used`,
    )
    .bind(owner)
    .first<{ invited: number; rewarded: number; used: number | null }>();
  const invited = (row?.invited ?? 0) > 0;
  const rewarded = Math.min(row?.rewarded ?? 0, REFERRAL.holderRewardsMax);
  const earned = (invited ? REFERRAL.inviteeBonus : 0) + rewarded * REFERRAL.holderBonus;
  const used = row?.used ?? 0;
  return { earned, used, left: Math.max(0, earned - used), rewarded, invited };
}

/** Spends one extra if any is left. True when spent. */
export async function spendBonus(db: D1Database, owner: string, now: number): Promise<boolean> {
  const { earned } = await bonusBalance(db, owner, now);
  if (earned <= 0) return false;
  const [, upd] = await db.batch([
    db.prepare('INSERT INTO bonus_use (owner, used) VALUES (?1, 0) ON CONFLICT (owner) DO NOTHING').bind(owner),
    db.prepare('UPDATE bonus_use SET used = used + 1 WHERE owner = ?1 AND used < ?2').bind(owner, earned),
  ]);
  return (upd?.meta.changes ?? 0) > 0;
}

export async function refundBonus(db: D1Database, owner: string): Promise<void> {
  await db.prepare('UPDATE bonus_use SET used = used - 1 WHERE owner = ?1 AND used > 0').bind(owner).run();
}
