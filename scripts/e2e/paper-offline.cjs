// Browser walk of the weekly paper in airplane mode (Z13): start a paper, cut the network, reload, finish,
// browse the bank and self-check a question offline, then reconnect and check the outbox empties.
// Run against `wrangler dev` with migrations and the seed applied: node scripts/e2e/paper-offline.cjs [outdir]
const OUT = process.argv[2] || '/tmp/wizary-e2e';
require('node:fs').mkdirSync(OUT, { recursive: true });
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, locale: 'ar' });
  const p = await ctx.newPage();
  const errs = [];
  p.on('pageerror', (e) => errs.push(String(e)));
  const B = process.env.BASE_URL || 'http://localhost:8787';
  await p.goto(B + '/paper');
  await p.getByText('ابدأ الوقت').waitFor({ timeout: 15000 });
  await p.evaluate(() => navigator.serviceWorker.ready);
  await p.screenshot({ path: OUT + '/1-intro.png' });
  await p.getByText('ابدأ الوقت').click();
  await p.getByRole('timer').waitFor();
  const fields = p.locator('input.mk-field');
  console.log('typed fields', await fields.count(), 'cards', await p.locator('article.card').count());
  await fields.first().click();
  await p.keyboard.type('2');
  await p.screenshot({ path: OUT + '/2-running.png' });
  // Airplane mode, then reload: the app and the paper in progress must survive.
  await ctx.setOffline(true);
  await p.reload();
  await p.getByRole('timer').waitFor({ timeout: 10000 });
  console.log('offline reload ok, first field =', await p.locator('input.mk-field').first().inputValue());
  await p.getByText('أنهيت، صحّح الورقة').click();
  const tick = p.getByText('احسب المجموع');
  if (await tick.isVisible().catch(() => false)) {
    await p.screenshot({ path: OUT + '/3-ticking.png' });
    const boxes = p.locator('input[type=checkbox]');
    if (await boxes.count()) await boxes.first().check();
    await tick.click();
  }
  await p.getByText('مجموعك في ورقة الأسبوع').waitFor();
  console.log('status:', await p.getByRole('status').innerText());
  await p.screenshot({ path: OUT + '/4-done.png', fullPage: false });
  // Bank and a question offline.
  await p.goto(B + '/bank').catch((e) => console.log('nav', e.message));
  await p.waitForTimeout(1500);
  console.log('bank rows offline:', await p.locator('a[href^="/q/"]').count());
  await p.screenshot({ path: OUT + '/5-bank-offline.png' });
  await p.goto(B + '/q/s-016/mark');
  await p.waitForTimeout(1200);
  const f = p.locator('input.mk-field');
  await f.nth(0).click(); await p.keyboard.type('4/2');
  await f.nth(1).click(); await p.keyboard.type('2');
  await p.locator('.mk-done, button:has-text("تم")').first().click().catch(() => {});
  await p.locator('input[type=checkbox]').nth(0).check();
  await p.locator('input[type=checkbox]').nth(1).check();
  await p.getByRole('button', { name: /صحّح/ }).click();
  await p.waitForTimeout(800);
  console.log('offline check:', (await p.locator('.tally').innerText()).replace(/\s+/g, ' '));
  await p.screenshot({ path: OUT + '/6-check-offline.png' });
  console.log('outbox', await p.evaluate(() => JSON.parse(localStorage.getItem('wz.outbox') || '[]').map((x) => x.path)));
  await ctx.setOffline(false);
  await p.waitForTimeout(3000);
  console.log('outbox after online', await p.evaluate(() => (JSON.parse(localStorage.getItem('wz.outbox') || '[]')).length));
  await p.goto(B + '/settings');
  await p.getByText('بدون نت').waitFor();
  await p.locator('#offline-h').scrollIntoViewIfNeeded();
  await p.screenshot({ path: OUT + '/7-settings.png' });
  console.log('errors', errs);
  await b.close();
})();
