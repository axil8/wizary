import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { bootEnv, makeClient } from './harness';
import type { Env } from '../src/env';

const TOKEN = 'public-admin-token-for-tests-0001';
const auth = { authorization: `Bearer ${TOKEN}` };
let env: Env;
let dispose: () => Promise<void>;
beforeAll(async () => {
  ({ env, dispose } = await bootEnv({ seed: true }));
  // SHOW_SAMPLES is on (as in production today): the public pages must still never show a sample.
  env = { ...env, ADMIN_TOKEN: TOKEN };
});
afterAll(() => dispose());

async function page(path: string) {
  const res = await makeClient(env).app.request(`http://localhost${path}`, {}, env);
  return { status: res.status, headers: res.headers, text: await res.text() };
}

const BANNED = /(مرشحات|مرشحة|متوقع|توقعات|تسريبات|تسريب|predicted|leak)/i;
const ARABIC_INDIC = /[٠-٩۰-۹]/;

let approvedId = '';
let draftId = '';

describe('public question pages', () => {
  it('shows no sample, even with SHOW_SAMPLES on', async () => {
    expect((await page('/solution/s-001')).status).toBe(404);
    const hub = await page('/papers');
    expect(hub.status).toBe(200);
    expect(hub.text).toContain('لم ننشر أسئلة محلولة بعد');
    expect(hub.text).not.toContain('s-001');
    const sm = await page('/sitemap.xml');
    expect(sm.text).not.toContain('/solution/');
  });

  it('renders an approved past-paper question as full HTML with no JavaScript', async () => {
    const c = makeClient(env);
    await c.call('POST', '/api/admin/papers', { examSubjectId: 'g9-math', year: 2025, round: 1, sourceUrl: 'https://example.org/papers/2025-r1.pdf' }, auth);
    const mk = async (number: string, textMd: string) =>
      (await c.call('POST', '/api/admin/questions', {
        paperId: 'g9-math-2025-r1', number, topicId: 'c3-quadratic', textMd, difficulty: 1,
        steps: [{ textMd: '$(x-3)(x+3)=0$', marks: 2 }, { textMd: '$x=3$ أو $x=-3$', marks: 2 }],
      }, auth)).json.questionId as string;
    approvedId = await mk('3', 'حل المعادلة $x^2-9=0$');
    draftId = await mk('4', 'حل المعادلة $x^2-16=0$');
    await env.DB.batch([
      env.DB.prepare("INSERT INTO hint_rung (question_id, rung, kind, text_md) VALUES (?1, 1, 'nudge', 'الطرف الأيسر فرق بين مربعين.'), (?1, 2, 'goal', 'حلّل إلى عاملين.'), (?1, 3, 'step', '$(x-3)(x+3)=0$')").bind(approvedId),
      env.DB.prepare("INSERT INTO step_mistake (question_id, step_ord, sort, mistake_md, why_md) VALUES (?1, 2, 1, 'كتابة $x=3$ فقط', 'للمعادلة جذران، ونسيان أحدهما يضيع درجة.')").bind(approvedId),
    ]);

    // A draft is never public.
    expect((await page(`/solution/${approvedId}`)).status).toBe(404);
    expect((await c.call('POST', `/api/admin/review/${approvedId}`, { decision: 'approve', reviewer: 'zaid' }, auth)).json.status).toBe('approved');

    const p = await page(`/solution/${approvedId}`);
    expect(p.status).toBe(200);
    expect(p.headers.get('content-type')).toContain('text/html');
    expect(p.headers.get('content-security-policy')).toContain("default-src 'none'");
    expect(p.headers.get('cache-control')).toContain('public');
    expect(p.text).toMatch(/^<!doctype html>\n<html lang="ar" dir="rtl">/);
    expect(p.text).not.toMatch(/<script/i);
    expect(p.text).toContain('<title>حل س3 الرياضيات الثالث المتوسط وزاري 2025 الدور الأول | وزاري</title>');
    expect(p.text).toContain('<math'); // maths rendered on the server (MathML)
    expect(p.text).toContain('الطرف الأيسر فرق بين مربعين.');
    expect(p.text).toContain('تلميح <span class="num">3</span> ·');
    expect(p.text).toContain('<span class="num">4</span> درجات'); // Arabic counted noun
    expect(p.text).toContain('<meta name="description" content="حل المعادلة x^2-9=0 ');
    expect(p.text).toContain('للمعادلة جذران');
    expect(p.text).toContain(`href="/q/${approvedId}"`); // free self-check in the app
    expect(p.text).toContain('https://example.org/papers/2025-r1.pdf');
    expect(p.text).toContain('لا علاقة له بوزارة التربية العراقية');
    expect(p.text).toContain(`<link rel="canonical" href="http://localhost/solution/${approvedId}">`);
    expect(p.text).not.toMatch(BANNED);
    expect(p.text).not.toMatch(ARABIC_INDIC);
    // The unapproved sibling is not linked from it.
    expect(p.text).not.toContain(draftId);
  });

  it('lists only approved questions on the hub, the subject page and the sitemap', async () => {
    const hub = await page('/papers');
    expect(hub.text).toContain('href="/papers/g9-math"');
    const ex = await page('/papers/g9-math');
    expect(ex.status).toBe(200);
    expect(ex.text).toContain(`/solution/${approvedId}`);
    expect(ex.text).not.toContain(draftId);
    expect(ex.text).not.toContain('s-001');
    expect(ex.text).not.toMatch(BANNED);
    expect((await page('/papers/g12-sci-math')).status).toBe(404); // nothing public there yet
    const sm = await page('/sitemap.xml');
    expect(sm.headers.get('content-type')).toContain('xml');
    expect(sm.text).toContain(`<loc>http://localhost/solution/${approvedId}</loc>`);
    expect(sm.text).toContain('<loc>http://localhost/papers/g9-math</loc>');
    expect(sm.text).not.toContain(draftId);
    expect(sm.text).not.toContain('s-0');
  });

  it('drops a question the moment it is rejected or held back by the pipeline', async () => {
    const c = makeClient(env);
    // Approve the sibling, then hold it as an unreleased pipeline item: the predicate must still hide it.
    await c.call('POST', `/api/admin/review/${draftId}`, { decision: 'approve', reviewer: 'zaid' }, auth);
    expect((await page(`/solution/${draftId}`)).status).toBe(200);
    expect((await page(`/solution/${approvedId}`)).text).toContain(`href="/solution/${draftId}" rel="next"`);
    await env.DB.prepare("INSERT INTO pipeline_item (question_id, run_id, run_title, content_hash, verdict, queue_why, review_json, released_at, loaded_at) VALUES (?1, 'r', 'r', 'h', 'verified', 'none', '{}', NULL, 0)")
      .bind(draftId).run();
    expect((await page(`/solution/${draftId}`)).status).toBe(404);
    expect((await page('/sitemap.xml')).text).not.toContain(draftId);

    await c.call('POST', `/api/admin/review/${approvedId}`, { decision: 'reject', reviewer: 'zaid', notes: 'wrong split' }, auth);
    const gone = await page(`/solution/${approvedId}`);
    expect(gone.status).toBe(404);
    expect(gone.text).toContain('noindex');
    expect((await page('/sitemap.xml')).text).not.toContain('/solution/');
  });

  it('serves robots.txt and leaves the API untouched', async () => {
    const r = await page('/robots.txt');
    expect(r.text).toContain('Disallow: /api/');
    expect(r.text).toContain('Sitemap: http://localhost/sitemap.xml');
    expect((await page('/solution/bad id!')).status).toBe(404);
    const api = await makeClient(env).call('GET', '/api/nope');
    expect(api.status).toBe(404);
    expect(api.json.code).toBe('not_found');
    expect(api.headers.get('content-security-policy')).toBeNull();
  });
});
