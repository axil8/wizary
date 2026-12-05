// Exam map tests. The past papers here are FAKE fixtures that exist only inside this test database.
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { bootEnv, makeClient } from './harness';
import type { Env } from '../src/env';
import { backtest } from '../src/lib/map';

let env: Env;
let dispose: () => Promise<void>;
beforeAll(async () => ({ env, dispose } = await bootEnv({ seed: true })));
afterAll(() => dispose());

async function fixturePaper(year: number, round: 1 | 2, items: [string, number][], status = 'approved') {
  const pid = `fx-${year}-${round}`;
  await env.DB.prepare("INSERT OR IGNORE INTO paper (id, exam_subject_id, year, round, source_url, ingested_at) VALUES (?1, 'g9-math', ?2, ?3, ?4, 0)")
    .bind(pid, year, round, `https://example.org/fixture/${year}-${round}`).run();
  let i = 0;
  for (const [topic, marks] of items) {
    await env.DB.prepare(
      `INSERT INTO question (id, paper_id, topic_id, text_md, marks, difficulty, status, source_kind, created_at, updated_at)
       VALUES (?1, ?2, ?3, 'fixture', ?4, 1, ?5, 'past-paper', 0, 0)`,
    ).bind(`${pid}-${i++}`, pid, topic, marks, status).run();
  }
}

describe('exam map', () => {
  it('is empty history (no years) when only sample content exists', async () => {
    const r = await makeClient(env).call('GET', '/api/map');
    expect(r.status).toBe(200);
    expect(r.json.years).toEqual([]);
    expect(r.json.topics).toHaveLength(13);
    expect(r.json.topics.every((t: any) => t.yearsAppeared === 0)).toBe(true);
    expect(r.json.topics.reduce((a: number, t: any) => a + t.bankCount, 0)).toBe(22);
    const bt = await makeClient(env).call('GET', '/api/map/backtest');
    expect(bt.json.results).toEqual([]);
    expect(bt.json.passes).toBe(false);
  });

  it('counts only approved past-paper questions, with the years they appeared', async () => {
    await fixturePaper(2023, 1, [['c3-quadratic', 10], ['c1-roots', 5]]);
    await fixturePaper(2024, 1, [['c3-quadratic', 8], ['c4-line', 7]]);
    await fixturePaper(2024, 2, [['c4-line', 5]]);
    await fixturePaper(2025, 1, [['c7-prob', 20]], 'draft'); // unverified: must not count
    const r = await makeClient(env).call('GET', '/api/map');
    expect(r.json.years).toEqual([2023, 2024]);
    const quad = r.json.topics.find((t: any) => t.topicId === 'c3-quadratic');
    expect(quad.marksByYear).toEqual({ 2023: 10, 2024: 8 });
    expect(quad.yearsAppeared).toBe(2);
    expect(quad.marksShare).toBeCloseTo(18 / 35);
    expect(r.json.topics.find((t: any) => t.topicId === 'c7-prob').yearsAppeared).toBe(0);
    expect(r.json.papers.map((p: any) => `${p.year}-${p.round}`)).toEqual(['2023-1', '2024-1', '2024-2']);
  });

  it('is reproducible: the same bank gives the same map', async () => {
    const a = await makeClient(env).call('GET', '/api/map');
    const b = await makeClient(env).call('GET', '/api/map');
    const strip = (j: any) => j.topics.map((t: any) => [t.topicId, t.marksByYear, t.marksShare]);
    expect(strip(a.json)).toEqual(strip(b.json));
  });
});

describe('backtest', () => {
  it('ranks on earlier years only and measures next-year coverage', () => {
    const rows = [
      { topic: 'a', year: 2020, marks: 10 }, { topic: 'b', year: 2020, marks: 5 },
      { topic: 'a', year: 2021, marks: 10 }, { topic: 'c', year: 2021, marks: 6 },
      { topic: 'a', year: 2022, marks: 8 }, { topic: 'd', year: 2022, marks: 8 },
    ];
    const r = backtest(rows, 2, 2);
    expect(r).toHaveLength(1);
    expect(r[0]!.testYear).toBe(2022);
    expect(r[0]!.trainYears).toEqual([2020, 2021]);
    expect(r[0]!.topK).toEqual(['a', 'c']); // a=20, c=6, b=5
    expect(r[0]!.coverage).toBe(0.5); // a covers 8 of 16
  });

  it('never looks at the test year when ranking', () => {
    const rows = [
      { topic: 'x', year: 2020, marks: 1 }, { topic: 'x', year: 2021, marks: 1 },
      { topic: 'y', year: 2022, marks: 100 },
    ];
    expect(backtest(rows, 1, 2)[0]!.topK).toEqual(['x']);
  });
});
