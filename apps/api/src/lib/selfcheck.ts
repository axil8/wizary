// Loads what the free self-check marks against: the full solution with check keys, key points and choices.
// Used by the one-question self-check (routes/check.ts) and by a handed-in weekly paper (routes/paper.ts).
import { isCheckable, parseChoice, parseStepKey, type Markable, type MarkableStep } from '@wizary/shared';
import type { Env } from '../env';
import { loadQuestion } from './bank';

export async function loadMarkable(env: Env, id: string): Promise<Markable | null> {
  const q = await loadQuestion(env, id);
  if (!q) return null;
  const [rows, choiceRow] = await Promise.all([
    env.DB.prepare('SELECT ord, check_json, accept_md FROM solution_step WHERE question_id = ?1').bind(id).all<{ ord: number; check_json: string | null; accept_md: string | null }>(),
    env.DB.prepare('SELECT choice_json FROM question WHERE id = ?1').bind(id).first<{ choice_json: string | null }>(),
  ]);
  const extra = new Map(rows.results.map((r) => [r.ord, r]));
  const steps: MarkableStep[] = q.steps.map((s) => {
    const key = parseStepKey(extra.get(s.order)?.check_json);
    return { order: s.order, marks: s.marks, textMd: s.textMd, acceptMd: extra.get(s.order)?.accept_md ?? null, key: isCheckable(key) ? key : null };
  });
  const choice = parseChoice(choiceRow?.choice_json);
  const mode: Markable['mode'] = choice ? 'choice' : q.markingKind === 'steps' ? 'steps' : 'short';
  return { id: q.id, textMd: q.textMd, marks: q.marks, sourceKind: q.sourceKind, mode, steps, choice };
}
