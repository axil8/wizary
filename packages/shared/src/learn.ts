// Learn first (Z29), module `learn`, off by default. Zaid, 2026-12-06: a student should not open the app to a
// pile of random questions. They pick a subject, then a chapter, and each topic opens with a short, playful
// lesson (cards, a worked example, a "spot the mistake", a summary), then 3 easy tries, then the bank's own
// questions. Random questions stay as a "test yourself" button.
//
// Everything here is written ahead of time and stored: no model runs when a student opens a lesson ($0 a use).
//
// The lesson also carries the topic's METHOD: how the ministry textbook teaches it (its steps in order, its
// words, how it writes an answer, the mistakes it warns about). That is the knowledge base: the content
// pipeline's solvers and the Socratic tutor read it, so every stored solution follows the book's way and not
// some other country's. It is written in our own words with a page reference; the book's text is never copied
// (AGENTS.md "Content integrity").

/** One official textbook the methods are read from. */
export interface LearnBook {
  id: string;
  examSubjectId: string;
  titleAr: string;
  /** Edition year printed on the book, or null until someone has checked the printed copy. */
  editionYear: number | null;
  publisherAr: string;
  /** Where the ministry publishes it, when known. */
  sourceUrl: string | null;
  /** True only once the chapter list and the method notes have been checked against this edition. */
  confirmed: boolean;
  noteAr: string;
}

/** How the textbook teaches a topic: the knowledge base row for the pipeline, the tutor and the lesson. */
export interface TopicMethod {
  /** The book's steps, in the book's order, as short imperative lines. */
  steps: string[];
  /** The words the book uses, so our wording matches the classroom. */
  terms: { term: string; meaning: string }[];
  /** How the book writes things: notation, the form of a final answer, what a full-marks answer shows. */
  conventions: string[];
  /** Mistakes the book (or the marking scheme) warns about. */
  pitfalls: string[];
  /** Where in the book, e.g. "pp. 12-19". Null until checked against the printed edition. */
  pages: string | null;
  /** 'book' = checked against the edition in `bookId`; 'our-reading' = written from what we know, to be checked. */
  source: 'book' | 'our-reading';
}

export type LessonCard =
  /** Why this matters: a small puzzle or everyday situation. */
  | { kind: 'hook'; title: string; bodyMd: string }
  /** The idea in plain words. */
  | { kind: 'idea'; title: string; bodyMd: string }
  /** The rule or formula, boxed, to remember. */
  | { kind: 'rule'; title: string; bodyMd: string }
  /** A worked example: the student taps to reveal one step at a time. */
  | { kind: 'example'; title: string; problemMd: string; steps: { md: string; why: string }[] }
  /** Spot the mistake: a wrong line first, the student guesses, then the fix. */
  | { kind: 'mistake'; title: string; wrongMd: string; fixMd: string }
  /** What to keep. */
  | { kind: 'summary'; title: string; points: string[] };

/** An easy try inside the lesson: one tap, checked on the phone, no marks recorded. */
export interface LessonTry {
  askMd: string;
  options: string[];
  correct: number;
  /** Shown after any pick: why the right option is right. */
  whyMd: string;
}

/** A flashcard for the daily cards (module `daily_cards`). */
export interface Flashcard {
  frontMd: string;
  backMd: string;
}

export interface Lesson {
  topicId: string;
  examSubjectId: string;
  /** Minutes to read the cards, honest. */
  minutes: number;
  /** 'draft' lessons are shown only where samples are on, with the «نموذج تجريبي» label; Zaid approves by PR. */
  status: 'draft' | 'approved';
  bookId: string;
  method: TopicMethod;
  cards: LessonCard[];
  /** Exactly 3, easiest first. */
  tries: LessonTry[];
  flashcards: Flashcard[];
}

/** One content file per exam subject: content/learn/<exam subject>.json. */
export interface LearnFile {
  schema: 'wizary.learn/1';
  examSubjectId: string;
  books: LearnBook[];
  lessons: Lesson[];
}

export const LEARN_LIMITS = {
  tries: 3,
  minCards: 4,
  maxCards: 8,
  minFlashcards: 3,
  maxFlashcards: 8,
  maxExampleSteps: 6,
  /** Cards are short on purpose: a phone screen each. Longer text means it is turning into a textbook copy. */
  maxCardChars: 420,
  /** Daily cards: how many a day, at most. */
  dailyCards: 10,
} as const;

const BAD_DIGITS = /[\u0660-\u0669\u06F0-\u06F9]/;
const BANNED = /(مرشحات|مرشحة|توقعات|تسريبات|تسريب|\bpredicted\b|\bleak(s|ed)?\b)/i;

function cardText(c: LessonCard): string[] {
  switch (c.kind) {
    case 'example':
      return [c.title, c.problemMd, ...c.steps.flatMap((s) => [s.md, s.why])];
    case 'mistake':
      return [c.title, c.wrongMd, c.fixMd];
    case 'summary':
      return [c.title, ...c.points];
    default:
      return [c.title, c.bodyMd];
  }
}

