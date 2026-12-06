// ZF: every module can be switched off; its API answers 404 and the web app is told to hide its screens.
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { MODULE_IDS, MODULES, moduleForScreen, type ModuleId } from '@wizary/shared';
import { bootEnv, makeClient } from './harness';
import { MODULE_ROUTES, moduleForPath } from '../src/lib/modules';
import type { Env } from '../src/env';

const TOKEN = 'switches-admin-token-for-tests-01';
const auth = { authorization: `Bearer ${TOKEN}` };
let env: Env;
let dispose: () => Promise<void>;
beforeAll(async () => {
  ({ env, dispose } = await bootEnv({ seed: true }));
  // The paid modules' server settings are on here, so the test proves the switch itself closes them.
  env = { ...env, ADMIN_TOKEN: TOKEN, PHOTO_MARKING: '1', TUTOR_LIVE: '1' };
});
afterAll(() => dispose());

/** At least one real request per module path family. */
const PROBES: Record<ModuleId, [string, string, unknown?][]> = {
  bank: [['GET', '/api/topics'], ['GET', '/api/questions'], ['GET', '/api/questions/s-001'], ['POST', '/api/questions/s-001/hints', { rung: 1 }], ['POST', '/api/attempts', { questionId: 's-001', score: 1, source: 'self' }]],
  self_check: [['GET', '/api/check/s-001'], ['POST', '/api/check', { questionId: 's-001', answers: [] }]],
  similar: [['GET', '/api/similar/s-001']],
  guided: [['GET', '/api/probes/s-001']],
  levels: [['GET', '/api/levels']],
  progress: [['GET', '/api/progress']],
  notebook: [['GET', '/api/mistakes']],
  mock: [['GET', '/api/mock'], ['POST', '/api/mock/submit', { answers: [] }]],
  map: [['GET', '/api/map'], ['GET', '/api/map/backtest']],
  report: [['POST', '/api/report', { questionId: 's-001', note: 'x' }]],
  public_pages: [['GET', '/papers'], ['GET', '/papers/g9-math'], ['GET', '/solution/s-001'], ['GET', '/sitemap.xml']],
  teacher_packs: [['POST', '/api/packs', { size: 25, teacherRef: 't' }], ['GET', '/api/teacher/abc']],
  passes: [['GET', '/api/passes'], ['GET', '/api/pass/abc']],
  photo_marking: [['POST', '/api/uploads', { contentType: 'image/jpeg', bytes: 1000 }], ['POST', '/api/mark', { questionId: 's-001', imageKey: 'x' }], ['GET', '/api/img/abc']],
  tutor: [['POST', '/api/tutor', { questionId: 's-001', message: 'ليش؟', history: [] }]],
  weekly_paper: [['GET', '/api/offline/pack'], ['GET', '/api/paper/weekly'], ['POST', '/api/paper/submit', {}]],
  family: [['GET', '/api/family/link'], ['POST', '/api/family/link'], ['DELETE', '/api/family/link'], ['GET', '/api/family/card/abc'], ['GET', '/api/family/review/abc'], ['POST', '/api/family/review/abc/later', { questionId: 's-001' }]],
  companion: [['GET', '/api/companion']],
  admission: [['GET', '/api/admission']],
  exam_history: [['GET', '/api/history'], ['GET', '/api/history/g9-math']],
  share_cards: [['GET', '/api/share/week']],
  exam_season: [['GET', '/api/season/subjects?stage=9&branch=general&exams=g9-math']],
  learn: [['GET', '/api/learn'], ['GET', '/api/learn/subject/g9-math'], ['GET', '/api/learn/topic/c1-roots']],
  daily_cards: [['GET', '/api/cards']],
  referral: [['GET', '/api/referral'], ['POST', '/api/referral/code'], ['POST', '/api/referral/redeem', { code: 'ABCDEF' }]],
};

const setSwitch = (key: string, on: boolean) => makeClient(env).call('POST', '/api/admin/switches', { key, on }, auth);
const isClosed = (r: { status: number; json: any }, api: boolean) =>
  r.status === 404 && (api ? r.json?.code === 'module_off' : true);

