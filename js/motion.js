// Interactive motion with anime.js (assets/anime/anime.umd.min.js, global `anime`).
// Everything here answers the pointer; nothing loops on its own. Off under reduced motion.
(() => {
  if (!window.anime || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const { animate, stagger, spring, createAnimatable } = anime;
  const fine = matchMedia('(pointer: fine)').matches;

  // ---------- About: a field of dots that ripples out from the pointer ----------
  // One canvas, drawn only while a wave or the pointer is moving it: no per-dot DOM, no work at rest.
  const field = document.querySelector('[data-dotfield]');
  if (field) {
    const canvas = document.createElement('canvas');
    field.appendChild(canvas);
    const ctx = canvas.getContext('2d');
    const BLUE = [37, 99, 235], RED = [230, 38, 56], PURPLE = [139, 52, 230];
    const toRgb = (c) => { const m = c.match(/\d+(\.\d+)?/g); return m ? m.slice(0, 3).map(Number) : [17, 19, 24]; };
    const GAP = 13, R = 1.5, SPEED = 0.32, RISE = 420, FALL = 1600;
    let W = 0, H = 0, dpr = 1, pts = [], waves = [], raf = 0, ptr = null, color = '#111318', visible = false, lastWave = 0;
    const readColor = () => { color = getComputedStyle(field).color || color; };
    const build = () => {
      const b = field.getBoundingClientRect();
      dpr = Math.min(2, devicePixelRatio || 1);
      W = b.width; H = b.height;
      canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
      const cols = Math.floor(W / GAP), rows = Math.floor(H / GAP);
      const ox = (W - (cols - 1) * GAP) / 2, oy = (H - (rows - 1) * GAP) / 2;
      pts = [];
      for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) pts.push(ox + x * GAP, oy + y * GAP);
      readColor(); draw(performance.now());
    };
    // a wave: rises over RISE ms as it reaches a dot, then settles over FALL ms with one small bounce
    const env = (t) => t < 0 ? 0 : t < RISE ? Math.sin((t / RISE) * Math.PI / 2)
      : t < RISE + FALL ? (1 - (t - RISE) / FALL) * Math.cos(((t - RISE) / FALL) * Math.PI * 1.5) : 0;
    function draw(now) {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = color;
      const ink = toRgb(color);
      waves = waves.filter((w) => now - w.t0 < w.reach / SPEED + RISE + FALL);
      let live = waves.length > 0;
      for (let i = 0; i < pts.length; i += 2) {
        const x = pts[i], y = pts[i + 1];
        let lift = 0, cb = 0, cr = 0;
        for (const w of waves) {
          const d = Math.hypot(x - w.x, y - w.y);
          const amp = Math.max(0, 1 - d / w.reach);
          if (!amp) continue;
          const v = amp * w.k * env(now - w.t0 - d / SPEED);
          lift += v;
          if (v > 0 && w.c) { if (w.c === 'b') cb += v; else cr += v; }
        }
        if (ptr) { const d = Math.hypot(x - ptr.x, y - ptr.y); if (d < 90) lift += 0.6 * (1 - d / 90); }
        lift = Math.max(-0.3, Math.min(1.4, lift));
        ctx.globalAlpha = Math.min(1, 0.3 + 0.7 * Math.max(0, lift));
        // colour: blue from the left, red from the right, purple only where a blue and a red wave overlap
        const tot = cb + cr;
        if (tot > 0.02) {
          const pw = Math.min(1, Math.min(cb, cr) / 0.08);
          const r0 = (BLUE[0] * cb + RED[0] * cr) / (cb + cr || 1), g0 = (BLUE[1] * cb + RED[1] * cr) / (cb + cr || 1), b0 = (BLUE[2] * cb + RED[2] * cr) / (cb + cr || 1);
          const r1 = r0 + (PURPLE[0] - r0) * pw, g1 = g0 + (PURPLE[1] - g0) * pw, b1 = b0 + (PURPLE[2] - b0) * pw;
          const m = Math.min(1, tot * 1.6);
          ctx.fillStyle = `rgb(${(ink[0] + (r1 - ink[0]) * m) | 0},${(ink[1] + (g1 - ink[1]) * m) | 0},${(ink[2] + (b1 - ink[2]) * m) | 0})`;
        } else ctx.fillStyle = color;
        ctx.beginPath();
        ctx.arc(x, y - 8 * lift, R * (1 + 1.6 * Math.max(0, lift)), 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      return live;
    }
    const loop = (now) => { raf = 0; if (draw(now) && visible) raf = requestAnimationFrame(loop); };
    const kick = () => { if (!raf && visible) raf = requestAnimationFrame(loop); };
    const at = (e) => { const b = field.getBoundingClientRect(); return { x: e.clientX - b.left, y: e.clientY - b.top }; };
    const wave = (p, strong, c) => { const w = { ...p, t0: performance.now(), k: strong ? 1 : 0.65, reach: strong ? Math.max(W, H) : 360, c: c || null }; waves.push(w); kick(); return w; };
    // a click sends a coloured wave: blue from the left half, red from the right
    const clickWave = (e) => { const p = at(e); wave(p, true, p.x < W / 2 ? 'b' : 'r'); };
    build();
    new ResizeObserver(build).observe(field);
    new MutationObserver(() => { readColor(); draw(performance.now()); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    let first = true;
    new IntersectionObserver((es) => {
      visible = es.some((e) => e.isIntersecting);
      if (visible && first && es.some((e) => e.intersectionRatio >= 0.4)) { first = false; wave({ x: W / 2, y: H / 2 }, true); }
      if (visible) kick();
    }, { threshold: [0, 0.4] }).observe(field);
    const host = field.closest('section') || field;
    host.addEventListener('pointermove', (e) => {
      if (!fine) return;
      const p = at(e);
      ptr = p.y > -40 && p.y < H + 40 ? p : null;
      const now = performance.now();
      if (ptr && now - lastWave > 420) { lastWave = now; wave(p, false); }
      ptr && kick();
      if (ptr) { clearTimeout(host._pt); host._pt = setTimeout(() => { ptr = null; kick(); draw(performance.now()); }, 600); }
    });
    host.addEventListener('pointerleave', () => { ptr = null; draw(performance.now()); });
    field.addEventListener('pointerdown', clickWave);
  }

  // ---------- Sakura: petals drifting across the hero, nudged by the pointer ----------
  // One canvas; it runs only while the hero is on screen and the tab is visible.
  document.querySelectorAll('[data-sakura]').forEach((sky) => {
    const ctx = sky.getContext('2d');
    const hero = sky.parentElement;
    let W = 0, H = 0, dpr = 1, petals = [], raf = 0, on = false, last = 0, ptr = null, wind = 0;
    const COLORS = [['#ffd6e0', '#f7a8c0'], ['#ffc4d3', '#ee8fac'], ['#fbe3ea', '#f4b4c7']];
    const rnd = (a, b) => a + Math.random() * (b - a);
    const spawn = (p, top) => Object.assign(p || {}, {
      x: rnd(-0.1, 1.05) * W, y: top ? rnd(-0.15, -0.02) * H : rnd(0, 1) * H,
      s: rnd(7, 15), vx: rnd(0.25, 0.7), vy: rnd(0.35, 0.85), rot: rnd(0, Math.PI * 2), vr: rnd(-0.02, 0.02),
      flip: rnd(0, Math.PI * 2), vf: rnd(0.02, 0.05), sway: rnd(0, Math.PI * 2), c: COLORS[(Math.random() * COLORS.length) | 0], a: rnd(0.55, 0.95)
    });
    const size = () => {
      const b = hero.getBoundingClientRect();
      dpr = Math.min(2, devicePixelRatio || 1); W = b.width; H = b.height;
      sky.width = Math.round(W * dpr); sky.height = Math.round(H * dpr);
      const n = Math.round(Math.min(42, Math.max(14, (W * H) / 32000)));
      while (petals.length < n) petals.push(spawn(null, false));
      petals.length = n;
    };
    // a petal: two curves meeting at a notched tip, shaded from its base
    const petal = (p) => {
      const s = p.s, fx = Math.cos(p.flip);
      ctx.setTransform(dpr, 0, 0, dpr, p.x * dpr, p.y * dpr);
      ctx.rotate(p.rot); ctx.scale(fx || 0.05, 1);
      const g = ctx.createLinearGradient(0, -s, 0, s);
      g.addColorStop(0, p.c[0]); g.addColorStop(1, p.c[1]);
      ctx.fillStyle = g; ctx.globalAlpha = p.a * (0.55 + 0.45 * Math.abs(fx));
      ctx.beginPath();
      ctx.moveTo(0, s);
      ctx.bezierCurveTo(-s * 0.9, s * 0.35, -s * 0.7, -s * 0.75, -s * 0.12, -s);
      ctx.lineTo(0, -s * 0.78);
      ctx.lineTo(s * 0.12, -s);
      ctx.bezierCurveTo(s * 0.7, -s * 0.75, s * 0.9, s * 0.35, 0, s);
      ctx.fill();
    };
    const frame = (now) => {
      raf = 0;
      if (!on) return;
      const dt = Math.min(3, (now - (last || now)) / 16.7); last = now;
      wind += (Math.sin(now / 2600) * 0.35 - wind) * 0.02;
      ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, sky.width, sky.height);
      for (const p of petals) {
        p.sway += 0.02 * dt;
        p.x += (p.vx + wind + Math.sin(p.sway) * 0.35) * dt;
        p.y += p.vy * dt;
        p.rot += p.vr * dt; p.flip += p.vf * dt;
        if (ptr) {
          const dx = p.x - ptr.x, dy = p.y - ptr.y, d2 = dx * dx + dy * dy;
          if (d2 < 120 * 120) { const f = (1 - Math.sqrt(d2) / 120) * 2.2 * dt; const d = Math.sqrt(d2) || 1; p.x += (dx / d) * f; p.y += (dy / d) * f; p.vr += 0.002 * Math.sign(dx); }
        }
        if (p.y > H + 20 || p.x > W + 30) spawn(p, true);
        petal(p);
      }
      ctx.globalAlpha = 1;
      raf = requestAnimationFrame(frame);
    };
    const start = () => { if (!raf && on) { last = 0; raf = requestAnimationFrame(frame); } };
    size();
    new ResizeObserver(size).observe(hero);
    let seen = false;
    new IntersectionObserver((es) => { seen = es.some((e) => e.isIntersecting); on = seen && !document.hidden; start(); }).observe(hero);
    document.addEventListener('visibilitychange', () => { on = seen && !document.hidden; start(); });
    if (fine) {
      hero.addEventListener('pointermove', (e) => { const b = hero.getBoundingClientRect(); ptr = { x: e.clientX - b.left, y: e.clientY - b.top }; });
      hero.addEventListener('pointerleave', () => { ptr = null; });
    }
  });

  // ---------- The name in the footer: letters spring up around the pointer ----------
  const word = document.querySelector('[data-bounce-word]');
  if (word) {
    const text = word.textContent;
    word.innerHTML = [...text].map((ch) => `<span class="bw">${ch}</span>`).join('');
    const letters = [...word.children];
    const jump = (i, k = 1) => animate(letters, {
      y: [
        { to: (_, j) => `${-0.2 * k * Math.max(0, 1 - Math.abs(j - i) / 3)}em`, duration: 220, ease: 'outQuad' },
        { to: '0em', ease: spring({ bounce: 0.6, duration: 650 }) }
      ],
      delay: stagger(35, { from: i })
    });
    letters.forEach((el, i) => {
      el.addEventListener('pointerenter', () => { if (fine) jump(i); });
      el.addEventListener('pointerdown', () => jump(i, 1.4));
    });
    new IntersectionObserver((entries, io) => {
      if (entries.some((en) => en.isIntersecting)) { io.disconnect(); jump(0, 1.2); }
    }, { threshold: 0.6 }).observe(word);
  }


  // ---------- Tool logos: a springy hop on hover ----------
  document.querySelectorAll('.tool').forEach((tile) => {
    const logo = tile.querySelector('.ic');
    if (!logo) return;
    tile.addEventListener('pointerenter', () => {
      animate(logo, {
        y: [{ to: -10, duration: 180, ease: 'outQuad' }, { to: 0, ease: spring({ bounce: 0.6, duration: 600 }) }],
        rotate: [{ to: -6, duration: 180, ease: 'outQuad' }, { to: 0, ease: spring({ bounce: 0.5, duration: 600 }) }]
      });
    });
  });
  // ---------- Hot pink under the pointer: cards, buttons and fields glow where the pointer is,
  // and the glow fades slowly once it leaves (the same pink as the portrait's trail) ----------
  // ---------- Infinity: under the pointer a card's surface bends away, as if pushed off by an unseen
  // sphere (Gojo's infinity). One SVG displacement filter, a lens map drawn once on a canvas and placed at
  // the pointer; its strength follows the card's pink glow in and out. Only the card being touched carries it.
  const infinity = (() => {
    const LR = 120, NS = 'http://www.w3.org/2000/svg';
    const c = document.createElement('canvas'); c.width = c.height = 256;
    const g = c.getContext('2d'), img = g.createImageData(256, 256);
    for (let y = 0; y < 256; y++) for (let x = 0; x < 256; x++) {
      const ux = (x + 0.5) / 128 - 1, uy = (y + 0.5) / 128 - 1, d = Math.hypot(ux, uy), k = (x + y * 256) * 4;
      // sample nearer the centre than the pixel itself: what is under the lens swells outward, strongest
      // midway and fading to nothing at the rim, so the edge of the bend has no seam
      const amt = d < 1 ? Math.sin(Math.PI * d) * (1 - d * d) * 0.95 : 0, nx = d ? ux / d : 0, ny = d ? uy / d : 0;
      img.data[k] = Math.round(128 - 127 * nx * amt); img.data[k + 1] = Math.round(128 - 127 * ny * amt);
      img.data[k + 2] = 128; img.data[k + 3] = 255;
    }
    g.putImageData(img, 0, 0);
    // a soft disc over the lens: the bent pixels get a hair of blur there, so their edges read smooth, not stepped
    const mc = document.createElement('canvas'); mc.width = mc.height = 128;
    const mg = mc.getContext('2d'), rg = mg.createRadialGradient(64, 64, 0, 64, 64, 64);
    rg.addColorStop(0, '#fff'); rg.addColorStop(0.7, 'rgba(255,255,255,.9)'); rg.addColorStop(1, 'rgba(255,255,255,0)');
    mg.fillStyle = rg; mg.fillRect(0, 0, 128, 128);
    const svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('width', '0'); svg.setAttribute('height', '0'); svg.setAttribute('aria-hidden', 'true');
    svg.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden';
    svg.innerHTML = `<filter id="infinity" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB">
      <feFlood flood-color="rgb(128,128,128)" result="n"/>
      <feImage href="${c.toDataURL()}" x="0" y="0" width="${LR * 2}" height="${LR * 2}" preserveAspectRatio="none" result="m"/>
      <feComposite in="m" in2="n" operator="over" result="map"/>
      <feDisplacementMap in="SourceGraphic" in2="map" scale="0" xChannelSelector="R" yChannelSelector="G" result="d"/>
      <feGaussianBlur in="d" stdDeviation="0.95" result="soft"/>
      <feImage href="${mc.toDataURL()}" x="0" y="0" width="${LR * 2}" height="${LR * 2}" preserveAspectRatio="none" result="disc"/>
      <feComposite in="soft" in2="disc" operator="in" result="lens"/>
      <feComposite in="lens" in2="d" operator="over"/></filter>`;
    document.body.append(svg);
    const fis = svg.querySelectorAll('feImage'), dm = svg.querySelector('feDisplacementMap');
    const place = (mx, my) => fis.forEach((f) => { f.setAttribute('x', mx - LR); f.setAttribute('y', my - LR); });
    let active = null;
    return {
      set(el, v) {
        if (window.cardBend && window.cardBend.set(el, v)) { if (active === el) { el.style.filter = ''; active = null; } return; }
        if (v < 0.02) { if (active === el) { el.style.filter = ''; active = null; } return; }
        if (active && active !== el) active.style.filter = '';
        active = el; el.style.filter = 'url(#infinity)';
        const mx = parseFloat(el.style.getPropertyValue('--mx')) || 0, my = parseFloat(el.style.getPropertyValue('--my')) || 0;
        place(mx, my);
        dm.setAttribute('scale', (24 * v).toFixed(2));
      },
      move(el) { if (window.cardBend && window.cardBend.move(el) && !active) return; if (active === el) { const mx = parseFloat(el.style.getPropertyValue('--mx')) || 0, my = parseFloat(el.style.getPropertyValue('--my')) || 0; place(mx, my); } }
    };
  })();

  if (fine) {
    const hosts = document.querySelectorAll('.card, .btn--primary, .contact__list > li, .form :is(input, textarea), .mo-wh__text');
    hosts.forEach((el) => {
      el.classList.add('hot');
      // the glow eases in on the way in and eases out on the way out
      let raf = 0, v = 0, target = 0;
      const step = () => {
        v += (target - v) * (target > v ? 0.07 : 0.035);
        if (el.classList.contains('card')) infinity.set(el, v);
        if (target === 0 && v < 0.01) { v = 0; el.style.setProperty('--hp', '0'); raf = 0; return; }
        if (target === 1 && v > 0.995) { v = 1; el.style.setProperty('--hp', '1'); raf = 0; return; }
        el.style.setProperty('--hp', v.toFixed(3));
        raf = requestAnimationFrame(step);
      };
      const run = () => { if (!raf) raf = requestAnimationFrame(step); };
      el.addEventListener('pointermove', (e) => {
        const b = el.getBoundingClientRect();
        el.style.setProperty('--mx', (e.clientX - b.left).toFixed(0) + 'px');
        el.style.setProperty('--my', (e.clientY - b.top).toFixed(0) + 'px');
        if (el.classList.contains('card')) infinity.move(el);
        target = 1; run();
      });
      el.addEventListener('pointerleave', () => { target = 0; run(); });
    });
  }
})();