/** Every rule a lesson file must keep. Returns readable errors; empty means valid. */
export function validateLearnFile(f: LearnFile, topicIds?: Set<string>): string[] {
  const errs: string[] = [];
  if (f.schema !== 'wizary.learn/1') errs.push('schema must be wizary.learn/1');
  const books = new Set(f.books.map((b) => b.id));
  for (const b of f.books) if (b.examSubjectId !== f.examSubjectId) errs.push(`book ${b.id}: wrong exam subject`);
  const seen = new Set<string>();
  for (const l of f.lessons) {
    const at = `lesson ${l.topicId}`;
    if (seen.has(l.topicId)) errs.push(`${at}: twice`);
    seen.add(l.topicId);
    if (topicIds && !topicIds.has(l.topicId)) errs.push(`${at}: no such topic`);
    if (l.examSubjectId !== f.examSubjectId) errs.push(`${at}: wrong exam subject`);
    if (!books.has(l.bookId)) errs.push(`${at}: unknown book ${l.bookId}`);
    if (!(l.minutes >= 1 && l.minutes <= 10)) errs.push(`${at}: minutes 1-10`);
    if (l.status !== 'draft' && l.status !== 'approved') errs.push(`${at}: bad status`);
    const m = l.method;
    if (!m || m.steps.length < 2 || m.terms.length < 1 || m.conventions.length < 1 || m.pitfalls.length < 1) errs.push(`${at}: method needs steps, terms, conventions and pitfalls`);
    if (m && m.source === 'book' && !m.pages) errs.push(`${at}: a method read from the book needs its pages`);
    if (l.cards.length < LEARN_LIMITS.minCards || l.cards.length > LEARN_LIMITS.maxCards) errs.push(`${at}: ${LEARN_LIMITS.minCards}-${LEARN_LIMITS.maxCards} cards`);
    for (const k of ['idea', 'example', 'summary'] as const) if (!l.cards.some((c) => c.kind === k)) errs.push(`${at}: needs a ${k} card`);
    for (const [i, c] of l.cards.entries()) {
      const text = cardText(c);
      if (text.some((t) => !t || !t.trim())) errs.push(`${at} card ${i}: empty text`);
      if (text.join(' ').length > LEARN_LIMITS.maxCardChars * (c.kind === 'example' ? 2 : 1)) errs.push(`${at} card ${i}: too long for one screen`);
      if (c.kind === 'example' && (c.steps.length < 2 || c.steps.length > LEARN_LIMITS.maxExampleSteps)) errs.push(`${at} card ${i}: 2-${LEARN_LIMITS.maxExampleSteps} steps`);
    }
    if (l.tries.length !== LEARN_LIMITS.tries) errs.push(`${at}: exactly ${LEARN_LIMITS.tries} tries`);
    for (const [i, t] of l.tries.entries()) {
      if (t.options.length < 2 || t.options.length > 4) errs.push(`${at} try ${i}: 2-4 options`);
      if (!(t.correct >= 0 && t.correct < t.options.length)) errs.push(`${at} try ${i}: correct out of range`);
      if (new Set(t.options).size !== t.options.length) errs.push(`${at} try ${i}: repeated option`);
    }
    if (l.flashcards.length < LEARN_LIMITS.minFlashcards || l.flashcards.length > LEARN_LIMITS.maxFlashcards) errs.push(`${at}: ${LEARN_LIMITS.minFlashcards}-${LEARN_LIMITS.maxFlashcards} flashcards`);
    const all = JSON.stringify(l);
    if (BAD_DIGITS.test(all)) errs.push(`${at}: Arabic-Indic digits (English digits only)`);
    if (BANNED.test(all)) errs.push(`${at}: banned framing word`);
  }
  return errs;
}

/** Ids for flashcards: stable as long as the lesson keeps its order. */
export const flashcardId = (topicId: string, i: number) => `${topicId}:${i}`;

// ---------- Daily cards: scheduled on the student's phone, nothing sent to the server ----------

/** Leitner boxes: a right answer moves a card up a box, a miss sends it back to box 1. */
export const CARD_BOX_DAYS = [0, 1, 2, 4, 8, 16] as const;

export interface CardState {
  box: number;
  /** Day number (days since 1970, local) when it is due again. */
  due: number;
}

export function nextCardState(prev: CardState | undefined, knew: boolean, today: number): CardState {
  const box = knew ? Math.min((prev?.box ?? 0) + 1, CARD_BOX_DAYS.length - 1) : 1;
  return { box, due: today + CARD_BOX_DAYS[box]! };
}

/**
 * Today's cards: those due first (oldest due first), then new ones, preferring topics the student has already
 * opened a lesson for. At most `max`.
 */
export function pickDailyCards(ids: { id: string; topicId: string }[], state: Record<string, CardState>, opened: Set<string>, today: number, max: number = LEARN_LIMITS.dailyCards): string[] {
  const due = ids.filter((c) => state[c.id] && state[c.id]!.due <= today).sort((a, b) => state[a.id]!.due - state[b.id]!.due);
  const fresh = ids.filter((c) => !state[c.id]).sort((a, b) => Number(opened.has(b.topicId)) - Number(opened.has(a.topicId)));
  return [...due, ...fresh].slice(0, max).map((c) => c.id);
}

/**
 * The streak counts days with at least one card or lesson done. It forgives: one missed day in a row is
 * a rest day and keeps the streak (exam years have sick days and power cuts); two in a row start again,
 * quietly, with no red screen and nothing lost but the number.
 */
export function streakAfter(days: number[], today: number): number {
  if (days.length === 0) return 0;
  const set = new Set(days);
  const first = Math.min(...days);
  let n = 0;
  let miss = 0;
  // Today not done yet is not a miss: the day is not over.
  for (let d = set.has(today) ? today : today - 1; d >= first; d -= 1) {
    if (set.has(d)) {
      n += 1;
      miss = 0;
    } else if (++miss > 1) break;
  }
  return n;
}
