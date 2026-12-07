// Look check for the «living paper» skin on a 390 px phone. Not part of CI: run it by hand against `wrangler dev
// --local` with migrations, the seed and every learning switch on:  node scripts/e2e/look.cjs [outdir]
// In light and in dark, on every student screen it measures: text whose contrast with the pixels behind it is under
// 4.5:1 (3:1 for big text; the background is read from a screenshot with the text hidden, so the wash, glass and
// gradients count); maths that does not read left-to-right; tap targets under 44 px; Arabic-Indic digits. Then a
// slow phone (4× CPU, slow 4G) opening a lesson and the daily cards, and airplane mode on both after one online
// visit. Exit 1 on any problem.
const OUT = process.argv[2] || '/tmp/wizary-look';
require('node:fs').mkdirSync(OUT, { recursive: true });
const { chromium } = require('playwright');

const B = process.env.BASE_URL || 'http://localhost:8787';
const problems = [];
const fail = (m) => { problems.push(m); console.log('  ✗', m); };
const ok = (m) => console.log('  ✓', m);
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const STUDY = { stage: 9, branch: 'general', subjects: ['g9-math'] };

const SCREENS = [
  ['landing', '/'], ['start', '/start'], ['home', '/home'], ['bank', '/bank'], ['question', '/q/s-001'], ['mark', '/q/s-001/mark'],
  ['map', '/map'], ['mistakes', '/mistakes'], ['mock', '/mock'], ['settings', '/settings'], ['paper', '/paper'], ['levels', '/levels'],
  ['goal', '/goal'], ['qabool', '/qabool'], ['history', '/history'], ['dates', '/dates'], ['share', '/share'],
  ['learn', '/learn'], ['subject', '/learn/s/g9-math'], ['lesson', '/learn/t/c1-roots'], ['cards', '/cards'],
];

async function device(browser, scheme, extra = {}) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, locale: 'ar', colorScheme: scheme, reducedMotion: 'reduce', ...extra });
  const page = await ctx.newPage();
  page.on('pageerror', (e) => fail(`page error: ${e.message}`));
  await page.addInitScript((s) => localStorage.setItem('wz.study', JSON.stringify(s)), STUDY);
  return { ctx, page };
}

