// The free self-check: code marks typed step results, ticks, key points and multiple choice. No AI, no limit.
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { keyFrom } from '@wizary/shared';
import { bootEnv, makeClient } from './harness';
import type { Env } from '../src/env';
import type { AiClient } from '../src/ai/client';

let env: Env;
let dispose: () => Promise<void>;
let ipSeq = 0;
const ip = () => `198.51.100.${++ipSeq}`;

// Any model call on this path fails the test.
let modelCalls = 0;
const noAi = (): AiClient => {
  modelCalls++;
  throw new Error('the self-check must never build an AI client');
};
const client = () => makeClient(env, { ai: noAi }, ip());

beforeAll(async () => {
  ({ env, dispose } = await bootEnv({ seed: true }));
  // A short-answer subject and a multiple-choice question, so every mode is covered.
  const now = Date.UTC(2026, 11, 5);
  await env.DB.batch([
    env.DB.prepare("UPDATE exam_subject SET live = 1 WHERE id = 'g9-biology'"), // subject switch on (ZF)
    env.DB.prepare("INSERT INTO topic (id, exam_subject_id, chapter_no, chapter_name, name, sort) VALUES ('t-bio', 'g9-biology', 1, 'الخلية', 'الخلية', 1)"),
    env.DB.prepare(`INSERT INTO question (id, topic_id, text_md, marks, difficulty, status, source_kind, created_at, updated_at) VALUES ('bio-1', 't-bio', 'علّل: تُسمّى الميتوكوندريا بيت الطاقة.', 3, 1, 'draft-sample', 'sample', ${now}, ${now})`),
    env.DB.prepare("INSERT INTO solution_step (question_id, ord, text_md, marks, accept_md) VALUES ('bio-1', 1, 'لأنها تنتج الطاقة', 1, 'ذكر إنتاج الطاقة'), ('bio-1', 2, 'على شكل ATP', 1, NULL), ('bio-1', 3, 'بالتنفس الخلوي', 1, NULL)"),
    env.DB.prepare(`INSERT INTO question (id, topic_id, text_md, marks, difficulty, status, source_kind, created_at, updated_at, choice_json) VALUES ('mc-1', 'c1-roots', 'ما قيمة $\\sqrt{49}$ ؟', 2, 1, 'draft-sample', 'sample', ${now}, ${now}, '{"options":["$5$","$7$","$9$","$49$"],"correct":1}')`),
    env.DB.prepare("INSERT INTO solution_step (question_id, ord, text_md, marks) VALUES ('mc-1', 1, '$\\sqrt{49} = 7$', 2)"),
    // Grade-12 maths: an alternative method question, keys from the pipeline format.
    env.DB.prepare("INSERT INTO topic (id, exam_subject_id, chapter_no, chapter_name, name, sort) VALUES ('t-12', 'g12-sci-math', 1, 'المعادلات', 'التربيعية', 1)"),
    env.DB.prepare(`INSERT INTO question (id, topic_id, text_md, marks, difficulty, status, source_kind, created_at, updated_at) VALUES ('q12-1', 't-12', 'حل: $x^2 - 5x + 6 = 0$', 4, 1, 'draft-sample', 'sample', ${now}, ${now})`),
    env.DB.prepare('INSERT INTO solution_step (question_id, ord, text_md, marks, check_json) VALUES (?1, 1, ?2, 2, ?3), (?1, 2, ?4, 2, ?5)').bind(
      'q12-1', '$(x-2)(x-3) = 0$', JSON.stringify(keyFrom('(x-2)(x-3)=0', 'equation')), '$x = 2$ أو $x = 3$', JSON.stringify(keyFrom('2, 3', 'set')),
    ),
  ]);
});
afterAll(() => dispose());

