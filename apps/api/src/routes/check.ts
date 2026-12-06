// The free self-check: marking with plain code, no AI, for every subject and every caller, no daily limit.
// Worked steps: the student types each step's result (checked by maths equivalence against the stored key,
// packages/shared/src/equiv.ts) or ticks a prose step against the stored solution; marks stop at the first
// wrong step. Short answers: one tick per key point. Multiple choice: checked against the stored option.
// The marking rules live in packages/shared/src/paper.ts (markSelfCheck), so the app marks the same way offline.
import { Hono } from 'hono';
import { vValidator } from '@hono/valibot-validator';
import { CheckRequestSchema, checkFormOf, markSelfCheck, type StepProbe } from '@wizary/shared';
import type { AppEnv } from '../app';
import type { Env } from '../env';
import { getCaller } from '../lib/caller';
import { fail } from '../lib/http';
import { recordAttempt } from '../lib/practice';
import { loadMarkable } from '../lib/selfcheck';

export const check = new Hono<AppEnv>();
const bad = (r: { success: boolean }) => {
  if (!r.success) fail(400, 'bad_request');
};

async function mustLoad(env: Env, id: string) {
  const q = await loadMarkable(env, id);
  if (!q) fail(404, 'question_not_found');
  return q;
}

check.get('/check/:id', async (c) => {
  const q = await mustLoad(c.env, c.req.param('id'));
  return c.json({ form: checkFormOf(q) });
});

check.post('/check', vValidator('json', CheckRequestSchema, bad), async (c) => {
  const now = c.get('now');
  const body = c.req.valid('json');
  const q = await mustLoad(c.env, body.questionId);
  const caller = await getCaller(c);
  // A typed line we cannot read is sent back before anything is recorded, so a typo costs nothing.
  const out = markSelfCheck(q, body);
  if (!out.ok) {
    if (out.code === 'choice_required') fail(400, 'choice_required');
    fail(422, 'answer_unreadable', `step ${out.step}`);
  }
  const result = out.result;
  // Same notebook as every other attempt. No AI budget, no daily limit: this path costs nothing to run.
  await recordAttempt(c.env, {
    owner: caller.owner,
    questionId: q.id,
    source: 'self',
    score: result.score,
    max: result.max,
    perStep: result.steps.map((s) => ({ order: s.order, awarded: s.awarded, max: s.max, status: s.status })),
    now,
  });
  return c.json({ result });
});

/** Guiding questions (Z28, module `guided`): stored, so the app checks the pick itself and no model runs. */
check.get('/probes/:id', async (c) => {
  const q = await mustLoad(c.env, c.req.param('id'));
  const { results } = await c.env.DB.prepare('SELECT step_ord, sort, ask_md, options_json, correct, after_md FROM step_probe WHERE question_id = ?1 ORDER BY step_ord, sort')
    .bind(q.id)
    .all<{ step_ord: number; sort: 1 | 2; ask_md: string; options_json: string; correct: number; after_md: string }>();
  const probes: StepProbe[] = results.map((r) => ({ step: r.step_ord, sort: r.sort, askMd: r.ask_md, options: JSON.parse(r.options_json) as string[], correct: r.correct, afterMd: r.after_md }));
  return c.json({ probes });
});
