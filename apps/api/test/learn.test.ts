// Z29: learn first. Lessons and method notes are stored content; every file keeps the rules; the API hides
// drafts where samples are off, follows the subject and grade switches, and serves daily cards.
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { validateLearnFile, type LearnFile } from '@wizary/shared';
import { bootEnv, makeClient } from './harness';
import { LEARN_FILES } from '../src/learn/content';
import type { Env } from '../src/env';

let env: Env;
let dispose: () => Promise<void>;
const root = join(__dirname, '..', '..', '..');
const on = (id: string) => env.DB.prepare(`INSERT INTO feature_switch (key, is_on, updated_at, updated_by) VALUES ('module:${id}', 1, 0, 'test') ON CONFLICT (key) DO UPDATE SET is_on = 1`).run();

beforeAll(async () => {
  ({ env, dispose } = await bootEnv({ seed: true }));
});
afterAll(() => dispose());

describe('learn content files', () => {
  it('every file in content/learn is bundled, and every file keeps the lesson rules', async () => {
    const files = readdirSync(join(root, 'content', 'learn')).filter((f) => f.endsWith('.json'));
    expect(files.map((f) => f.replace('.json', '')).sort()).toEqual(LEARN_FILES.map((f) => f.examSubjectId).sort());
    for (const name of files) {
      const f = JSON.parse(readFileSync(join(root, 'content', 'learn', name), 'utf8')) as LearnFile;
      // Topics come from the seed and from the pipeline banks (a subject's topics are loaded with its questions).
      const { results } = await env.DB.prepare('SELECT id FROM topic WHERE exam_subject_id = ?1').bind(f.examSubjectId).all<{ id: string }>();
      const topics = new Set(results.map((r) => r.id));
      for (const dir of readdirSync(join(root, 'content', 'pipeline'))) {
        try {
          for (const t of JSON.parse(readFileSync(join(root, 'content', 'pipeline', dir, 'topics.json'), 'utf8'))) topics.add(t.id);
        } catch { /* no topics.json */ }
      }
      expect(validateLearnFile(f, topics), name).toEqual([]);
    }
  });

  it('grade-9 maths has a lesson for every topic', async () => {
    const { results } = await env.DB.prepare("SELECT id FROM topic WHERE exam_subject_id = 'g9-math'").all<{ id: string }>();
    const g9 = LEARN_FILES.find((f) => f.examSubjectId === 'g9-math')!;
    expect(g9.lessons.map((l) => l.topicId).sort()).toEqual(results.map((r) => r.id).sort());
  });

  it('the validator catches the mistakes that matter', () => {
    const g9 = structuredClone(LEARN_FILES.find((f) => f.examSubjectId === 'g9-math')!);
    const l = g9.lessons[0]!;
    l.tries = l.tries.slice(0, 2);
    l.tries[0]!.correct = 9;
    l.method.source = 'book';
    l.cards = l.cards.filter((c) => c.kind !== 'example');
    l.flashcards[0]!.frontMd = 'العدد \u0663';
    const errs = validateLearnFile(g9).join('\n');
    for (const want of ['exactly 3 tries', 'correct out of range', 'needs its pages', 'needs a example card', 'Arabic-Indic']) expect(errs).toContain(want);
  });
});

describe('learn API', () => {
  it('is closed while off; on, it walks subject → topics → lesson with the bank questions', async () => {
    const c = makeClient(env);
    expect((await c.call('GET', '/api/learn')).json.code).toBe('module_off');
    await on('learn');
    const list = await c.call('GET', '/api/learn');
    expect(list.status).toBe(200);
    expect(list.json.subjects).toEqual([expect.objectContaining({ id: 'g9-math', lessons: 13 })]);

    const subj = await c.call('GET', '/api/learn/subject/g9-math');
    expect(subj.json.topics.length).toBe(13);
    expect(subj.json.topics[0]).toMatchObject({ topicId: 'c1-roots', chapterNo: 1, draft: true });
    expect(subj.json.topics[0].questions).toBeGreaterThan(0);

    const t = await c.call('GET', '/api/learn/topic/c1-roots');
    expect(t.status).toBe(200);
    expect(t.json.lesson.tries.length).toBe(3);
    expect(t.json.method.steps.length).toBeGreaterThan(1);
    expect(t.json.method.book).toMatchObject({ confirmed: false });
    expect(t.json.questions.length).toBeGreaterThan(0);
    const diffs = t.json.questions.map((q: any) => q.difficulty);
    expect(diffs).toEqual([...diffs].sort());
    expect(t.json.next).toMatchObject({ id: 'c1-ineq' });

    expect((await c.call('GET', '/api/learn/topic/nope')).status).toBe(404);
    expect((await c.call('GET', '/api/learn/subject/g12-sci-math')).status).toBe(404); // no lessons for it yet
  });

  it('hides draft lessons where samples are off', async () => {
    const c = makeClient({ ...env, SHOW_SAMPLES: '0' });
    expect((await c.call('GET', '/api/learn')).json.subjects).toEqual([]);
    expect((await c.call('GET', '/api/learn/topic/c1-roots')).status).toBe(404);
    expect((await c.call('GET', '/api/cards?exams=g9-math')).json.code).toBe('module_off');
  });

  it('follows the subject switch', async () => {
    const c = makeClient(env);
    await env.DB.prepare("UPDATE exam_subject SET live = 0 WHERE id = 'g9-math'").run();
    expect((await c.call('GET', '/api/learn')).json.subjects).toEqual([]);
    expect((await c.call('GET', '/api/learn/topic/c1-roots')).status).toBe(404);
    await env.DB.prepare("UPDATE exam_subject SET live = 1 WHERE id = 'g9-math'").run();
  });

  it('daily cards: every flashcard of the subject, with stable ids', async () => {
    await on('daily_cards');
    const r = await makeClient(env).call('GET', '/api/cards?exams=g9-math');
    expect(r.status).toBe(200);
    expect(r.json.cards.length).toBeGreaterThanOrEqual(13 * 3);
    expect(r.json.cards[0]).toMatchObject({ id: 'c1-roots:0', topicId: 'c1-roots', examSubjectId: 'g9-math' });
  });
});
