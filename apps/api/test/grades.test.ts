// Z23: every grade 1-12. A new grade or subject is added by data alone (rows in D1), with no code change:
// once its rows exist and Zaid switches it on, the catalogue, the bank, topics, exams, the companion and his
// switches page all carry it. Grades without a national exam are free practice: nothing is sold for them.
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { gradeLabel, stageAr, type CatalogResponse } from '@wizary/shared';
import { bootEnv, makeClient } from './harness';
import { passPrice } from '../src/lib/passes';
import type { Env } from '../src/env';

const TOKEN = 'grades-admin-token-for-tests-0001';
const auth = { authorization: `Bearer ${TOKEN}` };
let env: Env;
let dispose: () => Promise<void>;
beforeAll(async () => {
  ({ env, dispose } = await bootEnv({ seed: true }));
  env = { ...env, ADMIN_TOKEN: TOKEN };
});
afterAll(() => dispose());

const setSwitch = (key: string, on: boolean) => makeClient(env).call('POST', '/api/admin/switches', { key, on }, auth);
const catalog = async () => (await makeClient(env).call('GET', '/api/catalog')).json as CatalogResponse;
const now = 1_790_000_000_000;

/** A brand-new subject with one chapter and one sample question: pure data, as the content pipeline loads it. */
async function addSubject(id: string, stage: number, subject: string, nameAr: string) {
  await env.DB.batch([
    env.DB.prepare("INSERT INTO exam_subject (id, stage, branch, subject, name_ar, marking_kind, live, sort) VALUES (?1, ?2, 'general', ?3, ?4, 'short', 0, 9)").bind(id, stage, subject, nameAr),
    env.DB.prepare("INSERT INTO topic (id, exam_subject_id, chapter_no, chapter_name, name, sort) VALUES (?1, ?2, 1, 'الفصل الأول', 'موضوع', 1)").bind(`${id}-t1`, id),
    env.DB.prepare(
      "INSERT INTO question (id, topic_id, text_md, marks, difficulty, status, source_kind, created_at, updated_at) VALUES (?1, ?2, 'سؤال تجريبي', 2, 1, 'draft-sample', 'sample', ?3, ?3)",
    ).bind(`${id}-q1`, `${id}-t1`, now),
    env.DB.prepare("INSERT INTO solution_step (question_id, ord, text_md, marks) VALUES (?1, 1, 'الخطوة', 2)").bind(`${id}-q1`),
  ]);
}

describe('grades 1-12 in the catalogue', () => {
  it('lists every grade with its tracks and age band; only 6, 9 and 12 start on', async () => {
    const { grades } = await catalog();
    expect(grades.map((g) => g.stage).sort((a, b) => a - b)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]);
    expect(grades.filter((g) => g.live).map((g) => g.stage).sort((a, b) => a - b)).toEqual([6, 9, 12]);
    expect(grades.filter((g) => g.ministerial).map((g) => g.stage).sort((a, b) => a - b)).toEqual([6, 9, 12]);
    const by = new Map(grades.map((g) => [g.stage, g]));
    expect(by.get(2)).toMatchObject({ level: 'primary', band: 'early', branches: ['general'] });
    expect(by.get(5)).toMatchObject({ band: 'primary' });
    expect(by.get(8)).toMatchObject({ level: 'intermediate', band: 'teen' });
    expect(by.get(11)).toMatchObject({ level: 'preparatory', band: 'senior', branches: ['scientific', 'literary'] });
    // The ministerial years come first, as students look for them.
    expect(grades.slice(0, 3).map((g) => g.stage)).toEqual([12, 9, 6]);
  });

  it('names every year the way students say it', () => {
    expect([1, 4, 6, 7, 9, 10, 12].map(gradeLabel)).toEqual([
      'الأول الابتدائي', 'الرابع الابتدائي', 'السادس الابتدائي', 'الأول المتوسط', 'الثالث المتوسط', 'الرابع الإعدادي', 'السادس الإعدادي',
    ]);
    expect(stageAr(12, 'scientific')).toBe('السادس العلمي');
    expect(stageAr(11, 'literary')).toBe('الخامس الأدبي');
    expect(stageAr(8, 'general')).toBe('الثاني المتوسط');
  });

  it('a switched-off grade shows nothing to students, even with a live subject in it', async () => {
    const c = makeClient(env);
    await env.DB.prepare("UPDATE exam_subject SET live = 1 WHERE id = 'g7-math'").run();
    expect((await c.call('GET', '/api/exams')).json.exams.find((e: any) => e.id === 'g7-math').live).toBe(false);
    expect((await c.call('GET', '/api/topics?stage=7')).json.topics).toEqual([]);
    await env.DB.prepare("UPDATE exam_subject SET live = 0 WHERE id = 'g7-math'").run();
  });
});

