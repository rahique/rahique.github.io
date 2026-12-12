/* Sound: quiet background music (assets/audio/bgm.m4a) and a red-switch keypress on every press.
   Browsers allow sound only after the visitor interacts, so the music tries to start at once
   and, if the browser says no, again on every click, tap or key press until it plays.
   The speaker in the side nav mutes the music only (clicks keep sounding), and the choice is remembered. */
(() => {
  const btns = [...document.querySelectorAll('[data-sound-toggle]')];   // the side nav's, and the phone top bar's
  let muted = false;
  try { muted = localStorage.getItem('sound') === 'off'; } catch (e) {}

  // ---------- the click: a linear red-switch key, made with Web Audio ----------
  // No tactile click, just the smooth bottom-out (a muted plastic clack over a low body)
  // and, a moment later, the softer clack of the key coming back up.
  let ac = null, noise = null;
  const audio = () => {
    if (!ac) {
      const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null;
      ac = new AC();
      noise = ac.createBuffer(1, Math.round(ac.sampleRate * 0.04), ac.sampleRate);
      const d = noise.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 3);
    }
    if (ac.state === 'suspended') ac.resume();
    return ac;
  };
  const strike = (a, out, t, k, loud, bright, body) => {
    // the plastic: a short burst of noise shaped into the case's resonance
    const n = a.createBufferSource(), bp = a.createBiquadFilter(), ng = a.createGain();
    n.buffer = noise; n.playbackRate.value = k;
    bp.type = 'bandpass'; bp.frequency.value = bright * k; bp.Q.value = 1.6;
    ng.gain.setValueAtTime(loud, t); ng.gain.exponentialRampToValueAtTime(0.0001, t + 0.03);
    n.connect(bp).connect(ng).connect(out); n.start(t);
    // the body: a low, quick thump under it
    const o = a.createOscillator(), og = a.createGain();
    o.type = 'sine'; o.frequency.setValueAtTime(body * k, t); o.frequency.exponentialRampToValueAtTime(body * 0.6 * k, t + 0.04);
    og.gain.setValueAtTime(0.0001, t); og.gain.exponentialRampToValueAtTime(loud * 0.9, t + 0.002); og.gain.exponentialRampToValueAtTime(0.0001, t + 0.05);
    o.connect(og).connect(out); o.start(t); o.stop(t + 0.06);
  };
  const chime = () => {
    /* clicks keep sounding when the music is muted */
    const a = audio(); if (!a) return;
    const t = a.currentTime + 0.003, k = 1 + (Math.random() - 0.5) * 0.08;   // no two keys quite alike
    const lp = a.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 4200; lp.connect(a.destination);
    const out = a.createGain(); out.gain.value = 0.16; out.connect(lp);
    strike(a, out, t, k, 1, 1700, 240);                                       // bottom-out
    strike(a, out, t + 0.075 + Math.random() * 0.02, k * 1.15, 0.38, 2300, 320); // the key returning
  };
  const PRESSABLE = 'a, button, .card, .tool, input, textarea, select, label, [data-scatter]';
  // a mouse only: on a phone or tablet the music plays but taps make no sound
  document.addEventListener('pointerdown', (e) => { if (e.pointerType === 'mouse' && e.button === 0 && e.target.closest(PRESSABLE) && !e.target.closest('[data-sound-volume]')) chime(); }, { passive: true });

  // ---------- the music: quiet, faded in, looping ----------
  // the music's loudness: the slider beside the speaker sets a level 0-100, heard on a square curve so the
  // low end stays fine-grained; the default level gives 0.035, a bed under the page, never over it
  const sliders = [...document.querySelectorAll('[data-sound-volume]')];
  let level = 54;
  try { const l = parseFloat(localStorage.getItem('volume')); if (l >= 0 && l <= 100) level = l; } catch (e) {}
  const VOL_OF = (l) => 0.12 * (l / 100) ** 2;
  let VOL = VOL_OF(level);
  const music = document.createElement('audio');
  music.loop = true; music.preload = 'auto'; music.volume = 0;
  // the track is kept in the browser's Cache Storage after the first visit, so it is never downloaded
  // twice; it plays from that copy. Where Cache Storage is missing (a page opened from disk) it loads
  // straight from the file. Rename the cache when the track changes.
  const TRACK = 'assets/audio/bgm.m4a', CACHE = 'bgm-v1';
  const load = async () => {
    if (!('caches' in window)) throw 0;
    const cache = await caches.open(CACHE);
    let res = await cache.match(TRACK);
    if (!res) { const r = await fetch(TRACK); if (!r.ok) throw 0; await cache.put(TRACK, r.clone()); res = r; }
    return URL.createObjectURL(await res.blob());
  };
  const ready = load().then((url) => { music.src = url; }, () => { music.src = TRACK; });
  music.setAttribute('aria-hidden', 'true'); music.hidden = true;
  document.body.append(music);
  let fading = 0, playing = false;
  const fadeTo = (to, ms) => {
    cancelAnimationFrame(fading);
    const from = music.volume, t0 = performance.now();
    const step = (now) => {
      const k = Math.min(1, (now - t0) / ms);
      music.volume = Math.max(0, Math.min(1, from + (to - from) * k));
      if (k < 1) fading = requestAnimationFrame(step); else if (to === 0) { music.pause(); playing = false; }
    };
    fading = requestAnimationFrame(step);
  };
  const startMusic = () => {
    if (muted || playing) return;
    if (!music.src) { ready.then(startMusic); return; }   // still reading the cached copy
    const p = music.play();
    const ok = () => { playing = true; fadeTo(VOL, 1200); };
    if (p && p.then) p.then(ok, () => {}); else ok();
  };
  // try now; if blocked, try again on each interaction until it plays
  startMusic();
  ['pointerdown', 'keydown', 'touchend', 'click'].forEach((ev) => window.addEventListener(ev, () => { if (!playing) startMusic(); }, { passive: true }));

  // ---------- the switch ----------
  const paint = () => {
    btns.forEach((btn) => {
      btn.setAttribute('aria-pressed', String(muted));
      btn.setAttribute('aria-label', muted ? 'Turn sound on' : 'Mute sound');
    });
  };
  btns.forEach((btn) => btn.addEventListener('click', () => {
    muted = !muted;
    try { localStorage.setItem('sound', muted ? 'off' : 'on'); } catch (e) {}
    paint();
    if (muted) fadeTo(0, 700);
    else { playing = false; startMusic(); }
  }));
  paint();

  // ---------- the volume slider (shown on hover or focus beside each speaker) ----------
  const fill = () => sliders.forEach((r) => { r.value = String(level); r.style.setProperty('--v', level + '%'); r.setAttribute('aria-valuetext', Math.round(level) + '%'); });
  sliders.forEach((r) => r.addEventListener('input', () => {
    level = parseFloat(r.value) || 0; VOL = VOL_OF(level); fill();
    try { localStorage.setItem('volume', String(level)); } catch (e) {}
    if (level > 0 && muted) {   // turning it up wakes the sound
      muted = false; try { localStorage.setItem('sound', 'on'); } catch (e) {} paint(); playing = false; startMusic();
    } else if (playing) { cancelAnimationFrame(fading); music.volume = VOL; }
    else startMusic();
  }));
  fill();
})();
