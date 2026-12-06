// Exam season mode (Z27). GET /api/calendar is core (the companion's countdown reads it too); the rest is owned
// by the `exam_season` module. No model call, nothing personal: marks typed after the results stay on the phone.
import { Hono } from 'hono';
import type { AppEnv } from '../app';
import { fail } from '../lib/http';
import { loadCalendar } from '../lib/calendar';
import { companionData } from '../lib/companion';

export const season = new Hono<AppEnv>();

/** This season's rounds and papers (last year's too, so a late results screen still has its round). */
season.get('/calendar', async (c) => {
  const year = new Date(c.get('now')).getUTCFullYear();
  const { windows, sittings } = await loadCalendar(c.env.DB, year - 1);
  return c.json({ windows, sittings }, 200, { 'cache-control': 'public, max-age=600' });
});

/**
 * The quiet week's subject and the next round's track: the companion's read for a few exam subjects only
 * (`exams=id,id`, at most 20), so the review list and the plan cover just the papers the student still sits.
 */
season.get('/season/subjects', async (c) => {
  const raw = c.req.query('exams') ?? '';
  const ids = raw.split(',').filter(Boolean);
  if (!ids.length || ids.length > 20 || !ids.every((id) => /^[a-z0-9-]{2,40}$/.test(id))) fail(400, 'bad_request');
  return c.json(await companionData(c, new Set(ids)));
});