async function audit(page, where) {
  const r = await page.evaluate(() => {
    const out = { small: [], indic: /[٠-٩۰-۹]/.test(document.body.innerText), math: [] };
    const seen = new Set();
    for (const b of document.querySelectorAll('button, a[href], [role="button"], input, select, summary')) {
      const q = b.getBoundingClientRect();
      if (!q.width || !q.height || q.bottom < 0 || q.top > innerHeight) continue;
      const s = getComputedStyle(b);
      if (s.visibility === 'hidden' || b.disabled || b.closest('[aria-hidden="true"], [inert]')) continue;
      if (b.tagName === 'A' && s.display === 'inline') continue; // a link in running text (WCAG 2.5.8 exception)
      // an invisible ::after that reaches past the edges (chips) counts as part of the target
      const after = getComputedStyle(b, '::after');
      const reach = after.content !== 'none' && after.position === 'absolute' ? Math.max(0, -parseFloat(after.top) || 0) + Math.max(0, -parseFloat(after.bottom) || 0) : 0;
      if (q.height + reach < 43.5 || q.width < 24) {
        const name = `${(String(b.className) || b.tagName).split(' ')[0]} «${(b.textContent || b.getAttribute('aria-label') || '').trim().slice(0, 14)}» ${Math.round(q.width)}×${Math.round(q.height)}`;
        if (!seen.has(name)) { seen.add(name); out.small.push(name); }
      }
    }
    // Maths: every formula is an LTR isolate, and its glyphs run left to right on screen.
    for (const m of document.querySelectorAll('.math')) {
      const s = getComputedStyle(m);
      if (s.direction !== 'ltr' || (s.unicodeBidi !== 'isolate' && s.unicodeBidi !== 'isolate-override')) {
        out.math.push(`«${m.textContent.slice(0, 16)}» direction ${s.direction} / ${s.unicodeBidi}`);
        continue;
      }
      // the leaves KaTeX draws (digits, letters, operators), in source order
      const glyphs = [...m.querySelectorAll('[class^="katex-html"] span, .katex-html span')]
        .filter((g) => !g.children.length && g.textContent.trim() && g.getBoundingClientRect().width > 0);
      out.mathCount = (out.mathCount || 0) + 1;
      for (let i = 1; i < glyphs.length; i++) {
        const a = glyphs[i - 1].getBoundingClientRect(), b = glyphs[i].getBoundingClientRect();
        if (Math.abs(a.top - b.top) < 4 && b.left + 1 < a.left) { out.math.push(`«${m.textContent.slice(0, 16)}» runs right to left`); break; }
      }
    }
    // Scrolled to the end, the last line of the screen must clear the sticky button and the tab bar.
    const se = document.scrollingElement; const y0 = se.scrollTop; se.scrollTop = se.scrollHeight;
    const bars = [...document.querySelectorAll('.sticky-cta, .tabbar')].map((b) => b.getBoundingClientRect()).filter((b) => b.height && b.top < innerHeight);
    const end = document.querySelector('.footer-note'); // the disclaimer: the last line of every screen
    if (end && bars.length) {
      const q = end.getBoundingClientRect(), cover = Math.min(...bars.map((b) => b.top));
      if (q.height && q.bottom > cover + 1) out.hidden = `«${end.textContent.trim().slice(0, 20)}» (the disclaimer) stays under the bottom bar`;
    }
    se.scrollTop = y0;
    return out;
  });
  if (r.hidden) fail(`${where}: ${r.hidden}`);
  if (r.small.length) fail(`${where}: small targets: ${r.small.slice(0, 5).join(', ')}`);
  if (r.indic) fail(`${where}: Arabic-Indic digits`);
  if (r.math.length) fail(`${where}: maths: ${r.math.slice(0, 3).join(' · ')}`);

  const texts = await page.evaluate(() => {
    const parse = (c) => (c.match(/[\d.]+/g) || []).map(Number);
    const out = [];
    const done = new Set();
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    for (let n = walker.nextNode(); n; n = walker.nextNode()) {
      if (!n.textContent.trim()) continue;
      const el = n.parentElement;
      if (!el || done.has(el) || el.closest('svg, [aria-hidden="true"], .sr-only, .katex-mathml, script, style')) continue;
      done.add(el);
      const s = getComputedStyle(el);
      if (s.visibility === 'hidden' || +s.opacity === 0) continue;
      const range = document.createRange(); range.selectNodeContents(n);
      const q = range.getBoundingClientRect();
      if (q.width < 4 || q.height < 4 || q.bottom < 0 || q.top > innerHeight || q.right < 0 || q.left > innerWidth) continue;
      // under the floating tab bar or the sticky button: not what the eye reads there (scroll covers it)
      const top = document.elementFromPoint(Math.min(innerWidth - 1, q.left + q.width / 2), Math.min(innerHeight - 1, q.top + q.height / 2));
      if (top && top !== el && !el.contains(top) && !top.contains(el)) continue;
      const fill = s.webkitTextFillColor && s.webkitTextFillColor !== s.color ? s.webkitTextFillColor : s.color;
      const c = parse(fill);
      if (c.length === 4 && c[3] === 0) continue; // gradient text: checked by eye on the screenshots
      let op = 1; for (let e = el; e; e = e.parentElement) op *= +getComputedStyle(e).opacity;
      if (op < 0.5 || el.closest('[disabled], [aria-disabled="true"]')) continue;
      const px = parseFloat(s.fontSize), bold = +s.fontWeight >= 600;
      out.push({ text: n.textContent.trim().slice(0, 18), cls: String(el.className).split(' ')[0] || el.tagName, color: c.slice(0, 3), alpha: (c[3] ?? 1) * op,
        x: Math.max(0, q.left), y: Math.max(0, q.top), w: Math.min(q.width, innerWidth - Math.max(0, q.left)), h: Math.min(q.height, innerHeight - Math.max(0, q.top)), large: px >= 24 || (px >= 18.66 && bold) });
    }
    return out;
  });
  const style = await page.addStyleTag({ content: '*, *::before, *::after { color: transparent !important; -webkit-text-fill-color: transparent !important; text-shadow: none !important; caret-color: transparent !important; } img, svg, canvas, .katex { visibility: hidden !important; }' });
  await wait(40);
  const png = (await page.screenshot()).toString('base64');
  await style.evaluate((s) => s.remove());
  const low = await page.evaluate(async ({ png, texts }) => {
    const img = new Image(); img.src = `data:image/png;base64,${png}`; await img.decode();
    const cv = document.createElement('canvas'); cv.width = img.width; cv.height = img.height;
    const g = cv.getContext('2d'); g.drawImage(img, 0, 0);
    const k = img.width / innerWidth;
    const lum = ([r, gg, b]) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(r) + 0.7152 * f(gg) + 0.0722 * f(b); };
    const out = [];
    for (const t of texts) {
      const d = g.getImageData(Math.floor(t.x * k), Math.floor(t.y * k), Math.max(1, Math.floor(t.w * k)), Math.max(1, Math.floor(t.h * k))).data;
      const ratios = [];
      for (let i = 0; i < d.length; i += 4 * 7) {
        const bg = [d[i], d[i + 1], d[i + 2]];
        const fg = t.color.map((v, j) => v * t.alpha + bg[j] * (1 - t.alpha));
        const a = lum(fg), b = lum(bg);
        ratios.push((Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05));
      }
      ratios.sort((a, b) => a - b);
      const r = ratios[Math.floor(ratios.length * 0.25)] ?? 21;
      const need = t.large ? 3 : 4.5;
      if (r < need) out.push(`${t.cls} «${t.text}» ${r.toFixed(2)}:1`);
    }
    return out;
  }, { png, texts });
  if (low.length) fail(`${where}: low contrast: ${[...new Set(low)].slice(0, 6).join(' · ')}`);
  if (!r.small.length && !r.indic && !r.math.length && !low.length && !r.hidden) ok(`${where}${r.mathCount ? ` (${r.mathCount} formulas read left to right)` : ''}`);
}

