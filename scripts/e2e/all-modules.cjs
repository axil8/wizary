// One browser walk with every learning module on (learn, daily_cards, levels, guided, companion, passes,
// weekly_paper, notebook): a grade-12 science student and a grade-6 pupil, each on a fresh 390 px phone, from the
// welcome flow through a lesson (grade 12; grade 6 has no lessons yet), the free self-check, the mistakes
// notebook, the weekly paper, levels, daily cards, the goal page and the passes page. Fails (exit 1) on any
// check, page error or failed request.
//
// Run against `wrangler dev --local` (ALLOW_DEV_SECRETS=1 in apps/api/.dev.vars; delete it afterwards) with:
//   migrations + seed, `node scripts/pipeline/load.mjs content/pipeline` (local), every loaded item released
//   (UPDATE pipeline_item SET released_at = …), g6-math, g6-science, g12-sci-physics and g12-sci-chemistry live,
//   and the modules above switched on in feature_switch. Production switches are not touched.
//   node scripts/e2e/all-modules.cjs [outdir]
const OUT = process.argv[2] || '/tmp/wizary-all-modules';
require('node:fs').mkdirSync(OUT, { recursive: true });
const { chromium } = require('playwright');

const B = process.env.BASE_URL || 'http://localhost:8787';
const fails = [];
const check = (ok, what) => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${what}`); if (!ok) fails.push(what); };
const seen = (loc, t = 10000) => loc.first().waitFor({ timeout: t }).then(() => true, () => false);

async function student(b, who) {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, locale: 'ar' });
  const p = await ctx.newPage();
  const errs = [];
  p.on('pageerror', (e) => errs.push(String(e)));
  p.on('response', (r) => {
    const path = r.url().slice(B.length);
    if (r.status() >= 400 && r.url().startsWith(B) && !(r.status() === 404 && path === errs.expect404)) errs.push(`${r.status()} ${path}`);
  });
  let n = 0;
  const shot = async (name, full = false) => { await p.waitForTimeout(700); await p.screenshot({ path: `${OUT}/${who}-${String(++n).padStart(2, '0')}-${name}-390.png`, fullPage: full }); };
  const wide = () => p.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);
  return { ctx, p, errs, shot, wide };
}

/** Types a wrong value in every step of the self-check and marks it. */
async function markWrong(p, qid) {
  await p.goto(`${B}/q/${qid}/mark`);
  await p.locator('#step-1').waitFor({ timeout: 15000 });
  const steps = await p.locator('[id^="step-"]').count();
  for (let i = 1; i <= steps; i++) await p.locator(`#step-${i}`).fill('7');
  await p.getByRole('button', { name: 'تم', exact: true }).click().catch(() => {}); // close the maths keypad
  await p.locator('button.btn-primary', { hasText: 'صحّح' }).last().click();
}

/** Starts the weekly paper, finishes it straight away; returns the subject tabs it offered. */
async function paper(p, shot) {
  await p.goto(B + '/paper');
  check(await seen(p.getByText('ابدأ الوقت'), 20000), 'weekly paper intro');
  const chips = await chipNames(p);
  await shot('paper-intro');
  await p.getByText('ابدأ الوقت').click();
  check(await seen(p.getByRole('timer')), 'paper timer runs');
  await p.locator('input.mk-field').first().fill('2').catch(() => {});
  await p.getByRole('button', { name: 'تم', exact: true }).click({ timeout: 2000 }).catch(() => {}); // close the maths keypad
  await p.getByText('أنهيت، صحّح الورقة').click();
  const tick = p.getByText('احسب المجموع');
  if (await tick.isVisible().catch(() => false)) await tick.click();
  check(await seen(p.getByText('مجموعك في ورقة الأسبوع')), 'paper is marked');
  await shot('paper-done');
  return chips;
}

/** The subject tabs of the weekly paper (tablist) or the bank (toolbar «المادة»). */
async function chipNames(p) {
  await p.locator('[aria-label="المادة"] .chip').first().waitFor({ timeout: 10000 }).catch(() => {});
  return p.locator('[role="tablist"][aria-label="المادة"] .chip, [role="toolbar"][aria-label="المادة"] .chip').allInnerTexts();
}

