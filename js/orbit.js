/* Framework agnostic: the framework logos orbit the hollow purple on a tilted ring.
   Logos behind the orb pass under it, smaller and dimmer; the pointer on the card speeds them up.
   Runs only while the card is on screen; under reduced motion the ring is drawn once, still. */
(() => {
  const stage = document.querySelector('[data-orbit]');
  if (!stage) return;
  const logos = [...stage.querySelectorAll('.orbit__fw')];
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const TURN = 16000;                       // ms for one full turn at rest
  let rx = 220, ry = 62, a = 0, speed = 1, target = 1, last = 0, raf = 0, on = false;

  const size = () => {
    const w = stage.clientWidth, h = stage.clientHeight;
    rx = Math.max(120, Math.min(w * 0.44, 360));
    ry = Math.min(h * 0.4, rx * 0.46);
    stage.style.setProperty('--rx', rx + 'px'); stage.style.setProperty('--ry', ry + 'px');
  };
  const place = () => {
    const n = logos.length;
    logos.forEach((el, i) => {
      const t = a + (i / n) * Math.PI * 2, depth = Math.sin(t);          // -1 behind, 1 in front
      const s = 0.72 + 0.28 * (depth + 1) / 2;
      el.style.transform = `translate(${(Math.cos(t) * rx).toFixed(1)}px, ${(depth * ry).toFixed(1)}px) scale(${s.toFixed(3)})`;
      el.style.opacity = (0.55 + 0.45 * (depth + 1) / 2).toFixed(3);
      el.style.zIndex = depth > 0 ? 6 : 4;                              // the orb sits at 5
    });
  };
  const tick = (now) => {
    raf = 0;
    const dt = last ? Math.min(50, now - last) : 16; last = now;
    speed += (target - speed) * 0.05;
    a += (dt / TURN) * Math.PI * 2 * speed;
    place();
    if (on) raf = requestAnimationFrame(tick);
  };
  const run = () => { if (!raf && on && !still) { last = 0; raf = requestAnimationFrame(tick); } };

  size(); place();
  new ResizeObserver(() => { size(); place(); }).observe(stage);
  if (still) return;
  new IntersectionObserver((es) => { on = es.some((e) => e.isIntersecting) && !document.hidden; run(); }).observe(stage);
  document.addEventListener('visibilitychange', () => { on = !document.hidden && stage.getBoundingClientRect().bottom > 0; run(); });
  const card = stage.closest('.tool') || stage;
  card.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') target = 2.6; });
  card.addEventListener('pointerleave', () => { target = 1; });
})();
