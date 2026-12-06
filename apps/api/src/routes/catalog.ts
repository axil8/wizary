// The subject catalogue for the landing page and the welcome flow: every exam subject with how many
// approved, published and sample questions it has. Counts only, no question text, no model call.
import { Hono } from 'hono';
import type { CatalogEntry, CatalogResponse } from '@wizary/shared';
import type { AppEnv } from '../app';
import { loadExamSubjects, loadGrades } from '../lib/bank';
import { PUBLIC_WHERE } from './public';

export const catalog = new Hono<AppEnv>();

/** Approved and released: what a student may use once samples are switched off. */
const APPROVED = `q.status = 'approved' AND NOT EXISTS (SELECT 1 FROM pipeline_item pi WHERE pi.question_id = q.id AND pi.released_at IS NULL)`;

catalog.get('/catalog', async (c) => {
  const db = c.env.DB;
  const showSamples = c.env.SHOW_SAMPLES === '1';
  const [grades, exams, counts] = await Promise.all([
    loadGrades(db),
    loadExamSubjects(db),
    db
      .prepare(
        `SELECT t.exam_subject_id AS e,
                SUM(CASE WHEN ${APPROVED} THEN 1 ELSE 0 END) AS approved,
                SUM(CASE WHEN ${PUBLIC_WHERE} THEN 1 ELSE 0 END) AS published,
                SUM(CASE WHEN q.status = 'draft-sample' THEN 1 ELSE 0 END) AS samples
           FROM question q JOIN topic t ON t.id = q.topic_id JOIN exam_subject e ON e.id = t.exam_subject_id LEFT JOIN paper p ON p.id = q.paper_id
          GROUP BY t.exam_subject_id`,
      )
      .all<{ e: string; approved: number; published: number; samples: number }>(),
  ]);
  const by = new Map(counts.results.map((r) => [r.e, r]));
  const subjects: CatalogEntry[] = exams.map((e) => {
    const n = by.get(e.id);
    return { ...e, approved: n?.approved ?? 0, published: n?.published ?? 0, samples: showSamples ? (n?.samples ?? 0) : 0 };
  });
  c.header('Cache-Control', 'public, max-age=300');
  return c.json({ grades, subjects } satisfies CatalogResponse);
});
