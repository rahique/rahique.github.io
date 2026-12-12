// Site behaviour: the Kubai icons (assets/kubai/engine.js + icons.js), the light/dark toggle and
// the folding side nav. Classic script: engine.js and icons.js define their globals before it.
(() => {
  const root = document.documentElement;
  const isLight = () => root.dataset.theme === 'light';

  // ---------- Smooth scroll (Lenis); off under reduced motion ----------
  const lenis = window.Lenis && !matchMedia('(prefers-reduced-motion: reduce)').matches
    ? new Lenis({ autoRaf: true, lerp: 0.2, wheelMultiplier: 1.1, anchors: { duration: 0.9 } })
    : null;

  // ---------- Kubai icons ----------
  const BY_NAME = Object.fromEntries(ICONS.map((icon) => [icon.name, icon]));
  const hosts = [...document.querySelectorAll('[data-kubai]')].filter((h) => BY_NAME[h.dataset.kubai]);
  // one accent for every icon: the brand mint on dark, a deeper green on the light ground
  // the side nav's icons rest in a lighter grey, so their white marks stand out, and blend to a colour of
  // their own (Kubai's colour set, no violet) while the link is hovered or focused
  const NAV = ['#5393FF', '#EC4899', '#F97316', '#22C55E', '#F59E0B', '#06B6D4', '#F43F5E'];
  const NAV_REST = '#6A6F79', NAV_EDGE = '#1E2024';   // a light grey body, a near-black outline
  const navColour = new Map();
  hosts.forEach((h) => { if (h.closest('.sidenav__links')) navColour.set(h, NAV[navColour.size % NAV.length]); });
  const palette = () => {
    const p = flatTone('site', '#2A2D33', hosts.length);
    p.edges = p.colors.slice();
    hosts.forEach((h, i) => { if (navColour.has(h)) { p.colors[i] = NAV_REST; p.edges[i] = NAV_EDGE; } });
    return p;
  };
  runtime.palette = palette();

  // icons are built only as they come near the screen, so a phone does not draw every icon on load
  const mount = (host, i) => {
    const inst = mountIcon(BY_NAME[host.dataset.kubai], i, host);
    const trigger = host.closest('a, button, article, li, .edu') || host;
    const tone = () => {
      if (!navColour.has(host)) return;
      const lit = inst.hover > 0, p = runtime.palette;
      p.colors[i] = lit ? navColour.get(host) : NAV_REST;
      p.edges[i] = lit ? navColour.get(host) : NAV_EDGE;
    };
    const on = () => { inst.hover++; tone(); go(inst); };
    const off = () => { inst.hover = Math.max(0, inst.hover - 1); tone(); go(inst); };
    trigger.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') on(); });
    trigger.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') off(); });
    trigger.addEventListener('focusin', on);
    trigger.addEventListener('focusout', off);
    // a pointer already over its card when the icon is built
    if (trigger.matches(':hover') && matchMedia('(hover: hover)').matches) on();
    return inst;
  };
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((es) => es.forEach((e) => {
      if (!e.isIntersecting) return;
      io.unobserve(e.target);
      mount(e.target, hosts.indexOf(e.target));
    }), { rootMargin: '400px 0px' });
    hosts.forEach((h) => io.observe(h));
  } else hosts.forEach(mount);

  // ---------- Side nav: a sheet under 1024px ----------
  const menuBtn = document.querySelector('.side-toggle');
  const side = document.getElementById('sidenav');
  const setOpen = (open) => {
    root.classList.toggle('side-open', open);
    if (lenis) open ? lenis.stop() : lenis.start();
    menuBtn?.setAttribute('aria-expanded', String(open));
    menuBtn?.setAttribute('aria-label', open ? 'Close menu' : 'Menu');
  };
  menuBtn?.addEventListener('click', () => setOpen(!root.classList.contains('side-open')));
  side?.addEventListener('click', (e) => { if (e.target.closest('a')) setOpen(false); });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && root.classList.contains('side-open')) { setOpen(false); menuBtn?.focus(); }
  });
  matchMedia('(min-width: 1200px)').addEventListener('change', (m) => { if (m.matches) setOpen(false); });

})();