describe('the form', () => {
  it('lists typed and ticked steps without giving away typed answers', async () => {
    const r = await client().call('GET', '/api/check/s-016');
    expect(r.status).toBe(200);
    const f = r.json.form;
    expect(f).toMatchObject({ questionId: 's-016', mode: 'steps', marks: 5, choices: null });
    expect(f.steps.map((s: any) => s.input)).toEqual(['type', 'type', 'tick', 'tick']);
    expect(f.steps[0]).toEqual({ order: 1, marks: 2, input: 'type', expect: 'value', tickMd: null });
    expect(f.steps[2].tickMd).toContain('متوازيان');
    const s3 = (await client().call('GET', '/api/check/s-003')).json.form;
    expect(s3.steps.every((s: any) => s.input === 'type' && s.expect === 'interval')).toBe(true);
  });
  it('every seeded worked step has a typed key or is prose', async () => {
    const { results } = await env.DB.prepare("SELECT question_id, ord, check_json FROM solution_step WHERE question_id LIKE 's-%'").all<{ check_json: string | null }>();
    expect(results.length).toBe(75);
    expect(results.filter((r) => r.check_json).length).toBe(69); // 6 prose steps are ticked
  });
  it('404 for an unknown question', async () => {
    expect((await client().call('GET', '/api/check/nope')).status).toBe(404);
  });
});

describe('worked steps', () => {
  it('equivalent forms get full marks', async () => {
    const c = client();
    const r = await c.call('POST', '/api/check', {
      questionId: 's-005',
      answers: [{ order: 1, value: '2(س²-9)' }, { order: 2, value: '2(x+3)(x-3)' }],
    });
    expect(r.status).toBe(200);
    expect(r.json.result).toMatchObject({ score: 4, max: 4, stoppedAt: null });
    expect(r.json.result.steps.map((s: any) => s.status)).toEqual(['right', 'right']);
  });

  it('stops at the first wrong step', async () => {
    const r = await client().call('POST', '/api/check', {
      questionId: 's-001',
      answers: [{ order: 1, value: '√50' }, { order: 2, value: '5√2' }, { order: 3, value: '3√2' }, { order: 4, value: '8√2' }],
    });
    // Step 1 typed back unsimplified still equals 5√2; step 2 is wrong (6√2), so 3 and 4 are not reached.
    expect(r.json.result).toMatchObject({ score: 1, max: 4, stoppedAt: 2 });
    expect(r.json.result.steps.map((s: any) => s.status)).toEqual(['right', 'wrong', 'not-reached', 'not-reached']);
    expect(r.json.result.steps[1].solutionMd).toContain('6\\sqrt{2}');
  });

  it('an empty step counts as not done', async () => {
    const r = await client().call('POST', '/api/check', { questionId: 's-005', answers: [{ order: 1, value: '2(x^2-9)' }] });
    expect(r.json.result).toMatchObject({ score: 2, stoppedAt: 2 });
  });

  it('ticked prose steps earn their marks; an unticked one stops the marking', async () => {
    const full = await client().call('POST', '/api/check', {
      questionId: 's-016',
      answers: [{ order: 1, value: '4/2' }, { order: 2, value: '2' }, { order: 3, ticked: true }, { order: 4, ticked: true }],
    });
    expect(full.json.result).toMatchObject({ score: 5, max: 5, stoppedAt: null });
    const part = await client().call('POST', '/api/check', {
      questionId: 's-016',
      answers: [{ order: 1, value: '2' }, { order: 2, value: '2' }, { order: 3, ticked: false }, { order: 4, ticked: true }],
    });
    expect(part.json.result).toMatchObject({ score: 3, stoppedAt: 3 });
  });

  it('a line it cannot read is sent back, not marked or recorded', async () => {
    const c = client();
    const r = await c.call('POST', '/api/check', { questionId: 's-005', answers: [{ order: 1, value: '2(x^2-9' }] });
    expect(r.status).toBe(422);
    expect(r.json.code).toBe('answer_unreadable');
    expect(r.json.error).toBe('step 1');
    expect((await c.call('GET', '/api/mistakes')).json.items).toEqual([]);
  });

  it('a different valid method reaching the same checkpoints gets full marks', async () => {
    // Factoring: (x-2)(x-3)=0 then {2,3}. The formula: x = (5 ± √1)/2. Expanding: x² - 5x + 6 = 0.
    for (const answers of [
      [{ order: 1, value: '(x-2)(x-3)=0' }, { order: 2, value: 'x=2 أو x=3' }],
      [{ order: 1, value: 'x^2-5x+6=0' }, { order: 2, value: '(5±√(25-24))/2' }],
      [{ order: 1, value: '2x^2-10x+12=0' }, { order: 2, value: '{3, 2}' }],
    ]) {
      const r = await client().call('POST', '/api/check', { questionId: 'q12-1', answers });
      expect(r.json.result).toMatchObject({ score: 4, max: 4 });
    }
  });

  it('intervals and points', async () => {
    const r = await client().call('POST', '/api/check', {
      questionId: 's-004',
      answers: [{ order: 1, value: '-4 ≤ 2x < 6' }, { order: 2, value: '-2 <= x < 3' }, { order: 3, value: '[-2, 3)' }],
    });
    expect(r.json.result.score).toBe(5);
    const p = await client().call('POST', '/api/check', {
      questionId: 's-014',
      answers: [{ order: 1, value: 'x = 5' }, { order: 2, value: 'ص = -6' }, { order: 3, value: '(5, -6)' }],
    });
    expect(p.json.result.score).toBe(5);
  });

  it('records the attempt in the notebook, which unlocks the worked solution', async () => {
    const c = client();
    await c.call('POST', '/api/check', { questionId: 's-007', answers: [{ order: 1, value: '-3, -4' }, { order: 2, value: '(x-3)(x+4)' }] });
    const items = (await c.call('GET', '/api/mistakes')).json.items;
    expect(items).toHaveLength(1);
    expect(items[0]).toMatchObject({ lastScore: 2 });
    const row = await env.DB.prepare("SELECT source, per_step FROM attempt WHERE question_id = 's-007' ORDER BY id DESC").first<{ source: string; per_step: string }>();
    expect(row!.source).toBe('self');
    expect(JSON.parse(row!.per_step)[1]).toMatchObject({ order: 2, awarded: 0, status: 'wrong' });
  });
});

