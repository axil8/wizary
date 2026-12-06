import type { Env } from '../env';
import { isGradeNumber } from '@wizary/shared';
import type { Band, Branch, Entitlement, GradeInfo, GradeLevel, ExamSubject, MarkingKind, QuestionDetail, QuestionSummary, Round, SolutionStep, Stage, Topic } from '@wizary/shared';

/**
 * SQL predicate for what a student may see. Drafts and rejected items are never served, and neither is
 * anything loaded from the content pipeline until Zaid has approved it (pipeline_item.released_at, Z4).
 */
export function visibleWhere(env: Env, alias = 'q'): string {
  const status = env.SHOW_SAMPLES === '1'
    ? `${alias}.status IN ('approved', 'draft-sample')`
    : `${alias}.status = 'approved'`;
  return `(${status} AND NOT EXISTS (SELECT 1 FROM pipeline_item pi WHERE pi.question_id = ${alias}.id AND pi.released_at IS NULL)
    AND EXISTS (SELECT 1 FROM topic vt JOIN exam_subject ve ON ve.id = vt.exam_subject_id WHERE vt.id = ${alias}.topic_id AND ${examOpenWhere('ve')}))`;
}

/**
 * SQL predicate on an exam_subject alias: the subject's own switch (exam_subject.live) is on and so is its
 * grade's (grade.live, Z23; it replaced the feature_switch 'stage:<n>' rows of ZF). A switched-off subject or
 * grade disappears from the bank, topics, map, practice, the public pages and the passes on sale.
 */
export function examOpenWhere(alias = 'e'): string {
  return `(${alias}.live = 1 AND EXISTS (SELECT 1 FROM grade gr WHERE gr.stage = ${alias}.stage AND gr.live = 1))`;
}

export interface QuestionRow {
  id: string;
  topic_id: string;
  exam_subject_id: string;
  chapter_no: number;
  stage: Stage;
  branch: Branch;
  subject: string;
  marking_kind: MarkingKind;
  text_md: string;
  hint_md: string | null;
  marks: number;
  difficulty: 1 | 2 | 3;
  status: QuestionSummary['status'];
  source_kind: QuestionSummary['sourceKind'];
  source_note: string | null;
  year: number | null;
  round: Round | null;
  source_url: string | null;
}

/** Every question query starts here: aliases q (question), t (topic), e (exam_subject), p (paper, may be NULL). */
export const QUESTION_SELECT = `SELECT q.id, q.topic_id, t.exam_subject_id, t.chapter_no, e.stage, e.branch, e.subject, e.marking_kind,
  q.text_md, q.hint_md, q.marks, q.difficulty, q.status, q.source_kind, q.source_note, p.year, p.round, p.source_url
  FROM question q JOIN topic t ON t.id = q.topic_id JOIN exam_subject e ON e.id = t.exam_subject_id
  LEFT JOIN paper p ON p.id = q.paper_id`;

export function toSummary(r: QuestionRow): QuestionSummary {
  return {
    id: r.id,
    topicId: r.topic_id,
    examSubjectId: r.exam_subject_id,
    stage: r.stage,
    branch: r.branch,
    subject: r.subject,
    textMd: r.text_md,
    marks: r.marks,
    difficulty: r.difficulty,
    status: r.status,
    sourceKind: r.source_kind,
    year: r.year,
    round: r.round,
  };
}

/** Filter on the exam dimension. Every field is optional; an unknown value simply matches nothing. */
export interface ExamFilter {
  stage?: Stage;
  branch?: Branch;
  subject?: string;
  examSubjectId?: string;
}

const BRANCHES = new Set(['general', 'scientific', 'literary']);

/** Reads ?stage, ?branch, ?subject and ?exam from a query string; refuses malformed values. */
export function parseExamFilter(get: (k: string) => string | undefined): ExamFilter | null {
  const f: ExamFilter = {};
  const stage = get('stage');
  const branch = get('branch');
  const subject = get('subject');
  const exam = get('exam');
  if (stage !== undefined) {
    const n = Number(stage);
    if (!isGradeNumber(n)) return null;
    f.stage = n as Stage;
  }
  if (branch !== undefined) {
    if (!BRANCHES.has(branch)) return null;
    f.branch = branch as Branch;
  }
  if (subject !== undefined) {
    if (!/^[a-z]{2,20}$/.test(subject)) return null;
    f.subject = subject;
  }
  if (exam !== undefined) {
    if (!/^[a-z0-9-]{2,40}$/.test(exam)) return null;
    f.examSubjectId = exam;
  }
  return f;
}

