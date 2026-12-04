import { Hono } from 'hono';
import type { AppEnv } from '../app';
import { getCaller } from '../lib/caller';
import { visibleWhere } from '../lib/bank';
import { COVERAGE_GATE, backtest, buildMap, topicYearMarks } from '../lib/map';

export const map = new Hono<AppEnv>();

map.get('/map', async (c) => {
  const caller = await getCaller(c);
  return c.json(await buildMap(c.env, caller.owner, visibleWhere(c.env)));
});

map.get('/map/backtest', async (c) => {
  const rows = await topicYearMarks(c.env.DB);
  const results = backtest(rows);
  const mean = results.length ? results.reduce((a, r) => a + r.coverage, 0) / results.length : null;
  return c.json({
    k: 10,
    gate: COVERAGE_GATE,
    results,
    meanCoverage: mean,
    passes: mean !== null && results.every((r) => r.coverage >= COVERAGE_GATE),
    nearRepeats: null, // not measured yet: needs question-level similarity over verified papers
    years: [...new Set(rows.map((r) => r.year))].sort((a, b) => a - b),
  });
});
