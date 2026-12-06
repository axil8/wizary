// Exam history (Z16): which topic came in which year and round, per exam subject, with dates and sources.
// Built on request from approved past-paper questions only, with the same strict rule as the public pages
// (PUBLIC_WHERE): samples, drafts, rejected items and pipeline items Zaid has not released never count,
// whatever SHOW_SAMPLES says. A switched-off subject or stage is not listed. No model call.
import { Hono } from 'hono';
import type { AppEnv } from '../app';
import {
  byNewest,
  type Branch,
  type HistoryAppearance,
  type HistoryChapter,
  type HistoryDetail,
  type HistoryIndexEntry,
  type HistoryPaper,
  type Round,
  type Stage,
} from '@wizary/shared';
import { examOpenWhere } from '../lib/bank';
import { fail } from '../lib/http';
import { PUBLIC_WHERE } from './public';

export const history = new Hono<AppEnv>();

const FROM = `FROM question q JOIN topic t ON t.id = q.topic_id JOIN exam_subject e ON e.id = t.exam_subject_id
  JOIN paper p ON p.id = q.paper_id`;

// Every open subject, with or without papers: a subject with none shows its own empty state.
history.get('/history', async (c) => {
  const { results } = await c.env.DB.prepare(
    `SELECT e.id, e.stage, e.branch, e.name_ar,
            COUNT(DISTINCT h.paper_id) AS papers, COUNT(h.id) AS questions, MIN(h.year) AS first_year, MAX(h.year) AS last_year
       FROM exam_subject e
       LEFT JOIN (SELECT q.id, q.paper_id, p.year, e.id AS exam_id ${FROM} WHERE ${PUBLIC_WHERE}) h ON h.exam_id = e.id
      WHERE ${examOpenWhere('e')}
      GROUP BY e.id ORDER BY e.stage DESC, e.branch DESC, e.sort`,
  ).all<{ id: string; stage: Stage; branch: Branch; name_ar: string; papers: number; questions: number; first_year: number | null; last_year: number | null }>();
  const subjects: HistoryIndexEntry[] = results.map((r) => ({
    examSubjectId: r.id,
    stage: r.stage,
    branch: r.branch,
    nameAr: r.name_ar,
    papers: r.papers,
    questions: r.questions,
    firstYear: r.first_year,
    lastYear: r.last_year,
  }));
  return c.json({ subjects }, 200, { 'cache-control': 'no-store' });
});

history.get('/history/:exam', async (c) => {
  const exam = c.req.param('exam');
  if (!/^[a-z0-9-]{2,40}$/.test(exam)) fail(400, 'bad_request');
  const e = await c.env.DB.prepare(`SELECT e.id, e.stage, e.branch, e.name_ar FROM exam_subject e WHERE e.id = ?1 AND ${examOpenWhere('e')}`)
    .bind(exam)
    .first<{ id: string; stage: Stage; branch: Branch; name_ar: string }>();
  if (!e) fail(404, 'not_found');

  const [topicsRes, rowsRes] = await Promise.all([
    c.env.DB.prepare('SELECT id, chapter_no, chapter_name, name FROM topic WHERE exam_subject_id = ?1 ORDER BY chapter_no, sort')
      .bind(exam)
      .all<{ id: string; chapter_no: number; chapter_name: string; name: string }>(),
    c.env.DB.prepare(
      `SELECT q.id, q.number, q.marks, q.topic_id, p.id AS paper_id, p.year, p.round, p.legacy_branch, p.exam_date, p.source_url
         ${FROM} WHERE e.id = ?1 AND ${PUBLIC_WHERE}`,
    )
      .bind(exam)
      .all<{ id: string; number: string | null; marks: number; topic_id: string; paper_id: string; year: number; round: Round; legacy_branch: string | null; exam_date: string | null; source_url: string }>(),
  ]);
  const rows = rowsRes.results;

  const papers = new Map<string, HistoryPaper>();
  const byTopic = new Map<string, HistoryAppearance[]>();
  for (const r of rows) {
    const p = papers.get(r.paper_id) ?? { id: r.paper_id, year: r.year, round: r.round, legacyBranch: r.legacy_branch, examDate: r.exam_date, sourceUrl: r.source_url, questions: 0, marks: 0 };
    p.questions += 1;
    p.marks += r.marks;
    papers.set(r.paper_id, p);
    const list = byTopic.get(r.topic_id) ?? [];
    list.push({ questionId: r.id, paperId: r.paper_id, year: r.year, round: r.round, examDate: r.exam_date, number: r.number, marks: r.marks });
    byTopic.set(r.topic_id, list);
  }

  const chapters: HistoryChapter[] = [];
  for (const t of topicsRes.results) {
    let ch = chapters[chapters.length - 1];
    if (!ch || ch.no !== t.chapter_no) chapters.push((ch = { no: t.chapter_no, name: t.chapter_name, topics: [] }));
    const appearances = (byTopic.get(t.id) ?? []).sort((a, b) => byNewest(a, b) || printed(a.number) - printed(b.number));
    ch.topics.push({ topicId: t.id, name: t.name, appearances, marks: appearances.reduce((s, a) => s + a.marks, 0) });
  }

  const body: HistoryDetail = {
    exam: { id: e.id, stage: e.stage, branch: e.branch, nameAr: e.name_ar },
    papers: [...papers.values()].sort((a, b) => byNewest(a, b) || (a.legacyBranch ?? '').localeCompare(b.legacyBranch ?? '')),
    chapters,
  };
  return c.json(body, 200, { 'cache-control': 'no-store' });
});

/** The first number printed on a question («3/أ» → 3), so س3 comes before س10. */
const printed = (n: string | null) => Number(/\d+/.exec(n ?? '')?.[0] ?? 9999);
