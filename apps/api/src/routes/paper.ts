// Weekly paper and offline pack (Z13). A module behind one switch (MODULE_WEEKLY_PAPER, on unless "0").
//
// GET  /api/offline/pack?exam=<id>  one exam subject's whole visible bank, with worked solutions, check keys,
//                                   why notes and hints, so the app works in airplane mode. ETag = content hash.
// POST /api/paper/submit            a finished weekly paper: marked again here from our own keys (never trusting
//                                   the device's marks), recorded as mock attempts. A resend is harmless.
//
// The paper itself is built by buildWeeklyPaper (packages/shared/src/paper.ts) from the pack, on the device,
// so it is the same paper online and offline. Nothing here calls a model.
import { Hono } from 'hono';
import { vValidator } from '@hono/valibot-validator';
import {
  PACK_FORMAT, PaperSubmitSchema, WEEKLY_PAPER_MODULE, buildWeeklyPaper, isCheckable, markSelfCheck, paperWeek, parseChoice, parseStepKey,
  type CheckResult, type HintKind, type OfflinePack, type PackQuestion, type PaperSubmitResult, type StepMistake,
} from '@wizary/shared';
import type { AppEnv } from '../app';
import type { Env } from '../env';
import { getCaller } from '../lib/caller';
import { DAY_MS, fail } from '../lib/http';
import { NOT_VARIANT, recordAttempt } from '../lib/practice';
import { loadMarkable } from '../lib/selfcheck';
import { QUESTION_SELECT, loadExamSubjects, loadTopics, toSummary, visibleWhere, type QuestionRow } from '../lib/bank';

export const paper = new Hono<AppEnv>();

export const weeklyPaperOn = (env: Env) => env[WEEKLY_PAPER_MODULE.env] !== '0';

paper.use('*', async (c, next) => {
  if (!weeklyPaperOn(c.env)) return c.json({ error: 'not found', code: 'not_found' }, 404);
  await next();
});

const bad = (r: { success: boolean }) => {
  if (!r.success) fail(400, 'bad_request');
};