describe('module registry', () => {
  it('every module owns API paths and has probes for each of them', () => {
    for (const id of MODULE_IDS) {
      expect(MODULE_ROUTES[id].length, id).toBeGreaterThan(0);
      expect(PROBES[id].length, id).toBeGreaterThan(0);
      for (const [, path] of PROBES[id]) expect(moduleForPath(path), path).toBe(id);
      for (const re of MODULE_ROUTES[id]) expect(PROBES[id].some(([, p]) => re.test(p)), `${id} ${re}`).toBe(true);
    }
  });

  it('core paths belong to no module', () => {
    for (const p of ['/api/health', '/api/modules', '/api/exams', '/api/catalog', '/api/session', '/api/pin/redeem', '/api/device/release', '/api/data/delete', '/api/webhooks/wayl', '/api/admin/switches', '/api/calendar', '/api/admin/calendar', '/robots.txt']) {
      expect(moduleForPath(p), p).toBeNull();
    }
  });

  it('maps web screens to their module, most specific first', () => {
    expect(moduleForScreen('/q/s-001/mark')).toBe('self_check');
    expect(moduleForScreen('/q/s-001')).toBe('bank');
    expect(moduleForScreen('/bank?chapter=2')).toBe('bank');
    expect(moduleForScreen('/map/backtest')).toBe('map');
    expect(moduleForScreen('/teacher/tok')).toBe('teacher_packs');
    expect(moduleForScreen('/pass/tok')).toBe('passes');
    expect(moduleForScreen('/goal')).toBe('companion');
    expect(moduleForScreen('/qabool')).toBe('admission');
    expect(moduleForScreen('/history')).toBe('exam_history');
    expect(moduleForScreen('/history/g12-sci-math')).toBe('exam_history');
    expect(moduleForScreen('/home')).toBe('progress');
    expect(moduleForScreen('/season/results')).toBe('exam_season');
    for (const core of ['/', '/about', '/start', '/pin', '/settings', '/review', '/switches']) expect(moduleForScreen(core), core).toBeNull();
  });

  it('GET /api/modules gives the defaults; paid modules stay off without their server setting', async () => {
    const plain = makeClient({ ...env, PHOTO_MARKING: undefined, TUTOR_LIVE: undefined });
    const r = await plain.call('GET', '/api/modules');
    expect(r.status).toBe(200);
    // Z23: every grade has a switch; only the three ministerial years start on.
    expect(r.json.stages).toEqual({ '1': false, '2': false, '3': false, '4': false, '5': false, '6': true, '7': false, '8': false, '9': true, '10': false, '11': false, '12': true });
    for (const id of MODULE_IDS) expect(r.json.modules[id], id).toBe(MODULES[id].needsEnv ? false : MODULES[id].defaultOn);
  });
});

describe.each(MODULE_IDS)('module %s', (id) => {
  it('is reachable while on, 404 everywhere while off, and back when switched on', async () => {
    const c = makeClient(env, {}, `198.51.100.${MODULE_IDS.indexOf(id) + 10}`);
    // A module that starts off (unfinished or waiting for Zaid) is switched on first, then tested the same way.
    if (!MODULES[id].defaultOn) {
      expect(isClosed(await c.call(...(PROBES[id][0]! as [string, string, unknown?])), true)).toBe(true);
      expect((await setSwitch(`module:${id}`, true)).status).toBe(200);
    }
    for (const [method, path, body] of PROBES[id]) {
      const r = await c.call(method, path, body);
      expect(isClosed(r, path.startsWith('/api/')) && r.json?.code === 'module_off', `${method} ${path} while on`).toBe(false);
    }
    expect((await setSwitch(`module:${id}`, false)).status).toBe(200);
    expect((await c.call('GET', '/api/modules')).json.modules[id]).toBe(false);
    for (const [method, path, body] of PROBES[id]) {
      expect(isClosed(await c.call(method, path, body), path.startsWith('/api/')), `${method} ${path} while off`).toBe(true);
    }
    // Other modules are untouched.
    const others = (await c.call('GET', '/api/modules')).json.modules;
    for (const o of MODULE_IDS) if (o !== id && !MODULES[o].needsEnv) expect(others[o], o).toBe(MODULES[o].defaultOn);
    expect((await setSwitch(`module:${id}`, true)).status).toBe(200);
    expect((await c.call('GET', '/api/modules')).json.modules[id]).toBe(true);
    const [method, path, body] = PROBES[id][0]!;
    expect((await c.call(method, path, body)).json?.code).not.toBe('module_off');
    // Back to its default, so the next module's "others untouched" check holds.
    if (!MODULES[id].defaultOn) expect((await setSwitch(`module:${id}`, false)).status).toBe(200);
  });
});

