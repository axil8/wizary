// The exam map: how often each topic appeared in verified past papers, by year.
// History only. Computed from approved past-paper questions in the bank, so it is reproducible.
import type { Env } from '../env';
import { applyExamFilter, examOpenWhere, loadTopics, type ExamFilter } from './bank';

/**
 * A past-paper question that counts for the map: approved, released from the content pipeline, and in an open
 * subject and grade. Alias q = question, e = exam_subject. The same rule as the public pages (routes/public.ts),
 * so the map never names a paper, year or source of something a student cannot open.
 */
export const COUNTED_PAST_PAPER = `q.status = 'approved' AND q.source_kind = 'past-paper'
  AND NOT EXISTS (SELECT 1 FROM pipeline_item pi WHERE pi.question_id = q.id AND pi.released_at IS NULL)
  AND ${examOpenWhere('e')}`;

export interface TopicHistory {
  topicId: string;
  /** year → marks of this topic in that year's papers (both rounds). */
  marksByYear: Record<number, number>;
  yearsAppeared: number;
  /** Share of all verified marks across the covered years, 0..1. */
  marksShare: number;
}

export interface MapData {
  years: number[];
  papers: { year: number; round: number; sourceUrl: string; examDate: string | null }[];
  topics: (TopicHistory & { name: string; chapterNo: number; chapterName: string; bankCount: number; own: { score: number; max: number } })[];
}

/** Marks per (topic, year) from approved past-paper questions. */
/** SQL predicates for an exam filter on alias `e`, numbered after `first` already-bound args. */
function examWhere(filter: ExamFilter, first: (string | number)[] = []): { sql: string; args: (string | number)[] } {
  const where: string[] = [];
  const args = [...first];
  applyExamFilter(filter, where, args);
  return { sql: where.map((w) => ` AND ${w}`).join(''), args };
}

/** Marks per (topic, year) from approved past-paper questions, optionally for one exam subject. */
export async function topicYearMarks(db: D1Database, filter: ExamFilter = {}): Promise<{ topic: string; year: number; marks: number }[]> {
  const ew = examWhere(filter);
  const { results } = await db
    .prepare(
      `SELECT q.topic_id AS topic, p.year AS year, SUM(q.marks) AS marks
         FROM question q JOIN paper p ON p.id = q.paper_id JOIN exam_subject e ON e.id = p.exam_subject_id
        WHERE ${COUNTED_PAST_PAPER}${ew.sql}
        GROUP BY q.topic_id, p.year`,
    )
    .bind(...ew.args)
    .all<{ topic: string; year: number; marks: number }>();
  return results;
}

export async function buildMap(env: Env, owner: string, visibleWhere: string, filter: ExamFilter = {}): Promise<MapData> {
  const ew = examWhere(filter);
  const ewOwner = examWhere(filter, [owner]);
  const [topics, rows, papersRes, bankRes, ownRes] = await Promise.all([
    loadTopics(env.DB, filter),
    topicYearMarks(env.DB, filter),
    env.DB.prepare(
      `SELECT DISTINCT p.year, p.round, p.source_url, p.exam_date FROM paper p JOIN exam_subject e ON e.id = p.exam_subject_id
        WHERE EXISTS (SELECT 1 FROM question q WHERE q.paper_id = p.id AND ${COUNTED_PAST_PAPER})${ew.sql}
        ORDER BY p.year, p.round`,
    ).bind(...ew.args).all<{ year: number; round: number; source_url: string; exam_date: string | null }>(),
    env.DB.prepare(
      `SELECT q.topic_id AS t, COUNT(*) AS n FROM question q JOIN topic t ON t.id = q.topic_id JOIN exam_subject e ON e.id = t.exam_subject_id
        WHERE ${visibleWhere} AND NOT EXISTS (SELECT 1 FROM question_variant qv WHERE qv.question_id = q.id)${ew.sql} GROUP BY q.topic_id`,
    ).bind(...ew.args).all<{ t: string; n: number }>(),
    // The student's own record: latest attempt per question, summed by topic.
    env.DB.prepare(
      `SELECT q.topic_id AS t, SUM(a.score) AS s, SUM(a.max) AS m
         FROM attempt a JOIN question q ON q.id = a.question_id JOIN topic t ON t.id = q.topic_id JOIN exam_subject e ON e.id = t.exam_subject_id
        WHERE a.owner = ?1 AND a.id = (SELECT MAX(id) FROM attempt b WHERE b.owner = a.owner AND b.question_id = a.question_id)${ewOwner.sql}
        GROUP BY q.topic_id`,
    ).bind(...ewOwner.args).all<{ t: string; s: number; m: number }>(),
  ]);
  const years = [...new Set(rows.map((r) => r.year))].sort((a, b) => a - b);
  const total = rows.reduce((a, r) => a + r.marks, 0);
  const bank = Object.fromEntries(bankRes.results.map((r) => [r.t, r.n]));
  const own = Object.fromEntries(ownRes.results.map((r) => [r.t, { score: r.s, max: r.m }]));
  return {
    years,
    papers: papersRes.results.map((p) => ({ year: p.year, round: p.round, sourceUrl: p.source_url, examDate: p.exam_date })),
    topics: topics.map((t) => {
      const mine = rows.filter((r) => r.topic === t.id);
      const marksByYear = Object.fromEntries(mine.map((r) => [r.year, r.marks]));
      const sum = mine.reduce((a, r) => a + r.marks, 0);
      return {
        topicId: t.id,
        name: t.name,
        chapterNo: t.chapterNo,
        chapterName: t.chapterName,
        marksByYear,
        yearsAppeared: mine.length,
        marksShare: total ? sum / total : 0,
        bankCount: bank[t.id] ?? 0,
        own: own[t.id] ?? { score: 0, max: 0 },
      };
    }),
  };
}

export interface BacktestRow {
  testYear: number;
  trainYears: number[];
  topK: string[];
  /** Share of the test year's marks that fall in the top-K topics ranked on earlier years only. */
  coverage: number;
}

/**
 * Backtest (PRD §9): for each year N with at least `minTrain` earlier years, rank topics by marks
 * over years < N, take the top K, and measure how much of year N's marks they cover.
 * Near-repeat detection (question-level similarity) is not implemented yet and is reported as such.
 */
export function backtest(rows: { topic: string; year: number; marks: number }[], k = 10, minTrain = 2): BacktestRow[] {
  const years = [...new Set(rows.map((r) => r.year))].sort((a, b) => a - b);
  const out: BacktestRow[] = [];
  for (const test of years) {
    const train = years.filter((y) => y < test);
    if (train.length < minTrain) continue;
    const score = new Map<string, number>();
    for (const r of rows) if (r.year < test) score.set(r.topic, (score.get(r.topic) ?? 0) + r.marks);
    const topK = [...score.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).slice(0, k).map(([t]) => t);
    const testRows = rows.filter((r) => r.year === test);
    const all = testRows.reduce((a, r) => a + r.marks, 0);
    const hit = testRows.filter((r) => topK.includes(r.topic)).reduce((a, r) => a + r.marks, 0);
    out.push({ testYear: test, trainYears: train, topK, coverage: all ? hit / all : 0 });
  }
  return out;
}

/** PRD gate: top-10 sub-topics cover ≥ 60% of the next year's marks (near-repeats ≥ 15% not yet measurable). */
export const COVERAGE_GATE = 0.6;
