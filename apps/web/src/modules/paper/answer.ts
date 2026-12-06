// Airplane mode for the existing screens (Z13). When a request fails because there is no network, `api()` asks
// here first: the bank, a question, its hints, its self-check and similar questions are answered from the
// saved packs, in exactly the shapes the Worker sends, so no screen needs an offline branch of its own.
// Writes (a self-check, "I solved it", a hint) are done on the phone and queued for the server.
import {
  checkFormOf, markSelfCheck, markableOf,
  type CheckForm, type CheckResult, type ExamSubject, type OfflinePack, type PackQuestion, type QuestionDetail, type QuestionSummary,
} from '@wizary/shared';
import { allPacks, enqueue, findQuestion, getHelp, setHelp } from './store';

/** Thrown back to `api()` as an HTTP-like error (e.g. an unreadable line), never a network one. */
export class OfflineHttpError extends Error {
  constructor(public status: number, public code: string, public detail?: string) {
    super(code);
  }
}

type Init = { method?: string; body?: unknown };

const summary = (q: PackQuestion): QuestionSummary => ({
  id: q.id, topicId: q.topicId, examSubjectId: q.examSubjectId, stage: q.stage, branch: q.branch, subject: q.subject,
  textMd: q.textMd, marks: q.marks, difficulty: q.difficulty, status: q.status, sourceKind: q.sourceKind, year: q.year, round: q.round,
});

/** The question as the Worker's forCaller would send it, from the phone's own hint and unlock state. */
function detail(q: PackQuestion): QuestionDetail {
  const h = getHelp(q.id);
  const total = q.hints.length;
  const ladderDone = total > 0 && h.rungs >= total;
  const unlocked = h.unlocked || ladderDone;
  const base = {
    ...summary(q), sourceNote: q.sourceNote, sourceUrl: q.sourceUrl, markingKind: q.markingKind, stepCount: q.steps.length,
    help: { rungTotal: total, rungs: q.hints.filter((r) => r.rung <= h.rungs), solutionUnlocked: unlocked, unlockedBy: h.unlocked ? 'attempt' as const : ladderDone ? 'ladder' as const : null },
  };
  if (!unlocked) return { ...base, hintMd: null, steps: [] };
  return { ...base, hintMd: q.hintMd, steps: q.steps.map(({ order, textMd, marks, mistakes }) => ({ order, textMd, marks, mistakes: mistakes ?? [] })) };
}

function filterPacks(packs: OfflinePack[], params: URLSearchParams): OfflinePack[] {
  const exam = params.get('exam');
  const stage = params.get('stage');
  const branch = params.get('branch');
  const subject = params.get('subject');
  return packs.filter((p) =>
    (!exam || p.exam.id === exam) && (!stage || String(p.exam.stage) === stage) && (!branch || p.exam.branch === branch) && (!subject || p.exam.subject === subject));
}

/**
 * The offline answer for `path`, or undefined when there is none (the caller then shows "no internet").
 * Paths and shapes follow apps/api/src/routes/bank.ts, check.ts and practice.ts (similar).
 */
