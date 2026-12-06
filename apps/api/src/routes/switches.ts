// Zaid's switches page (ZF): every module, every stage and every exam subject, on or off. Mounted under
// /api/admin, so Bearer ADMIN_TOKEN is already checked. Each change also writes an append-only switch_log row.
import { Hono } from 'hono';
import * as v from 'valibot';
import { vValidator } from '@hono/valibot-validator';
import { MODULE_IDS, MODULES, isModuleId, moduleKey, stageKey } from '@wizary/shared';
import type { AppEnv } from '../app';
import { fail } from '../lib/http';
import { envAllows, loadSwitches } from '../lib/modules';

export const switches = new Hono<AppEnv>();

switches.get('/switches', async (c) => {
  const sw = await loadSwitches(c.env.DB);
  const [subjects, log] = await Promise.all([
    c.env.DB.prepare(
      `SELECT e.id, e.stage, e.branch, e.name_ar, e.live,
              (SELECT COUNT(*) FROM question q JOIN topic t ON t.id = q.topic_id
                WHERE t.exam_subject_id = e.id AND q.status IN ('approved', 'draft-sample')) AS questions
         FROM exam_subject e ORDER BY e.stage DESC, e.branch DESC, e.sort`,
    ).all<{ id: string; stage: number; branch: string; name_ar: string; live: number; questions: number }>(),
    c.env.DB.prepare('SELECT key, is_on, at, by FROM switch_log ORDER BY id DESC LIMIT 20').all<{ key: string; is_on: number; at: number; by: string }>(),
  ]);
  return c.json({
    modules: MODULE_IDS.map((id) => {
      const m = MODULES[id];
      const stored = sw.get(moduleKey(id));
      const envReady = envAllows(c.env, id);
      return {
        id, nameAr: m.nameAr, descAr: m.descAr, defaultOn: m.defaultOn,
        switchOn: stored ?? m.defaultOn, changed: stored !== undefined,
        needsEnv: m.needsEnv ?? null, envReady, on: envReady && (stored ?? m.defaultOn),
      };
    }),
    stages: [12, 9, 6].map((n) => ({ stage: n, on: sw.get(stageKey(n)) ?? true })),
    subjects: subjects.results.map((s) => ({ id: s.id, stage: s.stage, branch: s.branch, nameAr: s.name_ar, on: s.live === 1, questions: s.questions })),
    log: log.results.map((l) => ({ key: l.key, on: l.is_on === 1, at: l.at, by: l.by })),
  });
});

const SwitchIn = v.object({
  key: v.pipe(v.string(), v.maxLength(60)),
  on: v.boolean(),
  by: v.optional(v.pipe(v.string(), v.minLength(1), v.maxLength(40))),
});

switches.post('/switches', vValidator('json', SwitchIn, (r) => { if (!r.success) fail(400, 'bad_request'); }), async (c) => {
  const { key, on, by = 'zaid' } = c.req.valid('json');
  const now = c.get('now');
  const val = on ? 1 : 0;
  const log = c.env.DB.prepare('INSERT INTO switch_log (key, is_on, at, by) VALUES (?1, ?2, ?3, ?4)').bind(key, val, now, by);
  const [kind, name = ''] = key.split(/:(.*)/s);
  if (kind === 'module' || kind === 'stage') {
    if (kind === 'module' && !isModuleId(name)) fail(404, 'unknown_switch');
    if (kind === 'stage' && !['6', '9', '12'].includes(name)) fail(404, 'unknown_switch');
    const stored = kind === 'module' ? moduleKey(name as never) : stageKey(Number(name));
    await c.env.DB.batch([
      c.env.DB.prepare(
        `INSERT INTO feature_switch (key, is_on, updated_at, updated_by) VALUES (?1, ?2, ?3, ?4)
         ON CONFLICT(key) DO UPDATE SET is_on = excluded.is_on, updated_at = excluded.updated_at, updated_by = excluded.updated_by`,
      ).bind(stored, val, now, by),
      log,
    ]);
  } else if (kind === 'subject') {
    // Check first: the log is append-only, so an unknown subject must not leave a row behind.
    if (!(await c.env.DB.prepare('SELECT 1 FROM exam_subject WHERE id = ?1').bind(name).first())) fail(404, 'unknown_switch');
    await c.env.DB.batch([c.env.DB.prepare('UPDATE exam_subject SET live = ?2 WHERE id = ?1').bind(name, val), log]);
  } else {
    fail(404, 'unknown_switch');
  }
  return c.json({ ok: true, key, on });
});
