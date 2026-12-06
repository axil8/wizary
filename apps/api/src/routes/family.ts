// The family card (Z21, module `family`). The student makes a share link; a parent opens it with no account
// and sees the week's effort. Stored attempts and SQL only: no model call, nothing about the parent is kept.
import { Hono, type Context } from 'hono';
import { vValidator } from '@hono/valibot-validator';
import * as v from 'valibot';
import {
  FAMILY_DAYS, FAMILY_REVIEW_SIZE, FAMILY_REVIEW_STAGES, baghdadDate, baghdadDayStart, parseChoice,
  type FamilyCard, type FamilyLinkCreated, type FamilyLinkStatus, type FamilyReviewQuestion,
} from '@wizary/shared';
import type { AppEnv } from '../app';
import { getCaller, ipHash } from '../lib/caller';
import { randomToken, sha256Hex } from '../lib/crypto';
import { DAY_MS, fail } from '../lib/http';
import { examOpenWhere, visibleWhere } from '../lib/bank';
import { REVIEW_DAYS, NOT_VARIANT } from '../lib/practice';
import { bump, windowStart } from '../lib/ratelimit';

export const family = new Hono<AppEnv>();

/** Card views per IP per hour. Links are 32 random bytes, so this is only a brake on scripted guessing. */
const VIEWS_PER_HOUR = 120;
const TOKEN_RE = /^[A-Za-z0-9_-]{40,64}$/;

// ---------- The student's side: make, see and stop the link ----------

family.get('/family/link', async (c) => {
  const caller = await getCaller(c);
  const row = await c.env.DB.prepare('SELECT created_at, last_viewed_at FROM family_link WHERE owner = ?1 AND revoked_at IS NULL')
    .bind(caller.owner)
    .first<{ created_at: number; last_viewed_at: number | null }>();
  const body: FamilyLinkStatus = { link: row ? { createdAt: row.created_at, lastViewedAt: row.last_viewed_at } : null };
  return c.json(body);
});

/** Makes a new link. Any older link of this student stops working. The token is returned once and stored hashed. */
family.post('/family/link', async (c) => {
  const now = c.get('now');
  const caller = await getCaller(c);
  const token = randomToken();
  await c.env.DB.batch([
    c.env.DB.prepare('UPDATE family_link SET revoked_at = ?2 WHERE owner = ?1 AND revoked_at IS NULL').bind(caller.owner, now),
    c.env.DB.prepare('INSERT INTO family_link (token_hash, owner, created_at) VALUES (?1, ?2, ?3)').bind(await sha256Hex(token), caller.owner, now),
  ]);
  const body: FamilyLinkCreated = { token, createdAt: now };
  return c.json(body);
});

family.delete('/family/link', async (c) => {
  const caller = await getCaller(c);
  await c.env.DB.prepare('UPDATE family_link SET revoked_at = ?2 WHERE owner = ?1 AND revoked_at IS NULL').bind(caller.owner, c.get('now')).run();
  return c.json({ ok: true });
});

// ---------- The parent's side: open the card with the link ----------

/** The student behind a live link, or a 404. Counts the view against the caller's IP. */
async function ownerOf(c: Context<AppEnv>, token: string): Promise<string> {
  const now = c.get('now');
  if (!TOKEN_RE.test(token)) fail(404, 'link_not_found');
  const n = await bump(c.env.DB, `family:${await ipHash(c)}`, windowStart(now, 3600));
  if (n > VIEWS_PER_HOUR) fail(429, 'rate_limited');
  const hash = await sha256Hex(token);
  const row = await c.env.DB.prepare('SELECT owner, last_viewed_at FROM family_link WHERE token_hash = ?1 AND revoked_at IS NULL')
    .bind(hash)
    .first<{ owner: string; last_viewed_at: number | null }>();
  if (!row) fail(404, 'link_not_found');
  // The student sees when the card was last opened; touch it at most once an hour to save writes.
  if (!row.last_viewed_at || row.last_viewed_at < now - 3_600_000) {
    await c.env.DB.prepare('UPDATE family_link SET last_viewed_at = ?2 WHERE token_hash = ?1').bind(hash, now).run();
  }
  return row.owner;
}

/** The student's main year: where most of their marked work is. */
async function mainExam(db: D1Database, owner: string) {
  return db.prepare(
    `SELECT e.stage, e.branch FROM attempt a JOIN question q ON q.id = a.question_id JOIN topic t ON t.id = q.topic_id
       JOIN exam_subject e ON e.id = t.exam_subject_id
      WHERE a.owner = ?1 GROUP BY e.stage, e.branch ORDER BY COUNT(*) DESC, MAX(a.id) DESC LIMIT 1`,
  ).bind(owner).first<{ stage: 6 | 9 | 12; branch: 'general' | 'scientific' | 'literary' }>();
}