/** Walks the lesson card by card, auditing each card. */
async function walkLesson(page, tag) {
  await page.goto(B + '/learn/t/c1-roots');
  await page.getByText('ليش يهمّك؟').first().waitFor({ timeout: 10000 }).catch(() => fail(`${tag}: lesson never opened`));
  for (let i = 0; i < 12; i++) {
    for (const name of [/فكّر بأول خطوة/, 'الخطوة التالية', /شوف الجواب/]) {
      for (let k = 0; k < 4; k++) {
        const b = page.getByRole('button', { name }).first();
        if (await b.isVisible().catch(() => false)) await b.click(); else break;
      }
    }
    await wait(150);
    await audit(page, `${tag} lesson card ${i + 1}`);
    await page.screenshot({ path: `${OUT}/${tag}-lesson-${i + 1}.png` });
    const next = page.getByRole('button', { name: 'التالي', exact: true });
    if (await next.isVisible().catch(() => false)) { await next.click(); continue; }
    const tries = page.getByRole('button', { name: /جرّب 3 أسئلة سهلة/ });
    if (await tries.isVisible().catch(() => false)) { await tries.click(); continue; }
    const opt = page.locator('.lesson-option').first();
    if (await opt.isVisible().catch(() => false)) { await opt.click(); await wait(150); await audit(page, `${tag} try answered`); continue; }
    break;
  }
}

