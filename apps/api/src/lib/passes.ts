// Student passes: one exam subject or a whole stage-and-branch set, paid by a wayl link.
// Payment turns the pass into pin_entitlement rows (source 'pass') on a PIN.
import { LIMITS, PASS_PRICES_IQD, generatePin, isExamStage, type Branch, type Entitlement, type ExamStage, type PassKind, type Stage } from '@wizary/shared';
import type { Env } from '../env';
import { secret } from '../env';
import { encryptText, randomBytes, randomToken, sha256Hex } from './crypto';
import { grantStatements, pinHash, seasonEndFor } from './access';

/**
 * Passes are open only when wayl can take money and tell us about it: both the API key (to make the link)
 * and the webhook secret (to trust the "paid" event). Until then the web app says "not open yet".
 */
export function passesOpen(env: Env): boolean {
  return Boolean(env.WAYL_API_KEY && env.WAYL_WEBHOOK_SECRET);
}

export interface PassTarget {
  kind: PassKind;
  stage: ExamStage;
  branch: Branch;
  /** Set for a subject pass, null for the branch set. */
  examSubjectId: string | null;
}

export function passEntitlement(t: PassTarget): Entitlement {
  return { stage: t.stage, branch: t.branch, examSubjectId: t.kind === 'subject' ? t.examSubjectId : null };
}

/** Our price for this pass, or null when that kind is not sold for the stage. */
export function passPrice(stage: Stage, kind: PassKind): number | null {
  // Z23: only the three ministerial years are sold; every other grade is free practice.
  return isExamStage(stage) ? PASS_PRICES_IQD[stage][kind] : null;
}

/**
 * Writes a pending pass, plus a locked PIN when the caller has none, in one batch.
 * The wayl link must already exist (made with the same reference), so a failed link leaves nothing behind.
 */
export async function insertPendingPass(
  env: Env,
  opts: { target: PassTarget; priceIqd: number; reference: string; existingPinId: string | null; now: number; viewToken: string },
): Promise<{ passId: string; pinId: string }> {
  const { target, now } = opts;
  const passId = `ps_${randomToken(9)}`;
  const { viewToken } = opts;
  const stmts: D1PreparedStatement[] = [];
  let pinId = opts.existingPinId;
  if (!pinId) {
    pinId = `pn_${randomToken(9)}`;
    const code = generatePin(randomBytes);
    stmts.push(
      env.DB.prepare(
        `INSERT INTO pin (id, code_hash, code_enc, pack_id, status, created_at, expires_at, markings_cap) VALUES (?1, ?2, ?3, NULL, 'locked', ?4, ?5, ?6)`,
      ).bind(
        pinId, await pinHash(env, code), await encryptText(secret(env, 'PIN_PEPPER'), 'pin-copy', code),
        now, seasonEndFor([passEntitlement(target)]), LIMITS.pinMarkingsPerSeason,
      ),
    );
  }
  stmts.push(
    env.DB.prepare(
      `INSERT INTO pass (id, kind, stage, branch, exam_subject_id, price_iqd, status, pin_id, new_pin, view_token_hash, wayl_reference, created_at)
       VALUES (?1, ?2, ?3, ?4, ?5, ?6, 'pending', ?7, ?8, ?9, ?10, ?11)`,
    ).bind(
      passId, target.kind, target.stage, target.branch, target.examSubjectId, opts.priceIqd,
      pinId, opts.existingPinId ? 0 : 1, await sha256Hex(viewToken), opts.reference, now,
    ),
  );
  await env.DB.batch(stmts);
  return { passId, pinId };
}

export interface PassRow {
  id: string;
  kind: PassKind;
  stage: ExamStage;
  branch: Branch;
  exam_subject_id: string | null;
  price_iqd: number;
  status: 'pending' | 'paid' | 'cancelled';
  pin_id: string;
  new_pin: number;
  created_at: number;
  paid_at: number | null;
}

/**
 * Payment confirmed: the pass is paid, its PIN is active, holds the entitlement, and lasts at least to the
 * pass's season end. One batch; every statement is idempotent, so a replayed event changes nothing.
 */
export function payPassStatements(env: Env, pass: PassRow, now: number): D1PreparedStatement[] {
  const ent = passEntitlement({ kind: pass.kind, stage: pass.stage, branch: pass.branch, examSubjectId: pass.exam_subject_id });
  return [
    env.DB.prepare("UPDATE pass SET status = 'paid', paid_at = ?2 WHERE id = ?1 AND status = 'pending'").bind(pass.id, now),
    env.DB.prepare("UPDATE pin SET status = 'active' WHERE id = ?1 AND status = 'locked'").bind(pass.pin_id),
    env.DB.prepare('UPDATE pin SET expires_at = MAX(expires_at, ?2) WHERE id = ?1').bind(pass.pin_id, seasonEndFor([ent])),
    ...grantStatements(env, pass.pin_id, [ent], 'pass', now),
  ];
}
