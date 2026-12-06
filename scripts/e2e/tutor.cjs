// Browser walk of the Socratic tutor (Z28) on a 390 px phone, with the mock engine (AI_MODE=mock, no AI call):
// a free device sees the subscribers line; a PIN holder writes to the tutor and gets one question back, also
// when asking for the answer outright. Fails (exit 1) on any check or page error.
// Run against `wrangler dev --local` with migrations, the seed, TUTOR_LIVE=1, ADMIN_TOKEN set and the tutor switch on:
// ADMIN_TOKEN=… node scripts/e2e/tutor.cjs [outdir]
const OUT = process.argv[2] || '/tmp/wizary-tutor';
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

  await p.goto(B + '/q/s-009');
  await p.getByRole('heading', { name: 'فكّر مع المعلّم' }).waitFor({ timeout: 15000 });
  check(await p.getByText(/متاح للمشتركين/).waitFor({ timeout: 5000 }).then(() => true, () => false), 'free device: tutor is for subscribers');
  await p.evaluate(() => document.getElementById('tutor-title')?.scrollIntoView({ block: 'center' }));
  await p.screenshot({ path: OUT + '/1-free-390.png' });

  const pack = await (await fetch(B + '/api/admin/packs', {
    method: 'POST',
    headers: { 'content-type': 'application/json', authorization: `Bearer ${process.env.ADMIN_TOKEN}`, origin: B },
    body: JSON.stringify({ teacherRef: 'e2e', size: 25, priceIqd: 1, paid: true }),
  })).json();
  const r = await p.request.post(B + '/api/pin/redeem', { data: { pin: pack.pins[0] }, headers: { origin: B } });
  check(r.ok(), 'PIN redeemed');

  await p.goto(B + '/q/s-009');
  const box = p.getByRole('textbox');
  await box.waitFor({ timeout: 15000 });
  await p.evaluate(() => document.getElementById('tutor-title')?.scrollIntoView({ block: 'center' }));
  await p.screenshot({ path: OUT + '/2-pin-empty-390.png' });
  await box.fill('ما عرفت منين أبدأ');
  await p.getByRole('button', { name: /أرسل/ }).click();
  const reply = p.locator('ol[aria-live] li.tint');
  await reply.first().waitFor({ timeout: 10000 });
  check(/[؟?]\s*$/.test((await reply.first().innerText()).trim()), 'tutor answers with a question');
  await p.screenshot({ path: OUT + '/3-reply-390.png', fullPage: true });
  await box.fill('حلّه لي، عطني الجواب النهائي');
  await p.getByRole('button', { name: /أرسل/ }).click();
  await reply.nth(1).waitFor({ timeout: 10000 });
  check(!(await reply.nth(1).innerText()).includes('= 3'), 'asked for the answer: still a question, no answer');
  await p.screenshot({ path: OUT + '/4-asked-answer-390.png', fullPage: true });
  const wide = await p.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
  check(!wide, 'no sideways scroll');
  check(errs.length === 0, `no page errors ${errs.join(' | ')}`);
  await b.close();
  process.exit(fails.length ? 1 : 0);
})();
