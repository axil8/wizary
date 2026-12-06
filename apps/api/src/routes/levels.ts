// Earned levels per topic (Z28, module `levels`, off by default): the skill map of the Socratic method.
// Levels come only from marked work (attempt rows) and whether hints were opened first; the rule itself is
// packages/shared/src/levels.ts. A strong topic left alone for a week brings one question back, unannounced.
import { Hono } from 'hono';
import { TOPIC_LEVEL_AR, dueForCheck, topicLevel, type LevelAttempt, type TopicLevel } from '@wizary/shared';
import type { AppEnv } from '../app';
import { getCaller } from '../lib/caller';
import { fail } from '../lib/http';
import { QUESTION_SELECT, applyExamFilter, parseExamFilter, toSummary, visibleWhere, type QuestionRow } from '../lib/bank';

export const levels = new Hono<AppEnv>();

levels.get('/levels', async (c) => {
  const now = c.get('now');
  const caller = await getCaller(c);
  const filter = parseExamFilter((k) => c.req.query(k));
  if (!filter) fail(400, 'bad_request');
  const ew: string[] = [];
  const args: (string | number)[] = [caller.owner];
  applyExamFilter(filter, ew, args);
  const vis = [visibleWhere(c.env), ...ew].join(' AND ');
  const [topics, tries, touched] = await Promise.all([
    c.env.DB.prepare(
      `SELECT DISTINCT t.id, t.exam_subject_id AS exam, t.chapter_no AS no, t.chapter_name AS chapter, t.name, t.sort
         FROM topic t JOIN exam_subject e ON e.id = t.exam_subject_id JOIN question q ON q.topic_id = t.id AND ${vis}
        WHERE ?1 = ?1 ORDER BY e.stage DESC, e.branch DESC, e.sort, t.chapter_no, t.sort`,
    ).bind(...args).all<{ id: string; exam: string; no: number; chapter: string; name: string }>(),
    // A try is unaided when the student never opened a hint on that question; timed papers always are.
    c.env.DB.prepare(
      `SELECT q.topic_id AS topic, a.question_id AS qid, a.score, a.max, a.created_at AS at, q.difficulty,
              (a.source = 'mock' OR COALESCE(h.rungs_seen, 0) = 0) AS unaided
         FROM attempt a JOIN question q ON q.id = a.question_id JOIN topic t ON t.id = q.topic_id JOIN exam_subject e ON e.id = t.exam_subject_id
         LEFT JOIN help_state h ON h.owner = a.owner AND h.question_id = a.question_id
        WHERE a.owner = ?1 AND ${vis}`,
    ).bind(...args).all<{ topic: string; qid: string; score: number; max: number; at: number; difficulty: 1 | 2 | 3; unaided: number }>(),
    c.env.DB.prepare(
      `SELECT q.topic_id AS topic, COUNT(*) AS n FROM help_state h JOIN question q ON q.id = h.question_id
         JOIN topic t ON t.id = q.topic_id JOIN exam_subject e ON e.id = t.exam_subject_id
        WHERE h.owner = ?1 AND ${vis} GROUP BY q.topic_id`,
    ).bind(...args).all<{ topic: string; n: number }>(),
  ]);
  const byTopic = new Map<string, LevelAttempt[]>();
  for (const r of tries.results) {
    const list = byTopic.get(r.topic) ?? [];
    list.push({ questionId: r.qid, full: r.score === r.max, unaided: r.unaided === 1, difficulty: r.difficulty, at: r.at });
    byTopic.set(r.topic, list);
  }
  const touchedBy = new Map(touched.results.map((r) => [r.topic, r.n]));
  const out = topics.results.map((t) => {
    const attempts = byTopic.get(t.id) ?? [];
    const level: TopicLevel = topicLevel({ touched: touchedBy.get(t.id) ?? 0, attempts });
    const lastAt = attempts.length ? Math.max(...attempts.map((a) => a.at)) : null;
    return { topicId: t.id, examSubjectId: t.exam, chapterNo: t.no, chapterName: t.chapter, name: t.name, level, levelName: TOPIC_LEVEL_AR[level].name, next: TOPIC_LEVEL_AR[level].next, lastAt };
  });
  // The unannounced check: the strong topic left alone longest, and in it the question tried longest ago.
  const due = out.filter((t) => dueForCheck(t.level, t.lastAt, now)).sort((a, b) => (a.lastAt ?? 0) - (b.lastAt ?? 0))[0];
  let check = null;
  if (due) {
    const row = await c.env.DB.prepare(
      `${QUESTION_SELECT} WHERE q.topic_id = ?2 AND ${visibleWhere(c.env)}
        ORDER BY COALESCE((SELECT MAX(created_at) FROM attempt a WHERE a.owner = ?1 AND a.question_id = q.id), 0), q.id LIMIT 1`,
    ).bind(caller.owner, due.topicId).first<QuestionRow>();
    if (row) check = toSummary(row);
  }
  return c.json({ topics: out, check });
});
