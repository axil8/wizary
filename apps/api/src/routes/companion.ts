// The exam-year companion (Z20): one read for the home screen. The query lives in lib/companion.ts, shared with
// exam season mode (Z27).
import { Hono } from 'hono';
import type { AppEnv } from '../app';
import { companionData } from '../lib/companion';

export const companion = new Hono<AppEnv>();

companion.get('/companion', async (c) => c.json(await companionData(c)));
