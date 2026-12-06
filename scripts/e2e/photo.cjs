// Browser walk of photo reading (Z25) on a 390 px phone, with the mock engine (AI_MODE=mock, no AI call):
// the free self-check offers «صوّر حلّك» only while photo_marking is on; the photo screen uploads a test photo,
// shows the per-step reading and the one-free-try line. Fails (exit 1) on any check or page error.
// Run against `wrangler dev --local` with migrations, the seed, PHOTO_MARKING=1 and the photo_marking switch on:
// node scripts/e2e/photo.cjs [outdir]
const OUT = process.argv[2] || '/tmp/wizary-photo';
require('node:fs').mkdirSync(OUT, { recursive: true });
const { join } = require('node:path');
const { chromium } = require('playwright');

const fails = [];
const check = (ok, what) => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${what}`); if (!ok) fails.push(what); };
const PHOTO = join(__dirname, '../../tools/vision-eval/set/m06.jpg');

(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, locale: 'ar' });
  const p = await ctx.newPage();
  const errs = [];
  p.on('pageerror', (e) => errs.push(String(e)));
  const B = process.env.BASE_URL || 'http://localhost:8787';

  await p.goto(B + '/q/s-001/mark');
  const link = p.getByRole('link', { name: /صوّر حلّك/ });
  await link.waitFor({ timeout: 15000 });
  check(true, 'self-check offers the photo reading');
  await p.screenshot({ path: OUT + '/1-self-check-entry-390.png' });
  await link.click();
  await p.getByRole('button', { name: /صوّر الحل/ }).waitFor();
  check(await p.getByText(/محاولة مجانية كل يوم/).waitFor({ timeout: 5000 }).then(() => true, () => false), 'free device sees the one-free-try line');
  await p.screenshot({ path: OUT + '/2-photo-pick-390.png' });
  await p.locator('input[type=file]').nth(1).setInputFiles(PHOTO);
  await p.getByText('درجتك').waitFor({ timeout: 15000 });
  check((await p.locator('[aria-label="القراءة خطوة بخطوة"] li').count()) > 0, 'per-step reading shown');
  await p.screenshot({ path: OUT + '/3-photo-result-390.png', fullPage: true });
  await p.getByRole('button', { name: /صوّر مرة ثانية/ }).click();
  check((await p.getByText('خلصت قراءات اليوم بالصورة.').count()) > 0, 'after the free try: none left today');
  await p.screenshot({ path: OUT + '/4-photo-none-left-390.png' });
  const wide = await p.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
  check(!wide, 'no sideways scroll');
  check(errs.length === 0, `no page errors ${errs.join(' | ')}`);
  await b.close();
  process.exit(fails.length ? 1 : 0);
})();