family.get('/family/card/:token', async (c) => {
  const now = c.get('now');
  const owner = await ownerOf(c, c.req.param('token'));
  const db = c.env.DB;
  const start = baghdadDayStart(now) - (FAMILY_DAYS - 1) * DAY_MS;

  const [main, week, fixed, last] = await Promise.all([
    mainExam(db, owner),
    db.prepare(
      `SELECT a.question_id, a.created_at, e.id AS exam, e.name_ar FROM attempt a JOIN question q ON q.id = a.question_id
         JOIN topic t ON t.id = q.topic_id JOIN exam_subject e ON e.id = t.exam_subject_id
        WHERE a.owner = ?1 AND a.created_at >= ?2 AND a.created_at <= ?3 AND ${examOpenWhere('e')}
        ORDER BY e.sort, e.id`,
    ).bind(owner, start, now).all<{ question_id: string; created_at: number; exam: string; name_ar: string }>(),
    // Fixed this week: full marks this week on a question that had lost marks at an earlier attempt.
    db.prepare(
      `SELECT a.question_id, MAX(a.created_at) AS at FROM attempt a
        WHERE a.owner = ?1 AND a.created_at >= ?2 AND a.created_at <= ?3 AND a.score = a.max
          AND EXISTS (SELECT 1 FROM attempt b WHERE b.owner = a.owner AND b.question_id = a.question_id AND b.id < a.id AND b.score < b.max)
        GROUP BY a.question_id ORDER BY at DESC`,
    ).bind(owner, start, now).all<{ question_id: string; at: number }>(),
    db.prepare('SELECT MAX(created_at) AS at FROM attempt WHERE owner = ?1').bind(owner).first<{ at: number | null }>(),
  ]);

  const days = Array.from({ length: FAMILY_DAYS }, (_, i) => ({ date: baghdadDate(start + i * DAY_MS), questions: 0 }));
  const touched = new Map<string, string>();
  const questions = new Set<string>();
  for (const r of week.results) {
    const i = Math.floor((r.created_at - start) / DAY_MS);
    if (days[i]) days[i]!.questions++;
    touched.set(r.exam, r.name_ar);
    questions.add(r.question_id);
  }

  // Subjects of the student's year that have questions to practise but were not opened this week.
  let untouched: FamilyCard['untouched'] = [];
  if (main) {
    const { results } = await db.prepare(
      `SELECT e.id, e.name_ar,
              (SELECT MAX(a.created_at) FROM attempt a JOIN question q2 ON q2.id = a.question_id JOIN topic t2 ON t2.id = q2.topic_id
                WHERE a.owner = ?1 AND t2.exam_subject_id = e.id) AS last_at
         FROM exam_subject e
        WHERE e.stage = ?2 AND e.branch = ?3 AND ${examOpenWhere('e')}
          AND EXISTS (SELECT 1 FROM question q JOIN topic t ON t.id = q.topic_id WHERE t.exam_subject_id = e.id AND ${visibleWhere(c.env)})
        ORDER BY e.sort`,
    ).bind(owner, main.stage, main.branch).all<{ id: string; name_ar: string; last_at: number | null }>();
    untouched = results
      .filter((r) => !touched.has(r.id))
      .map((r) => ({ examSubjectId: r.id, nameAr: r.name_ar, daysSince: r.last_at === null ? null : Math.floor((now - r.last_at) / DAY_MS) }));
  }

  // Tonight's question: the latest one fixed this week, else the newest still in the notebook.
  const NIGHT_SELECT = `SELECT q.id, q.text_md, e.name_ar, t.chapter_name FROM question q JOIN topic t ON t.id = q.topic_id
    JOIN exam_subject e ON e.id = t.exam_subject_id WHERE q.id = ?1 AND ${visibleWhere(c.env)}`;
  type NightRow = { id: string; text_md: string; name_ar: string; chapter_name: string };
  let night: FamilyCard['night'] = null;
  for (const f of fixed.results) {
    const q = await db.prepare(NIGHT_SELECT).bind(f.question_id).first<NightRow>();
    if (q) { night = { questionId: q.id, subjectAr: q.name_ar, chapterName: q.chapter_name, textMd: q.text_md, kind: 'fixed' }; break; }
  }
  if (!night) {
    const q = await db.prepare(
      `SELECT q.id, q.text_md, e.name_ar, t.chapter_name FROM review_card r JOIN question q ON q.id = r.question_id
         JOIN topic t ON t.id = q.topic_id JOIN exam_subject e ON e.id = t.exam_subject_id
        WHERE r.owner = ?1 AND ${visibleWhere(c.env)} ORDER BY r.updated_at DESC LIMIT 1`,
    ).bind(owner).first<NightRow>();
    if (q) night = { questionId: q.id, subjectAr: q.name_ar, chapterName: q.chapter_name, textMd: q.text_md, kind: 'open' };
  }

  const body: FamilyCard = {
    stage: main?.stage ?? null,
    branch: main?.branch ?? null,
    from: days[0]!.date,
    to: days[FAMILY_DAYS - 1]!.date,
    days,
    daysActive: days.filter((d) => d.questions > 0).length,
    questions: questions.size,
    fixed: fixed.results.length,
    touched: [...touched].map(([examSubjectId, nameAr]) => ({ examSubjectId, nameAr })),
    untouched,
    night,
    lastActiveAt: last?.at ?? null,
    reviewTogether: !!main && (FAMILY_REVIEW_STAGES as readonly number[]).includes(main.stage),
  };
  return c.json(body);
});

