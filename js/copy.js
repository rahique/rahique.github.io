/* Contact cards: a click copies what the card holds (the email, the phone number, the area) to the
   clipboard, and the card's small label says "Copied" for a moment. If the browser refuses the clipboard,
   the link does what it always did (opens mail or the dialler). */
(() => {
  const status = document.querySelector('[data-copy-status]');
  const copy = async (text) => {
    try { await navigator.clipboard.writeText(text); return true; } catch (e) {}
    try {   // older browsers and pages opened from disk
      const t = document.createElement('textarea'); t.value = text; t.setAttribute('readonly', '');
      t.style.cssText = 'position:fixed;opacity:0;left:-9999px'; document.body.append(t); t.select();
      const ok = document.execCommand('copy'); t.remove(); return ok;
    } catch (e) { return false; }
  };
  // the cursor: a copy icon drawn in the page that follows the mouse over a card, and a tick once copied
  const COPY = 'M12 2.5H8A1.5 1.5 0 0 0 6.5 4v1H8a3 3 0 0 1 3 3v1.5h1A1.5 1.5 0 0 0 13.5 8V4A1.5 1.5 0 0 0 12 2.5M11 11h1a3 3 0 0 0 3-3V4a3 3 0 0 0-3-3H8a3 3 0 0 0-3 3v1H4a3 3 0 0 0-3 3v4a3 3 0 0 0 3 3h4a3 3 0 0 0 3-3zM4 6.5h4A1.5 1.5 0 0 1 9.5 8v4A1.5 1.5 0 0 1 8 13.5H4A1.5 1.5 0 0 1 2.5 12V8A1.5 1.5 0 0 1 4 6.5';
  const CHECK = 'M8 15A7 7 0 1 0 8 1a7 7 0 0 0 0 14m3.1-8.55a.75.75 0 1 0-1.2-.9L7.419 8.858 6.03 7.47a.75.75 0 0 0-1.06 1.06l2 2a.75.75 0 0 0 1.13-.08z';
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  let cur = null;
  if (fine) {
    cur = document.createElement('div');
    cur.className = 'copy-cursor'; cur.setAttribute('aria-hidden', 'true');
    cur.innerHTML = `<svg class="copy-cursor__copy" viewBox="0 0 16 16"><path d="${COPY}" fill="#111318" fill-rule="evenodd" stroke="#fff" stroke-width="2" stroke-linejoin="round" paint-order="stroke"/><path d="M4 6.5h4A1.5 1.5 0 0 1 9.5 8v4A1.5 1.5 0 0 1 8 13.5H4A1.5 1.5 0 0 1 2.5 12V8A1.5 1.5 0 0 1 4 6.5zM12 2.5H8A1.5 1.5 0 0 0 6.5 4v1H8a3 3 0 0 1 3 3v1.5h1A1.5 1.5 0 0 0 13.5 8V4A1.5 1.5 0 0 0 12 2.5z" fill="#fff"/></svg>`
      + `<svg class="copy-cursor__done" viewBox="0 0 16 16"><circle cx="8" cy="8" r="7.9" fill="#fff"/><path d="${CHECK}" fill="#FF2D8A" fill-rule="evenodd"/></svg>`;
    document.body.append(cur);
    document.documentElement.classList.add('copy-cursor-on');
    const at = (e) => { cur.style.setProperty('--x', e.clientX + 'px'); cur.style.setProperty('--y', e.clientY + 'px'); };
    document.querySelectorAll('[data-copy]').forEach((el) => {
      el.addEventListener('pointerenter', (e) => { if (e.pointerType !== 'mouse') return; at(e); cur.classList.toggle('is-copied', el.classList.contains('is-copied')); cur.classList.add('is-on'); });
      el.addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse') at(e); });
      el.addEventListener('pointerleave', () => cur.classList.remove('is-on'));
    });
    addEventListener('scroll', () => cur.classList.remove('is-on'), { passive: true });
  }

  document.querySelectorAll('[data-copy]').forEach((el) => {
    const label = el.querySelector('.t-small');
    const was = label ? label.textContent : '';
    let timer = 0;
    const run = async (e) => {
      const ok = await copy(el.dataset.copy);
      if (!ok) { if (e && el.tagName === 'A') location.href = el.href; return; }
      el.classList.add('is-copied'); cur?.classList.add('is-copied');
      if (label) label.textContent = 'Copied';
      if (status) status.textContent = `Copied ${el.dataset.copy}`;
      clearTimeout(timer);
      timer = setTimeout(() => { el.classList.remove('is-copied'); cur?.classList.remove('is-copied'); if (label) label.textContent = was; }, 1600);
    };
    el.addEventListener('click', (e) => { if (e.metaKey || e.ctrlKey || e.shiftKey || e.button) return; e.preventDefault(); run(e); });
    if (el.tagName !== 'A') el.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); run(); } });
  });
})();
