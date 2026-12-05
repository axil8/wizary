// Attempts, the notebook of lost steps and similar questions (Z7). Stored data and SQL only: no model call.
import type { Env } from '../env';
import type { LostStep, SimilarQuestion } from '@wizary/shared';
import { DAY_MS } from './http';
import { QUESTION_SELECT, toSummary, visibleWhere, type QuestionRow } from './bank';

/**
 * The notebook's schedule. A lost step brings its question back after 3 days (box 1); solved in full it comes
 * back after 7 days (box 2), then after 14 days (box 3); solved in full once more it leaves the notebook.
 * A new slip at any box sends it back to box 1.
 */
export const REVIEW_DAYS = [3, 7, 14] as const;
export const LAST_BOX = REVIEW_DAYS.length;

/** Which steps lost marks, from a photo or typed marking's per-step verdicts ({order, awarded, max, status?}). */
export function lostFromPerStep(perStep: unknown): number[] {
  if (!Array.isArray(perStep)) return [];
  const out: number[] = [];
  for (const s of perStep) {
    if (!s || typeof s !== 'object') continue;
    const { order, awarded, max, status } = s as { order?: unknown; awarded?: unknown; max?: unknown; status?: unknown };
    // The typed check stops at the first wrong step; the steps after it were never reached, so they are not lost steps.
    if (status === 'not-reached') continue;
    if (Number.isInteger(order) && typeof awarded === 'number' && typeof max === 'number' && awarded < max) out.push(order as number);
  }
  return out;
}

export async function recordAttempt(
  env: Env,
  a: {
    owner: string; questionId: string; source: 'self' | 'photo' | 'mock'; score: number; max: number;
    perStep?: unknown; lostSteps?: number[]; now: number;
  },
) {
  const score = Math.max(0, Math.min(a.score, a.max));
  const db = env.DB;
  const stmts: D1PreparedStatement[] = [
    db.prepare('INSERT INTO attempt (owner, question_id, source, score, max, per_step, created_at) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7)').bind(
      a.owner, a.questionId, a.source, score, a.max, a.perStep === undefined ? null : JSON.stringify(a.perStep), a.now,
    ),
    // The lost steps always describe the latest marked attempt.
    db.prepare('DELETE FROM lost_step WHERE owner = ?1 AND question_id = ?2').bind(a.owner, a.questionId),
  ];
  if (score < a.max) {
    // Lost marks: into (or back to) box 1, back in 3 days.
    stmts.push(
      db.prepare(
        `INSERT INTO review_card (owner, question_id, box, due_at, lapses, updated_at) VALUES (?1, ?2, 1, ?3, 1, ?4)
         ON CONFLICT (owner, question_id) DO UPDATE SET box = 1, due_at = ?3, lapses = lapses + 1, updated_at = ?4`,
      ).bind(a.owner, a.questionId, a.now + REVIEW_DAYS[0] * DAY_MS, a.now),
    );
    const lost = [...new Set([...(a.lostSteps ?? []), ...lostFromPerStep(a.perStep)])].sort((x, y) => x - y);
    for (const ord of lost) {
      // Only steps the question really has.
      stmts.push(
        db.prepare(
          `INSERT INTO lost_step (owner, question_id, step_ord, lost_at)
             SELECT ?1, ?2, ?3, ?4 WHERE EXISTS (SELECT 1 FROM solution_step WHERE question_id = ?2 AND ord = ?3)`,
        ).bind(a.owner, a.questionId, ord, a.now),
      );
    }
  } else {
    // Full marks on a card in the notebook: up one box; past the last box it leaves the notebook.
    stmts.push(
      db.prepare('DELETE FROM review_card WHERE owner = ?1 AND question_id = ?2 AND box >= ?3').bind(a.owner, a.questionId, LAST_BOX),
      db.prepare(
        `UPDATE review_card SET box = box + 1, updated_at = ?3,
           due_at = ?3 + (CASE box + 1 WHEN 2 THEN ${REVIEW_DAYS[1]} ELSE ${REVIEW_DAYS[2]} END) * ${DAY_MS}
         WHERE owner = ?1 AND question_id = ?2`,
      ).bind(a.owner, a.questionId, a.now),
    );
  }
  await db.batch(stmts);
  return score;
}

/** SQL predicate: the question is not a generated variant (variants are offered as similar questions, not as new work). */
export const NOT_VARIANT = (alias = 'q') => `NOT EXISTS (SELECT 1 FROM question_variant qv WHERE qv.question_id = ${alias}.id)`;

/**
 * Similar questions for one question, best first: questions this caller has not tried before ones they have;
 * within that, CAS-proven variants of the same question (or its parent and siblings) before other questions
 * of the same topic; then the closest difficulty. Only visible questions, never the question itself.
 */
export async function findSimilar(env: Env, owner: string, questionId: string, limit = 3): Promise<SimilarQuestion[] | null> {
  const base = await env.DB.prepare(
    `SELECT q.id, q.topic_id, q.difficulty, COALESCE((SELECT parent_id FROM question_variant WHERE question_id = q.id), q.id) AS root
       FROM question q WHERE q.id = ?1 AND ${visibleWhere(env)}`,
  ).bind(questionId).first<{ id: string; topic_id: string; difficulty: number; root: string }>();
  if (!base) return null;
  // ?1 owner, ?2 the question, ?3 its family root (itself or its parent), ?4 its topic, ?5 its difficulty, ?6 limit.
  const select = QUESTION_SELECT.replace(
    /^SELECT /,
    `SELECT EXISTS (SELECT 1 FROM attempt a WHERE a.owner = ?1 AND a.question_id = q.id) AS tried,
            CASE WHEN q.id = ?3 OR v.parent_id = ?3 THEN 0 ELSE 1 END AS kind, `,
  );
  const { results } = await env.DB.prepare(
    `SELECT x.* FROM (
       ${select}
       LEFT JOIN question_variant v ON v.question_id = q.id
       WHERE q.id <> ?2 AND ${visibleWhere(env)} AND (q.id = ?3 OR v.parent_id = ?3 OR q.topic_id = ?4)
     ) x
     ORDER BY x.tried, x.kind, ABS(x.difficulty - ?5), x.id LIMIT ?6`,
  ).bind(owner, questionId, base.root, base.topic_id, base.difficulty, limit).all<QuestionRow & { tried: number; kind: number }>();
  return results.map((r) => ({ ...toSummary(r), reason: r.kind === 0 ? 'variant' : 'topic', tried: r.tried === 1 }));
}

/** Lost steps per question for one owner, each with the first stored "why" note on that step. */
export async function loadLostSteps(env: Env, owner: string): Promise<Map<string, LostStep[]>> {
  const { results } = await env.DB.prepare(
    `SELECT l.question_id, l.step_ord,
            (SELECT m.why_md FROM step_mistake m WHERE m.question_id = l.question_id AND m.step_ord = l.step_ord ORDER BY m.sort LIMIT 1) AS why_md
       FROM lost_step l WHERE l.owner = ?1 ORDER BY l.question_id, l.step_ord`,
  ).bind(owner).all<{ question_id: string; step_ord: number; why_md: string | null }>();
  const out = new Map<string, LostStep[]>();
  for (const r of results) out.set(r.question_id, [...(out.get(r.question_id) ?? []), { order: r.step_ord, whyMd: r.why_md }]);
  return out;
}