describe('paid modules', () => {
  it('a switch alone never turns on paid AI: without the server setting they stay closed', async () => {
    const plain = { ...env, PHOTO_MARKING: undefined, TUTOR_LIVE: undefined };
    const c = makeClient(plain);
    await makeClient(plain).call('POST', '/api/admin/switches', { key: 'module:tutor', on: true }, auth);
    expect((await c.call('POST', '/api/tutor', { questionId: 's-001', message: 'x', history: [] })).json.code).toBe('module_off');
    expect((await c.call('POST', '/api/mark', { questionId: 's-001', imageKey: 'x' })).json.code).toBe('module_off');
    const page = await c.call('GET', '/api/admin/switches', undefined, auth);
    const tutor = page.json.modules.find((m: any) => m.id === 'tutor');
    expect(tutor).toMatchObject({ switchOn: true, envReady: false, on: false, needsEnv: 'TUTOR_LIVE' });
  });
});

describe('stage and subject switches', () => {
  it('a stage switched off hides its questions, topics and exams', async () => {
    const c = makeClient(env);
    const before = await c.call('GET', '/api/questions?stage=9');
    expect(before.json.questions.length).toBeGreaterThan(0);
    await setSwitch('stage:9', false);
    expect((await c.call('GET', '/api/modules')).json.stages['9']).toBe(false);
    expect((await c.call('GET', '/api/questions?stage=9')).json.questions).toEqual([]);
    expect((await c.call('GET', '/api/questions/s-001')).status).toBe(404);
    expect((await c.call('GET', '/api/topics?stage=9')).json.topics).toEqual([]);
    const exams = (await c.call('GET', '/api/exams')).json.exams;
    expect(exams.find((e: any) => e.id === 'g9-math').live).toBe(false);
    expect(exams.find((e: any) => e.id === 'g12-sci-math').live).toBe(true);
    await setSwitch('stage:9', true);
    expect((await c.call('GET', '/api/questions/s-001')).status).toBe(200);
  });

  it('a subject switched off hides its questions; switched on, they come back', async () => {
    const c = makeClient(env);
    await setSwitch('subject:g9-math', false);
    expect((await c.call('GET', '/api/questions?exam=g9-math')).json.questions).toEqual([]);
    expect((await c.call('GET', '/api/check/s-001')).status).toBe(404);
    const page = await c.call('GET', '/api/admin/switches', undefined, auth);
    expect(page.json.subjects.find((s: any) => s.id === 'g9-math')).toMatchObject({ on: false });
    await setSwitch('subject:g9-math', true);
    expect((await c.call('GET', '/api/questions?exam=g9-math')).json.questions.length).toBeGreaterThan(0);
  });

  it('refuses unknown switches and logs nothing for them', async () => {
    const before = (await makeClient(env).call('GET', '/api/admin/switches', undefined, auth)).json.log.length;
    for (const key of ['module:nope', 'stage:13', 'stage:x', 'subject:g9-nope', 'other:x', 'module:']) {
      expect((await setSwitch(key, false)).status, key).toBe(404);
    }
    const after = (await makeClient(env).call('GET', '/api/admin/switches', undefined, auth)).json.log;
    expect(after.length).toBe(Math.min(20, before));
  });
});

describe('admin switches page', () => {
  it('needs the admin token', async () => {
    const c = makeClient(env);
    expect((await c.call('GET', '/api/admin/switches')).status).toBe(401);
    expect((await c.call('POST', '/api/admin/switches', { key: 'module:map', on: false })).status).toBe(401);
    expect((await c.call('GET', '/api/map')).status).toBe(200);
  });

  it('lists modules, stages, subjects and the latest changes', async () => {
    await setSwitch('module:map', false);
    await setSwitch('module:map', true);
    const r = await makeClient(env).call('GET', '/api/admin/switches', undefined, auth);
    expect(r.json.modules.map((m: any) => m.id)).toEqual([...MODULE_IDS]);
    expect(r.json.stages.map((s: any) => s.stage)).toEqual([12, 11, 10, 9, 8, 7, 6, 5, 4, 3, 2, 1]);
    expect(r.json.stages.filter((s: any) => s.on).map((s: any) => s.stage)).toEqual([12, 9, 6]);
    expect(r.json.subjects.length).toBe(98); // 28 ministerial + 70 for the other grades (Z23);
    expect(r.json.log[0]).toMatchObject({ key: 'module:map', on: true, by: 'zaid' });
    expect(r.json.log[1]).toMatchObject({ key: 'module:map', on: false });
  });

  it('keeps the change log append-only', async () => {
    await expect(env.DB.prepare('DELETE FROM switch_log').run()).rejects.toThrow(/append_only/);
    await expect(env.DB.prepare('UPDATE switch_log SET is_on = 0').run()).rejects.toThrow(/append_only/);
  });
});