describe('a new grade or subject by data alone', () => {
  it('a new subject in a new grade appears everywhere once its rows exist and both switches are on', async () => {
    const c = makeClient(env);
    await addSubject('g4-computer', 4, 'computer', 'الحاسوب');
    // Rows exist, switches off: listed for Zaid, invisible to students.
    expect((await catalog()).subjects.find((e) => e.id === 'g4-computer')).toMatchObject({ live: false, nameAr: 'الحاسوب' });
    expect((await c.call('GET', '/api/questions?stage=4')).json.questions).toEqual([]);
    expect((await c.call('GET', '/api/questions/g4-computer-q1')).status).toBe(404);

    expect((await setSwitch('subject:g4-computer', true)).status).toBe(200);
    expect((await c.call('GET', '/api/questions?stage=4')).json.questions).toEqual([]); // the grade is still off
    expect((await setSwitch('stage:4', true)).status).toBe(200);

    const cat = await catalog();
    expect(cat.grades.find((g) => g.stage === 4)?.live).toBe(true);
    expect(cat.subjects.find((e) => e.id === 'g4-computer')).toMatchObject({ live: true, samples: 1 });
    expect((await c.call('GET', '/api/modules')).json.stages['4']).toBe(true);
    expect((await c.call('GET', '/api/questions?stage=4')).json.questions.map((q: any) => q.id)).toEqual(['g4-computer-q1']);
    expect((await c.call('GET', '/api/questions?subject=computer')).json.questions).toHaveLength(1);
    expect((await c.call('GET', '/api/questions/g4-computer-q1')).status).toBe(200);
    expect((await c.call('GET', '/api/topics?exam=g4-computer')).json.topics).toHaveLength(1);
    await setSwitch('module:companion', true);
    const comp = await c.call('GET', '/api/companion?stage=4&branch=general');
    expect(comp.json.subjects.find((s: any) => s.id === 'g4-computer')).toMatchObject({ open: true, total: 1 });

    const page = (await makeClient(env).call('GET', '/api/admin/switches', undefined, auth)).json;
    expect(page.stages.find((s: any) => s.stage === 4).on).toBe(true);
    expect(page.subjects.find((s: any) => s.id === 'g4-computer')).toMatchObject({ on: true, questions: 1 });
    expect(page.log.slice(0, 3).map((l: any) => l.key)).toEqual(['module:companion', 'stage:4', 'subject:g4-computer']);

    // Off again hides it again.
    await setSwitch('stage:4', false);
    expect((await c.call('GET', '/api/questions/g4-computer-q1')).status).toBe(404);
  });

  it('a grade row added by data is a full grade: its tracks, band and switch come from the row', async () => {
    // Take grade 7 out entirely, then add it back as a new row, the way a new grade would arrive.
    await env.DB.batch([
      env.DB.prepare("DELETE FROM exam_subject WHERE stage = 7"),
      env.DB.prepare('DELETE FROM grade WHERE stage = 7'),
    ]);
    expect((await catalog()).grades.some((g) => g.stage === 7)).toBe(false);
    expect((await setSwitch('stage:7', true)).status).toBe(404); // no row, no switch

    await env.DB.prepare(`INSERT INTO grade (stage, level, branches, ministerial, band, live, sort) VALUES (7, 'intermediate', '["general"]', 0, 'teen', 0, 7)`).run();
    await addSubject('g7-science', 7, 'science', 'العلوم');
    await setSwitch('subject:g7-science', true);
    await setSwitch('stage:7', true);
    const cat = await catalog();
    expect(cat.grades.find((g) => g.stage === 7)).toMatchObject({ live: true, band: 'teen', branches: ['general'], ministerial: false });
    expect((await makeClient(env).call('GET', '/api/questions?stage=7')).json.questions.map((q: any) => q.id)).toEqual(['g7-science-q1']);
  });

  it('the database refuses a subject on a track its grade does not have, an unknown grade or a bad key', async () => {
    const ins = (id: string, stage: number, branch: string, subject: string) =>
      env.DB.prepare("INSERT INTO exam_subject (id, stage, branch, subject, name_ar, marking_kind, sort) VALUES (?1, ?2, ?3, ?4, 'x', 'short', 1)").bind(id, stage, branch, subject).run();
    await expect(ins('g4-sci-x', 4, 'scientific', 'physics')).rejects.toThrow(/exam_subject_branch/);
    await expect(ins('g11-x', 11, 'general', 'physics')).rejects.toThrow(/exam_subject_branch/);
    await expect(ins('g13-x', 13, 'general', 'math')).rejects.toThrow();
    await expect(ins('g4-x', 4, 'general', 'math2')).rejects.toThrow(/CHECK/);
    await expect(env.DB.prepare("INSERT INTO grade (stage, level, branches, ministerial, band, sort) VALUES (13, 'primary', '[\"general\"]', 0, 'early', 1)").run()).rejects.toThrow(/CHECK/);
    await expect(env.DB.prepare("UPDATE grade SET band = 'baby' WHERE stage = 1").run()).rejects.toThrow(/CHECK/);
  });

  it('sells nothing for grades without a national exam', () => {
    expect(passPrice(4, 'branch')).toBeNull();
    expect(passPrice(11, 'subject')).toBeNull();
    expect(passPrice(12, 'branch')).toBeGreaterThan(0);
  });
});

describe('no grade list in code', () => {
  // The grades a screen shows come from the catalogue, never from a hard-coded list. Allowed: the shared
  // tables that only exist for the three national exams (prices, exam dates, paper length, entitlements).
  const roots = ['apps/web/src', 'apps/api/src', 'packages/shared/src'].map((r) => join(import.meta.dirname, '..', '..', '..', r));
  const allowed = /packages\/shared\/src\/(limits|season|paper|schemas|grades)\.ts$|apps\/api\/src\/routes\/passes\.ts$/;
  const files: string[] = [];
  const walk = (d: string) => readdirSync(d).forEach((f) => {
    const p = join(d, f);
    if (statSync(p).isDirectory()) walk(p);
    else if (/\.(ts|tsx)$/.test(f)) files.push(p);
  });
  roots.forEach(walk);

  // A check for one grade's own feature (the admission guide is grade 12 only) is fine; a list of grades or a
  // grade's name typed out is not.
  it('keeps grade lists and grade names out of screens and routes', () => {
    const bad = /\[\s*(12,\s*9,\s*6|6,\s*9,\s*12)\s*\]|stage\s*===\s*(6|9)\b|'(السادس|الثالث) (الابتدائي|المتوسط|الإعدادي)'/;
    const hits = files.filter((f) => !allowed.test(f.replace(/\\/g, '/')) && bad.test(readFileSync(f, 'utf8')));
    expect(hits).toEqual([]);
  });
});