describe('short answers and multiple choice', () => {
  it('short answers: each ticked key point earns its mark, none stops the others', async () => {
    const form = (await client().call('GET', '/api/check/bio-1')).json.form;
    expect(form.mode).toBe('short');
    expect(form.steps.map((s: any) => s.tickMd)).toEqual(['ذكر إنتاج الطاقة', 'على شكل ATP', 'بالتنفس الخلوي']);
    const r = await client().call('POST', '/api/check', { questionId: 'bio-1', answers: [{ order: 1, ticked: false }, { order: 2, ticked: true }, { order: 3, ticked: true }] });
    expect(r.json.result).toMatchObject({ mode: 'short', score: 2, max: 3, stoppedAt: null });
  });

  it('multiple choice is checked instantly', async () => {
    const form = (await client().call('GET', '/api/check/mc-1')).json.form;
    expect(form).toMatchObject({ mode: 'choice', choices: ['$5$', '$7$', '$9$', '$49$'], steps: [] });
    expect((await client().call('POST', '/api/check', { questionId: 'mc-1', choice: 1 })).json.result).toMatchObject({ score: 2, choice: { picked: 1, correct: 1 } });
    expect((await client().call('POST', '/api/check', { questionId: 'mc-1', choice: 3 })).json.result).toMatchObject({ score: 0, choice: { picked: 3, correct: 1 } });
    expect((await client().call('POST', '/api/check', { questionId: 'mc-1' })).status).toBe(400);
  });
});

describe('free for everyone, no model, no limit', () => {
  it('runs 60 times in a row for one free device, with zero model calls and no AI usage rows', async () => {
    const c = client();
    for (let i = 0; i < 60; i++) {
      const r = await c.call('POST', '/api/check', { questionId: 's-022', answers: [{ order: 1, value: '10' }, { order: 2, value: '4/10' }, { order: 3, value: '0.6' }] });
      expect(r.status).toBe(200);
      expect(r.json.result.score).toBe(4);
    }
    expect(modelCalls).toBe(0);
    const usage = await env.DB.prepare('SELECT COUNT(*) AS n FROM ai_usage').first<{ n: number }>();
    expect(usage!.n).toBe(0);
  });

  it('the paid photo path is off by default', async () => {
    const c = client();
    expect((await c.call('POST', '/api/uploads', { contentType: 'image/jpeg', bytes: 100 })).status).toBe(404);
    expect((await c.call('POST', '/api/mark', { questionId: 's-001', imageKey: `img/${'0'.repeat(64)}` })).status).toBe(404);
    expect((await c.call('GET', '/api/img/abc')).status).toBe(404);
    expect(modelCalls).toBe(0);
  });
});
