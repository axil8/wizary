// Browser walk of the all-grades flow (Z23, absorbs Z18's "a grade-6 flow passes a browser test at 390"):
// pick grade 6 in the welcome flow on a 390 px phone, open the bank and a question, and check the primary age
// band is applied (larger type, plainer words, bigger keys). Then, when grade 4 is switched on, pick it and
// check the early band. Fails (exit 1) on any check or page error.
// Run against `wrangler dev` with migrations and the seed applied: node scripts/e2e/grades.cjs [outdir]
const OUT = process.argv[2] || '/tmp/wizary-grades';
require('node:fs').mkdirSync(OUT, { recursive: true });
const { chromium } = require('playwright');

const fails = [];
const check = (ok, what) => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${what}`); if (!ok) fails.push(what); };

(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, locale: 'ar' });
  const p = await ctx.newPage();
  const errs = [];
  p.on('pageerror', (e) => errs.push(String(e)));
  const B = process.env.BASE_URL || 'http://localhost:8787';
  const px = (sel) => p.locator(sel).first().evaluate((el) => parseFloat(getComputedStyle(el).fontSize));

  // 1. Grade 6.
  await p.goto(B + '/start');
  await p.getByRole('button', { name: /السادس الابتدائي/ }).waitFor({ timeout: 15000 });
  await p.screenshot({ path: OUT + '/1-grades-390.png' });
  await p.getByRole('button', { name: /السادس الابتدائي/ }).click();
  await p.getByText('أي مواد تريد؟').waitFor();
  await p.screenshot({ path: OUT + '/2-subjects-g6-390.png' });
  await p.getByRole('button', { name: 'ابدأ التدريب' }).click().catch(() => {});
  // Grade 6 may have no content yet: either way the band is set once the choice is saved.
  await p.waitForTimeout(800);
  check((await p.evaluate(() => document.documentElement.dataset.band)) === 'primary', 'grade 6 → band primary');

  // A question in the primary band (grade 9's sample bank has the questions; the band follows the student).
  await p.goto(B + '/q/s-001');
  await p.locator('.type-body').first().waitFor({ timeout: 10000 });
  await p.waitForTimeout(600);
  check((await px('.type-body')) >= 18, `primary body text ≥ 18px (got ${await px('.type-body')})`);
  check((await p.getByText('أعطني مساعدة').count()) > 0, 'primary wording: «أعطني مساعدة»');
  await p.screenshot({ path: OUT + '/3-question-primary-390.png' });
  await p.goto(B + '/q/s-016/mark');
  await p.locator('input.mk-field').first().click().catch(() => {});
  await p.waitForTimeout(400);
  const key = p.locator('.mk-key').first();
  if (await key.count()) {
    const h = await key.evaluate((el) => el.getBoundingClientRect().height);
    check(h >= 54, `primary keypad keys ≥ 54px tall (got ${Math.round(h)})`);
    await p.screenshot({ path: OUT + '/4-keypad-primary-390.png' });
  }
  const wide = await p.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth);
  check(wide, 'no sideways scroll at 390');

  // 2. Grade 2, if Zaid's switch has it on in this database.
  await p.goto(B + '/start');
  await p.getByRole('button', { name: /السادس الابتدائي/ }).waitFor();
  const g4 = p.getByRole('button', { name: /الثاني الابتدائي/ });
  if (await g4.count()) {
    await p.screenshot({ path: OUT + '/5-grades-with-g2-390.png' });
    await g4.click();
    await p.getByText('أي مواد تريد؟').waitFor();
    await p.screenshot({ path: OUT + '/6-subjects-g2-390.png' });
    await p.getByRole('button', { name: /اختر الكل|ألغِ الكل/ }).click().catch(() => {});
    await p.getByRole('button', { name: 'ابدأ التدريب' }).click().catch(() => {});
    await p.waitForTimeout(600);
    check((await p.evaluate(() => document.documentElement.dataset.band)) === 'early', 'grade 2 → band early');
    await p.goto(B + '/q/s-001');
    await p.locator('.type-body').first().waitFor();
    await p.waitForTimeout(500);
    check((await px('.type-body')) >= 20, `early body text ≥ 20px (got ${await px('.type-body')})`);
    check((await p.getByText('ساعدني', { exact: true }).count()) > 0, 'early wording: «ساعدني»');
    await p.screenshot({ path: OUT + '/7-question-early-390.png' });
  } else {
    console.log('skip grade 2: switched off in this database');
  }

  // 3. Back to grade 12: base sizes and wording return.
  await p.goto(B + '/start');
  await p.getByRole('button', { name: /السادس الإعدادي/ }).click();
  await p.getByRole('button', { name: 'السادس العلمي' }).click();
  await p.getByRole('button', { name: 'ابدأ التدريب' }).click().catch(() => {});
  await p.waitForTimeout(600);
  check((await p.evaluate(() => document.documentElement.dataset.band)) === 'senior', 'grade 12 → band senior');
  await p.goto(B + '/q/s-001');
  await p.locator('.type-body').first().waitFor();
  check((await px('.type-body')) === 16, 'senior body text back to 16px');

  check(errs.length === 0, `no page errors ${errs.join(' | ')}`);
  await b.close();
  if (fails.length) { console.log(`${fails.length} check(s) failed`); process.exit(1); }
  console.log('all checks passed');
})();
