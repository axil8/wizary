import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { bootEnv, makeClient } from './harness';
import type { Env } from '../src/env';

const TOKEN = 'review-admin-token-for-tests-0001';
const auth = { authorization: `Bearer ${TOKEN}` };
let env: Env;
let dispose: () => Promise<void>;
beforeAll(async () => {
  ({ env, dispose } = await bootEnv({ seed: true }));
  env = { ...env, ADMIN_TOKEN: TOKEN };
});
afterAll(() => dispose());

describe('ingest + review', () => {
  it('requires the admin token', async () => {
    expect((await makeClient(env).call('GET', '/api/admin/review/queue')).status).toBe(401);
  });

  it('ingests a past-paper draft, which students cannot see until approved', async () => {
    const c = makeClient(env);
    const paper = await c.call('POST', '/api/admin/papers', { examSubjectId: 'g9-math', year: 2025, round: 1, sourceUrl: 'https://example.org/papers/2025-r1.pdf', examDate: '2025-05-25' }, auth);
    expect(paper.json.paperId).toBe('g9-math-2025-r1');
    const q = await c.call('POST', '/api/admin/questions', {
      paperId: 'g9-math-2025-r1', number: 'س1/أ', topicId: 'c3-quadratic', textMd: 'حل $x^2-9=0$', difficulty: 1,
      steps: [{ textMd: '$(x-3)(x+3)=0$', marks: 2 }, { textMd: '$x=\\pm 3$', marks: 2 }],
    }, auth);
    expect(q.json.marks).toBe(4);
    const id = q.json.questionId;
    expect((await c.call('GET', `/api/questions/${id}`)).status).toBe(404);
    const queue = await c.call('GET', '/api/admin/review/queue', undefined, auth);
    expect(queue.json.items.map((i: any) => i.id)).toContain(id);

    // Edit the mark split, then approve.
    const ed = await c.call('POST', `/api/admin/review/${id}`, { decision: 'edit', reviewer: 'teacher-1', steps: [{ textMd: '$(x-3)(x+3)=0$', marks: 3 }, { textMd: '$x=3$ أو $x=-3$', marks: 2 }] }, auth);
    expect(ed.json.status).toBe('draft');
    const ap = await c.call('POST', `/api/admin/review/${id}`, { decision: 'approve', reviewer: 'teacher-1' }, auth);
    expect(ap.json.status).toBe('approved');
    const pub = await c.call('GET', `/api/questions/${id}`);
    expect(pub.status).toBe(200);
    expect(pub.json.question).toMatchObject({ marks: 5, year: 2025, round: 1, sourceKind: 'past-paper', sourceUrl: 'https://example.org/papers/2025-r1.pdf' });
    // The map now has real history for that topic.
    const map = await c.call('GET', '/api/map');
    expect(map.json.years).toEqual([2025]);
    const hist = await c.call('GET', `/api/admin/review/${id}`, undefined, auth);
    expect(hist.json.history.map((h: any) => h.decision)).toEqual(['approve', 'edit']);
  });

  it('refuses to approve sample content, and rejects papers without an https source', async () => {
    const c = makeClient(env);
    const r = await c.call('POST', '/api/admin/review/s-001', { decision: 'approve', reviewer: 't' }, auth);
    expect(r.status).toBe(409);
    expect(r.json.code).toBe('sample_cannot_be_approved');
    expect((await c.call('POST', '/api/admin/papers', { examSubjectId: 'g9-math', year: 2024, round: 1, sourceUrl: 'not a url' }, auth)).status).toBe(400);
  });

  it('puts student reports in the queue until a reviewer acts', async () => {
    const c = makeClient(env);
    await c.call('POST', '/api/report', { questionId: 's-004', note: 'خطأ في الخطوة 2' });
    expect((await c.call('GET', '/api/admin/review/queue', undefined, auth)).json.items.some((i: any) => i.id === 's-004' && i.reports === 1)).toBe(true);
    await c.call('POST', '/api/admin/review/s-004', { decision: 'edit', reviewer: 't', notes: 'checked, correct' }, auth);
    expect((await c.call('GET', '/api/admin/review/queue', undefined, auth)).json.items.some((i: any) => i.id === 's-004')).toBe(false);
  });
});
