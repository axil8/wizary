// Photo marking: upload → R2 → cache check → budget → AiClient → clamp → store → delete photo.
import { lessonFor } from '../learn/content';
import { Hono } from 'hono';
import { vValidator } from '@hono/valibot-validator';
import { LIMITS, MarkRequestSchema, ReportSchema, TutorSchema, UploadRequestSchema, type MarkingResult, type StepVerdict } from '@wizary/shared';
import type { AppEnv } from '../app';
import { secret } from '../env';
import { getCaller, ipHash } from '../lib/caller';
import { isEntitled, markingAllowance, reserveGlobalAi, reserveMarking } from '../lib/access';
import { sha256Hex, signToken, verifyToken } from '../lib/crypto';
import { dayStart, fail } from '../lib/http';
import { bump } from '../lib/ratelimit';
import { loadQuestion } from '../lib/bank';
import { recordAttempt } from '../lib/practice';
import type { RawMarking } from '../ai/client';
import { GUARDED_REPLY, endsWithQuestion, givenAwayStep } from '../ai/socratic';
import { tutorOnWorkersAi } from '../ai/pick';
import { loadHelp } from '../lib/help';

export const marking = new Hono<AppEnv>();
const bad = (r: { success: boolean }) => {
  if (!r.success) fail(400, 'bad_request');
};

// Photo reading is the `photo_marking` module (lib/modules.ts): off unless PHOTO_MARKING=1 and its switch is on
// (Zaid, 2026-12-05: the free self-check is the marking for everyone; photo reading is the cheap paid extra).
// Off, /uploads, /img and /mark answer 404 from the module gate before reaching these routes.
// Engine (Z25, ai/pick.ts): the cheap Workers AI model reads the photo and compares it with the stored steps.

type UploadToken = { exp: number; ct: string; max: number; own: string };
type ImageToken = { exp: number; key: string };

/** Step 1: ask for an upload URL. Refused early when the caller has no markings left, so nobody uploads for nothing. */
marking.post('/uploads', vValidator('json', UploadRequestSchema, bad), async (c) => {
  const now = c.get('now');
  const { contentType, bytes } = c.req.valid('json');
  if (bytes > LIMITS.maxImageBytes) fail(413, 'image_too_large');
  const caller = await getCaller(c);
  const allowance = await markingAllowance(c.env, caller, await ipHash(c), now);
  if (!allowance.ok) fail(429, allowance.code);
  const exp = now + LIMITS.signedUrlTtlSec * 1000;
  const token = await signToken(secret(c.env, 'URL_SIGNING_KEY'), { exp, ct: contentType, max: LIMITS.maxImageBytes, own: caller.owner } satisfies UploadToken);
  return c.json({ uploadUrl: `/api/uploads/${token}`, expiresAt: exp });
});

function sniff(b: Uint8Array): string | null {
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return 'image/jpeg';
  if (b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47) return 'image/png';
  if (b[0] === 0x52 && b[1] === 0x49 && b[2] === 0x46 && b[3] === 0x46 && b[8] === 0x57 && b[9] === 0x45 && b[10] === 0x42 && b[11] === 0x50) return 'image/webp';
  return null;
}

/** Step 2: the client PUTs the compressed photo here. Stored in private R2 under its SHA-256. */
marking.put('/uploads/:token', async (c) => {
  const now = c.get('now');
  const tok = await verifyToken<UploadToken>(secret(c.env, 'URL_SIGNING_KEY'), c.req.param('token'), now);
  if (!tok) fail(403, 'upload_expired');
  const caller = await getCaller(c);
  if (caller.owner !== tok.own) fail(403, 'upload_expired');
  const declared = Number(c.req.header('content-length') ?? '0');
  if (declared > tok.max) fail(413, 'image_too_large');
  const bytes = new Uint8Array(await c.req.arrayBuffer());
  if (bytes.length === 0) fail(400, 'image_type');
  if (bytes.length > tok.max) fail(413, 'image_too_large');
  const kind = sniff(bytes);
  if (!kind || kind !== tok.ct) fail(415, 'image_type');
  const hash = await sha256Hex(bytes);
  const key = `img/${hash}`;
  await c.env.UPLOADS.put(key, bytes, { httpMetadata: { contentType: kind }, customMetadata: { own: tok.own, at: String(now) } });
  return c.json({ imageKey: key });
});

/** Short-lived, signed image URL for Claude to fetch (production, when PUBLIC_ORIGIN is set). */
marking.get('/img/:token', async (c) => {
  const tok = await verifyToken<ImageToken>(secret(c.env, 'URL_SIGNING_KEY'), c.req.param('token'), c.get('now'));
  if (!tok) fail(403, 'forbidden');
  const obj = await c.env.UPLOADS.get(tok.key);
  if (!obj) fail(404, 'image_not_found');
  return new Response(obj.body, { headers: { 'content-type': obj.httpMetadata?.contentType ?? 'image/jpeg', 'cache-control': 'no-store' } });
});

