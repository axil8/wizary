// The exam map: how often each topic appeared in verified past papers, by year.
// History only. Computed from approved past-paper questions in the bank, so it is reproducible.
import type { Env } from '../env';
import { loadTopics } from './bank';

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
export async function topicYearMarks(db: D1Database): Promise<{ topic: string; year: number; marks: number }[]> {
  const { results } = await db
    .prepare(
      `SELECT q.topic_id AS topic, p.year AS year, SUM(q.marks) AS marks
         FROM question q JOIN paper p ON p.id = q.paper_id
        WHERE q.status = 'approved' AND q.source_kind = 'past-paper'
        GROUP BY q.topic_id, p.year`,
    )
    .all<{ topic: string; year: number; marks: number }>();
  return results;
}

export async function buildMap(env: Env, owner: string, visibleWhere: string): Promise<MapData> {
  const [topics, rows, papersRes, bankRes, ownRes] = await Promise.all([
    loadTopics(env.DB),
    topicYearMarks(env.DB),
    env.DB.prepare(
      `SELECT DISTINCT p.year, p.round, p.source_url, p.exam_date FROM paper p
        WHERE EXISTS (SELECT 1 FROM question q WHERE q.paper_id = p.id AND q.status = 'approved')
        ORDER BY p.year, p.round`,
    ).all<{ year: number; round: number; source_url: string; exam_date: string | null }>(),
    env.DB.prepare(`SELECT q.topic_id AS t, COUNT(*) AS n FROM question q WHERE ${visibleWhere} GROUP BY q.topic_id`).all<{ t: string; n: number }>(),
    // The student's own record: latest attempt per question, summed by topic.
    env.DB.prepare(
      `SELECT q.topic_id AS t, SUM(a.score) AS s, SUM(a.max) AS m
         FROM attempt a JOIN question q ON q.id = a.question_id
        WHERE a.owner = ?1 AND a.id = (SELECT MAX(id) FROM attempt b WHERE b.owner = a.owner AND b.question_id = a.question_id)
        GROUP BY q.topic_id`,
    ).bind(owner).all<{ t: string; s: number; m: number }>(),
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
