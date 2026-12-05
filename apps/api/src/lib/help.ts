// The learning loop (Z3): a three-rung hint ladder per bank question, opened one rung at a time, and a worked
// solution that unlocks only after an attempt or after the last rung. Everything here is stored text read
// from D1. Nothing on this path calls a model.
import type { Env } from '../env';
import type { HelpState, HintKind, HintRung, QuestionDetail, SolutionStep, StepMistake } from '@wizary/shared';
import { visibleWhere } from './bank';

interface StateRow { rungs_seen: number; attempted_at: number | null; attempts: number }

/** True when a visible bank question with this id exists. Help exists only for bank questions. */
export async function isBankQuestion(env: Env, questionId: string): Promise<boolean> {
  const row = await env.DB.prepare(`SELECT 1 AS ok FROM question q WHERE q.id = ?1 AND ${visibleWhere(env)}`).bind(questionId).first<{ ok: number }>();
  return !!row;
}

export async function loadHelp(env: Env, owner: string, questionId: string): Promise<HelpState> {
  const [rungs, state] = await Promise.all([
    env.DB.prepare('SELECT rung, kind, text_md FROM hint_rung WHERE question_id = ?1 ORDER BY rung')
      .bind(questionId)
      .all<{ rung: 1 | 2 | 3; kind: HintKind; text_md: string }>(),
    env.DB.prepare(
      `SELECT COALESCE(h.rungs_seen, 0) AS rungs_seen, h.attempted_at,
              (SELECT COUNT(*) FROM attempt a WHERE a.owner = ?1 AND a.question_id = ?2) AS attempts
         FROM (SELECT 1) LEFT JOIN help_state h ON h.owner = ?1 AND h.question_id = ?2`,
    ).bind(owner, questionId).first<StateRow>(),
  ]);
  const all: HintRung[] = rungs.results.map((r) => ({ rung: r.rung, kind: r.kind, textMd: r.text_md }));
  const seen = state?.rungs_seen ?? 0;
  const attempted = !!state && (state.attempted_at !== null || state.attempts > 0);
  const ladderDone = all.length > 0 && seen >= all.length;
  return {
    rungTotal: all.length,
    rungs: all.filter((r) => r.rung <= seen),
    solutionUnlocked: attempted || ladderDone,
    unlockedBy: attempted ? 'attempt' : ladderDone ? 'ladder' : null,
  };
}

/**
 * Opens rung `rung` for this caller. Refuses anything but the next rung in order: one conditional upsert,
 * so two taps at once cannot skip a rung either. Returns false when the rung is out of order.
 */
export async function openRung(env: Env, owner: string, questionId: string, rung: number, now: number): Promise<boolean> {
  const r = await env.DB.prepare(
    `INSERT INTO help_state (owner, question_id, rungs_seen, updated_at)
       SELECT ?1, ?2, ?3, ?4 WHERE ?3 = 1 AND EXISTS (SELECT 1 FROM hint_rung WHERE question_id = ?2 AND rung = ?3)
     ON CONFLICT (owner, question_id) DO UPDATE SET rungs_seen = excluded.rungs_seen, updated_at = excluded.updated_at
       WHERE help_state.rungs_seen = excluded.rungs_seen - 1`,
  ).bind(owner, questionId, rung, now).run();
  if (r.meta.changes > 0) return true;
  if (rung === 1) return false;
  // Rungs 2 and 3 need an existing row at rung - 1.
  const u = await env.DB.prepare(
    `UPDATE help_state SET rungs_seen = ?3, updated_at = ?4
      WHERE owner = ?1 AND question_id = ?2 AND rungs_seen = ?3 - 1
        AND EXISTS (SELECT 1 FROM hint_rung WHERE question_id = ?2 AND rung = ?3)`,
  ).bind(owner, questionId, rung, now).run();
  return u.meta.changes > 0;
}

/** The student says they solved it on paper: that counts as an attempt and unlocks the solution. */
export async function markAttempted(env: Env, owner: string, questionId: string, now: number) {
  await env.DB.prepare(
    `INSERT INTO help_state (owner, question_id, rungs_seen, attempted_at, updated_at) VALUES (?1, ?2, 0, ?3, ?3)
     ON CONFLICT (owner, question_id) DO UPDATE SET attempted_at = COALESCE(help_state.attempted_at, ?3), updated_at = ?3`,
  ).bind(owner, questionId, now).run();
}

/** Every step's stored mistakes, grouped by step order. */
export async function loadMistakes(env: Env, questionId: string): Promise<Map<number, StepMistake[]>> {
  const { results } = await env.DB.prepare('SELECT step_ord, mistake_md, why_md FROM step_mistake WHERE question_id = ?1 ORDER BY step_ord, sort')
    .bind(questionId)
    .all<{ step_ord: number; mistake_md: string; why_md: string }>();
  const out = new Map<number, StepMistake[]>();
  for (const r of results) out.set(r.step_ord, [...(out.get(r.step_ord) ?? []), { mistakeMd: r.mistake_md, whyMd: r.why_md }]);
  return out;
}

/**
 * The question as this caller may see it: the worked solution, the legacy hint and the mistake notes
 * only once unlocked. `loadQuestion` (full solution) stays the server-side source for marking.
 */
export async function forCaller(env: Env, q: QuestionDetail, help: HelpState): Promise<QuestionDetail> {
  if (!help.solutionUnlocked) return { ...q, hintMd: null, steps: [], stepCount: q.steps.length, help };
  const mistakes = await loadMistakes(env, q.id);
  const steps: SolutionStep[] = q.steps.map((s) => ({ ...s, mistakes: mistakes.get(s.order) ?? [] }));
  return { ...q, steps, stepCount: steps.length, help };
}