/** The number in the notebook's «كل الأخطاء (n)» tab, once loaded. */
async function notebookCount(p) {
  const n = p.locator('button.chip', { hasText: 'كل الأخطاء' }).locator('.num');
  await n.waitFor({ timeout: 10000 }).catch(() => {});
  return Number(((await n.innerText().catch(() => '')).match(/\d+/) || ['0'])[0]);
}

(async () => {
  const b = await chromium.launch();

  // ── Grade 12, science branch ──────────────────────────────────────────────────────────────────────────
  {
    const { ctx, p, errs, shot, wide } = await student(b, 'g12');
    await p.goto(B + '/start');
    await p.getByRole('button', { name: /السادس الإعدادي/ }).click();
    await p.getByRole('button', { name: /السادس العلمي/ }).click();
    check(await seen(p.getByText('أي مواد تريد؟')), 'g12: subjects step');
    await shot('subjects');
    await p.getByRole('button', { name: 'ابدأ التدريب' }).click();
    await p.waitForURL(/\/learn\/s\/g12-sci-math/, { timeout: 10000 }).catch(() => {});
    check(p.url().includes('/learn/s/g12-sci-math'), 'g12: welcome ends on the maths lessons');
    check(await seen(p.getByText('ابدأ هنا')), 'g12: first lesson marked «ابدأ هنا»');
    await shot('lessons');

    // A lesson, card by card, then the 3 easy tries.
    await p.locator('a[href^="/learn/t/"]').first().click();
    check(await seen(p.getByText('ليش يهمّك؟')), 'g12: lesson opens on the hook card');
    await shot('lesson-hook');
    for (let i = 0; i < 10 && !(await p.getByRole('button', { name: /جرّب 3 أسئلة سهلة/ }).count()); i++) {
      const reveal = p.getByRole('button', { name: /فكّر بأول خطوة|الخطوة التالية|شوف الجواب/ });
      while (await reveal.count()) await reveal.first().click();
      await p.getByRole('button', { name: 'التالي', exact: true }).click();
    }
    await p.getByRole('button', { name: /جرّب 3 أسئلة سهلة/ }).click();
    for (let i = 0; i < 3; i++) {
      await p.locator('.lesson-option').first().click();
      await p.getByRole('button', { name: 'التالي', exact: true }).click();
    }
    check(await seen(p.getByText('الآن بأسلوب الوزاري، من الأسهل')), 'g12: after the tries, the bank questions');
    await shot('lesson-done');

    // Home is the companion with the learn card.
    await p.goto(B + '/home');
    check(await seen(p.getByText('تعلّم قبل ما تحل')), 'g12: home has the learn card');
    check(await seen(p.getByText('خطة اليوم')), 'g12: home is the year companion (plan of the day)');
    await shot('home');

    // Free self-check with a wrong first step; guiding questions only where written.
    await markWrong(p, 'g12p-complex-divide-1');
    check(await seen(p.getByText('درجتك')), 'g12: self-check marks the steps');
    check(await seen(p.getByText(/قبل ما نريك الخطوة|الخطوة الصحيحة/)), 'g12: wrong step shows a guiding question or the right step');
    await shot('self-check');

    // Weekly paper: only grade-12 subjects offered.
    const g12chips = await paper(p, shot);
    check(!g12chips.includes('العلوم'), `g12: paper offers no grade-6 subjects (${g12chips.join('، ')})`);

    // The notebook keeps what was lost, in the paper and in the self-check.
    await p.goto(B + '/mistakes');
    const lost = await notebookCount(p);
    check(lost >= 2, `g12: mistakes notebook has the lost questions (${lost})`);
    await shot('mistakes');

    await p.goto(B + '/levels');
    check(await seen(p.getByText('مستواك بكل موضوع')), 'g12: levels open');
    check(!(await p.getByText(/الأعداد الكبيرة جداً/).count()), 'g12: levels show no grade-6 topics');
    await shot('levels');

    await p.goto(B + '/cards');
    check(await seen(p.locator('.flip')), 'g12: daily cards from the finished lesson');
    await shot('cards');

    await p.goto(B + '/passes');
    check(await seen(p.getByText(/كل مواد السادس العلمي/)), 'g12: passes open on the student\'s own grade');
    check(await seen(p.getByText('الدفع غير مفتوح بعد')), 'g12: payment stays closed (no wayl keys)');
    await shot('passes');

    check(!(await wide()), 'g12: no sideways scroll');
    check(errs.length === 0, `g12: no page errors or failed requests ${errs.join(' | ')}`);
    await ctx.close();
  }

  // ── Grade 6 ───────────────────────────────────────────────────────────────────────────────────────────
  {
    const { ctx, p, errs, shot, wide } = await student(b, 'g6');
    await p.goto(B + '/start');
    await p.getByRole('button', { name: /السادس الابتدائي/ }).click();
    check(await seen(p.getByText('أي مواد تريد؟')), 'g6: subjects step');
    await shot('subjects');
    await p.getByRole('button', { name: 'ابدأ التدريب' }).click();
    await p.waitForURL(/\/bank/, { timeout: 10000 }).catch(() => {});
    // No grade-6 lessons yet: the welcome flow must land on the questions, not on an empty lessons screen.
    check(p.url().includes('/bank?exam=g6-math'), `g6: welcome ends on the maths questions (${p.url().slice(B.length)})`);
    const bankChips = await chipNames(p);
    check(bankChips.length > 0 && bankChips.every((c) => c.includes('السادس الابتدائي')), `g6: bank tabs are grade 6 only (${bankChips.join('، ')})`);
    await shot('bank');

    await p.goto(B + '/learn');
    check(await seen(p.getByText('الدروس قيد التحضير')), 'g6: learn tab says lessons are being prepared');
    check(!(await p.locator('a[href^="/learn/s/g12"]').count()), 'g6: no grade-12 lessons offered');
    errs.expect404 = '/api/learn/subject/g6-math'; // asked for on purpose: a subject with no lessons
    await p.goto(B + '/learn/s/g6-math');
    check(await seen(p.getByText('دروس هذه المادة قيد التحضير')), 'g6: a subject with no lessons is a friendly empty state');

    await p.goto(B + '/home');
    check(await seen(p.getByText('خطة اليوم')), 'g6: home is the year companion');
    await p.waitForLoadState('networkidle');
    check(!(await p.getByText('تعلّم قبل ما تحل').count()), 'g6: no learn card while grade 6 has no lessons');
    await shot('home');

    await markWrong(p, 'g6math-c1-numbers-2');
    check(await seen(p.getByText('درجتك')), 'g6: self-check marks the steps');
    await shot('self-check');

    const chips = await paper(p, shot);
    check(!chips.includes('الفيزياء') && !chips.includes('الكيمياء'), `g6: paper offers no grade-12 subjects (${chips.join('، ')})`);

    await p.goto(B + '/mistakes');
    const lost = await notebookCount(p);
    check(lost >= 2, `g6: mistakes notebook has the lost questions (${lost})`);
    await shot('mistakes');

    await p.goto(B + '/levels');
    check(await seen(p.getByText(/الرياضيات · الفصل 1/)), 'g6: levels grouped by grade-6 subject');
    check(!(await p.getByText(/الأعداد المركبة/).count()), 'g6: levels show no grade-12 topics');
    await shot('levels');

    await p.goto(B + '/cards');
    check(await seen(p.getByText('البطاقات تجي من الدروس')), 'g6: daily cards explain they come with lessons');

    await p.goto(B + '/passes');
    check(await seen(p.getByText(/كل مواد السادس الابتدائي/)), 'g6: passes open on grade 6');
    await shot('passes');

    await p.goto(B + '/settings');
    check(!(await p.getByText(/^الفيزياء$/).count()), 'g6: offline saves list no grade-12 subjects');

    check(!(await wide()), 'g6: no sideways scroll');
    check(errs.length === 0, `g6: no page errors or failed requests ${errs.join(' | ')}`);
    await ctx.close();
  }

  await b.close();
  console.log(fails.length ? `\n${fails.length} failed` : '\nall passed');
  process.exit(fails.length ? 1 : 0);
})();
