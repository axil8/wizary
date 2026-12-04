// Attempts and the spaced-review notebook (Leitner boxes).
import type { Env } from '../env';
import { DAY_MS } from './http';

/** Days until the next review for each box (1..5). */
export const BOX_DAYS = [0, 1, 3, 7, 14, 30] as const;

export async function recordAttempt(
  env: Env,
  a: { owner: string; questionId: string; source: 'self' | 'photo' | 'mock'; score: number; max: number; perStep?: unknown; now: number },
) {
  const score = Math.max(0, Math.min(a.score, a.max));
  const stmts: D1PreparedStatement[] = [
    env.DB.prepare('INSERT INTO attempt (owner, question_id, source, score, max, per_step, created_at) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7)').bind(
      a.owner, a.questionId, a.source, score, a.max, a.perStep === undefined ? null : JSON.stringify(a.perStep), a.now,
    ),
  ];
  if (score < a.max) {
    // Lost marks: into (or back to) box 1, due tomorrow.
    stmts.push(
      env.DB.prepare(
        `INSERT INTO review_card (owner, question_id, box, due_at, lapses, updated_at) VALUES (?1, ?2, 1, ?3, 1, ?4)
         ON CONFLICT (owner, question_id) DO UPDATE SET box = 1, due_at = ?3, lapses = lapses + 1, updated_at = ?4`,
      ).bind(a.owner, a.questionId, a.now + BOX_DAYS[1] * DAY_MS, a.now),
    );
  } else {
    // Full marks on a card in the notebook: move it up a box; past box 5 it leaves the notebook.
    stmts.push(
      env.DB.prepare('DELETE FROM review_card WHERE owner = ?1 AND question_id = ?2 AND box >= 5').bind(a.owner, a.questionId),
      env.DB.prepare(
        `UPDATE review_card SET box = box + 1, updated_at = ?3,
           due_at = ?3 + (CASE box + 1 WHEN 2 THEN ${BOX_DAYS[2]} WHEN 3 THEN ${BOX_DAYS[3]} WHEN 4 THEN ${BOX_DAYS[4]} ELSE ${BOX_DAYS[5]} END) * ${DAY_MS}
         WHERE owner = ?1 AND question_id = ?2`,
      ).bind(a.owner, a.questionId, a.now),
    );
  }
  await env.DB.batch(stmts);
  return score;
}
