// The free self-check: marking with plain code, no AI, for every subject and every caller, no daily limit.
// Worked steps: the student types each step's result (checked by maths equivalence against the stored key,
// packages/shared/src/equiv.ts) or ticks a prose step against the stored solution; marks stop at the first
// wrong step. Short answers: one tick per key point. Multiple choice: checked against the stored option.
import { Hono } from 'hono';
import { vValidator } from '@hono/valibot-validator';
import {
  CheckRequestSchema,
  checkAnswer,
  isCheckable,
  parseChoice,
  parseStepKey,
  type CheckExpect,
  type CheckForm,
  type CheckResult,
  type CheckStepResult,
  type StepKey,
} from '@wizary/shared';
import type { AppEnv } from '../app';
import type { Env } from '../env';
import { getCaller } from '../lib/caller';
import { fail } from '../lib/http';
import { loadQuestion } from '../lib/bank';
import { recordAttempt } from '../lib/practice';

export const check = new Hono<AppEnv>();
const bad = (r: { success: boolean }) => {
  if (!r.success) fail(400, 'bad_request');
};

interface CheckStep { order: number; marks: number; textMd: string; acceptMd: string | null; key: StepKey | null }

async function loadCheck(env: Env, id: string) {
  const q = await loadQuestion(env, id);
  if (!q) fail(404, 'question_not_found');
  const [rows, choiceRow] = await Promise.all([
    env.DB.prepare('SELECT ord, check_json, accept_md FROM solution_step WHERE question_id = ?1').bind(id).all<{ ord: number; check_json: string | null; accept_md: string | null }>(),
    env.DB.prepare('SELECT choice_json FROM question WHERE id = ?1').bind(id).first<{ choice_json: string | null }>(),
  ]);
  const extra = new Map(rows.results.map((r) => [r.ord, r]));
  const steps: CheckStep[] = q.steps.map((s) => {
    const key = parseStepKey(extra.get(s.order)?.check_json);
    return { order: s.order, marks: s.marks, textMd: s.textMd, acceptMd: extra.get(s.order)?.accept_md ?? null, key: isCheckable(key) ? key : null };
  });
  const choice = parseChoice(choiceRow?.choice_json);
  const mode: CheckForm['mode'] = choice ? 'choice' : q.markingKind === 'steps' ? 'steps' : 'short';
  return { q, steps, choice, mode };
}

function expectOf(k: StepKey): CheckExpect {
  if (k.kind === 'expr') return 'value';
  if (k.kind === 'none') return 'value';
  return k.kind;
}

check.get('/check/:id', async (c) => {
  const { q, steps, choice, mode } = await loadCheck(c.env, c.req.param('id'));
  const form: CheckForm = {
    questionId: q.id,
    textMd: q.textMd,
    marks: q.marks,
    sourceKind: q.sourceKind,
    mode,
    choices: choice ? choice.options : null,
    steps:
      mode === 'choice'
        ? []
        : steps.map((s) =>
            mode === 'steps' && s.key
              ? { order: s.order, marks: s.marks, input: 'type' as const, expect: expectOf(s.key), tickMd: null }
              : { order: s.order, marks: s.marks, input: 'tick' as const, expect: null, tickMd: mode === 'short' ? (s.acceptMd ?? s.textMd) : s.textMd },
          ),
  };
  return c.json({ form });
});

check.post('/check', vValidator('json', CheckRequestSchema, bad), async (c) => {
  const now = c.get('now');
  const body = c.req.valid('json');
  const { q, steps, choice, mode } = await loadCheck(c.env, body.questionId);
  const caller = await getCaller(c);
  const given = new Map(body.answers.map((a) => [a.order, a]));

  let result: CheckResult;
  if (mode === 'choice') {
    if (body.choice === undefined || body.choice >= choice!.options.length) fail(400, 'choice_required');
    const ok = body.choice === choice!.correct;
    result = { questionId: q.id, score: ok ? q.marks : 0, max: q.marks, mode, stoppedAt: null, steps: [], choice: { picked: body.choice, correct: choice!.correct } };
  } else if (mode === 'short') {
    // Key points are independent: each ticked point earns its marks.
    const out: CheckStepResult[] = steps.map((s) => {
      const t = given.get(s.order)?.ticked === true;
      return { order: s.order, max: s.marks, awarded: t ? s.marks : 0, status: t ? 'ticked' : 'unticked', typed: null, solutionMd: s.textMd };
    });
    result = { questionId: q.id, score: out.reduce((a, s) => a + s.awarded, 0), max: q.marks, mode, stoppedAt: null, steps: out, choice: null };
  } else {
    // Worked steps, in order; marking stops at the first step that is wrong, unticked or left empty.
    // A typed line we cannot read is sent back before anything is recorded, so a typo costs nothing.
    let stoppedAt: number | null = null;
    const out: CheckStepResult[] = [];
    for (const s of steps) {
      const a = given.get(s.order);
      const base = { order: s.order, max: s.marks, solutionMd: s.textMd };
      if (stoppedAt !== null) { out.push({ ...base, awarded: 0, status: 'not-reached', typed: a?.value ?? null }); continue; }
      if (s.key) {
        const typed = (a?.value ?? '').trim();
        const v = typed ? checkAnswer(typed, s.key) : 'wrong';
        if (v === 'unreadable') fail(422, 'answer_unreadable', `step ${s.order}`);
        if (v === 'match') out.push({ ...base, awarded: s.marks, status: 'right', typed });
        else { stoppedAt = s.order; out.push({ ...base, awarded: 0, status: 'wrong', typed: typed || null }); }
      } else if (a?.ticked) {
        out.push({ ...base, awarded: s.marks, status: 'ticked', typed: null });
      } else {
        stoppedAt = s.order;
        out.push({ ...base, awarded: 0, status: 'unticked', typed: null });
      }
    }
    result = { questionId: q.id, score: out.reduce((a, s) => a + s.awarded, 0), max: q.marks, mode, stoppedAt, steps: out, choice: null };
  }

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