/**
 * "Review together" for younger students: a parent reads 5 questions aloud and sees the answer. Questions
 * from the notebook that are due come first, then ones not tried yet. Nothing is marked: the parent only
 * sends back the ones to look at again, which go into the notebook (POST .../later).
 */
family.get('/family/review/:token', async (c) => {
  const now = c.get('now');
  const owner = await ownerOf(c, c.req.param('token'));
  const db = c.env.DB;
  const main = await mainExam(db, owner);
  if (!main || !(FAMILY_REVIEW_STAGES as readonly number[]).includes(main.stage)) return c.json({ questions: [] });
  const base = `SELECT q.id, q.text_md, q.status, q.choice_json, e.name_ar,
      (SELECT s.text_md FROM solution_step s WHERE s.question_id = q.id ORDER BY s.ord DESC LIMIT 1) AS last_step
    FROM question q JOIN topic t ON t.id = q.topic_id JOIN exam_subject e ON e.id = t.exam_subject_id`;
  const where = `e.stage = ?2 AND e.branch = ?3 AND ${visibleWhere(c.env)} AND ${NOT_VARIANT()}`;
  type Row = { id: string; text_md: string; status: string; choice_json: string | null; name_ar: string; last_step: string | null };
  // The daily seed rotates the new questions, so tomorrow's session is not today's.
  const seed = Math.floor((now + 3 * 3_600_000) / DAY_MS);
  const [due, fresh] = await Promise.all([
    db.prepare(`${base} JOIN review_card r ON r.question_id = q.id AND r.owner = ?1 WHERE ${where} AND r.due_at <= ?4 ORDER BY r.due_at LIMIT ?5`)
      .bind(owner, main.stage, main.branch, now, FAMILY_REVIEW_SIZE).all<Row>(),
    db.prepare(
      `${base} WHERE ${where} AND NOT EXISTS (SELECT 1 FROM attempt a WHERE a.owner = ?1 AND a.question_id = q.id)
         AND NOT EXISTS (SELECT 1 FROM review_card r WHERE r.owner = ?1 AND r.question_id = q.id)
       ORDER BY q.difficulty, (unicode(substr(q.id, -1)) + ?4) % 7, q.id LIMIT ?5`,
    ).bind(owner, main.stage, main.branch, seed, FAMILY_REVIEW_SIZE * 2).all<Row>(),
  ]);
  const seen = new Set<string>();
  const questions: FamilyReviewQuestion[] = [];
  for (const r of [...due.results, ...fresh.results]) {
    if (seen.has(r.id) || questions.length >= FAMILY_REVIEW_SIZE) continue;
    const choice = parseChoice(r.choice_json);
    const answerMd = choice ? choice.options[choice.correct]! : r.last_step;
    if (!answerMd) continue;
    seen.add(r.id);
    questions.push({ questionId: r.id, subjectAr: r.name_ar, textMd: r.text_md, answerMd, isSample: r.status === 'draft-sample' });
  }
  return c.json({ questions });
});

const LaterSchema = v.object({ questionId: v.pipe(v.string(), v.minLength(1), v.maxLength(64)) });

/** A question the child did not know: into the notebook (box 1, back in 3 days). No attempt and no mark is stored. */
family.post('/family/review/:token/later', vValidator('json', LaterSchema, (r) => { if (!r.success) fail(400, 'bad_request'); }), async (c) => {
  const now = c.get('now');
  const owner = await ownerOf(c, c.req.param('token'));
  const { questionId } = c.req.valid('json');
  const q = await c.env.DB.prepare(`SELECT q.id FROM question q WHERE q.id = ?1 AND ${visibleWhere(c.env)}`).bind(questionId).first();
  if (!q) fail(404, 'question_not_found');
  await c.env.DB.prepare(
    `INSERT INTO review_card (owner, question_id, box, due_at, lapses, updated_at) VALUES (?1, ?2, 1, ?3, 0, ?4)
     ON CONFLICT (owner, question_id) DO UPDATE SET box = 1, due_at = ?3, updated_at = ?4`,
  ).bind(owner, questionId, now + REVIEW_DAYS[0] * DAY_MS, now).run();
  return c.json({ ok: true });
});
