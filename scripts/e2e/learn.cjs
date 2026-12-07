// Browser walk of learn first (Z29) on a 390 px phone: welcome flow → the subject's lessons → a lesson card by
// card (worked example revealed step by step, spot the mistake) → 3 easy tries → the bank's questions → daily
// flashcards. Fails (exit 1) on any check or page error.
// Run against `wrangler dev --local` with migrations, the seed and the `learn` and `daily_cards` switches on:
//   node scripts/e2e/learn.cjs [outdir]
const OUT = process.argv[2] || '/tmp/wizary-learn';
require('node:fs').mkdirSync(OUT, { recursive: true });
const { chromium } = require('playwright');

const fails = [];
const check = (ok, what) => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${what}`); if (!ok) fails.push(what); };
const seen = (loc, t = 8000) => loc.first().waitFor({ timeout: t }).then(() => true, () => false);

(async () => {
  const B = process.env.BASE_URL || 'http://localhost:8787';
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, locale: 'ar' });
  const p = await ctx.newPage();
  const errs = [];
  p.on('pageerror', (e) => errs.push(String(e)));
  await p.addInitScript(() => localStorage.setItem('wz.study', JSON.stringify({ stage: 9, branch: 'general', subjects: ['g9-math'] })));

  await p.goto(B + '/learn');
  check(await seen(p.getByText('نفهم أولاً، بعدين نحل')), 'learn home opens');
  check(await seen(p.locator('.tabbar').getByText('تعلّم')), 'learn is a tab');
  await p.waitForTimeout(900); await p.screenshot({ path: OUT + '/1-learn-home-390.png' });

  await p.getByRole('link', { name: /الرياضيات/ }).click();
  check(await seen(p.getByText('ابدأ هنا')), 'subject page marks where to start');
  await p.waitForTimeout(900); await p.screenshot({ path: OUT + '/2-subject-390.png' });
  await p.waitForTimeout(900); await p.screenshot({ path: OUT + '/2b-subject-full-390.png', fullPage: true });

  await p.getByRole('link', { name: /الجذور وتبسيطها/ }).click();
  check(await seen(p.getByText('ليش يهمّك؟')), 'lesson opens on the hook card');
  await p.waitForTimeout(900); await p.screenshot({ path: OUT + '/3-hook-390.png' });
  const next = () => p.getByRole('button', { name: 'التالي', exact: true }).click();
  await next(); // idea
  await next(); // rule
  check(await seen(p.locator('.lesson-rule')), 'rule card is boxed');
  await p.waitForTimeout(900); await p.screenshot({ path: OUT + '/4-rule-390.png' });
  await next(); // example
  check((await p.locator('.lesson-step').count()) === 0, 'example starts with no steps shown');
  await p.getByRole('button', { name: /فكّر بأول خطوة/ }).click();
  await p.getByRole('button', { name: 'الخطوة التالية' }).click();
  check((await p.locator('.lesson-step').count()) === 2, 'steps reveal one at a time');
  await p.waitForTimeout(900); await p.screenshot({ path: OUT + '/5-example-390.png' });
  await next(); // mistake
  check(await seen(p.locator('.lesson-wrong')), 'spot-the-mistake card');
  await p.getByRole('button', { name: /شوف الجواب/ }).click();
  check(await seen(p.locator('.lesson-fix')), 'the fix shows on tap');
  await p.waitForTimeout(900); await p.screenshot({ path: OUT + '/6-mistake-390.png' });
  await next(); // summary
  await p.getByRole('button', { name: /جرّب 3 أسئلة سهلة/ }).click();
  check(await seen(p.getByText(/جرّب ·/)), 'first easy try');
  await p.locator('.lesson-option').first().click(); // 2√3: right
  check(await seen(p.getByText(/^صح!/)), 'right pick says so');
  await p.waitForTimeout(900); await p.screenshot({ path: OUT + '/7-try-right-390.png' });
  await next();
  await p.locator('.lesson-option').first().click(); // wrong one
  check(await seen(p.getByText(/^قريب\./)), 'wrong pick is gentle, with the why');
  await p.waitForTimeout(900); await p.screenshot({ path: OUT + '/8-try-wrong-390.png' });
  await next();
  await p.locator('.lesson-option').nth(1).click();
  await next();
  check(await seen(p.getByText(/صح .* من/)), 'end card counts the tries');
  check(await seen(p.getByText('الآن بأسلوب الوزاري، من الأسهل')), 'then the bank questions, easiest first');
  check(await seen(p.getByRole('link', { name: /الدرس التالي: المتباينات/ })), 'next lesson offered');
  await p.getByText('طريقة الكتاب بالخطوات').click();
  await p.waitForTimeout(900); await p.screenshot({ path: OUT + '/9-done-390.png', fullPage: true });

  await p.goto(B + '/learn/s/g9-math');
  check(await seen(p.getByText(/خلّصت 1 من 13/)), 'progress counts the finished lesson');

  await p.goto(B + '/cards');
  check(await seen(p.getByText('فكّر بالجواب، ثم اضغط البطاقة لتقلبها.')), 'daily cards open');
  await p.waitForTimeout(900); await p.screenshot({ path: OUT + '/10-card-front-390.png' });
  await p.locator('.flip').click();
  await p.waitForTimeout(500);
  await p.waitForTimeout(900); await p.screenshot({ path: OUT + '/11-card-back-390.png' });
  for (let i = 0; i < 10; i++) {
    const knew = p.getByRole('button', { name: 'عرفتها', exact: true });
    if (!(await knew.count())) { await p.locator('.flip').click(); await p.waitForTimeout(450); }
    if (!(await knew.count())) break;
    await (i % 3 ? knew : p.getByRole('button', { name: 'ما عرفتها' })).click();
  }
  check(await seen(p.getByText(/عرفت .* من 10/)), 'ten cards, then a summary');
  check(await seen(p.getByText(/سلسلتك: 1 يوم/)), 'the streak counts today');
  await p.waitForTimeout(900); await p.screenshot({ path: OUT + '/12-cards-done-390.png' });

  await p.goto(B + '/start');
  const wide = await p.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
  check(!wide, 'no sideways scroll');
  check(errs.length === 0, `no page errors ${errs.join(' | ')}`);
  await b.close();
  process.exit(fails.length ? 1 : 0);
})();
