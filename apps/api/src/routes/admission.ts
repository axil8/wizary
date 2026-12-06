// قبول (Z22): the published minimums, with their years and sources. Static data from the repo, no database
// read and no model call; the student's average is worked out on their device and never sent here.
import { Hono } from 'hono';
import type { AppEnv } from '../app';
import { ADMISSION } from '../lib/admission-data';

export const admission = new Hono<AppEnv>();

admission.get('/admission', (c) => c.json(ADMISSION, 200, { 'cache-control': 'public, max-age=3600' }));
