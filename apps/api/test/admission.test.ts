// قبول (Z22): the published minimums are history with a source, copied as printed. These checks catch a typo
// in the data file and keep the guide from ever showing a number without its year and source.
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { ADMISSION_SUBJECTS, MODULES, average, latest, standing } from '@wizary/shared';
import { ADMISSION } from '../src/lib/admission-data';
import { bootEnv, makeClient } from './harness';
import type { Env } from '../src/env';

describe('admission data', () => {
  const sources = new Map(ADMISSION.sources.map((s) => [s.id, s]));

  it('every point has a known source of the same year, with a real https link', () => {
    for (const s of ADMISSION.sources) expect(s.url, s.id).toMatch(/^https:\/\//);
    for (const p of ADMISSION.programs) {
      expect(p.history.length, p.id).toBeGreaterThan(0);
      for (const h of p.history) {
        const s = sources.get(h.source);
        expect(s, `${p.id} ${h.source}`).toBeDefined();
        expect(s!.year, p.id).toBe(h.year);
      }
    }
  });

  it('each published total matches its average (total / 7, two decimals)', () => {
    for (const p of ADMISSION.programs) {
      for (const h of p.history) {
        expect(h.avg, p.id).toBeGreaterThanOrEqual(50);
        expect(h.avg, p.id).toBeLessThanOrEqual(105);
        if (h.total !== null) expect(Math.abs(h.total / 7 - h.avg), `${p.id} ${h.year}`).toBeLessThanOrEqual(0.006);
      }
    }
  });

  it('history is newest first, programme ids are unique and every programme has a governorate', () => {
    const ids = new Set<string>();
    for (const p of ADMISSION.programs) {
      expect(ids.has(p.id), p.id).toBe(false);
      ids.add(p.id);
      expect(p.govAr.length).toBeGreaterThan(0);
      const years = p.history.map((h) => h.year);
      expect([...years].sort().reverse(), p.id).toEqual(years);
    }
    expect(ADMISSION.programs.filter((p) => p.branch === 'lit').length).toBeGreaterThan(5);
  });

  it('only past published years: no year after the one whose admissions are done, no estimates', () => {
    for (const p of ADMISSION.programs) for (const h of p.history) expect(h.year <= '2025-2026', p.id).toBe(true);
  });

  it('stays off and unapproved until Zaid checks the numbers', () => {
    expect(ADMISSION.approved).toBe(false);
    expect(MODULES.admission.defaultOn).toBe(false);
  });

  it('a few numbers checked by hand against the ministry file 2024-2025', () => {
    const find = (uni: string, college: string, branch: 'sci' | 'lit') =>
      ADMISSION.programs.find((p) => p.uniAr === uni && p.collegeAr === college && p.branch === branch && p.gender === 'mixed')!;
    expect(find('جامعة بغداد', 'كلية الطب', 'sci').history.find((h) => h.year === '2024-2025')!.avg).toBe(100.89);
    expect(find('جامعة بغداد', 'كلية القانون', 'lit').history.find((h) => h.year === '2024-2025')!.avg).toBe(91.43);
    expect(latest(find('جامعة البصرة', 'كلية الطب', 'sci'))!.avg).toBe(99.29);
  });
});

describe('average and standing', () => {
  it('seven subjects per branch, average is the mean to 2 decimals', () => {
    expect(ADMISSION_SUBJECTS.sci).toHaveLength(7);
    expect(ADMISSION_SUBJECTS.lit).toHaveLength(7);
    expect(average([96, 91, 88, 93, 90, 94, 89])).toBe(91.57);
  });
  it('within one point either way is the edge', () => {
    expect(standing(92, 90)).toBe('within');
    expect(standing(91, 90)).toBe('within');
    expect(standing(90.5, 90)).toBe('edge');
    expect(standing(89.2, 90)).toBe('edge');
    expect(standing(89, 90)).toBe('above');
  });
});

describe('GET /api/admission', () => {
  let env: Env;
  let dispose: () => Promise<void>;
  beforeAll(async () => {
    ({ env, dispose } = await bootEnv({ seed: true }));
    env = { ...env, ADMIN_TOKEN: 'admission-admin-token-for-tests-01' };
  });
  afterAll(() => dispose());

  it('is closed while the module is off, and serves the data with sources once on', async () => {
    const c = makeClient(env);
    const off = await c.call('GET', '/api/admission');
    expect(off.status).toBe(404);
    expect(off.json.code).toBe('module_off');
    await c.call('POST', '/api/admin/switches', { key: 'module:admission', on: true }, { authorization: 'Bearer admission-admin-token-for-tests-01' });
    const r = await c.call('GET', '/api/admission');
    expect(r.status).toBe(200);
    expect(r.json.sources.length).toBe(ADMISSION.sources.length);
    expect(r.json.programs.length).toBe(ADMISSION.programs.length);
    expect(r.json.approved).toBe(false);
  });
});
