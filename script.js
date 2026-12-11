/* =========================================================
   SIC · Soluciones Integrales de Cómputo — script.js
   Todo es mejora progresiva: sin JS la página se ve completa.
   ========================================================= */
(function () {
  'use strict';

  /* ---------- Configuración única de WhatsApp ---------- */
  const WHATSAPP_NUMBER = "529651000261"; // 52 + 10 dígitos. Vacío = se oculta el envío por WhatsApp.
  const waLink = (msg) => 'https://wa.me/' + WHATSAPP_NUMBER + '?text=' + encodeURIComponent(msg);

  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const html = document.documentElement;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover:hover) and (pointer:fine)').matches;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const sm = (t) => { t = clamp(t); return t * t * (3 - 2 * t); };
  const lerp = (a, b, t) => a + (b - a) * t;

  /* ---------- WhatsApp: enlaces ---------- */
  function setupWhatsApp() {
    if (!WHATSAPP_NUMBER) {
      const fl = $('#waFloat'); if (fl) fl.hidden = true;
      const f = $('#form'); if (f) f.hidden = true;
      const n = $('#noWa'); if (n) n.hidden = false;
      return;
    }
    $$('[data-wa]').forEach((a) => {
      a.href = waLink(a.getAttribute('data-wa'));
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
    });
  }
  setupWhatsApp();

  /* ---------- Cargador ---------- */
  const loader = $('#loader');
  let heroStarted = false;
  function startHero() {
    if (heroStarted) return; heroStarted = true;
    html.classList.add('hero-in');
    if (window.anime && !reduce) {
      try {
        window.anime({ targets: '.gchip', opacity: [0, 1], scale: [0.7, 1], delay: window.anime.stagger(160, { start: 900 }), duration: 1000, easing: 'easeOutElastic(1, .7)' });
      } catch (e) { /* CSS ya deja todo visible */ }
    }
  }
  function closeLoader() {
    if (!loader || loader.classList.contains('done')) return;
    loader.classList.add('done');
    html.classList.add('loaded');
    setTimeout(startHero, 150);
    setTimeout(() => loader.classList.add('gone'), 700);
  }
  (function runLoader() {
    if (!loader) { startHero(); return; }
    const num = $('#loNum'), msg = $('#loMsg');
    const dur = reduce ? 300 : 1650;
    const t0 = performance.now();
    (function tick(now) {
      const t = clamp((now - t0) / dur);
      const v = Math.round(sm(t) * 100);
      if (num) num.textContent = String(v).padStart(3, '0');
      if (msg) msg.textContent = v < 40 ? 'CONECTANDO REDES…' : v < 100 ? 'ACTIVANDO MONITOREO…' : 'LISTO';
      if (t < 1) requestAnimationFrame(tick);
    })(t0);
    setTimeout(closeLoader, dur + 120);
  })();
  setTimeout(() => { closeLoader(); startHero(); }, 2300); // respaldo duro

  /* ---------- Modo pin y alturas ---------- */
  const scrubs = $$('[data-scrub]').map((el) => ({ el, name: el.dataset.scrub, pin: el.hasAttribute('data-pin'), p: 0, init: false }));
  const eqEl = $('#equipo'), eqTrack = $('#eqTrack'), eqVp = $('#eqVp');
  let eqShift = 0;
  function layout() {
    const want = innerWidth >= 900 && !reduce;
    html.classList.toggle('pin', want);
    if (eqEl && eqTrack && eqVp) {
      if (want) {
        eqEl.style.height = '';
        const pl = parseFloat(getComputedStyle(eqVp).paddingLeft) || 0;
        eqShift = Math.max(0, eqTrack.scrollWidth + pl * 2 - innerWidth);
        eqEl.style.height = (innerHeight + eqShift) + 'px';
      } else { eqEl.style.height = ''; eqShift = 0; eqEl.style.removeProperty('--tx0'); }
    }
  }
  layout();
  let rz;
  addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => { layout(); if (!html.classList.contains('pin')) clearPin(); revealGeo(); }, 120); });
  function clearPin() {
    $$('.tp').forEach((p) => { p.style.opacity = ''; p.style.transform = ''; p.classList.remove('on'); });
    $$('.tz').forEach((o) => { ['--x', '--y', '--s', '--o'].forEach((v) => o.style.removeProperty(v)); o.style.zIndex = ''; });
    $$('.rc').forEach((c) => c.style.removeProperty('--c'));
  }
  addEventListener('load', () => { layout(); setTimeout(layout, 600); });

  /* ---------- Revelados con IntersectionObserver + respaldo geométrico ---------- */
  const revEls = $$('.rv, .wall');
  $$('.rv').forEach((el) => {
    const sibs = Array.from(el.parentElement.children).filter((c) => c.classList.contains('rv'));
    const i = sibs.indexOf(el);
    if (i > 0) el.style.setProperty('--rd', Math.min(i, 5) * 0.08 + 's');
  });
  let io = null;
  if ('IntersectionObserver' in window) {
    io = new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    revEls.forEach((el) => io.observe(el));
  }
  function revealGeo() {
    const vh = innerHeight;
    for (let i = 0; i < revEls.length; i++) {
      const el = revEls[i];
      if (el.classList.contains('in')) continue;
      const r = el.getBoundingClientRect();
      if (r.height === 0 && r.width === 0) continue;
      if (r.top < vh * 0.95 && r.bottom > 0) { el.classList.add('in'); if (io) io.unobserve(el); }
    }
  }
  setTimeout(revealGeo, 2000);
  setTimeout(revealGeo, 3500);
  addEventListener('load', () => setTimeout(revealGeo, 400));

  /* ---------- Menú móvil ---------- */
  const burger = $('#burger'), menu = $('#menu');
  function setMenu(open) {
    if (!burger || !menu) return;
    menu.classList.toggle('open', open);
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
    menu.setAttribute('aria-hidden', String(!open));
    html.style.overflow = open ? 'hidden' : '';
  }
  if (burger) {
    burger.addEventListener('click', () => setMenu(!menu.classList.contains('open')));
    $$('a', menu).forEach((a) => a.addEventListener('click', () => setMenu(false)));
    addEventListener('keydown', (e) => { if (e.key === 'Escape') setMenu(false); });
  }

  /* ---------- Reloj de cámaras ---------- */
  const clks = $$('.clk');
  function clock() {
    const d = new Date();
    const s = [d.getHours(), d.getMinutes(), d.getSeconds()].map((n) => String(n).padStart(2, '0')).join(':');
    clks.forEach((c) => { c.textContent = s; });
  }
  clock(); setInterval(clock, 1000);

  /* ---------- Partículas del hero ---------- */
  (function particles() {
    const cv = $('#particles'), hero = $('#inicio');
    if (!cv || !cv.getContext) return;
    const ctx = cv.getContext('2d');
    const cols = ['31,79,224', '228,19,30', '255,164,0'];
    let W = 0, H = 0, dpr = 1, pts = [], running = false, mx = -999, my = -999;
    function size() {
      dpr = Math.min(devicePixelRatio || 1, 2);
      W = cv.clientWidth; H = cv.clientHeight;
      cv.width = W * dpr; cv.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const n = innerWidth < 700 ? 28 : 64;
      pts = Array.from({ length: n }, (_, i) => ({
        x: Math.random() * W, y: Math.random() * H,
        vx: (Math.random() - 0.5) * 0.55, vy: (Math.random() - 0.5) * 0.55,
        r: 1.4 + Math.random() * 2.2, c: cols[i % 3], a: 0.35 + Math.random() * 0.25
      }));
    }
    function draw() {
      ctx.clearRect(0, 0, W, H);
      for (let i = 0; i < pts.length; i++) {
        const p = pts[i];
        const dx = mx - p.x, dy = my - p.y, d2 = dx * dx + dy * dy;
        if (d2 < 22000 && d2 > 1) { p.vx += dx / Math.sqrt(d2) * 0.012; p.vy += dy / Math.sqrt(d2) * 0.012; }
        p.vx = clamp(p.vx, -0.9, 0.9); p.vy = clamp(p.vy, -0.9, 0.9);
        if (!reduce) { p.x += p.vx; p.y += p.vy; }
        if (p.x < -10) p.x = W + 10; if (p.x > W + 10) p.x = -10;
        if (p.y < -10) p.y = H + 10; if (p.y > H + 10) p.y = -10;
        for (let j = i + 1; j < pts.length; j++) {
          const q = pts[j], ax = p.x - q.x, ay = p.y - q.y, dd = ax * ax + ay * ay;
          if (dd < 14400) {
            ctx.strokeStyle = 'rgba(' + p.c + ',' + (0.22 * (1 - dd / 14400)).toFixed(3) + ')';
            ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); ctx.stroke();
          }
        }
        ctx.fillStyle = 'rgba(' + p.c + ',' + p.a + ')';
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.2832); ctx.fill();
      }
    }
    function loop() { if (!running) return; draw(); requestAnimationFrame(loop); }
    size(); draw();
    addEventListener('resize', () => { size(); draw(); });
    if (reduce) return;
    hero.addEventListener('pointermove', (e) => { const r = cv.getBoundingClientRect(); mx = e.clientX - r.left; my = e.clientY - r.top; });
    hero.addEventListener('pointerleave', () => { mx = my = -999; });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver((en) => {
        const vis = en[0].isIntersecting;
        if (vis && !running) { running = true; loop(); } else if (!vis) running = false;
      }).observe(hero);
    } else { running = true; loop(); }
  })();

  /* ---------- Parallax del puntero en el hero ---------- */
  const tilt = $('#tilt'), chips = $$('.gchip');
  const ptr = { x: 0, y: 0, cx: 0, cy: 0 };
  if (fine && !reduce) {
    addEventListener('pointermove', (e) => { ptr.x = e.clientX / innerWidth - 0.5; ptr.y = e.clientY / innerHeight - 0.5; }, { passive: true });
  }

  /* ---------- Cursor personalizado ---------- */
  const cursor = $('#cursor');
  const cur = { x: -100, y: -100, tx: -100, ty: -100 };
  if (fine && !reduce && cursor) {
    html.classList.add('cur');
    addEventListener('pointermove', (e) => { cur.tx = e.clientX; cur.ty = e.clientY; }, { passive: true });
    document.addEventListener('pointerover', (e) => {
      const t = e.target.closest && e.target.closest('a,button,.card,.cmp,summary,.opt,label');
      cursor.classList.toggle('big', !!t);
    });
  }

  /* ---------- Tarjetas con inclinación 3D ---------- */
  $$('[data-tilt]').forEach((c) => {
    c.addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse' || reduce) return;
      const r = c.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
      c.style.setProperty('--ty', ((px - 0.5) * 12).toFixed(2) + 'deg');
      c.style.setProperty('--tx', ((0.5 - py) * 12).toFixed(2) + 'deg');
      c.style.setProperty('--mx', (px * 100).toFixed(1) + '%');
      c.style.setProperty('--my', (py * 100).toFixed(1) + '%');
    });
    c.addEventListener('pointerleave', () => { c.style.setProperty('--tx', '0deg'); c.style.setProperty('--ty', '0deg'); });
  });

  /* ---------- Botón flotante de WhatsApp ---------- */
  const wa = $('#waFloat'), waLbl = $('#waLbl');
  if (wa && WHATSAPP_NUMBER) {
    setTimeout(() => waLbl && waLbl.classList.add('show'), 4000);
    setTimeout(() => waLbl && waLbl.classList.remove('show'), 9000);
    if (fine && !reduce) {
      addEventListener('pointermove', (e) => {
        const r = wa.getBoundingClientRect();
        const dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
        const d = Math.hypot(dx, dy);
        wa.style.translate = d < 140 ? (dx * 0.18).toFixed(1) + 'px ' + (dy * 0.18).toFixed(1) + 'px' : '0 0';
      }, { passive: true });
    }
  }

  /* ---------- Referencias para el bucle de scroll ---------- */
  const progress = $('#progress'), nav = $('#nav');
  const words = $$('.mw'), mkLast = $('#mkLast');
  const bo = [$('.bo1'), $('.bo2'), $('.bo3')];
  const triOrbs = $$('.tz'), triPanels = $$('.tp'), triInd = $$('#triInd li'), triStage = $('#triStage'), triBar = $('#triInd');
  const expand = $('#expand'), rcs = $$('.rc'), redesEl = $('#redes');
  const mantPh = $('#mantPh'), steps = $$('.step');
  const eqBar = $('#eqBar');
  const ringArc = $('#ringArc');
  const tlPath = $('#tlPath'), timeline = $('#timeline'), tns = $$('.tn');
  const footBig = $('#footBig'), foot = $('.foot');
  const wordLast = [];
  let lastY = scrollY, wordsOp = [];

  const PO = [1, 2, 0];                       // panel k -> orbe (azul, rojo, ámbar)
  const BASE = [[50, 22], [33, 56], [67, 56]]; // trébol por orbe: ámbar, azul, rojo
  const FOC = [50, 48];
  const SLOT = [[20, 16], [80, 84]];

  function handle(s, p, rect) {
    const vh = innerHeight;
    switch (s.name) {
      case 'manif': {
        const a = s.pin && html.classList.contains('pin') ? 0.05 : 0.02;
        const b = s.pin && html.classList.contains('pin') ? 0.85 : 0.3;
        const pp = clamp((p - a) / (b - a));
        const N = words.length;
        for (let i = 0; i < N; i++) {
          const o = (0.14 + 0.86 * clamp(pp * (N + 3) - i)).toFixed(2);
          if (wordsOp[i] !== o) { wordsOp[i] = o; words[i].style.opacity = o; }
        }
        if (mkLast) mkLast.style.setProperty('--ul', (clamp((pp - 0.88) / 0.12) * 100).toFixed(1) + '%');
        if (bo[0]) { bo[0].style.translate = '0 ' + (p * -140).toFixed(1) + 'px'; bo[1].style.translate = '0 ' + (p * -260).toFixed(1) + 'px'; bo[2].style.translate = '0 ' + (p * -80).toFixed(1) + 'px'; }
        break;
      }
      case 'tri': {
        if (!html.classList.contains('pin')) break;
        const sIdx = clamp(p / 0.88) * 3;
        const f = [0, 1, 2].map((k) => sm((sIdx - k) / 0.25) * (1 - sm((sIdx - k - 0.75) / 0.25)));
        const tot = clamp(f[0] + f[1] + f[2]);
        triOrbs.forEach((o) => {
          const i = +o.dataset.i;
          let x = BASE[i][0] * (1 - tot), y = BASE[i][1] * (1 - tot), sc = 1 * (1 - tot), op = 1 * (1 - tot);
          for (let k = 0; k < 3; k++) {
            const fo = PO[k];
            let cx, cy, cs, co;
            if (fo === i) { cx = FOC[0]; cy = FOC[1]; cs = 1.7; co = 1; }
            else {
              const rest = [0, 1, 2].filter((n) => n !== fo);
              const sl = SLOT[rest.indexOf(i)];
              cx = sl[0]; cy = sl[1]; cs = 0.5; co = 0.7;
            }
            x += f[k] * cx; y += f[k] * cy; sc += f[k] * cs; op += f[k] * co;
          }
          o.style.setProperty('--x', x.toFixed(2) + '%'); o.style.setProperty('--y', y.toFixed(2) + '%');
          o.style.setProperty('--s', sc.toFixed(3)); o.style.setProperty('--o', op.toFixed(3));
          o.style.zIndex = (fo => fo)(f[PO.indexOf(i)] > 0.5 ? 3 : 1);
        });
        let best = 0;
        triPanels.forEach((pn, k) => {
          const v = f[k];
          pn.style.opacity = v.toFixed(3);
          pn.style.transform = 'translateY(' + ((1 - v) * 24).toFixed(1) + 'px)';
          pn.classList.toggle('on', v > 0.5);
          if (v > f[best]) best = k;
        });
        triInd.forEach((li, k) => li.classList.toggle('on', k === best && f[best] > 0.3));
        if (triBar) triBar.style.setProperty('--tp', clamp(p).toFixed(3));
        if (triStage) triStage.style.setProperty('--lo', sm((p - 0.86) / 0.1).toFixed(3));
        break;
      }
      case 'seg': {
        if (ringArc) ringArc.style.strokeDashoffset = (1 - sm(p * 1.7 - 0.25)).toFixed(3);
        break;
      }
      case 'redes': {
        if (!expand) break;
        if (html.classList.contains('pin')) {
          const e = sm(p / 0.55);
          expand.style.setProperty('--iy', (20 * (1 - e)).toFixed(2) + '%');
          expand.style.setProperty('--ix', (28 * (1 - e)).toFixed(2) + '%');
          expand.style.setProperty('--r', (40 * (1 - e)).toFixed(1) + 'px');
          expand.style.setProperty('--is', (1.3 - 0.3 * e).toFixed(3));
          redesEl.style.setProperty('--sp', e.toFixed(3));
          redesEl.style.setProperty('--tp', sm((p - 0.3) / 0.25).toFixed(3));
          rcs.forEach((c, i) => c.style.setProperty('--c', sm((p - 0.62 - i * 0.08) / 0.15).toFixed(3)));
        } else {
          ['--iy', '--ix', '--r'].forEach((v) => expand.style.removeProperty(v));
          expand.style.setProperty('--is', (1.12 - 0.1 * p).toFixed(3));
        }
        break;
      }
      case 'mant': {
        if (mantPh) {
          mantPh.style.setProperty('--ms', (1.12 - 0.12 * sm(p * 1.8)).toFixed(3));
          mantPh.style.setProperty('--mt', ((0.5 - p) * 40).toFixed(1) + 'px');
        }
        let lit = -1;
        steps.forEach((st, i) => { if (st.getBoundingClientRect().top < vh * 0.62) lit = i; });
        steps.forEach((st, i) => st.classList.toggle('on', i === lit));
        break;
      }
      case 'eq': {
        if (html.classList.contains('pin')) {
          eqTrack.style.setProperty('--tx0', (-p * eqShift).toFixed(1) + 'px');
          if (eqBar) eqBar.parentElement.parentElement.style.setProperty('--ep', clamp(p).toFixed(3));
        }
        break;
      }
      case 'proc': {
        if (timeline && tlPath) {
          const tr = timeline.getBoundingClientRect();
          const lp = clamp((vh * 0.62 - tr.top) / tr.height);
          tlPath.style.strokeDashoffset = (1 - lp).toFixed(4);
          tns.forEach((n) => {
            const nr = n.getBoundingClientRect();
            n.classList.toggle('on', nr.top + 20 < vh * 0.62);
          });
        }
        break;
      }
      case 'cta': {
        s.el.style.setProperty('--e', sm(p * 2.4).toFixed(3));
        break;
      }
    }
  }

  /* ---------- Bucle principal (un solo rAF) ---------- */
  function frame() {
    const vh = innerHeight, y = scrollY;
    // progreso global
    const max = document.documentElement.scrollHeight - vh;
    if (progress) progress.style.setProperty('--sp', max > 0 ? (y / max).toFixed(4) : 0);
    // nav
    if (nav) {
      nav.classList.toggle('compact', y > 60);
      const down = y > lastY + 2, up = y < lastY - 2;
      if (down && y > 600 && !(menu && menu.classList.contains('open'))) nav.classList.add('hide');
      else if (up || y < 300) nav.classList.remove('hide');
      lastY = y;
    }
    // secciones con scrub
    for (let i = 0; i < scrubs.length; i++) {
      const s = scrubs[i];
      const r = s.el.getBoundingClientRect();
      if (r.bottom < -vh * 0.5 || r.top > vh * 1.5) continue;
      let t;
      if (s.pin && html.classList.contains('pin')) t = clamp(-r.top / Math.max(1, r.height - vh));
      else t = clamp((vh - r.top) / (vh + r.height));
      if (!s.init || reduce) { s.p = t; s.init = true; } else s.p += (t - s.p) * 0.09;
      if (Math.abs(t - s.p) < 0.0004) s.p = t;
      handle(s, s.p, r);
    }
    // carrusel móvil: barra de progreso
    if (!html.classList.contains('pin') && eqVp && eqBar) {
      const m = eqVp.scrollWidth - eqVp.clientWidth;
      eqBar.parentElement.parentElement.style.setProperty('--ep', m > 0 ? clamp(eqVp.scrollLeft / m).toFixed(3) : 1);
    }
    // footer parallax
    if (footBig && foot) {
      const fr = foot.getBoundingClientRect();
      if (fr.top < vh) footBig.style.setProperty('--fy', ((1 - clamp((vh - fr.top) / fr.height)) * 70).toFixed(1) + 'px');
    }
    // puntero: hero y cursor
    if (fine && !reduce) {
      ptr.cx = lerp(ptr.cx, ptr.x, 0.07); ptr.cy = lerp(ptr.cy, ptr.y, 0.07);
      if (tilt && y < vh * 1.2) {
        tilt.style.setProperty('--ry', (ptr.cx * 16).toFixed(2) + 'deg');
        tilt.style.setProperty('--rx', (-ptr.cy * 12).toFixed(2) + 'deg');
        chips.forEach((c, i) => { const k = 14 + i * 10; c.style.translate = (ptr.cx * k).toFixed(1) + 'px ' + (ptr.cy * k).toFixed(1) + 'px'; });
      }
      if (cursor) {
        cur.x = lerp(cur.x, cur.tx, 0.2); cur.y = lerp(cur.y, cur.ty, 0.2);
        cursor.style.transform = 'translate3d(' + cur.x.toFixed(1) + 'px,' + cur.y.toFixed(1) + 'px,0)';
      }
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);

  // respaldo de revelado por geometría en scroll y resize
  let gq = false;
  addEventListener('scroll', () => { if (gq) return; gq = true; requestAnimationFrame(() => { gq = false; revealGeo(); }); }, { passive: true });
  addEventListener('resize', () => requestAnimationFrame(revealGeo));

  /* ---------- Comparador «Una sola puerta» ---------- */
  (function comparador() {
    const cmp = $('#cmp'), inp = $('#cmpIn');
    if (!cmp || !inp) return;
    let user = false, played = false;
    const set = (v) => cmp.style.setProperty('--x', v + '%');
    inp.addEventListener('input', () => { user = true; set(inp.value); });
    inp.addEventListener('pointerdown', () => { user = true; });
    function sweep() {
      if (played || reduce) return; played = true;
      const t0 = performance.now(), D = 2600;
      (function step(now) {
        if (user) return;
        const t = clamp((now - t0) / D);
        // 50 -> 30 -> 70 -> 50
        const v = t < 0.25 ? lerp(50, 30, sm(t / 0.25)) : t < 0.75 ? lerp(30, 70, sm((t - 0.25) / 0.5)) : lerp(70, 50, sm((t - 0.75) / 0.25));
        inp.value = v; set(v.toFixed(1));
        if (t < 1) requestAnimationFrame(step);
      })(t0);
    }
    if ('IntersectionObserver' in window) {
      new IntersectionObserver((en, ob) => { if (en[0].isIntersecting) { sweep(); ob.disconnect(); } }, { threshold: 0.5 }).observe(cmp);
    }
  })();

  /* ---------- Arma tu solución ---------- */
  (function arma() {
    const place = $('#place'), pill = $('#placePill'), opts = $$('.opt'), list = $('#tkList'), cnt = $('#tkCount'), btn = $('#tkBtn');
    if (!place || !list) return;
    const PRE = {
      casa: ['alarma', 'camaras', 'portero', 'chapa'],
      negocio: ['alarma', 'camaras', 'red', 'equipo', 'impresora'],
      oficina: ['red', 'equipo', 'impresora', 'mantto', 'muebles']
    };
    const LUG = { casa: 'casa', negocio: 'negocio', oficina: 'oficina' };
    let lugar = '';
    const sel = new Set();
    const btns = $$('button', place);
    function setPlace(v) {
      lugar = v;
      btns.forEach((b, i) => { const on = b.dataset.v === v; b.setAttribute('aria-checked', on); if (on) { pill.style.setProperty('--idx', i); pill.classList.add('has'); } });
      sel.clear(); (PRE[v] || []).forEach((k) => sel.add(k));
      render();
    }
    btns.forEach((b) => b.addEventListener('click', () => setPlace(b.dataset.v)));
    opts.forEach((o) => o.addEventListener('click', () => { const k = o.dataset.k; sel.has(k) ? sel.delete(k) : sel.add(k); render(); }));
    function render() {
      const chosen = opts.filter((o) => sel.has(o.dataset.k));
      opts.forEach((o) => o.setAttribute('aria-pressed', sel.has(o.dataset.k)));
      list.innerHTML = '';
      if (!chosen.length) { list.innerHTML = '<li class="tk-empty">Elige un lugar y los servicios que necesitas.</li>'; }
      chosen.forEach((o) => { const li = document.createElement('li'); li.className = o.dataset.c; li.textContent = o.dataset.t; list.appendChild(li); });
      const n = chosen.length;
      cnt.textContent = n + (n === 1 ? ' servicio' : ' servicios');
      const c = { b: 0, r: 0, a: 0 };
      chosen.forEach((o) => c[o.dataset.c]++);
      ['b', 'r', 'a'].forEach((k) => { const el = $('#tb' + k.toUpperCase()); if (el) el.style.width = (n ? c[k] / n * 100 : 0) + '%'; });
      if (n && WHATSAPP_NUMBER) {
        const txt = 'Hola, vengo de su página. Busco ' + (lugar ? 'para mi ' + LUG[lugar] + ': ' : ': ') + chosen.map((o) => o.dataset.t).join(', ') + '. ¿Me pueden cotizar?';
        btn.href = waLink(txt); btn.target = '_blank'; btn.rel = 'noopener noreferrer';
        btn.setAttribute('aria-disabled', 'false'); btn.title = '';
      } else {
        btn.setAttribute('aria-disabled', 'true'); btn.removeAttribute('target');
        btn.href = '#contacto'; btn.title = n ? '' : 'Elige al menos un servicio';
      }
    }
    btn.addEventListener('click', (e) => { if (btn.getAttribute('aria-disabled') === 'true') e.preventDefault(); });
    render();
  })();

  /* ---------- Formulario de contacto → WhatsApp ---------- */
  (function formulario() {
    const f = $('#form'); if (!f) return;
    const nom = $('#fNombre'), serv = $('#fServ'), eN = $('#eNombre'), eS = $('#eServ');
    function validate() {
      let ok = true;
      const n = nom.value.trim();
      eN.textContent = ''; eS.textContent = ''; nom.classList.remove('bad'); serv.classList.remove('bad');
      if (n.length < 2) { eN.textContent = 'Escribe tu nombre para saber cómo llamarte.'; nom.classList.add('bad'); ok = false; }
      if (!serv.value) { eS.textContent = 'Elige qué necesitas.'; serv.classList.add('bad'); ok = false; }
      return ok;
    }
    nom.addEventListener('input', () => { if (nom.classList.contains('bad') && nom.value.trim().length >= 2) validate(); });
    serv.addEventListener('change', () => { if (serv.classList.contains('bad')) validate(); });
    f.addEventListener('submit', (e) => {
      e.preventDefault();
      if (!validate() || !WHATSAPP_NUMBER) return;
      const lug = (f.querySelector('input[name=lugar]:checked') || {}).value;
      const m = $('#fMsg').value.trim();
      const txt = 'Hola, soy ' + nom.value.trim() + '. Necesito: ' + serv.value + (lug ? ' para mi ' + lug : '') + '.' + (m ? ' ' + m : '');
      window.open(waLink(txt), '_blank', 'noopener');
    });
  })();

  /* ---------- Anclas: cerrar y desplazar con compensación ---------- */
  $$('a[href^="#"]').forEach((a) => {
    a.addEventListener('click', (e) => {
      const id = a.getAttribute('href');
      if (id.length < 2) return;
      const t = $(id); if (!t) return;
      if (a.hasAttribute('data-wa') && WHATSAPP_NUMBER) return; // se abre WhatsApp
    });
  });
})();
