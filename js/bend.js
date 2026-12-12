/* Infinity, the smooth version. Under the pointer a card's surface bends away, as if pushed off by an
   unseen sphere. The card is copied once into a picture (html-to-image) at the screen's own pixel density,
   and one WebGL canvas, laid over the touched card, redraws only the lens from that picture with smooth
   (bilinear) sampling: no stepped edges. Outside the lens the live card shows through untouched.
   motion.js drives it (strength and pointer) through window.cardBend; when this cannot run (no WebGL,
   a page opened from disk, the copy failing) it answers false and motion.js falls back to its SVG bend. */
(() => {
  const LR = 120, STRENGTH = 24;
  if (!window.htmlToImage || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const cv = document.createElement('canvas');
  cv.setAttribute('aria-hidden', 'true');
  cv.style.cssText = 'position:absolute;pointer-events:none;z-index:20;display:none;border-radius:inherit';
  const gl = cv.getContext('webgl', { premultipliedAlpha: true, alpha: true, antialias: false });
  if (!gl) return;
  const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; };
  const pr = gl.createProgram();
  gl.attachShader(pr, sh(gl.VERTEX_SHADER, 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}'));
  gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, `precision highp float;
    uniform sampler2D t; uniform vec2 size; uniform vec2 m; uniform float R, s, dpr;
    void main(){
      vec2 p = vec2(gl_FragCoord.x, size.y * dpr - gl_FragCoord.y) / dpr;   // CSS px from the card's top left
      vec2 v = p - m; float d = length(v) / R;
      if (d >= 1.) { gl_FragColor = vec4(0.); return; }
      // read nearer the centre than the pixel itself: what is under the lens swells outward, strongest
      // midway and fading to nothing at the rim, so the lens meets the live card without a seam
      float amt = sin(3.14159265 * d) * (1. - d * d) * .95;
      vec2 q = p - (d > 0. ? v / length(v) : vec2(0.)) * amt * s * .5;
      gl_FragColor = texture2D(t, q / size);
    }`));
  gl.linkProgram(pr);
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return;
  gl.useProgram(pr);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const al = gl.getAttribLocation(pr, 'a'); gl.enableVertexAttribArray(al); gl.vertexAttribPointer(al, 2, gl.FLOAT, false, 0, 0);
  const U = (n) => gl.getUniformLocation(pr, n), uSize = U('size'), uM = U('m'), uR = U('R'), uS = U('s'), uD = U('dpr');
  const tex = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, tex);
  for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);

  const shots = new WeakMap();      // card -> { pic, w, h, at } (at: when it was taken)
  const busy = new WeakSet();
  let broken = false, fontCSS = null, active = null, shown = null, v = 0;
  const dpr = () => Math.min(2.5, window.devicePixelRatio || 1);

  const take = async (el) => {
    if (busy.has(el)) return; busy.add(el);
    try {
      if (fontCSS === null) fontCSS = await htmlToImage.getFontEmbedCSS(el).catch(() => '');
      const w = el.offsetWidth, h = el.offsetHeight;
      const pic = await htmlToImage.toCanvas(el, {
        pixelRatio: dpr(), width: w, height: h, fontEmbedCSS: fontCSS || undefined, cacheBust: false,
        style: { transform: 'none', margin: '0', filter: 'none', transition: 'none' },
        filter: (n) => n !== cv,
      });
      shots.set(el, { pic, w, h, at: performance.now() });
      if (active === el) { shown = null; draw(); }
    } catch (e) { broken = true; }
    busy.delete(el);
  };

  const draw = () => {
    const el = active, shot = el && shots.get(el);
    if (!shot || v < 0.01) { cv.style.display = 'none'; return; }
    const r = dpr(), w = shot.w, h = shot.h;
    if (cv.parentNode !== el) {
      el.append(cv);
      const cs = getComputedStyle(el);
      if (cs.position === 'static') el.style.position = 'relative';
      cv.style.left = -parseFloat(cs.borderLeftWidth) + 'px'; cv.style.top = -parseFloat(cs.borderTopWidth) + 'px';
    }
    if (cv.width !== Math.round(w * r) || cv.height !== Math.round(h * r)) {
      cv.width = Math.round(w * r); cv.height = Math.round(h * r); cv.style.width = w + 'px'; cv.style.height = h + 'px';
    }
    if (shown !== shot) { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, shot.pic); shown = shot; }
    const mx = parseFloat(el.style.getPropertyValue('--mx')) || 0, my = parseFloat(el.style.getPropertyValue('--my')) || 0;
    const bl = parseFloat(cv.style.left) || 0, bt = parseFloat(cv.style.top) || 0;
    gl.viewport(0, 0, cv.width, cv.height);
    gl.uniform2f(uSize, w, h); gl.uniform2f(uM, mx - bl, my - bt); gl.uniform1f(uR, LR); gl.uniform1f(uS, STRENGTH * v); gl.uniform1f(uD, r);
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    cv.style.display = 'block';
  };

  // a card's icon plays its hover motion as the pointer enters: copy it again once that has settled,
  // and once more if the card changed size since its copy
  const fresh = (el) => {
    const s = shots.get(el);
    if (!s || s.w !== el.offsetWidth || s.h !== el.offsetHeight) take(el);
    setTimeout(() => { if (active === el) take(el); }, 700);
  };

  window.cardBend = {
    // true: handled here; false: let motion.js use its SVG bend
    set(el, value) {
      if (broken || el.closest('.tool--orbit')) return false;
      if (value >= 0.02 && active !== el) { active = el; shown = null; fresh(el); }
      if (active !== el) return true;
      v = value;
      if (v < 0.02) { cv.style.display = 'none'; active = null; return true; }
      draw(); return true;
    },
    move(el) { if (!broken && active === el) draw(); return !broken; },
  };
  // the copies go stale when the layout changes
  addEventListener('resize', () => { active = null; cv.style.display = 'none'; }, { passive: true });
  document.fonts?.ready.then(() => { fontCSS = null; });
})();
