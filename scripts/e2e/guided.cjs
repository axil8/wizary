// Browser walk of the guiding questions (Z28) on a 390 px phone: a wrong step in the free self-check asks a
// guiding question before showing the worked step; a wrong pick narrows it; the right pick explains why and
// offers to try again; "أرني الخطوة الصحيحة" always shows the step. Fails (exit 1) on any check or page error.
// Run against `wrangler dev --local` with migrations, the seed and the `guided` switch on: node scripts/e2e/guided.cjs [outdir]
const OUT = process.argv[2] || '/tmp/wizary-guided';
require('node:fs').mkdirSync(OUT, { recursive: true });
const { chromium } = require('playwright');

const fails = [];
const check = (ok, what) => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${what}`); if (!ok) fails.push(what); };

(async () => {
  const B = process.env.BASE_URL || 'http://localhost:8787';
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, locale: 'ar' });
  const p = await ctx.newPage();
  const errs = [];
  p.on('pageerror', (e) => errs.push(String(e)));

  // s-003, step 3 (dividing by a negative number): steps 1 and 2 right, step 3 with the sign not flipped.
  await p.goto(B + '/q/s-003/mark');
  await p.locator('#step-1').waitFor({ timeout: 15000 });
  await p.locator('#step-1').fill('-2x<8');
  await p.locator('#step-2').fill('-2x<8');
  await p.locator('#step-3').fill('x<-4');
  await p.locator('#step-4').fill('x<-4');
  await p.getByRole('button', { name: 'تم', exact: true }).click(); // close the maths keypad
  await p.locator('button.btn-primary', { hasText: 'صحّح' }).last().click();
  const g = p.getByText('قبل ما نريك الخطوة، سؤال يقرّبك:');
  check(await g.waitFor({ timeout: 10000 }).then(() => true, () => false), 'wrong step asks a guiding question');
  check((await p.getByText('الخطوة الصحيحة', { exact: true }).count()) === 0, 'worked step hidden while asking');
  await g.evaluate((el) => el.scrollIntoView({ block: 'center' }));
  await p.screenshot({ path: OUT + '/1-question-390.png' });
  await p.getByRole('group', { name: 'الخيارات' }).getByRole('button').first().click(); // -2 < -3: the wrong one
  check(await p.getByText('مو بالضبط. خلّينا نصغّرها:').waitFor({ timeout: 5000 }).then(() => true, () => false), 'wrong pick: a narrower question');
  await p.screenshot({ path: OUT + '/2-narrower-390.png' });
  await p.locator('button', { hasText: 'تنقلب' }).click();
  check(await p.getByRole('button', { name: /ارجع جرّب الخطوة/ }).waitFor({ timeout: 5000 }).then(() => true, () => false), 'right pick: why, and try again');
  await p.screenshot({ path: OUT + '/3-right-390.png' });
  await p.getByRole('button', { name: 'أرني الخطوة الصحيحة' }).click();
  check(await p.getByText('الخطوة الصحيحة', { exact: true }).first().waitFor({ timeout: 5000 }).then(() => true, () => false), 'show me the step reveals it');
  await p.screenshot({ path: OUT + '/4-shown-390.png' });
  const wide = await p.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
  check(!wide, 'no sideways scroll');
  check(errs.length === 0, `no page errors ${errs.join(' | ')}`);
  await b.close();
  process.exit(fails.length ? 1 : 0);
})();
