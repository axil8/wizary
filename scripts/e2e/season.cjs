// Browser walk of exam season mode (Z27) on a 390 px phone, with the browser clock moved through a grade-9 season:
// before (usual home), the quiet week, an exam morning with the internet cut, waiting for results, typing marks,
// the round-2 track opening by itself, round 2's quiet week with only the subject left, and the module off.
// Run against `wrangler dev` with migrations and the seed applied, ADMIN_TOKEN in .dev.vars:
//   ADMIN_TOKEN=… node scripts/e2e/season.cjs [outdir]
const OUT = process.argv[2] || '/tmp/wizary-season';
require('node:fs').mkdirSync(OUT, { recursive: true });
const { chromium } = require('playwright');

const B = process.env.BASE_URL || 'http://localhost:8787';
const TOKEN = process.env.ADMIN_TOKEN;
const fails = [];
const check = (ok, what) => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${what}`); if (!ok) fails.push(what); };
const admin = (method, path, body) => fetch(B + path, { method, headers: { authorization: `Bearer ${TOKEN}`, 'content-type': 'application/json' }, body: body && JSON.stringify(body) }).then((r) => r.status);

(async () => {
  if (!TOKEN) throw new Error('ADMIN_TOKEN missing');
  // The timetable: grade 9 round 1 (20 May - 1 June 2027), two papers; round 2 (1-10 Aug), maths.
  check((await admin('POST', '/api/admin/switches', { key: 'module:exam_season', on: true })) === 200, 'switch exam_season on');
  for (const [r, exam, day] of [[1, 'g9-islamic', '2027-05-20'], [1, 'g9-math', '2027-05-24'], [1, 'g9-physics', '2027-05-27'], [2, 'g9-math', '2027-08-03']]) {
    check((await admin('PUT', '/api/admin/calendar/sitting', { stage: 9, round: r, year: 2027, examSubjectId: exam, day })) === 200, `paper ${exam} ${day}`);
  }

  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, locale: 'ar', serviceWorkers: 'allow' });
  const p = await ctx.newPage();
  const errs = [];
  p.on('pageerror', (e) => errs.push(String(e)));
  // The server checks `since` against its own clock (today); the browser lives in 2027, so drop it.
  await p.route('**/api/season/subjects*', (route) => route.continue({ url: route.request().url().replace(/since=\d+&?/, '') }));
  const at = async (iso) => { await p.clock.setFixedTime(new Date(iso)); };
  const home = async (shot) => {
    await p.goto(B + '/home');
    await p.waitForTimeout(1200);
    if (shot) await p.screenshot({ path: `${OUT}/${shot}.png`, fullPage: true });
    check(await p.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), `${shot}: no sideways scroll`);
    return p.locator('main').innerText();
  };

  await at('2027-04-01T09:00:00Z');
  await p.goto(B + '/start');
  await p.evaluate(() => localStorage.setItem('wz.study', JSON.stringify({ stage: 9, branch: 'general', subjects: [] })));
  let t = await home('0-before');
  check(!t.includes('وضع هادئ'), 'April: the usual home');

  await at('2027-05-16T09:00:00Z');
  t = await home('1-quiet-week-390');
  check(t.includes('وضع هادئ') && t.includes('امتحانك القادم') && t.includes('التربية الإسلامية'), 'a week before: quiet, next paper Islamic');
  check(!t.includes('ورقة الأسبوع') && !t.includes('خطة اليوم'), 'quiet: no weekly paper button, no plan');
  check(t.includes('وقت قطع الإنترنت') && t.includes('06:00'), 'quiet: internet-cut note with hours');

  await at('2027-05-23T09:00:00Z');
  t = await home('2-eve-of-maths-390');
  check(t.includes('الرياضيات') && t.includes('غداً'), 'eve: maths tomorrow');
  check(t.includes('مراجعة الليلة'), 'eve: tonight review list');
  await p.waitForTimeout(2500); // the maths pack saves itself
  t = await p.locator('main').innerText();
  check(t.includes('محفوظة على جهازك'), 'eve: subjects saved on the phone');
  const reviewHref = await p.locator('main ol a[href^="/q/"]').first().getAttribute('href');
  check(!!reviewHref, 'eve: a maths question to review');

  // Exam morning, internet cut: the app opens from the phone.
  await at('2027-05-24T04:00:00Z'); // 07:00 Baghdad
  await p.goto(B + '/home');
  await p.evaluate(() => navigator.serviceWorker && navigator.serviceWorker.ready);
  await p.waitForTimeout(800);
  await ctx.setOffline(true);
  t = await home('3-exam-morning-offline-390');
  check(t.includes('اليوم امتحان الرياضيات'), 'exam morning offline: today maths, good luck');
  check(!t.includes('المادة\n') && t.includes('التربية الإسلامية') && t.includes('الفيزياء'), 'exam morning offline: every paper named');
  await p.goto(B + reviewHref);
  await p.waitForTimeout(1500);
  check((await p.locator('main').innerText()).length > 200 && !(await p.locator('main').innerText()).includes('لا اتصال'), 'exam morning offline: the maths question opens from the phone');
  await ctx.setOffline(false);

  await at('2027-06-10T09:00:00Z');
  t = await home('4-waiting-390');
  check(t.includes('انتهى الدور الأول') && t.includes('5 تموز'), 'waiting: results expected 5 July');

  await at('2027-07-06T09:00:00Z');
  t = await home('5-results-day-390');
  check(t.includes('أدخل درجاتي'), 'results day: enter marks');
  await p.getByRole('link', { name: 'أدخل درجاتي' }).click();
  await p.locator('input.input').first().waitFor();
  const inputs = p.locator('input.input');
  const n = await inputs.count();
  for (let i = 0; i < n; i++) await inputs.nth(i).fill(String(80 + (i % 5)));
  await p.locator('label', { hasText: 'الرياضيات' }).first().waitFor();
  await p.getByLabel('الرياضيات', { exact: true }).fill('44');
  await p.waitForTimeout(300);
  await p.screenshot({ path: `${OUT}/6-marks-390.png`, fullPage: true });
  t = await p.locator('main').innerText();
  check(t.includes('تدخل الدور التالي بـ'), 'marks: maths under 50 ticked for round 2');
  await p.getByRole('button', { name: 'احفظ' }).click();
  await p.waitForTimeout(1500);
  t = await p.locator('main').innerText();
  await p.screenshot({ path: `${OUT}/7-round2-track-390.png`, fullPage: true });
  check(t.includes('مسار الدور الثاني') && t.includes('26 يوماً'), 'round-2 track opened by itself, 26 days to go');
  check(t.includes('خطة اليوم'), 'round-2 track: today plan');

  await at('2027-07-28T09:00:00Z');
  t = await home('8-round2-quiet-390');
  check(t.includes('الدور الثاني') && t.includes('الرياضيات') && !t.includes('الفيزياء'), 'round 2 quiet: only maths');

  // Module off: the usual home, whatever the date.
  check((await admin('POST', '/api/admin/switches', { key: 'module:exam_season', on: false })) === 200, 'switch exam_season off');
  t = await home('9-off');
  check(!t.includes('وضع هادئ') && !t.includes('الدور الثاني'), 'off: the usual home');
  await p.goto(B + '/season/results');
  await p.waitForTimeout(800);
  check((await p.locator('main').innerText()).includes('غير متاح') || (await p.locator('main').innerText()).length < 400, 'off: /season/results closed');

  // Zaid's dates page.
  await p.goto(B + '/switches');
  await p.evaluate((tok) => sessionStorage.setItem('wz_admin', tok), TOKEN);
  await p.goto(B + '/dates');
  await p.getByText('جدول الأوراق').first().waitFor({ timeout: 10000 });
  await p.screenshot({ path: `${OUT}/10-dates-admin-390.png` });
  check(await p.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), 'dates: no sideways scroll');

  check(errs.length === 0, `no page errors ${errs.join(' | ')}`);
  await b.close();
  // Leave the local data as it was.
  for (const [r, exam] of [[1, 'g9-islamic'], [1, 'g9-math'], [1, 'g9-physics'], [2, 'g9-math']]) await admin('DELETE', '/api/admin/calendar/sitting', { stage: 9, round: r, year: 2027, examSubjectId: exam });
  console.log(fails.length ? `\n${fails.length} failed` : '\nall passed');
  process.exit(fails.length ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