export async function offlineAnswer(path: string, init: Init = {}): Promise<unknown> {
  const url = new URL(path, 'http://x');
  const p = url.pathname;
  const method = init.method ?? (init.body !== undefined ? 'POST' : 'GET');
  let m: RegExpExecArray | null;

  if (method === 'GET') {
    if (p === '/api/exams') {
      // Offline, a subject exists only if its pack is on the phone.
      const packs = await allPacks();
      const exams: (ExamSubject & { questionCount: number })[] = packs.map((k) => ({ ...k.exam, questionCount: k.questions.length }));
      return { exams };
    }
    if (p === '/api/topics') {
      const packs = filterPacks(await allPacks(), url.searchParams);
      return { topics: packs.flatMap((k) => k.topics) };
    }
    if (p === '/api/questions') {
      const s = url.searchParams;
      const topic = s.get('topic');
      const chapter = s.get('chapter');
      const year = s.get('year');
      const round = s.get('round');
      const difficulty = s.get('difficulty');
      const questions = filterPacks(await allPacks(), s)
        .flatMap((k) => k.questions)
        .filter((q) =>
          (!topic || q.topicId === topic) && (!chapter || String(q.chapterNo) === chapter) && (!year || String(q.year) === year) &&
          (!round || String(q.round) === round) && (!difficulty || String(q.difficulty) === difficulty))
        .slice(0, 200)
        .map(summary);
      return { questions };
    }
    if ((m = /^\/api\/questions\/([^/]+)$/.exec(p))) {
      const hit = await findQuestion(decodeURIComponent(m[1]!));
      return hit ? { question: detail(hit.q) } : undefined;
    }
    if ((m = /^\/api\/check\/([^/]+)$/.exec(p))) {
      const hit = await findQuestion(decodeURIComponent(m[1]!));
      return hit ? { form: checkFormOf(markableOf(hit.q)) as CheckForm } : undefined;
    }
    if ((m = /^\/api\/similar\/([^/]+)$/.exec(p))) {
      const hit = await findQuestion(decodeURIComponent(m[1]!));
      if (!hit) return undefined;
      const limit = Math.min(10, Math.max(1, Number(url.searchParams.get('limit') ?? 3)));
      const questions = hit.pack.questions
        .filter((q) => q.id !== hit.q.id && q.topicId === hit.q.topicId)
        .sort((a, b) => Math.abs(a.difficulty - hit.q.difficulty) - Math.abs(b.difficulty - hit.q.difficulty))
        .slice(0, limit)
        .map((q) => ({ ...summary(q), reason: 'topic' as const, tried: getHelp(q.id).unlocked }));
      return { questions };
    }
    return undefined;
  }

  if (p === '/api/check') {
    const body = init.body as { questionId: string; answers?: { order: number; value?: string; ticked?: boolean }[]; choice?: number };
    const hit = await findQuestion(body.questionId);
    if (!hit) return undefined;
    const out = markSelfCheck(markableOf(hit.q), body);
    if (!out.ok) {
      if (out.code === 'choice_required') throw new OfflineHttpError(400, 'choice_required');
      throw new OfflineHttpError(422, 'answer_unreadable', `step ${out.step}`);
    }
    // Marked on the phone with the same rules; the server marks it again and records it when the network is back.
    enqueue('/api/check', body);
    setHelp(hit.q.id, { unlocked: true });
    return { result: out.result as CheckResult };
  }
  if (p === '/api/attempts') {
    const body = init.body as { questionId: string };
    enqueue('/api/attempts', body);
    setHelp(body.questionId, { unlocked: true });
    return { ok: true, offline: true };
  }
  if ((m = /^\/api\/questions\/([^/]+)\/(hints|attempted)$/.exec(p))) {
    const hit = await findQuestion(decodeURIComponent(m[1]!));
    if (!hit) return undefined;
    if (m[2] === 'attempted') {
      setHelp(hit.q.id, { unlocked: true });
      enqueue(p, {});
    } else {
      const rung = (init.body as { rung: number }).rung;
      const seen = getHelp(hit.q.id).rungs;
      if (hit.q.hints.length === 0) throw new OfflineHttpError(404, 'no_hints');
      if (rung !== seen + 1 || rung > hit.q.hints.length) throw new OfflineHttpError(409, 'hint_out_of_order');
      setHelp(hit.q.id, { rungs: rung });
      // Hints opened offline stay on this phone: the server-side ladder state is only a convenience.
    }
    return { question: detail(hit.q) };
  }
  return undefined;
}

/** Called with every successful online answer, so a question unlocked online stays unlocked in airplane mode. */
export function remember(path: string, json: unknown, body?: unknown) {
  const m = /^\/api\/questions\/([^/?]+)(?:\/(?:hints|attempted))?$/.exec(path);
  const q = (json as { question?: QuestionDetail } | null)?.question;
  if (m && q?.help) setHelp(q.id, { rungs: q.help.rungs.length, unlocked: q.help.unlockedBy === 'attempt' });
  if (path === '/api/check' || path === '/api/attempts') {
    const id = (body as { questionId?: string } | undefined)?.questionId;
    if (id) setHelp(id, { unlocked: true });
  }
}