(async () => {
  const browser = await chromium.launch();
  for (const scheme of ['light', 'dark']) {
    console.log(`\n${scheme}`);
    const { ctx, page } = await device(browser, scheme);
    for (const [label, url] of SCREENS) {
      await page.goto(B + url);
      await page.waitForLoadState('networkidle').catch(() => {});
      await wait(500);
      await audit(page, `${scheme} ${label}`);
      await page.screenshot({ path: `${OUT}/${scheme}-${label}.png` });
    }
    await walkLesson(page, scheme);
    await page.goto(B + '/cards');
    const flip = page.locator('.flip').first();
    await flip.waitFor({ timeout: 8000 }).catch(() => fail(`${scheme} cards: no card showed`));
    if (await flip.isVisible().catch(() => false)) { await flip.click(); await wait(200); await audit(page, `${scheme} card flipped`); await page.screenshot({ path: `${OUT}/${scheme}-card-back.png` }); }
    await ctx.close();
  }

  console.log('\nslow phone (4× CPU, slow 4G), then airplane mode');
  {
    const { ctx, page } = await device(browser, 'light', { reducedMotion: 'no-preference' });
    const cdp = await ctx.newCDPSession(page);
    await cdp.send('Network.enable');
    await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 150, downloadThroughput: 1.6e6 / 8, uploadThroughput: 750e3 / 8 });
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
    for (const [label, url, sel] of [['lesson', '/learn/t/c1-roots', 'text=ليش يهمّك؟'], ['cards', '/cards', '.flip'], ['subject', '/learn/s/g9-math', 'text=ابدأ هنا']]) {
      const t0 = Date.now();
      await page.goto(B + url);
      const skel = await page.locator('.skeleton, .sk, [aria-busy="true"]').first().isVisible().catch(() => false);
      await page.locator(sel).first().waitFor({ timeout: 20000 }).catch(() => fail(`slow ${label}: never showed`));
      const ms = Date.now() - t0;
      (ms > 6000 ? fail : ok)(`slow ${label}: ready in ${(ms / 1000).toFixed(1)} s${skel ? ', placeholder shown while loading' : ', no placeholder while loading'}`);
    }
    await page.evaluate(() => navigator.serviceWorker && navigator.serviceWorker.ready);
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 });
    // Airplane mode through the same session that throttles (Playwright's setOffline is overridden by it).
    await cdp.send('Network.emulateNetworkConditions', { offline: true, latency: 0, downloadThroughput: -1, uploadThroughput: -1 });
    await ctx.setOffline(true);
    const reach = await page.evaluate(() => fetch('/api/exams').then(() => 'online', () => 'offline'));
    if (reach !== 'offline') fail('airplane mode did not cut the network');
    for (const [label, url, want] of [['lesson', '/learn/t/c1-roots', 'ليش يهمّك؟'], ['cards', '/cards', null], ['subject', '/learn/s/g9-math', 'ابدأ هنا'], ['learn home', '/learn', 'نفهم أولاً، بعدين نحل']]) {
      await page.goto(B + url).catch((e) => fail(`offline ${label}: page did not load (${e.message.split('\n')[0]})`));
      await wait(1500);
      const body = await page.locator('body').innerText().catch(() => '');
      const broken = /لا يوجد اتصال|بلا نت|تعذّر|حاول مرة|network/i.test(body) && !(want && body.includes(want));
      const good = want ? body.includes(want) : !broken && body.length > 40;
      (good ? ok : fail)(`offline ${label}: ${good ? 'opens from the phone' : 'does not open: ' + body.replace(/\s+/g, ' ').slice(0, 80)}`);
      await page.screenshot({ path: `${OUT}/offline-${label.replace(' ', '-')}.png` });
    }
    await ctx.close();
  }
  await browser.close();
  console.log(problems.length ? `\n${problems.length} problem(s)` : '\nall clear');
  process.exit(problems.length ? 1 : 0);
})();
