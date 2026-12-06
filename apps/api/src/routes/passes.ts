// Student passes: what is for sale, buy one (wayl link), see it through a private link.
// Closed until WAYL_API_KEY and WAYL_WEBHOOK_SECRET exist: GET says open=false and POST answers 503.
import { Hono } from 'hono';
import * as v from 'valibot';
import { vValidator } from '@hono/valibot-validator';
import { PASS_PRICES_IQD, formatPin, isExamStage } from '@wizary/shared';
import type { AppEnv } from '../app';
import { secret } from '../env';
import { fail } from '../lib/http';
import { decryptText, randomToken, sha256Hex } from '../lib/crypto';
import { isEntitled } from '../lib/access';
import { examOpenWhere } from '../lib/bank';
import { getCaller, ipHash } from '../lib/caller';
import { bump, windowStart } from '../lib/ratelimit';
import { PaymentsNotConfigured } from '../lib/wayl';
import { insertPendingPass, passPrice, passesOpen, type PassRow, type PassTarget } from '../lib/passes';

export const passes = new Hono<AppEnv>();

passes.get('/passes', (c) => c.json({ open: passesOpen(c.env), prices: PASS_PRICES_IQD }));

const BuySchema = v.variant('kind', [
  v.object({ kind: v.literal('subject'), examSubjectId: v.pipe(v.string(), v.maxLength(40)) }),
  v.object({ kind: v.literal('branch'), stage: v.picklist([6, 9, 12]), branch: v.picklist(['general', 'scientific', 'literary']) }),
]);

passes.post('/passes', vValidator('json', BuySchema, (r) => { if (!r.success) fail(400, 'bad_request'); }), async (c) => {
  if (!passesOpen(c.env)) fail(503, 'passes_not_open');
  const now = c.get('now');
  const body = c.req.valid('json');
  if ((await bump(c.env.DB, `pass:${await ipHash(c)}`, windowStart(now, 3600))) > 5) fail(429, 'too_many_attempts');

  // What is being bought. Only live subjects are sold; a branch set needs at least one live subject.
  let target: PassTarget;
  let label: string;
  if (body.kind === 'subject') {
    const e = await c.env.DB.prepare(`SELECT id, stage, branch, name_ar, ${examOpenWhere('exam_subject')} AS live FROM exam_subject WHERE id = ?1`)
      .bind(body.examSubjectId)
      .first<{ id: string; stage: number; branch: 'general' | 'scientific' | 'literary'; name_ar: string; live: number }>();
    if (!e || !e.live) fail(404, 'subject_not_found');
    // Z23: grades without a national exam are free practice; nothing is sold for them.
    if (!isExamStage(e.stage)) fail(400, 'pass_kind_not_sold');
    target = { kind: 'subject', stage: e.stage, branch: e.branch, examSubjectId: e.id };
    label = e.id;
  } else {
    const live = await c.env.DB.prepare(`SELECT COUNT(*) AS n FROM exam_subject e WHERE e.stage = ?1 AND e.branch = ?2 AND ${examOpenWhere('e')}`)
      .bind(body.stage, body.branch)
      .first<{ n: number }>();
    if (!live?.n) fail(404, 'subject_not_found');
    target = { kind: 'branch', stage: body.stage, branch: body.branch, examSubjectId: null };
    label = `g${body.stage}-${body.branch}`;
  }
  const price = passPrice(target.stage, target.kind);
  if (price === null) fail(400, 'pass_kind_not_sold'); // grades 6 and 9 sell one pass for the whole grade

  // A student already on a PIN gets the pass added to it; nobody pays twice for what they hold.
  const caller = await getCaller(c);
  const existingPinId = caller.kind === 'pin' ? caller.pinId : null;
  if (existingPinId) {
    const held = target.kind === 'subject'
      ? await isEntitled(c.env.DB, existingPinId, target.examSubjectId!)
      : (await c.env.DB.prepare('SELECT 1 FROM pin_entitlement WHERE pin_id = ?1 AND stage = ?2 AND branch = ?3 AND exam_subject_id IS NULL')
          .bind(existingPinId, target.stage, target.branch).first()) !== null;
    if (held) fail(409, 'already_entitled');
  }

  // Link first, rows second: if wayl refuses, nothing is left half-made.
  const reference = `wzs_${crypto.randomUUID()}`;
  const origin = c.env.PUBLIC_ORIGIN ?? new URL(c.req.url).origin;
  const viewToken = randomToken(24);
  let payUrl: string;
  try {
    payUrl = (
      await c.get('wayl')(c.env).createLink({
        referenceId: reference,
        amountIqd: price,
        description: `Wizary pass ${label}`,
        webhookUrl: `${origin}/api/webhooks/wayl`,
        redirectUrl: `${origin}/pass/${viewToken}`,
      })
    ).url;
  } catch (e) {
    if (e instanceof PaymentsNotConfigured) fail(503, 'passes_not_open');
    throw e;
  }
  await insertPendingPass(c.env, { target, priceIqd: price, reference, existingPinId, now, viewToken });
  return c.json({ passLink: `/pass/${viewToken}`, payUrl, priceIqd: price, kind: target.kind, addsToCurrentPin: existingPinId !== null });
});

passes.get('/pass/:token', async (c) => {
  const pass = await c.env.DB.prepare(
    `SELECT s.id, s.kind, s.stage, s.branch, s.exam_subject_id, s.price_iqd, s.status, s.pin_id, s.new_pin, s.created_at, s.paid_at,
            e.name_ar AS subject_ar, p.code_enc, p.expires_at
       FROM pass s JOIN pin p ON p.id = s.pin_id LEFT JOIN exam_subject e ON e.id = s.exam_subject_id
      WHERE s.view_token_hash = ?1`,
  )
    .bind(await sha256Hex(c.req.param('token')))
    .first<PassRow & { subject_ar: string | null; code_enc: string | null; expires_at: number }>();
  if (!pass) fail(404, 'pass_not_found');
  const paid = pass.status === 'paid';
  // The code is shown only for a PIN this pass created, and only once paid. A pass added to an
  // existing PIN never reveals that PIN (the student already has it).
  const code = paid && pass.new_pin && pass.code_enc
    ? formatPin((await decryptText(secret(c.env, 'PIN_PEPPER'), 'pin-copy', pass.code_enc)) ?? '')
    : null;
  return c.json({
    pass: {
      kind: pass.kind, stage: pass.stage, branch: pass.branch, examSubjectId: pass.exam_subject_id, subjectAr: pass.subject_ar,
      priceIqd: pass.price_iqd, status: pass.status, createdAt: pass.created_at, paidAt: pass.paid_at,
      expiresAt: paid ? pass.expires_at : null,
    },
    code,
    addedToExistingPin: !pass.new_pin,
  });
});