/** The server, not the model, decides the score: clamp each step to its marks and sum. */
export function clampMarking(raw: RawMarking, steps: { order: number; marks: number; textMd: string }[]): { score: number; steps: StepVerdict[] } {
  if (raw.unreadable) return { score: 0, steps: [] };
  const byOrder = new Map(raw.steps.map((s) => [s.order, s]));
  const out: StepVerdict[] = steps.map((s) => {
    const r = byOrder.get(s.order);
    const awarded = Math.max(0, Math.min(s.marks, Math.round(Number(r?.awarded ?? 0)) || 0));
    return {
      order: s.order,
      awarded,
      max: s.marks,
      ok: awarded === s.marks,
      reason: (r?.reason ?? 'لم تظهر هذه الخطوة في الحل.').slice(0, 400),
      fix: awarded === s.marks ? null : (r?.fix ?? s.textMd).slice(0, 400),
    };
  });
  return { score: out.reduce((a, s) => a + s.awarded, 0), steps: out };
}

/** Step 3: mark the uploaded photo against the question's reference solution. */
marking.post('/mark', vValidator('json', MarkRequestSchema, bad), async (c) => {
  const now = c.get('now');
  const { questionId, imageKey } = c.req.valid('json');
  const caller = await getCaller(c);
  const q = await loadQuestion(c.env, questionId);
  if (!q) fail(404, 'question_not_found');
  // Photo marking exists only for worked-step subjects (PLAN-2027 §D.1 marking_kind).
  if (q.markingKind !== 'steps') fail(422, 'marking_kind_unsupported');
  // A PIN marks only in the subjects it paid for. The free tier may try any subject within its daily limit.
  if (caller.kind === 'pin' && !(await isEntitled(c.env.DB, caller.pinId, q.examSubjectId))) fail(403, 'subject_not_entitled');

  const obj = await c.env.UPLOADS.get(imageKey);
  if (!obj) fail(404, 'image_not_found');
  if (obj.customMetadata?.own !== caller.owner) fail(404, 'image_not_found'); // never mark someone else's photo
  const bytes = new Uint8Array(await obj.arrayBuffer());
  const hash = imageKey.slice(4);
  const deletePhoto = () => c.env.UPLOADS.delete(imageKey);
  const later = (p: Promise<unknown>) => {
    try {
      c.executionCtx.waitUntil(p);
    } catch {
      void p; // no execution context in tests: the promise still runs
    }
  };

  // Same photo + same question → same answer, no new AI call and no quota spent.
  const cached = await c.env.DB.prepare('SELECT result_json, engine FROM marking_cache WHERE question_id = ?1 AND image_hash = ?2')
    .bind(questionId, hash)
    .first<{ result_json: string; engine: string }>();
  if (cached) {
    later(deletePhoto());
    const result = { ...(JSON.parse(cached.result_json) as MarkingResult), cached: true };
    return c.json({ result });
  }

  const ipH = await ipHash(c);
  const reservation = await reserveMarking(c.env, caller, ipH, now);
  if (!reservation.ok) fail(429, reservation.code);
  const ai = c.get('ai')();
  // Workers AI (Z25): stay inside the free plan's daily neurons, so a busy day says "try later" instead of failing.
  const overPhotoCap = async () => ai.engine.startsWith('@cf/') && (await bump(c.env.DB, 'ai:photo', dayStart(now))) > LIMITS.photoReadsPerDay;
  if (!(await reserveGlobalAi(c.env, now)) || (await overPhotoCap())) {
    await reservation.refund?.();
    fail(503, 'service_busy');
  }

  let imageUrl: string | undefined;
  if (c.env.PUBLIC_ORIGIN && ai.engine !== 'mock') {
    const t = await signToken(secret(c.env, 'URL_SIGNING_KEY'), { exp: now + 120_000, key: imageKey } satisfies ImageToken);
    imageUrl = `${c.env.PUBLIC_ORIGIN}/api/img/${t}`;
  }
  let raw: RawMarking;
  let usage;
  try {
    const out = await ai.mark({
      questionId,
      questionMd: q.textMd,
      marks: q.marks,
      steps: q.steps,
      image: { bytes, mediaType: obj.httpMetadata?.contentType ?? 'image/jpeg', sha256: hash, url: imageUrl },
    });
    raw = out.result;
    usage = out.usage;
  } catch (e) {
    console.error('marking failed', e instanceof Error ? e.message : e);
    await reservation.refund?.();
    fail(502, 'marking_failed');
  }

  const clamped = clampMarking(raw, q.steps);
  const result: MarkingResult = {
    questionId,
    score: clamped.score,
    max: q.marks,
    steps: clamped.steps,
    summary: raw.summary.slice(0, 300),
    unreadable: raw.unreadable,
    cached: false,
    engine: usage.engine,
  };

  const writes: Promise<unknown>[] = [
    c.env.DB.prepare('INSERT OR REPLACE INTO marking_cache (question_id, image_hash, engine, result_json, created_at) VALUES (?1, ?2, ?3, ?4, ?5)')
      .bind(questionId, hash, usage.engine, JSON.stringify(result), now)
      .run(),
    c.env.DB.prepare('INSERT INTO ai_usage (owner, kind, engine, input_tokens, output_tokens, cost_micro_usd, created_at) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7)')
      .bind(caller.owner, 'mark', usage.engine, usage.inputTokens, usage.outputTokens, usage.costMicroUsd, now)
      .run(),
  ];
  if (!raw.unreadable) {
    writes.push(recordAttempt(c.env, { owner: caller.owner, questionId, source: 'photo', score: result.score, max: result.max, perStep: result.steps, now }));
  } else {
    await reservation.refund?.(); // an unreadable photo does not cost the student a marking
  }
  await Promise.all(writes);
  later(deletePhoto());
  return c.json({ result });
});

