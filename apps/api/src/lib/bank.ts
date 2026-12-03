import type { Env } from '../env';
import type { QuestionDetail, QuestionSummary, SolutionStep, Topic } from '@wizary/shared';

/** SQL predicate for what a student may see. Drafts and rejected items are never served. */
export function visibleWhere(env: Env, alias = 'q'): string {
  return env.SHOW_SAMPLES === '1'
    ? `${alias}.status IN ('approved', 'draft-sample')`
    : `${alias}.status = 'approved'`;
}

export interface QuestionRow {
  id: string;
  topic_id: string;
  text_md: string;
  hint_md: string | null;
  marks: number;
  difficulty: 1 | 2 | 3;
  status: QuestionSummary['status'];
  source_kind: QuestionSummary['sourceKind'];
  source_note: string | null;
  year: number | null;
  round: 1 | 2 | null;
  source_url: string | null;
}

export const QUESTION_SELECT = `SELECT q.id, q.topic_id, q.text_md, q.hint_md, q.marks, q.difficulty, q.status, q.source_kind,
  q.source_note, p.year, p.round, p.source_url
  FROM question q LEFT JOIN paper p ON p.id = q.paper_id`;

export function toSummary(r: QuestionRow): QuestionSummary {
  return {
    id: r.id,
    topicId: r.topic_id,
    textMd: r.text_md,
    marks: r.marks,
    difficulty: r.difficulty,
    status: r.status,
    sourceKind: r.source_kind,
    year: r.year,
    round: r.round,
  };
}

export async function loadTopics(db: D1Database): Promise<Topic[]> {
  const { results } = await db
    .prepare('SELECT id, chapter_no, chapter_name, name, sort FROM topic ORDER BY chapter_no, sort')
    .all<{ id: string; chapter_no: number; chapter_name: string; name: string; sort: number }>();
  return results.map((t) => ({ id: t.id, chapterNo: t.chapter_no, chapterName: t.chapter_name, name: t.name, sort: t.sort }));
}

export async function loadQuestion(env: Env, id: string): Promise<QuestionDetail | null> {
  const row = await env.DB.prepare(`${QUESTION_SELECT} WHERE q.id = ?1 AND ${visibleWhere(env)}`).bind(id).first<QuestionRow>();
  if (!row) return null;
  const { results } = await env.DB.prepare('SELECT ord, text_md, marks FROM solution_step WHERE question_id = ?1 ORDER BY ord')
    .bind(id)
    .all<{ ord: number; text_md: string; marks: number }>();
  const steps: SolutionStep[] = results.map((s) => ({ order: s.ord, textMd: s.text_md, marks: s.marks }));
  return { ...toSummary(row), hintMd: row.hint_md, steps, sourceNote: row.source_note, sourceUrl: row.source_url };
}
