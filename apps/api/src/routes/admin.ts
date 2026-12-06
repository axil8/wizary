// Internal endpoints for Zaid. Bearer ADMIN_TOKEN; refused entirely when the secret is not set.
import { Hono } from 'hono';
import * as v from 'valibot';
import { vValidator } from '@hono/valibot-validator';
import { EntitlementSchema, formatPin } from '@wizary/shared';
import type { AppEnv } from '../app';
import { fail } from '../lib/http';
import { timingSafeEqual } from '../lib/crypto';
import { createPack } from '../lib/access';
import { review } from './review';
import { switches } from './switches';
import { dates } from './dates';

export const admin = new Hono<AppEnv>();

admin.use('*', async (c, next) => {
  const want = c.env.ADMIN_TOKEN;
  const got = c.req.header('authorization')?.replace(/^Bearer\s+/i, '') ?? '';
  if (!want || want.length < 16 || !timingSafeEqual(got, want)) fail(401, 'unauthorized');
  await next();
});

const PackSchema = v.object({
  teacherRef: v.pipe(v.string(), v.minLength(1), v.maxLength(60)),
  size: v.picklist([25, 50, 100]),
  priceIqd: v.pipe(v.number(), v.integer(), v.minValue(1)),
  paid: v.boolean(),
  /** What the pack's PINs may be marked in. Default: all of grade 9. */
  entitlements: v.optional(v.pipe(v.array(EntitlementSchema), v.minLength(1), v.maxLength(30))),
});

/** Creates a pack (e.g. a cash sale). The response is the only time the plain PINs exist. */
admin.post('/packs', vValidator('json', PackSchema, (r) => { if (!r.success) fail(400, 'bad_request'); }), async (c) => {
  const body = c.req.valid('json');
  let out;
  try {
    out = await createPack(c.env, { ...body, now: c.get('now') });
  } catch (e) {
    // The database refuses an entitlement whose subject is not of its stage and branch, or an unknown subject.
    if (e instanceof Error && /entitlement_mismatch|FOREIGN KEY/i.test(e.message)) fail(400, 'entitlement_invalid');
    throw e;
  }
  return c.json({ packId: out.packId, teacherLink: `/teacher/${out.viewToken}`, pins: out.pins.map(formatPin) });
});

admin.route('/', review);
admin.route('/', switches);
admin.route('/', dates);