/** "Ask why": a short tutor turn about one question only. PIN holders only, daily cap. */
marking.post('/tutor', vValidator('json', TutorSchema, bad), async (c) => {
  const now = c.get('now');
  const { questionId, message, history } = c.req.valid('json');
  const caller = await getCaller(c);
  if (caller.kind !== 'pin') fail(403, 'pin_required');
  const q = await loadQuestion(c.env, questionId);
  if (!q) fail(404, 'question_not_found');
  if (!(await isEntitled(c.env.DB, caller.pinId, q.examSubjectId))) fail(403, 'subject_not_entitled');
  // How much help is allowed comes from the server's record (hints opened, attempt made), never from the chat.
  const help = await loadHelp(c.env, caller.owner, questionId);
  // Z29: the textbook's method for the topic, when written, so the tutor leads the way the book teaches.
  const policy = { solutionUnlocked: help.solutionUnlocked, openedHints: help.rungs.map((r) => r.textMd), hintTotal: help.rungTotal, bookMethod: lessonFor(q.topicId)?.lesson.method ?? null };
  const n = await bump(c.env.DB, `tutor:p:${caller.pinId}`, dayStart(now));
  if (n > LIMITS.pinTutorTurnsPerDay) fail(429, 'tutor_limit');
  if (!(await reserveGlobalAi(c.env, now))) fail(503, 'service_busy');
  // On Workers AI the tutor shares the free daily allowance with photo reading: its own cap keeps room for photos.
  if (tutorOnWorkersAi(c.env) && (await bump(c.env.DB, 'ai:tutor', dayStart(now))) > LIMITS.tutorTurnsPerDay) fail(503, 'service_busy');
  const ai = c.get('ai')();
  try {
    const out = await ai.tutor({ questionMd: q.textMd, steps: q.steps, history, message, policy });
    let reply = out.text.slice(0, 2000);
    // The answer guard: while the solution is locked, a reply that states a step's result is replaced by our own line.
    const gaveAway = policy.solutionUnlocked ? null : givenAwayStep(reply, q.steps, [q.textMd, ...policy.openedHints]);
    if (gaveAway !== null) reply = GUARDED_REPLY;
    await c.env.DB.prepare('INSERT INTO ai_usage (owner, kind, engine, input_tokens, output_tokens, cost_micro_usd, created_at) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7)')
      .bind(caller.owner, 'tutor', out.usage.engine, out.usage.inputTokens, out.usage.outputTokens, out.usage.costMicroUsd, now)
      .run();
    return c.json({
      reply,
      offTopic: out.offTopic,
      guarded: gaveAway !== null,
      asks: endsWithQuestion(reply),
      solutionUnlocked: policy.solutionUnlocked,
      leftToday: LIMITS.pinTutorTurnsPerDay - n,
    });
  } catch (e) {
    console.error('tutor failed', e instanceof Error ? e.message : e);
    fail(502, 'marking_failed');
  }
});

/** "Report a mistake" on any AI output or solution → the review queue. */
marking.post('/report', vValidator('json', ReportSchema, bad), async (c) => {
  const now = c.get('now');
  const { questionId, note } = c.req.valid('json');
  const ipH = await ipHash(c);
  if ((await bump(c.env.DB, `report:${ipH}`, dayStart(now))) > 20) fail(429, 'too_many_attempts');
  const exists = await c.env.DB.prepare('SELECT 1 FROM question WHERE id = ?1').bind(questionId).first();
  if (!exists) fail(404, 'question_not_found');
  await c.env.DB.prepare("INSERT INTO review (question_id, reviewer, decision, notes, created_at) VALUES (?1, 'student-report', 'report', ?2, ?3)")
    .bind(questionId, note.slice(0, 500), now)
    .run();
  return c.json({ ok: true });
});