async function sha256(text: string): Promise<string> {
  const d = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return [...new Uint8Array(d)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

/** Builds one exam subject's pack, or null when it has no visible questions. */
export async function buildPack(env: Env, examId: string, now: number): Promise<OfflinePack | null> {
  const exam = (await loadExamSubjects(env.DB)).find((e) => e.id === examId);
  if (!exam) return null;
  const where = `${visibleWhere(env)} AND ${NOT_VARIANT()} AND t.exam_subject_id = ?1`;
  const db = env.DB;
  const [qs, steps, mistakes, hints, choices, topics] = await Promise.all([
    db.prepare(`${QUESTION_SELECT} WHERE ${where} ORDER BY t.chapter_no, t.sort, q.difficulty, q.id`).bind(examId).all<QuestionRow>(),
    db.prepare(`SELECT s.question_id, s.ord, s.text_md, s.marks, s.check_json, s.accept_md FROM solution_step s JOIN question q ON q.id = s.question_id JOIN topic t ON t.id = q.topic_id WHERE ${where} ORDER BY s.question_id, s.ord`)
      .bind(examId).all<{ question_id: string; ord: number; text_md: string; marks: number; check_json: string | null; accept_md: string | null }>(),
    db.prepare(`SELECT m.question_id, m.step_ord, m.mistake_md, m.why_md FROM step_mistake m JOIN question q ON q.id = m.question_id JOIN topic t ON t.id = q.topic_id WHERE ${where} ORDER BY m.question_id, m.step_ord, m.sort`)
      .bind(examId).all<{ question_id: string; step_ord: number; mistake_md: string; why_md: string }>(),
    db.prepare(`SELECT h.question_id, h.rung, h.kind, h.text_md FROM hint_rung h JOIN question q ON q.id = h.question_id JOIN topic t ON t.id = q.topic_id WHERE ${where} ORDER BY h.question_id, h.rung`)
      .bind(examId).all<{ question_id: string; rung: 1 | 2 | 3; kind: HintKind; text_md: string }>(),
    db.prepare(`SELECT q.id, q.choice_json FROM question q JOIN topic t ON t.id = q.topic_id WHERE ${where} AND q.choice_json IS NOT NULL`)
      .bind(examId).all<{ id: string; choice_json: string }>(),
    loadTopics(db, { examSubjectId: examId }),
  ]);
  if (qs.results.length === 0) return null;

  const group = <T extends { question_id: string }>(rows: T[]) => {
    const m = new Map<string, T[]>();
    for (const r of rows) m.set(r.question_id, [...(m.get(r.question_id) ?? []), r]);
    return m;
  };
  const stepsBy = group(steps.results);
  const hintsBy = group(hints.results);
  const mistakesBy = new Map<string, StepMistake[]>();
  for (const m of mistakes.results) {
    const k = `${m.question_id}#${m.step_ord}`;
    mistakesBy.set(k, [...(mistakesBy.get(k) ?? []), { mistakeMd: m.mistake_md, whyMd: m.why_md }]);
  }
  const choiceBy = new Map(choices.results.map((r) => [r.id, parseChoice(r.choice_json)]));

  const questions: PackQuestion[] = qs.results.map((r) => {
    const choice = choiceBy.get(r.id) ?? null;
    return {
      ...toSummary(r),
      chapterNo: r.chapter_no,
      markingKind: r.marking_kind,
      mode: choice ? 'choice' : r.marking_kind === 'steps' ? 'steps' : 'short',
      hintMd: r.hint_md,
      sourceNote: r.source_note,
      sourceUrl: r.source_url,
      steps: (stepsBy.get(r.id) ?? []).map((s) => {
        const key = parseStepKey(s.check_json);
        return {
          order: s.ord, textMd: s.text_md, marks: s.marks, acceptMd: s.accept_md, key: isCheckable(key) ? key : null,
          mistakes: mistakesBy.get(`${r.id}#${s.ord}`) ?? [],
        };
      }),
      hints: (hintsBy.get(r.id) ?? []).map((h) => ({ rung: h.rung, kind: h.kind, textMd: h.text_md })),
      choice,
    };
  });
  const count = new Map<string, number>();
  for (const q of questions) count.set(q.topicId, (count.get(q.topicId) ?? 0) + 1);
  return {
    format: PACK_FORMAT,
    exam,
    topics: topics.map((t) => ({ ...t, questionCount: count.get(t.id) ?? 0 })),
    questions,
    hash: await sha256(JSON.stringify({ exam, topics, questions })),
    builtAt: now,
  };
}

paper.get('/offline/pack', async (c) => {
  const exam = c.req.query('exam') ?? '';
  if (!/^[a-z0-9-]{2,40}$/.test(exam)) fail(400, 'bad_request');
  const pack = await buildPack(c.env, exam, c.get('now'));
  if (!pack) fail(404, 'no_questions');
  const etag = `"${pack.hash}"`;
  // The device sends its pack's hash back: an unchanged bank costs one small reply, not the whole pack.
  c.header('ETag', etag);
  if (c.req.header('if-none-match') === etag) return c.body(null, 304);
  return c.json(pack);
});

paper.post('/paper/submit', vValidator('json', PaperSubmitSchema, bad), async (c) => {
  const now = c.get('now');
  const body = c.req.valid('json');
  const caller = await getCaller(c);
  // A paper finished in airplane mode is sent later; anything older than 30 days or in the future is clamped.
  const at = Math.min(now, Math.max(now - 30 * DAY_MS, body.finishedAt));
  if (body.week > paperWeek(now) || body.week < paperWeek(now) - 5) fail(400, 'paper_week_out_of_range');

  const results: CheckResult[] = [];
  let recorded = 0;
  const seen = new Set<string>();
  for (const item of body.questions) {
    if (seen.has(item.questionId)) continue;
    seen.add(item.questionId);
    const q = await loadMarkable(c.env, item.questionId);
    if (!q) continue;
    // Typed lines that cannot be read score 0: the time is over, as in the exam hall.
    const out = markSelfCheck(q, { answers: item.answers, choice: item.choice }, { unreadableAsWrong: true });
    if (!out.ok) continue;
    results.push(out.result);
    // The same paper sent twice (a reply lost on a weak connection) is recorded once: same owner, question and time.
    const dup = await c.env.DB.prepare("SELECT 1 AS d FROM attempt WHERE owner = ?1 AND question_id = ?2 AND source = 'mock' AND created_at = ?3")
      .bind(caller.owner, q.id, at).first<{ d: number }>();
    if (dup) continue;
    await recordAttempt(c.env, {
      owner: caller.owner,
      questionId: q.id,
      source: 'mock',
      score: out.result.score,
      max: out.result.max,
      perStep: out.result.steps.map((s) => ({ order: s.order, awarded: s.awarded, max: s.max, status: s.status })),
      now: at,
    });
    recorded++;
  }
  if (results.length === 0) fail(404, 'question_not_found');
  const reply: PaperSubmitResult = {
    score: results.reduce((a, r) => a + r.score, 0),
    max: results.reduce((a, r) => a + r.max, 0),
    results,
    recorded,
  };
  return c.json(reply);
});

/** The server's view of this week's paper, for tests and for anyone checking the device's copy. */
paper.get('/paper/weekly', async (c) => {
  const exam = c.req.query('exam') ?? '';
  if (!/^[a-z0-9-]{2,40}$/.test(exam)) fail(400, 'bad_request');
  const pack = await buildPack(c.env, exam, c.get('now'));
  if (!pack) fail(404, 'no_questions');
  const week = paperWeek(c.get('now'));
  const p = buildWeeklyPaper(pack.questions, pack.exam.id, pack.exam.stage, week);
  const byId = new Map(pack.questions.map((q) => [q.id, q]));
  return c.json({ ...p, questions: p.questionIds.map((id) => toSummaryOf(byId.get(id)!)) });
});

const toSummaryOf = (q: PackQuestion) => {
  const { id, topicId, examSubjectId, stage, branch, subject, textMd, marks, difficulty, status, sourceKind, year, round } = q;
  return { id, topicId, examSubjectId, stage, branch, subject, textMd, marks, difficulty, status, sourceKind, year, round };
};
