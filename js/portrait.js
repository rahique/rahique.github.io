/* Portrait sakura (p5.js): on hover the drawing gives way to the real photograph
   (img/rahique-photo.webp, cut to the drawing's exact outline) inside a soft circle around the pointer,
   fading slowly back to the drawing behind it, while sakura petals peel off and drift away.
   p5 loads only when needed: after idle on a mouse, on the first tap on touch. */
(() => {
  // the cut-out sampled to 60x138 cells (0 = transparent or floor shadow, 1..24 = grey level), baked in so no pixel read is needed
  const NX = 60, NY = 138;
  const MAP = 'AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABAQEBAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEBAQEAwMEBAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABAQEBAQDAwQEAwMDAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEBAQEAwQEBAQEAwMDAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEBAMEAwQEAwQEAwMDAwQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEBAMDAwMDAwMEAwMDAwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADBAQDAgICAgICAwMDAwMAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEBAMDAwIDAwMCAgMDAwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAwICBAQCAgICAwMDAwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABAMDDw4IAgICAgICAwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACw8SDQ0TEQ8LBgMAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAERQUExMUExMNCQoAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAREhQREBAQFA8NDQoAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAExMTERETEw0MDAsAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABMTExQTEA0LBwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABAMCgsNCwoJAwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAANCgkICAoJAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAATEw8MDAwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAUEw0MDQwIAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAATEw4NEAsEAgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAATExEREAUCAgIDBAQEBAQEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAkTExEMBAIDAwQEBAQEBAQEAwQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABAYNEwsCAgQDBAQEBAQEBAMEAwIAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAUEBAQFDggCAwQDBAQEBAQEBAMEAwICAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQEBAUFAwQECAkDBAICBAQEBAQEBAIEAgICAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABQQEBAUHBAQFBQMEAgIEBAQEBAQDBAMEAgICAwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEBQQEBAQFBwQFBAQCAwQEBAQEBAQDAwMDAwMCAgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEBgQEBAQEBQYEAwIDBAQEBAQEBAQDAwQDAwMCAgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAUEBgQEBAQEBAUFAwMEBAQEBAQEBAQCAwQDAgQCAgMAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAYDBgUEBAQEBAQEBQQEBAQEBAQDBAQCAgQCAgQCAgIAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAUEBgYEBAQEBAUEBQQEBAQEBAQDBAQCAgMCAwQDAwIDAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAUDBQcEBAQEBQYEBAQEBAQEBQQEBAMCAgMCBAQDAgIDAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQDBAcFBAQGBQQEBAQEBAQEBQMEBAMCAgMCBAMCAwQDAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQDBAcFBAYFAwUEBAQEBAQEBQMEBAICAgIDAwMEBAQCAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAMDAwcGBgUDBAUEBAQEBAQFBAMEBAICAgICAwQEAwICAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAMEAwcGBQMDBQQFBQQEBAQGAwMEAwICAgICBAMDAgICAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAMEAwYGBAMEBQQHAwQEBAQGAwMEAwICAgICAwMDAwMDAwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABgMEAwcGAwQFBAUGAwQEBAUGAwMEAwICAgICAwQDAwMDAgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABwQDBAUEBAQGBAYFBAQEBAUGAwMEAgICAgIAAwQEBAMDAwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABwQDBAQEBQYFBAcEBAQEBAUFAwMEAgICAgMAAAMEAwMDAgMAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABwQEAwQFBwcEBQYEBAQDBAUFAwMDAgICAgAAAAMEBAMCAgMAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABwQEBAUHBwYEBgUEBAQDBAYFAwMDAgICAgAAAAQDAwQEAgIAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABAQDBQcHBwUEBwQEBAMDBAYFAwMDAgICAgAAAAAEBAQDAgIAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAwQDBgcHBgQFBgQEBAMDBAYFAwMCAgICAgAAAAAGCQcHBgMAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABAQDBgcHBQQFBAQEAwMEBAcGAwICAgICAAAAAAATExINDAkAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAwICBgcHBAQFBAQEAwMEBAcGAwICAgICAAAAABMUExEMDAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABAQCBgcFBAQEBAQEAwQEBQcFAwICAgICAAAAExMTEg0MAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEBAQDBwcEBAQEBAQDAwQEBgYDAgICAgICAAATExMSDQwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAECAkFBwYEBAQEBAQDBAQEBwQCAgICAgICABMUFBINDAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAJExIKBwYEBAQEBAQEBAQFBgMCAwICAgIFEhMTEg0MAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAKExEIBwYEBAQEBAQEBAQGBAICAwICAwUSFBMRDQwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAExEIBgYEBAQEBAQEBAQFAwIDAwICBQ4UFBAMDAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAExEIBQYEBAQEBAQEBAUEAgMEAwIICQcOEA0MAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAExEHBQYEBAQEBAQEBAUDAgMEBQ8TEQgLDQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAExIGBAUEBAQEBAMDBAUDAwIEEhQTEA8JCgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAExMFBAUEBAQEBAMDBAUDBAUOExQUDw4JAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAExMKBAQEBAQEAwMDBAQEBAQMExMRCwMCAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAExMNBAQEBAQEBAMDBAQEAwIDBAYGAwICAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEgoEBAQEBAQEAwMEBAQDAgMEAwICAgICAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABAQDAwQEBAQEBAQDAwICAgQEBAMCAgICAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABAQEAwMDAwMDAwMCAgIDBAQEBAMCAgICAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQDAwMCAwMDAwQDAwQEBAQEAwMCAgICAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAUEBAQDAgICAwQEBAQEBAQEAwMCAgICAwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABgQEBAQEAwICAwQEBAMDBAQEBAICAgICAgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABQMEBAQEBAMCAgQEAwMEBAQEAwICAgICAgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAwMEBAQDBAQDAgQDAwMEBAQDAgMDAgICAgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAwQEBAMDAwQEAwICAgMEBAQCAgICAwICAgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAwMDBAMDBAMEAwICAwQEBAMCAgICAwICAgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAwMDAwMDAwMDAgICAwMEAwICAgIDAwICAgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEAwMDAwMDAgICAgICAwQEAgICAgIDAwICAgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADAwMDAwMDAwMCAgIDBAMDAgICAgMEAwICAgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADAwMDAwMDAwMDAgICAwMCAgIDAwQEAwICAgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADAwMDAwMDAwICAgICAwMDAwQEBAMDAgICAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADAwMDAwMDAwICAgICAAMDAwMCAgMDAgICAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQDAgMDAwMDAwICAgIAAAICAgMDAwQDAgICAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQDAwMDAwQDAgICAgIAAwICAwQEBAQDAgICAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAMDAwMDBAMCAgICAgIAAwIDAwQEBAQDAgICAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAMDAwQEAwICAgICAgMAAwMDAwQEBAQCAgICAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAMDAwQDAgICAgICAgAAAAMDAwQEBAMCAgICAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABAMDBAMCAgICAgICAgAAAAMDAwQEBAMCAgICAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAwMDAwICAgICAgICAgAAAAIDBAQEBAMCAgICAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABAMDAgICAgICAgICAAAAAAICAwMDAwMCAgICAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABAMDAgICAgIDAgICAAAAAAICAgMDBAICAgICAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABAMCAgICAgMCAgICAAAAAAICAwQEAwICAgICAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABAMCAgIDAwICAgICAAAAAAIDAwMEAwICAgICAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAwIDAwMDAwICAgIAAAAAAAMDAwMDAwICAgICAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEAwMDAwMDAgICAgIAAAAAAAADAwMDAwICAgICAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADBAQDAwICAgICAgIAAAAAAAACAwMEAwICAgICAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEAwMDAgICAgICAgIAAAAAAAACAwMDAgICAgICAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEBAMCAgICAgICAgMAAAAAAAACAgMDAgICAgICAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADBAMCAgICAgICAgAAAAAAAAACAgMDAgICAgICAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADAwICAgICAgICAgAAAAAAAAACAgMDAgICAgIDAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADAgICAgICAgICAgAAAAAAAAACAgMCAgICAgIDAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAMDAwMDAgICAgICAgAAAAAAAAACAwMCAgICAgIDAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAMDAwMDAwMDAgICAwAAAAAAAAACAwICAgICAgIAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAMDAwMDBAMDAgICAAAAAAAAAAACAwICAgICAgIAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAMDAwMDAgICAgICAAAAAAAAAAADAwICAgICAgIAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAMDAwICAgICAgICAAAAAAAAAAADAgICAgICAgIAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAMDAwICAgICAgICAAAAAAAAAAADAgICAgICAgIAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAwMDAwICAgICAgICAAAAAAAAAAADAgICAgICAgIAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAwMDAgICAgICAgICAAAAAAAAAAADAgICAgICAgIAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAwMDAgICAgICAgICAAAAAAAAAAACAgICAgICAgIAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAwMDAgICAgICAgIDAAAAAAAAAAMCAgICAgICAgIAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAwMDAgICAgICAgIAAAAAAAAAAAMCAgICAgICAgIAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAwMDAgICAgICAgIAAAAAAAAAAAMCAgICAgICAgIAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADAwMDAgICAgICAgIAAAAAAAAAAAMCAgICAgICAgIAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADAwMDAgICAgICAgIAAAAAAAAAAAMCAgICAgICAgIAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADAwMDAgICAgICAgIAAAAAAAAAAAMCAgICAgICAgIAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADAwMDAgICAgICAgIAAAAAAAAAAwMCAgICAgICAgIAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADAwMDAgICAgICAgIAAAAAAAAAAwMCAgICAgICAgIAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQDAwMCAgICAgICAgMAAAAAAAAAAwICAgICAgICAgIAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAMDAwICAgICAgICAgAAAAAAAAAAAwICAgICAgICAgIAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAMDAgICAgICAgICAgAAAAAAAAAAAgICAgICAgICAgIAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAMCAgICAgICAgICAgAAAAAAAAADAgICAgICAgICAgIAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAMCAgICAgICAgICAgAAAAAAAAACAgICAgICAgICAgIAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAMCAgICAgICAgICAgAAAAAAAAACAgICAgICAgICAgIAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAMCAgICAgICAgICAgAAAAAAAAACAgICAgICAgICAgIAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAICAgICAgICAgICAgAAAAAAAAAAAgICAgICAgICAgIAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABQcCAgICAgICAgICAAAAAAAAAAAGAgICAgICAgICAgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAFCAQDAwMDAwMEAAAAAAAAAAAAAAAFAwYCAgICAgICAgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAIBgMDAwMDBAQEAAAAAAAAAAAAAAAEBAYCAwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAcEAwMDAwQEBAMDAAAAAAAAAAAAAAAEBQQCAwUAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAHBwYCAwMEBAMDBAQDAAAAAAAAAAAAAAADBgICAwUAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABwcHBQQCAwQEAgIDAwMCAAAAAAAAAAAAAAADAgICAgQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAUGBAQDAwMDBAMCAQECAAAAAAAAAAAAAAAAAAADAwICAgQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABQoDAgIDAwQEAwIBAAAAAAAAAAAAAAAAAAAAAAADBAMCAgMAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAwMDAwMDAwMDAgAAAAAAAAAAAAAAAAAAAAAAAAAFAwICAgQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAIDAwICAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAUDAwICAwUAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAUDAwMDBAUAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAFBAMEBAIAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADAwMDAgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA';
  const box = document.querySelector('[data-scatter]');
  if (!box || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const img = box.querySelector('img');
  const fine = matchMedia('(pointer: fine)').matches;

  let loading = null, sketch = null;
  const loadP5 = () => loading || (loading = new Promise((ok, fail) => {
    if (window.p5) return ok();
    const s = document.createElement('script');
    s.src = 'assets/p5/p5.min.js'; s.async = true; s.onload = ok; s.onerror = fail;
    document.head.append(s);
  }));

  // the pointer, in the portrait's own CSS pixels; null when outside
  // the pointer, in the canvas's own CSS pixels; null when outside
  let ptr = null, burst = null, tap = null, moved = 0;
  // the photograph the drawing was made from, fetched once the portrait comes alive
  const photo = new Image(); photo.decoding = 'async';
  const fetchPhoto = () => { if (!photo.src) photo.src = 'img/rahique-photo.webp'; };
  const local = (e) => { const b = box.getBoundingClientRect(); return { x: e.clientX - b.left + 140, y: e.clientY - b.top + 140 }; };

  function start() {
    if (sketch) return;
    sketch = new p5((p) => {
      // The picture stays whole. Under the pointer the drawing turns into the photograph it was
      // drawn from, in a feathered circle that fades slowly back; small sakura petals peel off the
      // figure there and drift away on the breeze, fading out, never coming back.
      const GX = 30, GY = 69;             // petal grid over the picture
      const R = 100;                      // the pointer's reach
      const REVEAL = 230;                 // the photograph's circle around the pointer
      const PAD = 140;
      const RAD = parseFloat(getComputedStyle(box).borderRadius) || 0;                   // room around the picture for petals to fly into
      const cells = Uint8Array.from(atob(MAP), (ch) => ch.charCodeAt(0));
      const PINKS = [[255, 205, 220], [247, 168, 192], [238, 143, 172], [252, 222, 231]];
      let trail = null, tl = null, glow = 0, parts = [], flying = [], W = 0, H = 0, cw = 0, live = false, set = false, ctx, dpr = 1, hole, sprites = [], greys = [];
      const rnd = (a, b) => a + Math.random() * (b - a);

      // petal sprites, drawn once
      const makePetal = ([r, g0, b]) => {
        const s = 48, c = document.createElement('canvas'); c.width = c.height = s;
        const g = c.getContext('2d'); g.translate(s / 2, s / 2);
        const k = s * 0.46, gr = g.createLinearGradient(0, -k, 0, k);
        gr.addColorStop(0, `rgb(${Math.min(255, r + 12)},${Math.min(255, g0 + 30)},${Math.min(255, b + 25)})`); gr.addColorStop(1, `rgb(${r},${g0},${b})`);
        g.fillStyle = gr; g.beginPath(); g.moveTo(0, k);
        g.bezierCurveTo(-k * 0.9, k * 0.35, -k * 0.7, -k * 0.75, -k * 0.13, -k); g.lineTo(0, -k * 0.76); g.lineTo(k * 0.13, -k);
        g.bezierCurveTo(k * 0.7, -k * 0.75, k * 0.9, k * 0.35, 0, k); g.fill();
        return c;
      };

      const build = () => {
        W = Math.round(box.clientWidth); H = Math.round(box.clientHeight);
        if (!W || !H) return;
        p.resizeCanvas(W + PAD * 2, H + PAD * 2);
        dpr = p.pixelDensity(); ctx = p.drawingContext; ctx.imageSmoothingQuality = 'high';
        cw = W / GX;
        // the pink trail: painted where the pointer goes, fading slowly; tl is that trail cut to the picture's shape
        trail = document.createElement('canvas'); trail.width = Math.round(W * dpr); trail.height = Math.round(H * dpr);
        tl = document.createElement('canvas'); tl.width = trail.width; tl.height = trail.height;
        if (!sprites.length) { sprites = PINKS.map(makePetal); for (let l = 0; l < 24; l++) { const v = Math.round(l * 256 / 24 + 5); greys[l] = makePetal([v, v, v]); } }
        parts = []; flying = [];
        const f = NX / GX;
        for (let j = 0; j < GY; j++) for (let i = 0; i < GX; i++) {
          // a petal cell is kept when most of its 2x2 source cells are inked
          let n = 0, sum = 0;
          for (let y = 0; y < f; y++) for (let x = 0; x < f; x++) { const v = cells[(j * f + y) * NX + i * f + x]; if (v) { n++; sum += v - 1; } }
          if (n < 3) continue;
          const hx = PAD + (i + 0.5) * cw, hy = PAD + (j + 0.5) * (H / GY);
          parts.push({ hx, hy, grey: Math.min(23, Math.round(sum / n)), cool: 0 });
        }
      };

      // a petal leaves a cell gently: away from the pointer, a little up, then the breeze takes it
      const emit = (pt, from, power) => {
        const dx = pt.hx - from.x, dy = pt.hy - from.y, d = Math.hypot(dx, dy) || 1;
        flying.push({
          x: pt.hx + rnd(-cw / 3, cw / 3), y: pt.hy + rnd(-cw / 3, cw / 3),
          vx: dx / d * power * rnd(0.5, 1) + rnd(0.2, 0.7), vy: dy / d * power * rnd(0.5, 1) - rnd(0.3, 0.9),
          age: 0, life: rnd(1.1, 1.8), rot: rnd(0, 6.28), vr: rnd(-1.6, 1.6), flip: rnd(0, 6.28), vf: rnd(2.5, 5),
          sp: (Math.random() * 4) | 0, grey: pt.grey, sz: rnd(1.2, 1.75), ph: rnd(0, 6.28)
        });
      };

      p.setup = () => {
        const cv = p.createCanvas(10, 10);
        cv.parent(box);
        p.pixelDensity(Math.min(2, devicePixelRatio || 1));
        build();
        new ResizeObserver(() => { build(); if (!live) p.redraw(); }).observe(box);
        p.noLoop();
        set = true;
        if (live && parts.length) p.loop(); else if (live) { live = false; box.classList.remove('is-live'); }
      };

      p.wake = () => { if (!parts.length) return; if (!live) { live = true; box.classList.add('is-live'); if (set) p.loop(); } };
      let last = 0;

      p.draw = () => {
        const now = p.millis() / 1000, dt = Math.min(0.05, last ? now - last : 1 / 60); last = now;
        // the pointer lets a few petals go from the cells under it, each cell resting a moment after
        const still = (performance.now() - moved) / 1000, keep = ptr ? Math.max(0, Math.min(1, (0.8 - still) / 0.3)) : 0;
        if ((keep > 0 || burst) && flying.length < 160) for (const pt of parts) {
          if (pt.cool > now) continue;
          if (keep > 0) {
            const dx = pt.hx - ptr.x, dy = pt.hy - ptr.y, d2 = dx * dx + dy * dy;
            if (d2 < R * R) { const k = 1 - Math.sqrt(d2) / R; if (Math.random() < (0.012 + k * k * 0.08) * keep * dt * 60) { emit(pt, ptr, 2.2 + k * 2.8); pt.cool = now + rnd(0.6, 1.2); } }
          }
          if (burst) { const d = Math.hypot(pt.hx - burst.x, pt.hy - burst.y); if (d < 110 && Math.random() < 0.5) { emit(pt, burst, (1 - d / 110) * 5 + 1); pt.cool = now + 1; } }
        }
        if (burst) tap = burst;
        burst = null;
        // drifting: a light breeze to the right, a slow fall, a sway; fade in, then fade out
        for (const f of flying) {
          f.age += dt;
          f.vx += (2.8 + Math.sin(now * 2 + f.ph) * 1.6) * dt; f.vy += 1.3 * dt;
          f.vx *= 1 - 0.6 * dt; f.vy *= 1 - 0.6 * dt;
          f.x += f.vx * dt * 60; f.y += f.vy * dt * 60; f.rot += f.vr * dt; f.flip += f.vf * dt;
        }
        flying = flying.filter((f) => f.age < f.life);

        // 1. the picture itself
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
        ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
        ctx.save(); ctx.beginPath(); ctx.roundRect(PAD * dpr, PAD * dpr, W * dpr, H * dpr, RAD * dpr); ctx.clip();
        ctx.drawImage(img, PAD * dpr, PAD * dpr, W * dpr, H * dpr);
        ctx.restore();
        // the photograph around the pointer: a soft mask painted where the pointer goes, fading slowly
        {
          const tg = trail.getContext('2d');
          tg.globalCompositeOperation = 'destination-out'; tg.fillStyle = 'rgba(0,0,0,.035)'; tg.fillRect(0, 0, trail.width, trail.height);
          glow *= 0.975;
          const paint = (pt, amt) => {
            const x = (pt.x - PAD) * dpr, y = (pt.y - PAD) * dpr, r = REVEAL * dpr;
            const gr = tg.createRadialGradient(x, y, 0, x, y, r);
            gr.addColorStop(0, `rgba(0,0,0,${amt})`); gr.addColorStop(0.55, `rgba(0,0,0,${amt})`); gr.addColorStop(0.72, `rgba(0,0,0,${amt * 0.6})`); gr.addColorStop(0.88, `rgba(0,0,0,${amt * 0.18})`); gr.addColorStop(1, 'rgba(0,0,0,0)');   // a solid core, the photograph at full strength, feathered only at its rim
            tg.globalCompositeOperation = 'source-over'; tg.fillStyle = gr; tg.fillRect(x - r, y - r, r * 2, r * 2);
            glow = 1;
          };
          if (ptr && keep > 0) paint(ptr, 1);
          if (tap) { paint(tap, 1); tap = null; }
          if (glow > 0.01 && photo.complete && photo.naturalWidth) {
            const lg = tl.getContext('2d');
            lg.globalCompositeOperation = 'copy'; lg.drawImage(photo, 0, 0, tl.width, tl.height);
            lg.globalCompositeOperation = 'destination-in'; lg.drawImage(trail, 0, 0);
            // a true cross-fade: the drawing loses what the photograph gains ('lighter' adds the two,
            // so where both are solid the figure stays solid, and the drawing's hair spikes fade away)
            ctx.save(); ctx.globalCompositeOperation = 'destination-out'; ctx.drawImage(trail, PAD * dpr, PAD * dpr); ctx.restore();
            ctx.globalCompositeOperation = 'lighter'; ctx.drawImage(tl, PAD * dpr, PAD * dpr);
            ctx.globalCompositeOperation = 'source-over';
          }
        }
        // 2. the petals: a fleck of the picture's grey that opens into a pink petal as it drifts
        ctx.globalCompositeOperation = 'source-over';
        for (const f of flying) {
          const t = Math.min(1, f.age / 0.28), e = t * t * (3 - 2 * t);
          const a = Math.min(1, f.age / 0.12) * Math.min(1, (f.life - f.age) / (f.life * 0.45));
          const s = cw * (0.6 + (f.sz - 0.6) * e), fx = Math.cos(f.flip) * e + (1 - e);
          ctx.setTransform(dpr, 0, 0, dpr, f.x * dpr, f.y * dpr);
          ctx.rotate(f.rot);
          ctx.scale(Math.abs(fx) < 0.15 ? 0.15 : fx, 1);
          if (e < 0.98) { ctx.globalAlpha = a * (1 - e); ctx.drawImage(greys[f.grey], -s / 2, -s / 2, s, s); }
          ctx.globalAlpha = a * e;
          ctx.drawImage(sprites[f.sp], -s / 2, -s / 2, s, s);
        }
        ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1;

        // all home and the pointer gone: back to the still picture
        if ((!ptr || keep === 0) && !flying.length && glow <= 0.01) { live = false; trail.getContext('2d').clearRect(0, 0, trail.width, trail.height); box.classList.remove('is-live'); p.noLoop(); }
      };
    });
  }

  const ready = () => img.complete && img.naturalWidth ? Promise.resolve() : new Promise((r) => img.addEventListener('load', r, { once: true }));
  const go = () => (fetchPhoto(), loadP5()).then(ready).then(start).then(() => sketch && sketch.wake && sketch.wake()).catch(() => {});

  // a mouse scatters petals as it moves and on a press; a finger only on a tap (a click), so a scroll that
  // starts on the portrait never sets it off
  box.addEventListener('pointermove', (e) => { if (e.pointerType !== 'mouse') return; ptr = local(e); moved = performance.now(); go(); });
  box.addEventListener('pointerleave', () => { ptr = null; });
  box.addEventListener('pointerdown', (e) => { if (e.pointerType !== 'mouse') return; burst = local(e); go(); });
  box.addEventListener('click', (e) => { if (e.pointerType === 'mouse') return; burst = local(e); ptr = null; go(); });

  if (fine) (window.requestIdleCallback || ((f) => setTimeout(f, 1500)))(() => (fetchPhoto(), loadP5()).then(ready).then(start).catch(() => {}), { timeout: 4000 });
})();
