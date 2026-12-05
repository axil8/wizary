import { Hono } from 'hono';
import type { AppEnv } from '../app';
import { getCaller } from '../lib/caller';
import { parseExamFilter, visibleWhere } from '../lib/bank';
import { fail } from '../lib/http';
import { COVERAGE_GATE, backtest, buildMap, topicYearMarks } from '../lib/map';

export const map = new Hono<AppEnv>();

map.get('/map', async (c) => {
  const filter = parseExamFilter((k) => c.req.query(k));
  if (!filter) fail(400, 'bad_request');
  const caller = await getCaller(c);
  return c.json(await buildMap(c.env, caller.owner, visibleWhere(c.env), filter));
});

map.get('/map/backtest', async (c) => {
  const filter = parseExamFilter((k) => c.req.query(k));
  if (!filter) fail(400, 'bad_request');
  const rows = await topicYearMarks(c.env.DB, filter);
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
