// Internal endpoints for Zaid. Bearer ADMIN_TOKEN; refused entirely when the secret is not set.
import { Hono } from 'hono';
import * as v from 'valibot';
import { vValidator } from '@hono/valibot-validator';
import { formatPin } from '@wizary/shared';
import type { AppEnv } from '../app';
import { fail } from '../lib/http';
import { timingSafeEqual } from '../lib/crypto';
import { createPack } from '../lib/access';
import { review } from './review';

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
});

/** Creates a pack (e.g. a cash sale). The response is the only time the plain PINs exist. */
admin.post('/packs', vValidator('json', PackSchema, (r) => { if (!r.success) fail(400, 'bad_request'); }), async (c) => {
  const body = c.req.valid('json');
  const out = await createPack(c.env, { ...body, now: c.get('now') });
  return c.json({ packId: out.packId, teacherLink: `/teacher/${out.viewToken}`, pins: out.pins.map(formatPin) });
});

admin.route('/', review);
