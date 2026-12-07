// Teacher packs: buy (pending pack + wayl link), see PINs through a private link, wayl webhook
// (which also pays student passes, routes/passes.ts).
import { Hono } from 'hono';
import * as v from 'valibot';
import { vValidator } from '@hono/valibot-validator';
import { PACK_PRICES_IQD, formatPin } from '@wizary/shared';
import type { AppEnv } from '../app';
import { secret } from '../env';
import { fail } from '../lib/http';
import { decryptText, sha256Hex } from '../lib/crypto';
import { createPack } from '../lib/access';
import { ipHash } from '../lib/caller';
import { bump, windowStart } from '../lib/ratelimit';
import { PaymentsNotConfigured, verifyWaylSignature } from '../lib/wayl';
import { payPassStatements, type PassRow } from '../lib/passes';

export const teacher = new Hono<AppEnv>();

const CheckoutSchema = v.object({
  size: v.picklist([25, 50, 100]),
  /** A short label only the teacher sees (e.g. "صف الصباح"). Not a name; nothing is required. */
  teacherRef: v.pipe(v.string(), v.trim(), v.maxLength(40)),
});

teacher.post('/packs', vValidator('json', CheckoutSchema, (r) => { if (!r.success) fail(400, 'bad_request'); }), async (c) => {
  const now = c.get('now');
  const { size, teacherRef } = c.req.valid('json');
  if ((await bump(c.env.DB, `checkout:${await ipHash(c)}`, windowStart(now, 3600))) > 5) fail(429, 'too_many_attempts');
  const price = PACK_PRICES_IQD[size];
  const reference = `wz_${crypto.randomUUID()}`;
  const pack = await createPack(c.env, { teacherRef: teacherRef || 'حزمة', size, priceIqd: price, paid: false, now, waylReference: reference });
  const origin = c.env.PUBLIC_ORIGIN ?? new URL(c.req.url).origin;
  const teacherLink = `/teacher/${pack.viewToken}`;
  let payUrl: string | null = null;
  try {
    payUrl = (
      await c.get('wayl')(c.env).createLink({
        referenceId: reference,
        amountIqd: price,
        description: `Wizary ${size} PINs`,
        webhookUrl: `${origin}/api/webhooks/wayl`,
        redirectUrl: `${origin}${teacherLink}`,
      })
    ).url;
  } catch (e) {
    if (!(e instanceof PaymentsNotConfigured)) throw e;
  }
  return c.json({ teacherLink, payUrl, priceIqd: price, size });
});

teacher.get('/teacher/:token', async (c) => {
  const pack = await c.env.DB.prepare('SELECT id, teacher_ref, size, price_iqd, status, created_at, paid_at FROM pack WHERE view_token_hash = ?1')
    .bind(await sha256Hex(c.req.param('token')))
    .first<{ id: string; teacher_ref: string; size: number; price_iqd: number; status: string; created_at: number; paid_at: number | null }>();
  if (!pack) fail(404, 'pack_not_found');
  const { results } = await c.env.DB.prepare(
    `SELECT p.id, p.code_enc, p.status, p.activated_at,
            (SELECT COUNT(*) FROM device d WHERE d.pin_id = p.id AND d.released_at IS NULL) AS devices
       FROM pin p WHERE p.pack_id = ?1 ORDER BY p.created_at, p.id`,
  ).bind(pack.id).all<{ id: string; code_enc: string | null; status: string; activated_at: number | null; devices: number }>();
  const paid = pack.status === 'paid';
  const pins = await Promise.all(
    results.map(async (p) => ({
      // Codes are only revealed once the pack is paid.
      code: paid && p.code_enc ? formatPin((await decryptText(secret(c.env, 'PIN_PEPPER'), 'pin-copy', p.code_enc)) ?? '') : null,
      activated: p.activated_at !== null,
      devices: p.devices,
      status: p.status,
    })),
  );
  return c.json({
    pack: { label: pack.teacher_ref, size: pack.size, priceIqd: pack.price_iqd, status: pack.status, createdAt: pack.created_at, paidAt: pack.paid_at },
    activated: pins.filter((p) => p.activated).length,
    pins,
  });
});

