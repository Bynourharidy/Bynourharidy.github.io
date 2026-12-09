/*
  bynourharidy: site behaviour.
  One requestAnimationFrame loop drives every pointer- and scroll-linked effect.
  Everything degrades to plain, readable content without JS, on touch and with reduced motion.
*/
(() => {
  'use strict';

  const d = document;
  const root = d.documentElement;
  const $ = (s, el = d) => el.querySelector(s);
  const $$ = (s, el = d) => Array.from(el.querySelectorAll(s));
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const CFG = window.SITE_CONFIG || {};
  const BNH = window.BNH || { SPRITE: '', CONCEPTS: [], THEMES: {}, art: {} };
  const reduced = root.classList.contains('reduced');
  const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const TITLE = d.title;
  const store = {
    get(k, def) { try { const v = localStorage.getItem('bnh:' + k); return v === null ? def : JSON.parse(v); } catch (e) { return def; } },
    set(k, v) { try { localStorage.setItem('bnh:' + k, JSON.stringify(v)); } catch (e) { /* storage unavailable */ } }
  };
  const setHash = (h) => { try { history.replaceState(null, '', h); } catch (e) { location.hash = h; } };
  const live = (msg) => { const el = $('#sr-live'); if (el) { el.textContent = ''; setTimeout(() => { el.textContent = msg; }, 30); } };

  d.body.insertAdjacentHTML('afterbegin', BNH.SPRITE);

  /* ---------- Frame loop + pointer ---------- */
  const tasks = new Set();
  const P = { x: innerWidth * 0.72, y: innerHeight * 0.3, moved: false, last: 0 };
  const L = { x: P.x, y: P.y };
  const loop = (t) => { for (const fn of tasks) fn(t); requestAnimationFrame(loop); };
  requestAnimationFrame(loop);
  const onPointer = (e) => { P.x = e.clientX; P.y = e.clientY; P.sy = scrollY; P.moved = true; P.last = performance.now(); };
  addEventListener('pointermove', onPointer, { passive: true });
  addEventListener('pointerdown', onPointer, { passive: true });

  const resizers = [];
  let rzT = 0;
  /* Phones resize the viewport whenever the address bar slides away. Re-measuring then would make the
     giant type jump mid-scroll, so height-only changes on touch screens are ignored. */
  let rzW = innerWidth, rzH = innerHeight;
  addEventListener('resize', () => {
    if (!fine && innerWidth === rzW && Math.abs(innerHeight - rzH) < 180) return;
    rzW = innerWidth; rzH = innerHeight;
    clearTimeout(rzT); rzT = setTimeout(() => resizers.forEach((fn) => fn()), 140);
  });

  /* ---------- Smooth scroll ---------- */
  let lenis = null;
  if (!reduced && window.Lenis) {
    lenis = new window.Lenis({ lerp: 0.1, smoothWheel: true });
    tasks.add((t) => lenis.raf(t));
  }
  function scrollToY(y) {
    if (lenis) lenis.scrollTo(y, { duration: 1.2 });
    else window.scrollTo({ top: y, behavior: reduced ? 'auto' : 'smooth' });
  }
  function scrollToEl(el) {
    if (!el) return;
    if (lenis) lenis.scrollTo(el, { duration: 1.3 });
    else el.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' });
  }

  /* ---------- Blink, the guide (defined early so others can talk through it) ---------- */
  const blink = (() => {
    const wrap = $('#blink'), btn = $('#blink-btn'), bub = $('#blink-bubble'), txt = $('#blink-text'), menu = $('#blink-menu'), hushBtn = $('#blink-hush');
    const eyes = $('.blink-eyes', wrap);
    let hush = store.get('hush', false), queue = [], showing = false, hideT = 0, happyT = 0;
    const seen = new Set();
    const setHush = () => { hushBtn.setAttribute('aria-pressed', String(hush)); hushBtn.textContent = hush ? 'Let Blink talk again' : 'Hush, Blink'; };
    setHush();
    function happy(ms) { wrap.classList.add('is-happy'); clearTimeout(happyT); if (ms) happyT = setTimeout(() => wrap.classList.remove('is-happy'), ms); }
    function hide() { bub.hidden = true; showing = false; wrap.classList.remove('is-talking'); setTimeout(pump, 1400); }
    const inView = (el) => { if (!el) return true; const r = el.getBoundingClientRect(); return r.bottom > 0 && r.top < innerHeight; };
    function pump() {
      if (showing || !menu.hidden) return;
      while (queue.length && !inView(queue[0].el)) queue.shift();
      if (!queue.length) return;
      const msg = queue.shift().msg;
      showing = true; txt.textContent = msg; bub.hidden = false; wrap.classList.add('is-talking'); happy(1000);
      clearTimeout(hideT); hideT = setTimeout(hide, clamp(msg.length * 60, 4500, 9000));
    }
    function say(msg, once, force, el) {
      if (once) { if (seen.has(once)) return; seen.add(once); }
      if (hush && !force) return;
      if (queue.length > 2) queue.shift();
      queue.push({ msg, el }); pump();
    }
    $('#blink-x').addEventListener('click', () => { clearTimeout(hideT); queue = []; hide(); });
    function toggleMenu(open) {
      menu.hidden = !open; btn.setAttribute('aria-expanded', String(open));
      if (open) { bub.hidden = true; showing = false; wrap.classList.remove('is-talking'); clearTimeout(hideT); const f = $('a, button', menu); if (f) f.focus(); }
    }
    btn.addEventListener('click', () => toggleMenu(menu.hidden));
    menu.addEventListener('click', (e) => { if (e.target.closest('a')) toggleMenu(false); });
    d.addEventListener('click', (e) => { if (!menu.hidden && !wrap.contains(e.target)) toggleMenu(false); });
    hushBtn.addEventListener('click', () => { hush = !hush; store.set('hush', hush); setHush(); if (hush) { queue = []; } });
    d.addEventListener('pointerover', (e) => { if (e.target.closest && e.target.closest('.btn-primary')) happy(); });
    d.addEventListener('pointerout', (e) => { if (e.target.closest && e.target.closest('.btn-primary')) wrap.classList.remove('is-happy'); });
    let fy = 0, fr = 0, lastY = scrollY;
    tasks.add(() => {
      const v = scrollY - lastY; lastY = scrollY;
      if (!reduced) {
        fy = lerp(fy, clamp(-v * 0.9, -18, 18), 0.1); fr = lerp(fr, clamp(v * 0.6, -16, 16), 0.1);
        btn.style.setProperty('--fy', fy.toFixed(2) + 'px'); btn.style.setProperty('--fr', fr.toFixed(2) + 'deg');
      }
      const r = btn.getBoundingClientRect();
      const dx = P.x - (r.left + r.width / 2), dy = P.y - (r.top + r.height / 2), dist = Math.hypot(dx, dy) || 1;
      const k = Math.min(1, dist / 160);
      eyes.style.setProperty('--ex', (dx / dist * 3.4 * k).toFixed(2) + 'px');
      eyes.style.setProperty('--ey', (dy / dist * 3 * k).toFixed(2) + 'px');
    });
    /* Blink never parks on top of a button: after scrolling settles it hops above any control
       underneath, or tucks into the margin when there is no clear spot nearby. */
    const CTRL = 'a[href], button, input, textarea, select, label, [role="button"]';
    let lift = 0, tucked = false, settleY = -1, settleT = 0, placed = false, lastPlace = 0;
    function controlsUnder(rect, l) {
      const found = new Set();
      for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) {
        const x = rect.left - 6 + (rect.width + 12) * i / 3, y = rect.top - l - 6 + (rect.height + 12) * j / 3;
        if (x < 0 || y < 0 || x >= innerWidth || y >= innerHeight) continue;
        const top = d.elementsFromPoint(x, y).find((el) => !wrap.contains(el));
        const c = top && top.closest(CTRL);
        if (c && !wrap.contains(c)) found.add(c);
      }
      return [...found];
    }
    function place() {
      lastPlace = performance.now(); placed = true;
      if (!menu.hidden || (fine && wrap.matches(':hover')) || root.classList.contains('case-open')) return;
      const cs = getComputedStyle(wrap), size = btn.offsetWidth;
      const right = root.clientWidth - parseFloat(cs.right), bottom = innerHeight - parseFloat(cs.bottom);
      const rest = { left: right - size, top: bottom - size, width: size, height: size, bottom };
      let l = 0, t = false;
      /* On a phone screen every spot covers something, so Blink rests peeking from the edge
         and comes out only to talk or when tapped. */
      if (root.clientWidth < 700 && bub.hidden) t = true;
      else for (let i = 0; i < 6; i++) {
        const hits = controlsUnder(rest, l);
        if (!hits.length) break;
        l = Math.max(l, rest.bottom - Math.min(...hits.map((h) => h.getBoundingClientRect().top)) + 12);
        if (l > innerHeight * (root.clientWidth < 700 ? 0.12 : 0.4)) { l = 0; t = true; break; }
      }
      if (t) {
        const gutter = Math.max(16, root.clientWidth * 0.05);
        const target = Math.min(root.clientWidth - gutter + 3, root.clientWidth - 26);
        wrap.style.setProperty('--tuck-x', (target - (rest.left + size * 0.2)).toFixed(0) + 'px');
      }
      if (Math.abs(l - lift) > 3) { lift = l; wrap.style.setProperty('--lift', l.toFixed(0) + 'px'); }
      if (t !== tucked) { tucked = t; wrap.classList.toggle('is-tucked', t); }
    }
    tasks.add((now) => {
      if (scrollY !== settleY) { settleY = scrollY; settleT = now; placed = false; return; }
      if ((!placed && now - settleT > 220) || now - lastPlace > 1500) place();
    });
    return { say, happy, close: () => toggleMenu(false), isOpen: () => !menu.hidden };
  })();

  /* ---------- Cursor + ambient light + magnetic buttons ---------- */
  if (fine && !reduced) {
    root.classList.add('has-cursor');
    const cur = $('.cursor'), dot = $('.cursor-dot'), ring = $('.cursor-ring'), label = $('.cursor-label');
    let rx = P.x, ry = P.y;
    tasks.add(() => {
      dot.style.transform = `translate3d(${P.x}px,${P.y}px,0)`;
      rx = lerp(rx, P.x, 0.2); ry = lerp(ry, P.y, 0.2);
      ring.style.transform = `translate3d(${rx.toFixed(1)}px,${ry.toFixed(1)}px,0)`;
    });
    d.addEventListener('pointerover', (e) => {
      const t = e.target; if (!t.closest) return;
      cur.classList.remove('is-label', 'is-link', 'is-text', 'is-out');
      if (t.closest('input:not([type="radio"]), textarea')) { cur.classList.add('is-text'); return; }
      const lab = t.closest('[data-cursor="open"]');
      if (lab) { label.textContent = 'Open'; cur.classList.add('is-label'); return; }
      if (t.closest('a, button, label, [role="button"]')) cur.classList.add('is-link');
    });
    d.addEventListener('mouseout', (e) => { if (!e.relatedTarget) cur.classList.add('is-out'); });
  }
  const ambient = $('.ambient');
  if (!reduced) {
    let ax = P.x, ay = P.y;
    tasks.add(() => {
      if (Math.abs(P.x - ax) < 0.5 && Math.abs(P.y - ay) < 0.5) return;
      ax = lerp(ax, P.x, 0.06); ay = lerp(ay, P.y, 0.06);
      ambient.style.transform = `translate3d(${ax.toFixed(1)}px,${ay.toFixed(1)}px,0)`;
    });
  }
  d.addEventListener('pointermove', (e) => {
    const b = e.target.closest && e.target.closest('.btn');
    if (!b) return;
    const r = b.getBoundingClientRect();
    b.style.setProperty('--bx', (e.clientX - r.left) + 'px'); b.style.setProperty('--by', (e.clientY - r.top) + 'px');
  }, { passive: true });
  if (fine && !reduced) {
    $$('[data-magnetic]').forEach((el) => {
      const lab = $('.btn-label', el);
      let rect = null;
      el.addEventListener('pointerenter', () => { el.style.transform = ''; rect = el.getBoundingClientRect(); });
      el.addEventListener('pointermove', (e) => {
        if (!rect) return;
        const mx = e.clientX - (rect.left + rect.width / 2), my = e.clientY - (rect.top + rect.height / 2);
        el.style.transform = `translate(${(mx * 0.22).toFixed(1)}px,${(my * 0.32).toFixed(1)}px)`;
        if (lab) lab.style.transform = `translate(${(mx * 0.1).toFixed(1)}px,${(my * 0.14).toFixed(1)}px)`;
      });
      el.addEventListener('pointerleave', () => { el.style.transform = ''; if (lab) lab.style.transform = ''; rect = null; });
    });
  }

  /* ---------- Navigation ---------- */
  const nav = $('#nav'), burger = $('#burger'), menu = $('#menu');
  let menuOpen = false;
  function setMenu(open) {
    menuOpen = open; menu.hidden = !open;
    burger.setAttribute('aria-expanded', String(open)); burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    if (lenis) open ? lenis.stop() : lenis.start();
    if (open) { nav.classList.remove('is-hidden'); const f = $('a', menu); if (f) f.focus(); }
  }
  burger.addEventListener('click', () => setMenu(!menuOpen));
  {
    let lastY = scrollY;
    tasks.add(() => {
      const y = scrollY;
      if (Math.abs(y - lastY) < 3) return;
      nav.classList.toggle('is-scrolled', y > 30);
      if (y > lastY && y > innerHeight * 0.8 && !menuOpen && !nav.contains(d.activeElement)) nav.classList.add('is-hidden');
      else if (y < lastY) nav.classList.remove('is-hidden');
      lastY = y;
    });
    const links = $$('[data-nav]');
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => { if (en.isIntersecting) links.forEach((l) => l.classList.toggle('is-active', l.dataset.nav === en.target.id)); });
    }, { rootMargin: '-45% 0px -50% 0px' });
    ['top', 'manifesto', 'work', 'play', 'services', 'why', 'lab', 'contact'].forEach((id) => { const s = d.getElementById(id); if (s) io.observe(s); });
  }

  /* ---------- Concept previews ---------- */
  const conceptMap = Object.fromEntries(BNH.CONCEPTS.map((c) => [c.slug, c]));
  const slugs = BNH.CONCEPTS.map((c) => c.slug);
  {
    /* Previews out of view stop animating, which matters on phones. */
    const miniIO = new IntersectionObserver((entries) => entries.forEach((en) => en.target.classList.toggle('is-off', !en.isIntersecting)), { rootMargin: '120px' });
    const ro = new ResizeObserver((entries) => {
      for (const en of entries) en.target.style.setProperty('--s', (en.contentRect.width / 1280).toFixed(4));
    });
    $$('.mini[data-mini]').forEach((m) => {
      const c = conceptMap[m.dataset.mini];
      if (!c) return;
      m.innerHTML = `<div class="mini-frame"><div class="cx cx-${c.slug} is-mini">${c.hero()}</div></div>`;
      ro.observe(m);
      miniIO.observe(m);
    });
    $$('.proj[data-concept]').forEach((p) => { const c = conceptMap[p.dataset.concept]; const w = $('.proj-word', p); if (c && w) w.style.setProperty('--word-font', c.word); });
  }

  /* ---------- Fitted, interactive display type ---------- */
  const fitEls = $$('.type-fit');
  const heat = (c) => { c.classList.add('is-hot'); clearTimeout(c._t); c._t = setTimeout(() => c.classList.remove('is-hot'), 110); };
  function buildLines(el, spec) {
    el.innerHTML = spec.split('|').map((line) => '<span class="ln">' + line.split(' ').map((w) => [...w].map((ch) => `<span class="ch">${esc(ch)}</span>`).join('')).join(' ') + '</span>').join('');
    if (!el._hot) { el._hot = true; el.addEventListener('pointerover', (e) => { const c = e.target.closest('.ch'); if (c) heat(c); }); }
  }
  function fitLine(ln, W, fs, maxFs, lockFs) {
    const m = (s) => { ln.style.fontStretch = s + '%'; return ln.offsetWidth; };
    ln.style.fontSize = fs + 'px';
    if (m(150) <= W) {
      if (lockFs) return fs;
      fs = Math.min(maxFs, fs * W / ln.offsetWidth * 0.995);
      ln.style.fontSize = fs + 'px';
      if (m(150) <= W) return fs;
    }
    if (m(50) > W) { fs = fs * W / ln.offsetWidth * 0.99; ln.style.fontSize = fs + 'px'; m(50); return fs; }
    let lo = 50, hi = 150;
    for (let i = 0; i < 12; i++) { const mid = (lo + hi) / 2; if (m(mid) > W) hi = mid; else lo = mid; }
    m(lo);
    return fs;
  }
  function fitType(el) {
    const W = el.clientWidth;
    if (!W) return;
    const narrow = (innerWidth < 700 || innerHeight > innerWidth * 1.15) && el.dataset.fitNarrow;
    const spec = narrow ? el.dataset.fitNarrow : el.dataset.fit;
    if (el._spec !== spec) { buildLines(el, spec); el._spec = spec; }
    const lines = $$('.ln', el);
    const base = W / 7.4;
    const inHero = !!el.closest('.hero');
    const maxH = inHero ? innerHeight * (innerWidth < 700 ? 0.46 : innerHeight > innerWidth * 1.15 ? 0.52 : 0.6) : innerHeight * 0.9;
    const maxFs = inHero ? innerHeight * 0.3 : innerHeight * 0.28;
    let sizes = lines.map((ln) => fitLine(ln, W, base, maxFs, false));
    const total = sizes.reduce((a, s) => a + s * 0.84, 0);
    if (total > maxH) { const k = maxH / total; sizes = lines.map((ln, i) => fitLine(ln, W, sizes[i] * k, maxFs, true)); }
    el._fs = sizes.reduce((a, b) => Math.max(a, b), 0);
  }
  const refit = () => fitEls.forEach(fitType);
  refit();
  resizers.push(refit);

  /* ---------- The light: long shadows, hero tilt, floating previews ---------- */
  const hero = $('#top'), heroType = $('.hero-type'), floats = $$('.hf');
  const shadowEls = $$('[data-shadow]');
  const SN = 14;
  const shCols = Array.from({ length: SN }, (_, i) => { const t = i / (SN - 1); return `rgb(${Math.round(lerp(255, 46, t))},${Math.round(lerp(96, 12, t))},${Math.round(lerp(30, 4, t))})`; });
  let shadowK = root.classList.contains('intro') ? 0 : 1;
  const visible = new WeakMap();
  let visGen = 0;
  const vio = new IntersectionObserver((entries) => { entries.forEach((en) => visible.set(en.target, en.isIntersecting)); visGen++; }, { rootMargin: '80px' });
  shadowEls.forEach((el) => vio.observe(el)); vio.observe(hero);
  function castShadow(el, lx, ly) {
    const r = el.getBoundingClientRect();
    let dx = r.left + r.width / 2 - lx, dy = r.top + r.height / 2 - ly;
    const dist = Math.hypot(dx, dy) || 1; dx /= dist; dy /= dist;
    const step = clamp((el._fs || 120) * 0.0105, 0.8, 3) * shadowK * clamp(dist / (innerWidth * 0.55), 0.4, 1.1);
    let s = '';
    for (let i = 1; i <= SN; i++) s += `${(dx * i * step).toFixed(1)}px ${(dy * i * step).toFixed(1)}px 0 ${shCols[i - 1]},`;
    s += `${(dx * step * SN * 1.8).toFixed(1)}px ${(dy * step * SN * 1.8 + 12).toFixed(1)}px 40px rgba(0,0,0,.65)`;
    el.style.textShadow = s;
  }
  if (reduced) {
    shadowEls.forEach((el) => castShadow(el, innerWidth * 0.1, -innerHeight * 0.2));
    resizers.push(() => shadowEls.forEach((el) => castShadow(el, innerWidth * 0.1, -innerHeight * 0.2)));
  } else {
    /* With a mouse the light follows the cursor (and drifts on its own until the cursor moves).
       On touch screens it lives on the page and moves only where the visitor taps, so the
       heavy shadows are not repainted on every frame or while scrolling. */
    let rx = 0, ry = 0, lastKey = '', lastF = '';
    const Ld = { x: innerWidth * 0.16, y: innerHeight * 0.14 };
    const amp = () => (innerWidth < 700 ? 0.35 : 1);
    tasks.add((t) => {
      let lx, ly, key;
      if (fine) {
        if (!P.moved) {
          L.x = lerp(L.x, innerWidth * (0.5 + Math.cos(t / 2400) * 0.38), 0.05);
          L.y = lerp(L.y, innerHeight * (0.28 + Math.sin(t / 2400) * 0.22), 0.05);
        } else { L.x = lerp(L.x, P.x, 0.09); L.y = lerp(L.y, P.y, 0.09); }
        lx = L.x; ly = L.y;
        key = lx.toFixed(0) + ',' + ly.toFixed(0) + ',' + scrollY;
      } else {
        const tx = P.moved ? P.x : innerWidth * 0.16, ty = P.moved ? P.y + (P.sy || 0) : innerHeight * 0.14;
        Ld.x = Math.abs(tx - Ld.x) < 0.5 ? tx : lerp(Ld.x, tx, 0.08);
        Ld.y = Math.abs(ty - Ld.y) < 0.5 ? ty : lerp(Ld.y, ty, 0.08);
        lx = Ld.x; ly = Ld.y - scrollY;
        key = Ld.x.toFixed(0) + ',' + Ld.y.toFixed(0);
      }
      key += ',' + shadowK.toFixed(2) + ',' + visGen;
      if (key !== lastKey) {
        lastKey = key;
        shadowEls.forEach((el) => { if (visible.get(el)) castShadow(el, lx, ly); });
        if (visible.get(hero)) {
          const hr = hero.getBoundingClientRect();
          hero.style.setProperty('--lx', (lx - hr.left).toFixed(0) + 'px');
          hero.style.setProperty('--ly', (ly - hr.top).toFixed(0) + 'px');
          if (fine) {
            const px = lx / innerWidth - 0.5, py = ly / innerHeight - 0.5;
            rx = lerp(rx, -py * 7, 0.08); ry = lerp(ry, px * 9, 0.08);
            heroType.style.setProperty('--rx', rx.toFixed(2) + 'deg'); heroType.style.setProperty('--ry', ry.toFixed(2) + 'deg');
          }
        }
      }
      if (!visible.get(hero)) return;
      const fkey = lx.toFixed(0) + ',' + ly.toFixed(0) + ',' + scrollY;
      if (fkey === lastF) return;
      lastF = fkey;
      const px = lx / innerWidth - 0.5, py = ly / innerHeight - 0.5, sy = scrollY, k = amp();
      floats.forEach((f) => {
        const dp = +f.dataset.depth || 0.5;
        f.style.transform = `translate3d(${(-px * dp * 70 * k).toFixed(1)}px,${(-py * dp * 46 * k - sy * dp * 0.18).toFixed(1)}px,0)`;
      });
    });
  }
  if (d.fonts && d.fonts.ready) d.fonts.ready.then(() => { refit(); resizers.forEach((fn) => fn !== refit && fn()); });
  addEventListener('load', () => resizers.forEach((fn) => fn()));

  /* ---------- Intro: switching the lights on ---------- */
  function finishIntro() {
    root.classList.remove('intro');
    const t0 = performance.now();
    const tw = (t) => { const p = clamp((t - t0) / 1200, 0, 1); shadowK = 1 - Math.pow(1 - p, 3); if (p < 1) requestAnimationFrame(tw); };
    requestAnimationFrame(tw);
  }
  if (root.classList.contains('intro')) setTimeout(finishIntro, 1450); else shadowK = 1;

  /* ---------- Section headings: a single light sweep ---------- */
  {
    const io = new IntersectionObserver((entries) => entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add('is-lit'); io.unobserve(en.target); } }), { threshold: 0.6 });
    $$('[data-sweep]').forEach((el) => io.observe(el));
  }

  /* ---------- Manifesto: words light up as you scroll ---------- */
  {
    const sec = $('#manifesto'), big = $('[data-words]', sec), pin = $('.manifesto-pin', sec);
    big.innerHTML = big.textContent.trim().split(/\s+/).map((w) => `<span class="wd">${esc(w)}</span>`).join(' ');
    const words = $$('.wd', big);
    if (reduced) words.forEach((w) => w.classList.add('on'));
    else {
      let lastP = -1;
      tasks.add(() => {
        const r = sec.getBoundingClientRect();
        if (r.bottom < 0 || r.top > innerHeight) return;
        const p = clamp(-r.top / ((r.height - innerHeight) * 0.75), 0, 1);
        if (Math.abs(p - lastP) < 0.001) return;
        lastP = p;
        pin.style.setProperty('--p', p.toFixed(3));
        const lit = p * (words.length + 0.6);
        words.forEach((w, i) => { w.classList.toggle('on', p >= 1 || i < lit - 1); w.classList.toggle('now', p < 1 && i >= lit - 1 && i < lit); });
      });
    }
  }

  /* ---------- Work: sideways gallery ---------- */
  {
    const hs = $('[data-hs]'), track = $('.hs-track', hs), bar = $('.hs-progress', hs), cards = $$('.proj', track), words = $$('.proj-word', track);
    track.style.position = 'relative';
    let pinned = false, dist = 0, top = 0, curP = 0;
    function measure() {
      pinned = fine && !reduced && innerWidth >= 900;
      hs.classList.toggle('is-pinned', pinned);
      track.style.transform = '';
      if (pinned) {
        const last = cards[cards.length - 1];
        const pad = parseFloat(getComputedStyle(track).paddingLeft) || 0;
        dist = Math.max(0, last.offsetLeft + last.offsetWidth + pad - innerWidth);
        hs.style.height = (dist + innerHeight) + 'px';
        top = hs.getBoundingClientRect().top + scrollY;
      } else { hs.style.height = ''; }
      curP = -1;
    }
    measure(); resizers.push(measure);
    tasks.add(() => {
      if (!pinned) { const max = track.scrollWidth - track.clientWidth; bar.style.setProperty('--hp', Math.max(0.06, max > 0 ? track.scrollLeft / max : 0).toFixed(3)); return; }
      const p = dist ? clamp((scrollY - top) / dist, 0, 1) : 0;
      if (Math.abs(p - curP) < 0.0002) return;
      curP = p;
      const x = p * dist;
      track.style.transform = `translate3d(${(-x).toFixed(1)}px,0,0)`;
      bar.style.setProperty('--hp', Math.max(0.06, p).toFixed(3));
      words.forEach((w, i) => { const c = cards[i]; const off = c.offsetLeft + c.offsetWidth / 2 - x - innerWidth / 2; w.style.setProperty('--wx', (off * -0.18).toFixed(1) + 'px'); });
    });
    const centerOf = () => (pinned ? Math.max(0, curP) * dist + innerWidth / 2 : track.scrollLeft + track.clientWidth / 2);
    function index() { const c0 = centerOf(); let best = 0, bd = Infinity; cards.forEach((c, i) => { const dd = Math.abs(c.offsetLeft + c.offsetWidth / 2 - c0); if (dd < bd) { bd = dd; best = i; } }); return best; }
    function goTo(i, instant) {
      const c = cards[clamp(i, 0, cards.length - 1)];
      if (pinned) {
        const y = top + clamp((c.offsetLeft - (innerWidth - c.offsetWidth) / 2) / (dist || 1), 0, 1) * dist;
        if (instant) { if (lenis) lenis.scrollTo(y, { immediate: true }); else window.scrollTo(0, y); } else scrollToY(y);
      } else track.scrollTo({ left: c.offsetLeft - (track.clientWidth - c.offsetWidth) / 2, behavior: reduced || instant ? 'auto' : 'smooth' });
    }
    $('[data-hs-prev]', hs).addEventListener('click', () => goTo(index() - 1));
    $('[data-hs-next]', hs).addEventListener('click', () => goTo(index() + 1));
    track.addEventListener('keydown', (e) => { if (e.key === 'ArrowRight') { e.preventDefault(); goTo(index() + 1); } if (e.key === 'ArrowLeft') { e.preventDefault(); goTo(index() - 1); } });
    track.addEventListener('focusin', (e) => { if (!pinned) return; const c = e.target.closest('.proj'); if (c) { goTo(cards.indexOf(c), true); hs.querySelector('.hs-sticky').scrollLeft = 0; } });
    if (fine && !reduced) {
      $$('.proj-screen').forEach((a) => {
        const f = $('.frame', a);
        a.addEventListener('pointermove', (e) => { const r = a.getBoundingClientRect(); f.style.setProperty('--ty', (((e.clientX - r.left) / r.width - 0.5) * 10).toFixed(2) + 'deg'); f.style.setProperty('--tx', (-((e.clientY - r.top) / r.height - 0.5) * 8).toFixed(2) + 'deg'); });
        a.addEventListener('pointerleave', () => { f.style.setProperty('--tx', '0deg'); f.style.setProperty('--ty', '0deg'); });
      });
    }
  }

  /* ---------- Concept pages with a curtain transition ---------- */
  const caseEl = $('#case'), caseBody = $('#case-body'), curtain = $('#curtain'), curtainWord = $('#curtain-word');
  let caseOpen = null, opener = null, busy = false;
  const EASE = 'cubic-bezier(.65,0,.35,1)';
  async function curtainIn(c) {
    if (reduced) return;
    curtain.getAnimations().forEach((a) => a.cancel());
    curtainWord.textContent = c ? c.name : 'bynourharidy';
    curtainWord.style.fontFamily = c ? c.font : 'var(--f-display)';
    curtain.style.visibility = 'visible';
    curtainWord.animate([{ opacity: 0, transform: 'translateY(60px)' }, { opacity: 1, transform: 'none' }], { duration: 600, delay: 150, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'both' });
    await curtain.animate([{ clipPath: 'inset(100% 0 0 0)' }, { clipPath: 'inset(0 0 0 0)' }], { duration: 540, easing: EASE, fill: 'forwards' }).finished.catch(() => {});
    await new Promise((r) => setTimeout(r, 160));
  }
  async function curtainOut() {
    if (reduced) return;
    await curtain.animate([{ clipPath: 'inset(0 0 0 0)' }, { clipPath: 'inset(0 0 100% 0)' }], { duration: 600, easing: EASE, fill: 'forwards' }).finished.catch(() => {});
    curtain.style.visibility = 'hidden';
  }
  const setInert = (v) => ['#main', '#nav', '.foot', '#blink', '#menu'].forEach((s) => { const el = $(s); if (el) el.inert = v; });
  async function openCase(slug) {
    const c = conceptMap[slug];
    if (!c) return;
    busy = true;
    if (!caseOpen) opener = d.activeElement;
    await curtainIn(c);
    const i = slugs.indexOf(slug), next = BNH.CONCEPTS[(i + 1) % slugs.length];
    caseBody.innerHTML = `<div class="cx cx-${c.slug}">${c.hero()}${c.page()}</div>`;
    $('#case-name').textContent = c.name;
    $('#case-next').href = '#' + next.slug; $('#case-next-2').href = '#' + next.slug;
    $('#case-next-name').textContent = next.name;
    $('#case-end-big').textContent = `Want a site like ${c.name} for your business?`;
    $('#case-notes').innerHTML = c.notes.map(([b, t]) => `<li><b>${esc(b)}</b>${esc(t)}</li>`).join('');
    $('#case-cta').dataset.concept = c.name;
    caseEl.hidden = false; caseEl.scrollTop = 0;
    if (!caseOpen) { setInert(true); if (lenis) lenis.stop(); root.classList.add('case-open'); blink.close(); setMenu(false); }
    caseOpen = slug;
    d.title = `${c.name}, a concept by bynourharidy`;
    await curtainOut();
    $('#case-back').focus({ preventScroll: true });
    busy = false;
    sync();
  }
  async function closeCase() {
    busy = true;
    await curtainIn(null);
    caseEl.hidden = true; caseBody.innerHTML = '';
    setInert(false); if (lenis) lenis.start(); root.classList.remove('case-open');
    caseOpen = null; d.title = TITLE;
    await curtainOut();
    busy = false;
    if (opener && d.contains(opener)) opener.focus({ preventScroll: true });
    sync();
  }
  function sync() {
    if (busy) return;
    const h = location.hash.slice(1);
    if (slugs.includes(h)) { if (h !== caseOpen) openCase(h); }
    else if (caseOpen) closeCase();
  }
  addEventListener('hashchange', sync);
  $('#case-back').addEventListener('click', () => { setHash('#work'); sync(); });
  if (slugs.includes(location.hash.slice(1))) sync();

  /* Small working demos inside the concepts */
  d.addEventListener('click', (e) => {
    const t = e.target.closest ? e.target : null;
    if (!t) return;
    const pick = t.closest('[data-pick]');
    if (pick) {
      const host = pick.closest('[data-picker]'), g = pick.dataset.pick;
      host.dataset[g] = pick.dataset.val;
      $$(`[data-pick="${g}"]`, host).forEach((b) => b.setAttribute('aria-pressed', String(b === pick)));
      $$('[data-out]', host).forEach((o) => { o.textContent = o.dataset.out.replace(/\{(\w+)\}/g, (_, k) => { const b = host.querySelector(`[data-pick="${k}"][aria-pressed="true"]`); return b ? (b.dataset.label || b.dataset.val) : (host.dataset[k] || ''); }); });
      return;
    }
    const add = t.closest('[data-add]');
    if (add) {
      const cx = add.closest('.cx');
      $$('[data-cart-count]', cx).forEach((c) => { c.textContent = String((+c.textContent || 0) + 1); c.classList.remove('bump'); void c.offsetWidth; c.classList.add('bump'); setTimeout(() => c.classList.remove('bump'), 320); });
      const toast = $('[data-cart-toast]', cx);
      if (toast) toast.textContent = `Added ${add.dataset.add}. Concept demo: nothing will be charged or shipped.`;
      return;
    }
    const demo = t.closest('[data-demo]');
    if (demo && !demo.classList.contains('is-done')) { demo.textContent = demo.dataset.demo; demo.classList.add('is-done'); }
  });

  /* ---------- Contact form ---------- */
  const form = $('#brief');
  const field = (n) => form.elements[n];
  function prefill({ type, business, message } = {}) {
    if (type) { const r = $$('input[name="type"]', form).find((i) => i.value === type); if (r) r.checked = true; }
    if (business && !field('business').value.trim()) field('business').value = business;
    if (message && !field('message').value.trim()) { field('message').value = message; $('#msg-count').textContent = message.length; }
    saveDraft();
  }
  function saveDraft() {
    const data = {};
    ['name', 'business', 'contact', 'message'].forEach((n) => { data[n] = field(n).value; });
    const ty = form.querySelector('input[name="type"]:checked'), bu = form.querySelector('input[name="budget"]:checked');
    data.type = ty ? ty.value : ''; data.budget = bu ? bu.value : '';
    store.set('draft', data);
  }

  /* ---------- In-page links ---------- */
  d.addEventListener('click', async (e) => {
    const a = e.target.closest && e.target.closest('a[href^="#"]');
    if (!a || e.defaultPrevented) return;
    const h = a.getAttribute('href').slice(1);
    if (!h || slugs.includes(h)) { if (menuOpen) setMenu(false); return; }
    const target = d.getElementById(h);
    if (!target) return;
    e.preventDefault();
    if (a.dataset.prefillType) prefill({ type: a.dataset.prefillType });
    if (a.id === 'case-cta' && a.dataset.concept) prefill({ message: `I'd love something with the energy of your ${a.dataset.concept} concept. ` });
    if (a.id === 'tf-go') tfPrefill();
    if (menuOpen) setMenu(false);
    if (caseOpen) { setHash('#' + h); await closeCase(); }
    else setHash('#' + h);
    scrollToEl(target);
    if (h === 'contact') setTimeout(() => { const f = field('name'); if (f && !f.value) f.focus({ preventScroll: true }); }, lenis ? 1300 : 600);
  });

  /* ---------- Play: the identity switcher ---------- */
  const T = BNH.THEMES;
  const NAVCTA = { restaurant: 'Book a table', fashion: 'Shop', automotive: 'Test drive', realestate: 'Book a viewing', wellness: 'Book now', tech: 'Start free' };
  const play = $('#play'), tfName = $('#tf-name');
  let tfKey = store.get('tf-key', 'restaurant');
  if (!T[tfKey]) tfKey = 'restaurant';
  tfName.value = store.get('tf-name', '');
  const tfLabel = (k) => { const b = $(`.tf-chip[data-tf-key="${k}"]`); return b ? b.textContent : k; };
  const bizName = () => tfName.value.trim() || T[tfKey].sample;
  function tfText() {
    const t = T[tfKey], n = bizName();
    $('#tf-logo').textContent = n;
    $('#tf-h').textContent = t.h.replace('{name}', n);
    const slug = tfName.value.trim().toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '').slice(0, 24);
    $('#tf-url').textContent = slug ? slug + '.com' : t.url;
  }
  function tfApply(k, origin) {
    const t = T[k];
    if (!t) return;
    const run = () => {
      tfKey = k; play.dataset.tf = k;
      const v = t.vars, ps = play.style;
      [['--t-page', v.page], ['--t-ink', v.ink], ['--t-acc', v.acc], ['--t-on', v.on], ['--t-display', v.display], ['--t-weight', v.weight], ['--t-style', v.style], ['--t-case', v.case], ['--t-track', v.track], ['--t-radius', v.radius], ['--s-bg', v.sbg], ['--s-ink', v.sink], ['--s-acc', v.sacc], ['--s-on', v.son]].forEach(([p, val]) => ps.setProperty(p, val));
      $('#tf-kick').textContent = t.kick; $('#tf-sub').textContent = t.sub; $('#tf-btn').textContent = t.cta; $('#tf-navcta').textContent = NAVCTA[k] || t.cta;
      $('#tf-menu').innerHTML = t.menu.map((m) => `<span>${esc(m)}</span>`).join('');
      $('#tf-feats').innerHTML = t.feats.map(([b, s]) => `<div class="tf-feat"><b>${esc(b)}</b><span>${esc(s)}</span></div>`).join('');
      $('#tf-art').innerHTML = BNH.art[t.art] ? BNH.art[t.art]() : '';
      $$('.tf-chip').forEach((c) => c.setAttribute('aria-pressed', String(c.dataset.tfKey === k)));
      const row = $('.tf-chips'), on = $(`.tf-chip[data-tf-key="${k}"]`);
      if (on && row.scrollWidth > row.clientWidth + 2) {
        const x = on.getBoundingClientRect().left - row.getBoundingClientRect().left + row.scrollLeft;
        row.scrollTo({ left: Math.max(0, x - (row.clientWidth - on.offsetWidth) / 2), behavior: origin && !reduced ? 'smooth' : 'auto' });
      }
      tfText(); store.set('tf-key', k);
    };
    if (origin && d.startViewTransition && !reduced) {
      const r = origin.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
      const rad = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
      root.classList.add('vt-reveal');
      try {
        const vt = d.startViewTransition(run);
        vt.ready.then(() => root.animate({ clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${rad}px at ${x}px ${y}px)`] }, { duration: 760, easing: EASE, pseudoElement: '::view-transition-new(root)' })).catch(() => {});
        vt.finished.finally(() => root.classList.remove('vt-reveal'));
      } catch (err) { root.classList.remove('vt-reveal'); run(); }
    } else run();
  }
  function tfPrefill() {
    const t = T[tfKey];
    prefill({ type: t.type, business: tfName.value.trim(), message: `I played with the ${tfLabel(tfKey).toLowerCase()} direction on your site and want something like it. ` });
  }
  tfApply(tfKey);
  $$('.tf-chip').forEach((c) => c.addEventListener('click', () => { if (c.dataset.tfKey !== tfKey) tfApply(c.dataset.tfKey, c); }));
  $('#tf-random').addEventListener('click', (e) => { const keys = Object.keys(T).filter((k) => k !== tfKey); tfApply(keys[Math.floor(Math.random() * keys.length)], e.currentTarget); });
  tfName.addEventListener('input', () => { tfText(); store.set('tf-name', tfName.value); });

  /* ---------- Services: accordion + cursor preview ---------- */
  {
    const rows = $$('.svc-row');
    rows.forEach((r) => r.addEventListener('click', () => {
      const open = r.getAttribute('aria-expanded') === 'true';
      rows.forEach((o) => { if (o !== r && o.getAttribute('aria-expanded') === 'true') { o.setAttribute('aria-expanded', 'false'); $('#' + o.getAttribute('aria-controls')).hidden = true; } });
      r.setAttribute('aria-expanded', String(!open));
      $('#' + r.getAttribute('aria-controls')).hidden = open;
    }));
    if (fine && !reduced) {
      const peek = $('.peek'), list = $('.svc-list');
      let on = false, px = P.x, py = P.y, vx = 0;
      list.addEventListener('pointerover', (e) => { const li = e.target.closest('.svc'); if (li) { peek.dataset.vg = li.dataset.vg; peek.classList.add('is-on'); on = true; } });
      list.addEventListener('pointerleave', () => { peek.classList.remove('is-on'); on = false; });
      tasks.add(() => {
        if (!on) return;
        const side = P.x > innerWidth - 380 ? -175 : 175;
        const nx = lerp(px, P.x + side, 0.16), ny = lerp(py, P.y, 0.16);
        vx = nx - px; px = nx; py = ny;
        peek.style.transform = `translate3d(${px.toFixed(1)}px,${py.toFixed(1)}px,0) rotate(${clamp(vx * 0.5, -10, 10).toFixed(2)}deg)`;
      });
    }
  }

  /* ---------- Why: fix-it challenge ---------- */
  {
    const fs = $('#fs'), phone = $('#fix-phone');
    const clone = fs.cloneNode(true);
    clone.removeAttribute('id'); clone.setAttribute('aria-hidden', 'true');
    phone.appendChild(clone);
    new ResizeObserver(() => clone.style.setProperty('--ps', (phone.clientWidth / 760).toFixed(4))).observe(phone);
    const ALL = ['design', 'mobile', 'speed', 'cta', 'align', 'brand'];
    const fixed = new Set();
    let t0 = 0, timer = 0, comparing = false;
    const countEl = $('#fix-count'), timeEl = $('#fix-time'), meter = $('#fix-meter'), compare = $('#fix-compare'), doneEl = $('#fix-done');
    $$('.fix-item .fi-fix').forEach((s) => { s.dataset.orig = s.textContent; });
    const paint = () => { const set = comparing ? new Set() : fixed; ALL.forEach((k) => { fs.classList.toggle('fx-' + k, set.has(k)); clone.classList.toggle('fx-' + k, set.has(k)); }); };
    const tick = () => { timeEl.textContent = ((performance.now() - t0) / 1000).toFixed(1) + 's'; };
    function finish() {
      clearInterval(timer); tick();
      const secs = +((performance.now() - t0) / 1000).toFixed(1);
      const best = store.get('fix-best', null);
      const isBest = best === null || secs < best;
      if (isBest) store.set('fix-best', secs);
      $('#fix-done-text').textContent = `All six fixed in ${secs} seconds.` + (best !== null ? (isBest ? ' New personal best.' : ` Your best is ${best}s.`) : '');
      doneEl.hidden = false; compare.disabled = false;
      blink.say('Nice work. That level of detail is what we obsess over on every project.', 'fixdone');
      live(`All six problems fixed in ${secs} seconds.`);
    }
    function fix(k) {
      if (fixed.has(k) || comparing) return;
      if (!t0) { t0 = performance.now(); timer = setInterval(tick, 100); }
      fixed.add(k); paint();
      $$(`[data-fix="${k}"]`).forEach((b) => { b.classList.add('is-fixed'); if (b.classList.contains('fix-item')) { b.setAttribute('aria-pressed', 'true'); $('.fi-fix', b).textContent = 'Fixed'; } });
      $(`[data-fix-row="${k}"]`).classList.add('is-fixed');
      countEl.textContent = fixed.size; meter.style.width = (fixed.size / 6 * 100) + '%';
      if (fixed.size === ALL.length) finish();
    }
    $$('[data-fix]').forEach((b) => b.addEventListener('click', () => fix(b.dataset.fix)));
    $('#fix-reset').addEventListener('click', () => {
      fixed.clear(); clearInterval(timer); t0 = 0; comparing = false; paint();
      timeEl.textContent = '0.0s'; countEl.textContent = '0'; meter.style.width = '0';
      $$('[data-fix]').forEach((b) => { b.classList.remove('is-fixed'); if (b.classList.contains('fix-item')) { b.setAttribute('aria-pressed', 'false'); const f = $('.fi-fix', b); f.textContent = f.dataset.orig; } });
      $$('[data-fix-row]').forEach((li) => li.classList.remove('is-fixed'));
      doneEl.hidden = true; compare.disabled = true; compare.setAttribute('aria-pressed', 'false'); compare.textContent = 'Show the before';
    });
    compare.addEventListener('click', () => {
      comparing = !comparing; paint();
      compare.setAttribute('aria-pressed', String(comparing));
      compare.textContent = comparing ? 'Show the after' : 'Show the before';
    });
  }

  /* ---------- Lab ---------- */
  const FEAT = [
    { t: 'The bakery that rises', ind: 'Bakery', d: 'The hero loaf proves as you scroll, and the crust browns the longer you stay.', p: 'Rise and shine', font: "'Shrikhand', serif", c: ['#F6C76B', '#7A3B12', '#2A1406'], motif: 'rise' },
    { t: 'A jazz bar lit only by your cursor', ind: 'Bar and live music', d: 'The page stays dark until you move. Wherever your light lands, the band starts playing.', p: 'After hours', font: "'Bodoni Moda', serif", c: ['#0E0A1F', '#F2B544', '#F4EEDF'], motif: 'spot' },
    { t: 'A florist in full bloom', ind: 'Florist', d: 'Every section opens like a petal, and the bouquet builder arranges itself as you pick stems.', p: 'Fresh this morning', font: "'Cormorant Garamond', serif", c: ['#FFE0E8', '#FF7AA2', '#2E4A33'], motif: 'petals' },
    { t: 'A gym with a heartbeat', ind: 'Fitness', d: 'The interface pulses at 120 beats a minute and speeds up as you scroll toward the plans.', p: 'One more rep', font: "'Big Shoulders Display', sans-serif", c: ['#111111', '#D7FF3A', '#FFFFFF'], motif: 'pulse' },
    { t: 'A bookshop you turn like pages', ind: 'Bookshop', d: 'Navigation flips like paper, and every genre gets its own paper stock and typeface.', p: 'Chapter one', font: "'Bodoni Moda', serif", c: ['#EFE6D2', '#1F2A44', '#1F2A44'], motif: 'pages' },
    { t: 'A car wash you wipe clean', ind: 'Car care', d: 'Hover to wipe the foam off the screen and reveal the shine underneath.', p: 'Spotless', font: "'Bowlby One', sans-serif", c: ['#48C6EF', '#FFFFFF', '#0B2E6B'], motif: 'wipe' },
    { t: 'A coffee roaster on a timer', ind: 'Coffee', d: 'The hero is a working pour-over timer, and the shop opens when your coffee is ready.', p: 'Three minutes', font: "'Syne', sans-serif", c: ['#2B1A12', '#E9B872', '#F5EDE3'], motif: 'rings' },
    { t: 'A dentist that smiles back', ind: 'Healthcare', d: 'A friendly face follows your cursor, and booking an appointment takes three taps.', p: 'Say cheese', font: "'Sora', sans-serif", c: ['#E8F6FF', '#0B6E99', '#073B52'], motif: 'smile' },
    { t: 'An architect in elevation', ind: 'Architecture', d: 'Scrolling moves you up a building section, one project per floor.', p: 'Level by level', font: "'Cormorant Garamond', serif", c: ['#D9D4CB', '#222222', '#222222'], motif: 'grid' },
    { t: 'A record label on vinyl', ind: 'Music', d: 'Each release spins on a turntable you can scratch, and the artwork recolours the whole page.', p: 'Side A', font: "'Syne', sans-serif", c: ['#F3F3F3', '#FF4F00', '#141414'], motif: 'vinyl' }
  ];
  const IDEAS = [
    'A pizza place where the menu is a pizza you slice to browse.',
    'A law firm whose site reads like a beautifully set contract, with plain-English notes in the margin.',
    'A plant shop that waters the hero image if you hover over it too long.',
    'A wedding photographer whose gallery develops like instant film.',
    'A barbershop where the scroll bar is a straight razor.',
    'A travel agency whose colours follow the time of day at your destination.',
    'A bakery whose loading screen is dough rising.',
    'A tailor where you choose fabric by dragging a swatch across the page.',
    'A cinema that dims the page when the trailer starts.',
    'A real-estate site where the floor plan is the navigation.',
    'A perfume brand where every scent gets its own colour and cursor trail.',
    'A tea house that pours a fresh cup every time you change page.',
    "A children's dentist with a toothbrush cursor that sparkles.",
    'A furniture store where products cast real shadows from your cursor.',
    'A skate shop that lets you grind the header with your mouse.',
    'A museum you walk through room by room instead of scrolling.',
    'A cycling club whose speedometer tracks how fast you scroll.',
    'A spice merchant where each spice tints the page as you pass it.',
    'A recording studio that plays a note for every link you hover.',
    'A gym whose pricing table lifts weights when you choose a plan.',
    'An ice-cream shop where the page melts a little if you stay too long.',
    'A clockmaker whose whole site ticks to one second hand.',
    'A surf school whose sections roll in like waves, timed to the real tide.',
    'A stationery brand whose site you can write on, saved for your next visit.'
  ];
  const now = new Date();
  const isoWeek = (dt) => { const u = new Date(Date.UTC(dt.getFullYear(), dt.getMonth(), dt.getDate())); const day = u.getUTCDay() || 7; u.setUTCDate(u.getUTCDate() + 4 - day); const y0 = new Date(Date.UTC(u.getUTCFullYear(), 0, 1)); return { week: Math.ceil(((u - y0) / 86400000 + 1) / 7), year: u.getUTCFullYear() }; };
  const wk = isoWeek(now);
  const weekKey = wk.year + '-' + wk.week;
  {
    const f = FEAT[(wk.year * 53 + wk.week) % FEAT.length], poster = $('#feat-poster');
    poster.dataset.motif = f.motif;
    poster.style.setProperty('--c1', f.c[0]); poster.style.setProperty('--c2', f.c[1]); poster.style.setProperty('--c3', f.c[2]); poster.style.setProperty('--ff', f.font);
    $('#feat-word').textContent = f.p;
    $('#feat-when').textContent = `Featured design, week ${wk.week} of ${wk.year}`;
    $('#feat-title').textContent = f.t;
    $('#feat-desc').textContent = `${f.ind}. ${f.d}`;
    const days = ((8 - now.getDay()) % 7) || 7;
    $('#feat-next').textContent = `A new design replaces it in ${days} day${days === 1 ? '' : 's'}.`;
  }
  {
    const order = IDEAS.map((_, i) => i).sort(() => Math.random() - 0.5);
    let n = 0;
    const show = () => { const el = $('#idea-text'); el.textContent = IDEAS[order[n % IDEAS.length]]; el.classList.remove('is-new'); void el.offsetWidth; el.classList.add('is-new'); $('#idea-count').textContent = `${(n % IDEAS.length) + 1} of ${IDEAS.length}`; };
    show();
    $('#idea-btn').addEventListener('click', () => { n++; show(); });
  }
  {
    const PAIRS = [['Bodoni Moda', 'Geist'], ['Anybody', 'Geist'], ['Syne', 'Geist'], ['Cormorant Garamond', 'Sora'], ['Shrikhand', 'Geist'], ['Big Shoulders Display', 'Sora'], ['Bowlby One', 'Geist']];
    const hash = (s) => { let h = 2166136261; for (const ch of s.toLowerCase()) { h ^= ch.codePointAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
    const hex = (h, s, l) => { s /= 100; l /= 100; const k = (n) => (n + h / 30) % 12; const a = s * Math.min(l, 1 - l); const f = (n) => Math.round(255 * (l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1))))); return '#' + [f(0), f(8), f(4)].map((v) => v.toString(16).padStart(2, '0')).join('').toUpperCase(); };
    const lum = (hx) => { const c = [1, 3, 5].map((i) => parseInt(hx.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4))); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; };
    const input = $('#word-in'), out = $('#word-out');
    let pal = [];
    function brand() {
      const word = input.value.trim() || 'bynourharidy';
      const h = hash(word), hue = h % 360, sat = 62 + (h >> 7) % 30;
      pal = [hex(hue, sat, 52), hex((hue + 28) % 360, 85, 86), hex((hue + 180 + ((h >> 11) % 40) - 20) % 360, 78, 56), hex(hue, 30, 12), hex((hue + 320) % 360, 55, 72)];
      const pair = PAIRS[(h >> 3) % PAIRS.length];
      out.style.setProperty('--w-bg', pal[3]); out.style.setProperty('--w-ink', pal[1]); out.style.setProperty('--w-font', `'${pair[0]}', sans-serif`);
      $('#word-lock').textContent = word;
      $('#word-sw').innerHTML = pal.map((c) => `<span style="--c:${c};--t:${lum(c) > 0.35 ? '#111' : '#fff'}"><i>${c}</i></span>`).join('');
      $('#word-pair').textContent = `${pair[0]} with ${pair[1]}`;
    }
    brand();
    let wt = 0;
    input.addEventListener('input', () => { clearTimeout(wt); wt = setTimeout(brand, 120); });
    const copyBtn = $('#word-copy');
    copyBtn.addEventListener('click', async () => {
      const label = copyBtn.lastChild;
      try { await navigator.clipboard.writeText(pal.join(', ')); label.textContent = 'Copied'; }
      catch (err) { label.textContent = "Copying isn't allowed here"; }
      setTimeout(() => { label.textContent = 'Copy palette'; }, 1800);
    });
  }
  {
    const el = $('#dodge');
    el.innerHTML = [...el.textContent.trim()].map((c) => `<span>${esc(c)}</span>`).join('');
    const spans = $$('span', el), st = spans.map(() => ({ x: 0, y: 0, vx: 0, vy: 0 }));
    const fitDodge = () => {
      el.style.fontSize = '';
      const w = spans.reduce((a, s) => a + s.offsetWidth, 0), avail = el.clientWidth * 0.92;
      if (w > avail) el.style.fontSize = (parseFloat(getComputedStyle(el).fontSize) * avail / w).toFixed(1) + 'px';
    };
    fitDodge(); resizers.push(fitDodge);
    let active = false;
    new IntersectionObserver((en) => { active = en[0].isIntersecting; }).observe(el);
    if (!reduced) {
      tasks.add(() => {
        if (!active) return;
        const recent = performance.now() - P.last < 1500;
        spans.forEach((s, i) => {
          const r = s.getBoundingClientRect(), q = st[i];
          const dx = r.left + r.width / 2 - q.x - P.x, dy = r.top + r.height / 2 - q.y - P.y, dist = Math.hypot(dx, dy) || 1;
          let fx = 0, fy = 0;
          if (recent && dist < 150) { const f = (150 - dist) / 150; fx = dx / dist * f * 70; fy = dy / dist * f * 70; }
          q.vx = (q.vx + (fx - q.x) * 0.12) * 0.78; q.vy = (q.vy + (fy - q.y) * 0.12) * 0.78;
          q.x += q.vx; q.y += q.vy;
          s.style.transform = Math.abs(q.x) + Math.abs(q.y) < 0.05 ? '' : `translate(${q.x.toFixed(1)}px,${q.y.toFixed(1)}px) rotate(${(q.x * 0.4).toFixed(1)}deg)`;
        });
      });
    }
  }
  const visits = (store.get('visits', 0) || 0) + 1;
  const lastVisit = store.get('last', null), lastWeek = store.get('week', null);
  store.set('visits', visits); store.set('last', Date.now()); store.set('week', weekKey);
  {
    const ago = (ms) => { const m = Math.round((Date.now() - ms) / 60000); if (m < 60) return m <= 1 ? 'a minute ago' : `${m} minutes ago`; const h = Math.round(m / 60); if (h < 24) return h === 1 ? 'an hour ago' : `${h} hours ago`; const dd = Math.round(h / 24); return dd === 1 ? 'yesterday' : `${dd} days ago`; };
    const changed = lastWeek && lastWeek !== weekKey;
    if (visits > 1) $('#lab-visit').textContent = `Welcome back: this is visit ${visits}` + (lastVisit ? `, and you were last here ${ago(lastVisit)}.` : '.') + (changed ? ' The featured design has changed since then.' : ' A new featured design lands every Monday.');
  }

  /* ---------- Spark hunt + blackout mode ---------- */
  {
    const IDS = ['hero', 'manifesto', 'work', 'play', 'services', 'lab', 'footer'];
    const found = new Set((store.get('sparks', []) || []).filter((s) => IDS.includes(s)));
    const toggles = ['#hunt-blackout', '#blink-blackout', '#foot-blackout'].map((s) => $(s)).filter(Boolean);
    function render() {
      $$('.spark').forEach((b) => b.classList.toggle('is-found', found.has(b.dataset.spark)));
      $('#hunt-dots').innerHTML = IDS.map((id) => `<i class="${found.has(id) ? 'on' : ''}"><svg><use href="#i-spark"/></svg></i>`).join('');
      $('#blink-hunt').textContent = `Sparks found: ${found.size} of ${IDS.length}`;
      $('#blink-count').textContent = found.size ? String(found.size) : '';
      const all = found.size === IDS.length;
      $('#hunt-text').textContent = all ? 'You found all seven. Blackout mode is yours: the whole site goes dark and only your light shows the way.' : found.size ? `${found.size} of ${IDS.length} found. Keep exploring: they're in every corner, including a few you have to open.` : 'Seven sparks are hidden around this site. Find them all to unlock blackout mode.';
      toggles.forEach((t) => { t.hidden = !all; });
    }
    function setBlackout(on) {
      root.classList.toggle('is-blackout', on);
      toggles.forEach((t) => { t.setAttribute('aria-pressed', String(on)); t.textContent = on ? 'Turn off blackout mode' : (t.id === 'hunt-blackout' ? 'Turn on blackout mode' : 'Blackout mode'); });
    }
    toggles.forEach((t) => t.addEventListener('click', () => setBlackout(!root.classList.contains('is-blackout'))));
    const bo = $('.blackout');
    let bx = innerWidth / 2, by = innerHeight / 2;
    tasks.add(() => { if (!root.classList.contains('is-blackout')) return; bx = lerp(bx, P.x, 0.2); by = lerp(by, P.y, 0.2); bo.style.setProperty('--bx', bx.toFixed(0) + 'px'); bo.style.setProperty('--by', by.toFixed(0) + 'px'); });
    $$('.spark').forEach((b) => b.addEventListener('click', () => {
      const id = b.dataset.spark;
      if (found.has(id)) return;
      found.add(id); store.set('sparks', [...found]);
      if (!reduced) {
        const r = b.getBoundingClientRect(), t = $('#blink-btn').getBoundingClientRect();
        const fly = d.createElement('span');
        fly.innerHTML = '<svg width="22" height="22" style="color:#FF5B1A;filter:drop-shadow(0 0 8px #FF5B1A)"><use href="#i-spark"/></svg>';
        Object.assign(fly.style, { position: 'fixed', left: r.left + r.width / 2 - 11 + 'px', top: r.top + r.height / 2 - 11 + 'px', zIndex: 400, pointerEvents: 'none' });
        d.body.appendChild(fly);
        fly.animate([{ transform: 'translate(0,0) scale(1)' }, { transform: `translate(${(t.left - r.left) * 0.5}px,${(t.top - r.top) * 0.5 - 120}px) scale(2.2) rotate(180deg)` }, { transform: `translate(${t.left + t.width / 2 - r.left - r.width / 2}px,${t.top + t.height / 2 - r.top - r.height / 2}px) scale(.6) rotate(360deg)` }], { duration: 900, easing: 'cubic-bezier(.5,0,.3,1)' }).finished.then(() => fly.remove());
      }
      render();
      const n = found.size;
      if (n === IDS.length) { blink.say('All seven! Blackout mode is unlocked. Turn it on from my menu, then move your light around.', null, true); live('All seven sparks found. Blackout mode unlocked.'); }
      else { blink.say(`Spark ${n} of ${IDS.length}! ${IDS.length - n} to go.`, null, true); live(`Spark found: ${n} of ${IDS.length}.`); }
      blink.happy(1400);
    }));
    render();
    d.addEventListener('keydown', (e) => {
      if (e.key !== 'Escape') return;
      if (root.classList.contains('is-blackout')) setBlackout(false);
      if (blink.isOpen()) { blink.close(); $('#blink-btn').focus(); }
      if (menuOpen) { setMenu(false); burger.focus(); }
      if (caseOpen && !busy) { setHash('#work'); sync(); }
    });
  }

  /* ---------- Blink's running commentary ---------- */
  {
    const MSG = {
      manifesto: "Psst. I've hidden seven sparks around the site. Find them all and I'll show you a secret.",
      work: 'Seven brands, seven personalities. Hover one to wake it up, then click to step inside.',
      play: "Type your business name in there. Go on, I won't tell anyone.",
      services: fine ? 'Hover a service. Each one has a little preview hiding behind it.' : 'Tap a service to see what it changes for your business.',
      why: 'Fix all six problems. I bet you can do it in under 20 seconds.',
      lab: 'The Lab changes every week. Come back and check on me.',
      contact: "My favourite part. Tell us what you're building and we'll take it from here."
    };
    const io = new IntersectionObserver((entries) => entries.forEach((en) => { if (en.isIntersecting && MSG[en.target.id]) blink.say(MSG[en.target.id], en.target.id, false, en.target); }), { threshold: 0.3 });
    Object.keys(MSG).forEach((id) => { const s = d.getElementById(id); if (s) io.observe(s); });
    const hello = visits > 1
      ? `Welcome back! Visit number ${visits}. ${lastWeek && lastWeek !== weekKey ? "There's a new featured design in the Lab." : 'The Lab gets a new featured design every Monday.'}`
      : `Hi, I'm Blink, your guide. ${fine ? 'Click' : 'Tap'} me any time for shortcuts, or to hush me.`;
    /* Blink introduces itself on the first scroll, so it never covers the hero's message. */
    const greet = () => { if (scrollY < innerHeight * 0.35) return; removeEventListener('scroll', greet); if (!caseOpen) blink.say(hello, 'hello'); };
    addEventListener('scroll', greet, { passive: true });
    let idleT = 0;
    const idle = () => { clearTimeout(idleT); idleT = setTimeout(() => { if (!caseOpen) blink.say('Still there? Try the industry switcher in Play. It is my favourite toy.', 'idle'); }, 40000); };
    ['pointermove', 'keydown', 'scroll'].forEach((ev) => addEventListener(ev, idle, { passive: true }));
    idle();
  }

  /* ---------- Contact: brief form ---------- */
  {
    const waNum = String(CFG.whatsapp || '').replace(/\D/g, '');
    const waLink = (text) => `https://wa.me/${waNum}?text=${encodeURIComponent(text)}`;
    $$('[data-wa]').forEach((a) => { a.href = waLink(a.dataset.wa); });
    if (CFG.email) {
      const mail = $('#contact-mail'), link = $('#contact-mail-link'), fm = $('#foot-mail');
      link.href = 'mailto:' + CFG.email; link.textContent = CFG.email; mail.hidden = false;
      fm.href = 'mailto:' + CFG.email; $('span', fm).textContent = CFG.email; fm.hidden = false;
    }
    const chips = (name, arr) => arr.map((v) => `<label class="chip-opt"><input type="radio" name="${name}" value="${esc(v)}"><span>${esc(v)}</span></label>`).join('');
    $('#f-types').innerHTML = chips('type', CFG.websiteTypes || ['Business website', 'Online store', 'Landing page', 'Something else']);
    $('#f-budgets').innerHTML = chips('budget', CFG.budgets || []);
    const fieldsEl = $('#brief-fields'), ready = $('#brief-ready'), msg = field('message'), count = $('#msg-count');
    const draft = store.get('draft', null);
    if (draft) {
      ['name', 'business', 'contact', 'message'].forEach((n) => { if (draft[n]) field(n).value = draft[n]; });
      ['type', 'budget'].forEach((n) => { const r = $$(`input[name="${n}"]`, form).find((i) => i.value === draft[n]); if (r) r.checked = true; });
    }
    count.textContent = msg.value.length;
    if (CFG.formEndpoint) $('#brief-submit-label').textContent = 'Send my brief';
    const RULES = {
      name: (v) => v.trim().length >= 2 || 'Add your name so we know who to reply to.',
      business: (v) => v.trim().length >= 1 || 'Add your business name. A working title is fine.',
      contact: (v) => {
        v = v.trim();
        if (!v) return 'Add an email address or a WhatsApp number so we can reply.';
        if (/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) return true;
        if (/^\+?\d{8,15}$/.test(v.replace(/[\s\-().]/g, ''))) return true;
        return v.includes('@') ? 'That email address looks incomplete. Check it reads like name@business.com.' : 'That number looks too short or has letters in it. Include the country code, like +20 100 000 0000.';
      },
      message: (v) => v.trim().length >= 20 || `Tell us a little more: at least 20 characters (${v.trim().length} so far).`
    };
    let attempted = false;
    function check(n) {
      const el = field(n), res = RULES[n](el.value), err = $('#e-' + (n === 'business' ? 'biz' : n === 'message' ? 'msg' : n));
      const ok = res === true;
      el.setAttribute('aria-invalid', String(!ok)); err.textContent = ok ? '' : res;
      return ok;
    }
    function checkType() { const ok = !!form.querySelector('input[name="type"]:checked'); $('#e-type').textContent = ok ? '' : 'Pick the closest option. You can explain the details below.'; return ok; }
    form.addEventListener('input', (e) => {
      if (e.target === msg) count.textContent = msg.value.length;
      if (attempted && RULES[e.target.name]) check(e.target.name);
      if (attempted && e.target.name === 'type') checkType();
      saveDraft();
    });
    form.addEventListener('change', saveDraft);
    Object.keys(RULES).forEach((n) => field(n).addEventListener('blur', () => { if (field(n).value.trim()) check(n); }));
    let briefText = '';
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      attempted = true;
      const results = Object.keys(RULES).map((n) => [n, check(n)]);
      const typeOk = checkType();
      const bad = results.filter(([, ok]) => !ok).map(([n]) => n);
      if (bad.length || !typeOk) {
        const first = bad.length ? field(bad[0]) : form.querySelector('input[name="type"]');
        first.focus();
        live(`${bad.length + (typeOk ? 0 : 1)} field${bad.length + (typeOk ? 0 : 1) > 1 ? 's need' : ' needs'} attention.`);
        return;
      }
      const v = (n) => field(n).value.trim();
      const type = form.querySelector('input[name="type"]:checked').value;
      const budget = (form.querySelector('input[name="budget"]:checked') || {}).value;
      briefText = ['New project brief from the bynourharidy website', '', `Name: ${v('name')}`, `Business: ${v('business')}`, `Reply to: ${v('contact')}`, `Needs: ${type}`].concat(budget ? [`Budget: ${budget}`] : []).concat(['', v('message')]).join('\n');
      $('#ready-summary').textContent = briefText;
      $('#ready-wa').href = waLink(briefText);
      const mailBtn = $('#ready-mail');
      if (CFG.email) { mailBtn.href = `mailto:${CFG.email}?subject=${encodeURIComponent('Project brief: ' + v('business'))}&body=${encodeURIComponent(briefText)}`; mailBtn.hidden = false; }
      $('#ready-status').textContent = '';
      if (CFG.formEndpoint) {
        const btn = form.querySelector('button[type="submit"]'); btn.disabled = true;
        try {
          const res = await fetch(CFG.formEndpoint, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify({ name: v('name'), business: v('business'), contact: v('contact'), type, budget: budget || '', message: v('message') }) });
          if (!res.ok) throw new Error(res.status);
          $('#ready-title').textContent = 'Brief sent. Thank you.';
          $('#ready-sub').textContent = "We'll reply on the email or WhatsApp number you gave us. Here's a copy for your records.";
          store.set('draft', null);
        } catch (err) {
          $('#ready-title').textContent = "We couldn't send it from here.";
          $('#ready-sub').textContent = 'Your brief is safe. Send it on WhatsApp or copy it instead.';
        }
        btn.disabled = false;
      }
      fieldsEl.hidden = true; ready.hidden = false; ready.focus();
      blink.happy(2000);
    });
    const sent = (how) => { $('#ready-status').textContent = `${how} opened in a new tab with your brief filled in. Press send there and it's with us.`; store.set('draft', null); };
    $('#ready-wa').addEventListener('click', () => sent('WhatsApp'));
    $('#ready-mail').addEventListener('click', () => sent('Your email app'));
    $('#ready-copy').addEventListener('click', async () => {
      try { await navigator.clipboard.writeText(briefText); $('#ready-status').textContent = 'Brief copied. Paste it wherever suits you.'; }
      catch (err) { $('#ready-status').textContent = 'Copying is blocked here. Select the text above and copy it instead.'; }
    });
    $('#ready-edit').addEventListener('click', () => { ready.hidden = true; fieldsEl.hidden = false; field('name').focus(); });
  }

  /* ---------- Footer wordmark that rises toward your light ---------- */
  {
    const el = $('#foot-mark');
    el.innerHTML = [...el.textContent.trim()].map((c) => `<span>${esc(c)}</span>`).join('');
    const spans = $$('span', el);
    const fit = () => {
      el.style.fontSize = '100px';
      const cs = getComputedStyle(el);
      const avail = el.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
      const w = spans.reduce((a, s) => a + s.offsetWidth, 0);
      if (w) el.style.fontSize = (100 * avail / w * 0.995).toFixed(2) + 'px';
    };
    fit(); resizers.push(fit);
    if (d.fonts && d.fonts.ready) d.fonts.ready.then(fit);
    if (fine && !reduced) {
      let active = false;
      new IntersectionObserver((en) => { active = en[0].isIntersecting; }).observe(el);
      const v = spans.map(() => 1);
      tasks.add(() => {
        if (!active) return;
        spans.forEach((s, i) => {
          const r = s.getBoundingClientRect();
          const near = clamp(1 - Math.hypot(r.left + r.width / 2 - P.x, (r.top + r.height * 0.6 - P.y) * 0.7) / 320, 0, 1);
          v[i] = lerp(v[i], 1 + near * 0.32, 0.14);
          s.style.transform = v[i] < 1.002 ? '' : `scaleY(${v[i].toFixed(3)})`;
        });
      });
    }
    const y = $('#year'); if (y) y.textContent = String(now.getFullYear());
  }
})();