/** Appends the filter's predicates on alias `e` (exam_subject) to `where`, binding into `args`. */
export function applyExamFilter(f: ExamFilter, where: string[], args: (string | number)[], alias = 'e') {
  if (f.stage !== undefined) { args.push(f.stage); where.push(`${alias}.stage = ?${args.length}`); }
  if (f.branch !== undefined) { args.push(f.branch); where.push(`${alias}.branch = ?${args.length}`); }
  if (f.subject !== undefined) { args.push(f.subject); where.push(`${alias}.subject = ?${args.length}`); }
  if (f.examSubjectId !== undefined) { args.push(f.examSubjectId); where.push(`${alias}.id = ?${args.length}`); }
}

/** Every school year (Z23), on or off, in the welcome flow's order. */
export async function loadGrades(db: D1Database): Promise<GradeInfo[]> {
  const { results } = await db
    .prepare('SELECT stage, level, branches, ministerial, band, live, sort FROM grade ORDER BY sort, stage DESC')
    .all<{ stage: number; level: GradeLevel; branches: string; ministerial: number; band: Band; live: number; sort: number }>();
  return results.map((g) => ({
    stage: g.stage, level: g.level, branches: JSON.parse(g.branches) as Branch[], ministerial: g.ministerial === 1,
    band: g.band, live: g.live === 1, sort: g.sort,
  }));
}

export async function loadExamSubjects(db: D1Database): Promise<ExamSubject[]> {
  const { results } = await db
    .prepare(`SELECT id, stage, branch, subject, name_ar, marking_kind, ${examOpenWhere('exam_subject')} AS live, sort FROM exam_subject ORDER BY stage DESC, branch DESC, sort`)
    .all<{ id: string; stage: Stage; branch: Branch; subject: string; name_ar: string; marking_kind: MarkingKind; live: number; sort: number }>();
  return results.map((e) => ({ id: e.id, stage: e.stage, branch: e.branch, subject: e.subject, nameAr: e.name_ar, markingKind: e.marking_kind, live: e.live === 1, sort: e.sort }));
}

export async function loadTopics(db: D1Database, filter: ExamFilter = {}): Promise<Topic[]> {
  const where: string[] = [examOpenWhere('e')];
  const args: (string | number)[] = [];
  applyExamFilter(filter, where, args);
  const { results } = await db
    .prepare(
      `SELECT t.id, t.exam_subject_id, t.chapter_no, t.chapter_name, t.name, t.sort
         FROM topic t JOIN exam_subject e ON e.id = t.exam_subject_id
        WHERE ${where.join(' AND ')}
        ORDER BY e.stage DESC, e.branch DESC, e.sort, t.chapter_no, t.sort`,
    )
    .bind(...args)
    .all<{ id: string; exam_subject_id: string; chapter_no: number; chapter_name: string; name: string; sort: number }>();
  return results.map((t) => ({ id: t.id, examSubjectId: t.exam_subject_id, chapterNo: t.chapter_no, chapterName: t.chapter_name, name: t.name, sort: t.sort }));
}

/** True when this entitlement list covers the exam subject (one-subject grant or the whole stage and branch). */
export function covers(ents: Entitlement[], exam: { id: string; stage: Stage; branch: Branch }): boolean {
  return ents.some((g) => g.stage === exam.stage && g.branch === exam.branch && (g.examSubjectId === null || g.examSubjectId === exam.id));
}

export async function loadQuestion(env: Env, id: string): Promise<QuestionDetail | null> {
  const row = await env.DB.prepare(`${QUESTION_SELECT} WHERE q.id = ?1 AND ${visibleWhere(env)}`).bind(id).first<QuestionRow>();
  if (!row) return null;
  const { results } = await env.DB.prepare('SELECT ord, text_md, marks FROM solution_step WHERE question_id = ?1 ORDER BY ord')
    .bind(id)
    .all<{ ord: number; text_md: string; marks: number }>();
  const steps: SolutionStep[] = results.map((s) => ({ order: s.ord, textMd: s.text_md, marks: s.marks }));
  return { ...toSummary(row), hintMd: row.hint_md, steps, sourceNote: row.source_note, sourceUrl: row.source_url, markingKind: row.marking_kind };
}