/** True when the event reports no amount, or every amount it reports is exactly our price (number or numeric string). */
export function reportedAmountMatches(body: { total?: unknown; amount?: unknown }, ours: number): boolean {
  for (const v of [body.total, body.amount]) {
    if (v === undefined || v === null) continue;
    const n = typeof v === 'number' ? v : typeof v === 'string' && /^\s*\d+(\.0+)?\s*$/.test(v) ? Number(v) : NaN;
    if (n !== ours) return false;
  }
  return true;
}

/**
 * wayl webhook. Order matters: verify the signature on the raw body first, then store the event
 * idempotently, then act. The amount is checked against OUR pack price, never taken from the payload.
 */
teacher.post('/webhooks/wayl', async (c) => {
  const now = c.get('now');
  const secretValue = c.env.WAYL_WEBHOOK_SECRET;
  if (!secretValue) fail(503, 'payments_not_configured');
  const raw = await c.req.arrayBuffer();
  if (!(await verifyWaylSignature(secretValue, raw, c.req.header('x-wayl-signature-256')))) fail(401, 'bad_signature');

  let body: { referenceId?: unknown; status?: unknown; total?: unknown; amount?: unknown };
  try {
    body = JSON.parse(new TextDecoder().decode(raw));
  } catch {
    fail(400, 'bad_request');
  }
  const ref = typeof body.referenceId === 'string' ? body.referenceId : null;
  const status = typeof body.status === 'string' ? body.status : 'unknown';
  if (!ref) fail(400, 'bad_request');

  const ins = await c.env.DB.prepare('INSERT OR IGNORE INTO webhook_event (provider, reference_id, event, body, received_at) VALUES (?1, ?2, ?3, ?4, ?5)')
    .bind('wayl', ref, status, new TextDecoder().decode(raw).slice(0, 4000), now)
    .run();
  if (!ins.meta.changes) return c.json({ ok: true, duplicate: true });

  const pack = await c.env.DB.prepare('SELECT id, price_iqd, status FROM pack WHERE wayl_reference = ?1').bind(ref).first<{ id: string; price_iqd: number; status: string }>();
  // Not a teacher pack: maybe a student pass (Z9).
  const pass = pack
    ? null
    : await c.env.DB.prepare('SELECT id, kind, stage, branch, exam_subject_id, price_iqd, status, pin_id, new_pin, created_at, paid_at FROM pass WHERE wayl_reference = ?1')
        .bind(ref)
        .first<PassRow>();
  if (!pack && !pass) return c.json({ ok: true, ignored: 'unknown_reference' });
  if (!/^(complete|completed|paid|success)$/i.test(status)) return c.json({ ok: true, ignored: 'status' });
  // Our price is the only amount ever used. If wayl reports one, every reported field must be a plain number
  // equal to ours; anything else (lower, garbled, contradictory) is recorded and not acted on.
  const ours = pack ? pack.price_iqd : pass!.price_iqd;
  if (!reportedAmountMatches(body, ours)) return c.json({ ok: true, ignored: 'amount_mismatch' });
  if (pass) {
    await c.env.DB.batch(payPassStatements(c.env, pass, now));
    return c.json({ ok: true });
  }
  if (!pack) return c.json({ ok: true, ignored: 'unknown_reference' });

  await c.env.DB.batch([
    c.env.DB.prepare("UPDATE pack SET status = 'paid', paid_at = ?2 WHERE id = ?1 AND status = 'pending'").bind(pack.id, now),
    c.env.DB.prepare("UPDATE pin SET status = 'active' WHERE pack_id = ?1 AND status = 'locked'").bind(pack.id),
  ]);
  return c.json({ ok: true });
});
