// Z12: the subject catalogue behind the landing page and the welcome flow.
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { CatalogEntry } from '@wizary/shared';
import { bootEnv, makeClient } from './harness';
import type { Env } from '../src/env';

const TOKEN = 'catalog-admin-token-for-tests-0001';
const auth = { authorization: `Bearer ${TOKEN}` };
let env: Env;
let dispose: () => Promise<void>;
beforeAll(async () => {
  ({ env, dispose } = await bootEnv({ seed: true }));
  env = { ...env, ADMIN_TOKEN: TOKEN };
});
afterAll(() => dispose());

async function catalog(e: Env = env) {
  const res = await makeClient(e).app.request('http://localhost/api/catalog', {}, e);
  expect(res.status).toBe(200);
  return ((await res.json()) as { subjects: CatalogEntry[] }).subjects;
}
const find = (list: CatalogEntry[], id: string) => list.find((e) => e.id === id)!;

describe('GET /api/catalog', () => {
  it('lists every subject of every grade 1-12, samples apart from approved', async () => {
    const list = await catalog();
    expect(new Set(list.map((e) => e.stage))).toEqual(new Set([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]));
    // Grades without a national exam start switched off (Z23): their subjects are listed, never live.
    expect(list.filter((e) => ![6, 9, 12].includes(e.stage)).every((e) => !e.live)).toBe(true);
    const g9 = find(list, 'g9-math');
    expect(g9.samples).toBeGreaterThan(0); // the 22 grade-9 samples
    expect(g9.approved).toBe(0); // a sample is never counted as approved
    expect(g9.published).toBe(0);
    expect(find(list, 'g12-lit-history')).toMatchObject({ approved: 0, samples: 0, nameAr: 'التاريخ' });
  });

  it('hides sample counts when samples are switched off', async () => {
    const list = await catalog({ ...env, SHOW_SAMPLES: '0' });
    expect(list.every((e) => e.samples === 0)).toBe(true);
  });

  it('counts an approved past-paper question as approved and published', async () => {
    const c = makeClient(env);
    await c.call('POST', '/api/admin/papers', { examSubjectId: 'g9-math', year: 2024, round: 2, sourceUrl: 'https://example.org/papers/2024-r2.pdf' }, auth);
    const id = (await c.call('POST', '/api/admin/questions', {
      paperId: 'g9-math-2024-r2', number: '1', topicId: 'c3-quadratic', textMd: 'حل المعادلة $x^2-4=0$', difficulty: 1,
      steps: [{ textMd: '$(x-2)(x+2)=0$', marks: 2 }],
    }, auth)).json.questionId as string;
    expect(find(await catalog(), 'g9-math').approved).toBe(0); // still a draft
    await c.call('POST', `/api/admin/review/${id}`, { decision: 'approve', reviewer: 'zaid' }, auth);
    expect(find(await catalog(), 'g9-math')).toMatchObject({ approved: 1, published: 1 });
  });
});
