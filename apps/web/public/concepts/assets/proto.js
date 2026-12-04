// Wizary concept prototypes: a tiny screen router. No data leaves the page; nothing is stored.
(function () {
  const phone = document.querySelector('.phone');
  const screens = [...document.querySelectorAll('.screen')];
  const nav = document.querySelector('.side nav');
  const stack = [];
  let current = null;

  if (nav) {
    screens.forEach((s, i) => {
      if (!s.dataset.title) return;
      const b = document.createElement('button');
      b.type = 'button';
      b.dataset.go = s.id;
      b.innerHTML = '<span class="num">' + (i + 1) + '</span><span>' + s.dataset.title + '</span>';
      nav.appendChild(b);
    });
  }

  function show(id, dir) {
    const next = document.getElementById(id);
    if (!next || next === current) return;
    closeSheets();
    if (current) current.classList.remove('on');
    next.classList.remove('enter-fwd', 'enter-back');
    next.classList.add(dir === 'back' ? 'enter-back' : 'enter-fwd');
    // restart entry animations inside the screen
    next.querySelectorAll('.fade-up, .bar > i, .ring-arc').forEach((el) => { el.style.animation = 'none'; void el.offsetWidth; el.style.animation = ''; });
    requestAnimationFrame(() => { next.classList.add('on'); next.classList.remove('enter-fwd', 'enter-back'); });
    const sc = next.querySelector('.scroll'); if (sc) sc.scrollTop = 0;
    current = next;
    document.querySelectorAll('.side nav button').forEach((b) => b.setAttribute('aria-current', String(b.dataset.go === id)));
    const sb = document.querySelector('.statusbar');
    if (sb) sb.classList.toggle('dark', next.classList.contains('dark'));
    if (location.hash.slice(1) !== id) window.history.replaceState(null, '', '#' + id);
    if (next.dataset.auto) runAuto(next);
    next.dispatchEvent(new CustomEvent('screen:show'));
  }

  function go(id) { if (current) stack.push(current.id); show(id, 'fwd'); }
  function back() { const prev = stack.pop(); if (prev) show(prev, 'back'); }

  function closeSheets() {
    phone.classList.remove('sheet-open');
    document.querySelectorAll('.sheet.open').forEach((s) => s.classList.remove('open'));
  }
  function openSheet(id) {
    const s = document.getElementById(id); if (!s) return;
    phone.classList.add('sheet-open'); s.classList.add('open');
  }

  // Staged "marking in progress" screens: data-auto="<next screen id>"
  function runAuto(el) {
    const steps = [...el.querySelectorAll('.stages > div')];
    steps.forEach((s) => s.classList.remove('done', 'now'));
    let i = 0;
    const tick = () => {
      if (current !== el) return;
      if (i > 0) { steps[i - 1].classList.remove('now'); steps[i - 1].classList.add('done'); }
      if (i < steps.length) { steps[i].classList.add('now'); i++; setTimeout(tick, 650); }
      else setTimeout(() => { if (current === el) { show(el.dataset.auto, 'fwd'); } }, 450);
    };
    setTimeout(tick, 250);
  }

  document.addEventListener('click', (e) => {
    const t = e.target.closest('[data-go],[data-back],[data-sheet],[data-close],[data-toggle]');
    if (!t) return;
    if (t.dataset.go) { e.preventDefault(); if (t.closest('.side')) { stack.length = 0; show(t.dataset.go, 'fwd'); } else go(t.dataset.go); }
    else if (t.hasAttribute('data-back')) { e.preventDefault(); back(); }
    else if (t.dataset.sheet) { e.preventDefault(); openSheet(t.dataset.sheet); }
    else if (t.hasAttribute('data-close')) { e.preventDefault(); closeSheets(); }
    else if (t.dataset.toggle) {
      const group = t.dataset.toggle;
      document.querySelectorAll('[data-toggle="' + group + '"]').forEach((x) => x.classList.remove('on'));
      t.classList.add('on');
    }
  });
  document.querySelector('.scrim')?.addEventListener('click', closeSheets);

  // Countdown clocks: <span data-clock="6432"> counts down from seconds
  document.querySelectorAll('[data-clock]').forEach((el) => {
    let s = Number(el.dataset.clock);
    const f = (n) => String(n).padStart(2, '0');
    const draw = () => { el.textContent = Math.floor(s / 3600) + ':' + f(Math.floor((s % 3600) / 60)) + ':' + f(s % 60); };
    draw(); setInterval(() => { if (s > 0) { s--; draw(); } }, 1000);
  });

  window.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeSheets(); });
  window.addEventListener('hashchange', () => { const id = location.hash.slice(1); if (document.getElementById(id)?.classList.contains('screen')) { stack.length = 0; show(id, 'fwd'); } });
  const start = location.hash.slice(1);
  show(document.getElementById(start) ? start : screens[0].id, 'fwd');
})();
