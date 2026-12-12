// Hollow purple: a mix of three pixelfx effects. Red and blue sparks orbit and spiral in from either side
// (spell charge's streaks), rings collapse onto the globe (spell charge), two tilted rings of light carry beads
// round it (arcane orb), and the globe itself is the plasma ball's glass with its wandering tendrils, filled
// dark and turning arcane orb's swirl round a white-hot heart. No glow: crisp pixels only.
// Built from arcane-orb.js, spell-charge.js and plasma-ball.js (MIT, which adapt Sprite Fusion's
// open-source energy effects, MIT License, Copyright (c) 2026 Hugo Duprez).
import { fit, cycle, rng, loopNoise, ease, sparkle, hex, TAU, WHITE } from "../../core/index.js";
import { streak } from "./_lib.js";

const D = 3, FPS = 30, N = 90, RG = 19;
const RED = ["#5a0a14", "#b0182c", "#ff3b4f", "#ffb3bb"].map(hex), BLUE = ["#0a1f5a", "#1f4fd6", "#4fa0ff", "#c4e2ff"].map(hex);

export const meta = {
  name: "Hollow purple",
  desc: "Red and blue collide into a dark violet globe: sparks spiral in from both sides, rings collapse onto it, plasma tendrils and a swirl turn inside.",
  tags: ["arcane", "orb", "purple", "loop"],
  size: [112, 112],
  origin: [56, 56],
  duration: D,
  loop: true,
  fps: FPS,
  bg: "dark",
  options: { palette: ["#1a0828", "#3b0f5e", "#6a1d9c", "#a03ad6", "#d46cf2", "#f2a8ff", "#ffe2ff", "#ffffff"], tendrils: 7, seed: 6 },
};

// a tilted ring of light; draws only its near or far half
function tiltRing(p, C, r, sy, rot, ph, turn, beads, near, col) {
  const cr = Math.cos(rot), sr = Math.sin(rot), n = Math.ceil(r * TAU * 1.5);
  const pos = (g) => { const lx = Math.cos(g) * r, ly = Math.sin(g) * r * sy; return [lx * cr - ly * sr, lx * sr + ly * cr]; };
  for (let j = 0; j < n; j++) {
    const g = (j / n) * TAU;
    if (Math.sin(g) > 0 !== near) continue;
    const [x, y] = pos(g);
    if (j % 2 === 0 || near) p.dot(x, y, near ? col[0] : col[1], near ? 0.9 : 0.55);
  }
  for (let b = 0; b < beads; b++) {
    const g0 = ph * TAU * turn + (b * TAU) / beads;
    for (let k = 0; k < 6; k++) {
      const g = g0 - Math.sign(turn) * k * 0.08;
      if (Math.sin(g) > 0 !== near) continue;
      const [x, y] = pos(g);
      p.dot(x, y, k === 0 ? WHITE : k < 3 ? col[0] : col[1], k < 3 ? 1 : 1 - (k - 2) / 4);
    }
  }
}

// red on one side, blue on the other, each with a trail, orbiting the globe on a tilted path
function twins(p, ph, near) {
  for (const [P, off, dir] of [[RED, 0, 1], [BLUE, Math.PI, 1]]) {
    for (let k = 9; k >= 0; k--) {
      const a = ph * TAU * 2 * dir + off - k * 0.09, rr = 37 + 2 * Math.sin(ph * TAU * 2), z = Math.sin(a);
      if (z > 0 !== near) continue;
      const x = Math.cos(a) * rr, y = z * rr * 0.32 - Math.cos(a) * rr * 0.18;
      if (k === 0) { p.circle(x, y, 2.6, P[1]); p.circle(x, y, 1.7, P[2]); p.px(x - 0.5, y - 0.5, P[3]); }
      else p.dot(x, y, k < 4 ? P[2] : P[1], 1 - k / 11);
    }
  }
}

function tendril(i, n, ph, seed) {
  const a = ((i + 0.5) / n) * TAU + 0.9 * loopNoise(ph, 0.9, seed + i * 7), z = loopNoise(ph, 0.7, seed + i * 7 + 3);
  const rho = RG * (0.72 + 0.28 * Math.sqrt(1 - Math.min(1, z * z * 1.6)));
  return { a, front: z > -0.15, ex: Math.cos(a) * rho, ey: Math.sin(a) * rho, w1: loopNoise(ph, 1.1, seed + i * 7 + 5), w2: loopNoise(ph, 1.3, seed + i * 7 + 6) };
}

export function draw(p, t, o) {
  const C = fit(o.palette, 8), f = Math.floor(t * FPS + 1e-6) % N, ph = f / N, S = o.seed;
  const RINGS = [
    { r: 28, sy: 0.26, rot: 0.38, beads: 3, turn: 2, col: [C[5], C[4]] },
    { r: 25, sy: 0.32, rot: -0.6, beads: 2, turn: -3, col: [C[6], C[4]] },
  ];

  // sparks spiralling in: red from the left, blue from the right, turning violet as they arrive
  cycle(t, D, 70, S * 3 + 1, (g) => g.range(0.35, 0.6), (age, life, R) => {
    const left = R.chance(0.5), a0 = (left ? Math.PI : 0) + R.range(-1.1, 1.1), d0 = R.range(34, 54), spin = R.range(0.8, 1.6) * (left ? 1 : -1);
    const pos = (q) => { const a = a0 + spin * q * q, d = d0 * (1 - q * q) + RG + 2; return [Math.cos(a) * d, Math.sin(a) * d * 0.9]; };
    const q = age / life, [px, py] = pos(q), [qx, qy] = pos(Math.min(1, q + 0.02));
    const col = q > 0.7 ? C[5] : (left ? RED : BLUE)[R.chance(0.6) ? 2 : 3];
    streak(p, px, py, (qx - px) / (0.02 * life), (qy - py) / (0.02 * life), col, Math.min(1, q * 4) * (q > 0.92 ? (1 - q) / 0.08 : 1), 6, 0);
  });

  // rings collapsing onto the globe, each tilted its own way
  for (let k = 0; k < 3; k++)
    for (const off of [-D, 0]) {
      const q = (t - (k * D) / 3 - off) / 0.9;
      if (q < 0 || q >= 1) continue;
      const rr = RG + 3 + 30 * (1 - ease.inQuad(q)), [sy, rot] = [[1, 0], [0.4, 0.55], [0.45, -0.7]][k];
      const n = Math.ceil(rr * TAU * 1.3), c = Math.cos(rot), s = Math.sin(rot), col = q > 0.8 ? C[6] : q > 0.5 ? C[5] : C[4];
      for (let j = 0; j < n; j += q < 0.4 ? 2 : 1) {
        const g = (j / n) * TAU, lx = Math.cos(g) * rr, ly = Math.sin(g) * rr * sy;
        p.dot(lx * c - ly * s, lx * s + ly * c, col, Math.min(1, q * 3));
      }
    }

  // behind the globe: the far halves of the rings and the twins
  for (const R of RINGS) tiltRing(p, C, R.r, R.sy, R.rot, ph, R.turn, R.beads, false, R.col);
  twins(p, ph, false);

  // the globe: dark violet glass, deeper at the rim
  p.disc(0, 0, RG, (d) => (d > 0.86 ? C[2] : d > 0.55 ? C[1] : C[0]), () => 1);
  // the swirl: two bright arms and two faint ones turning round the heart
  for (const [s0, main] of [[0, 1], [Math.PI, 1], [Math.PI / 2, 0], [(3 * Math.PI) / 2, 0]])
    for (let u = 0.1; u <= 0.8; u += 0.014) {
      const a = ph * TAU * 2 + s0 + u * 3.4, r = u * RG * 0.9, x = Math.cos(a) * r, y = Math.sin(a) * r;
      p.dot(x, y, main ? (u < 0.3 ? C[6] : C[4]) : C[3], (u < 0.55 ? 1 : 1 - (u - 0.55) / 0.25) * (main ? 1 : 0.7));
    }
  // plasma tendrils from the heart to the glass, fanning into fingers where they touch
  const ts = Array.from({ length: o.tendrils }, (_, i) => tendril(i, o.tendrils, ph, S));
  ts.forEach((q, i) => {
    const sx = Math.cos(q.a) * 4, sy = Math.sin(q.a) * 4, dx = q.ex - sx, dy = q.ey - sy, L = Math.hypot(dx, dy), nx = -dy / L, ny = dx / L;
    const r = rng(S, 17, i, f), pts = [], m = Math.max(4, Math.round(L / 2.2));
    for (let j = 0; j <= m; j++) {
      const u = j / m, w = 2.6 * q.w1 * Math.sin(Math.PI * u) + 1.3 * q.w2 * Math.sin(TAU * u + i), jit = j && j < m ? r.range(-0.6, 0.6) : 0;
      pts.push([sx + dx * u + nx * (w + jit), sy + dy * u + ny * (w + jit)]);
    }
    for (let j = 0; j < m; j++) p.line(pts[j][0], pts[j][1], pts[j + 1][0], pts[j + 1][1], q.front ? (j / m > 0.7 ? C[6] : C[5]) : C[3]);
    if (q.front) {
      const [bx, by] = pts[m - 1];
      for (let k = -1; k <= 1; k += 2) { const a = q.a + k * r.range(0.3, 0.5), l = r.range(2, 3.5); p.line(bx, by, bx + Math.cos(a) * l, by + Math.sin(a) * l, C[6]); }
      p.circle(q.ex, q.ey, 1.2, C[6]);
      p.px(q.ex, q.ey, WHITE);
    }
  });
  // the heart, pulsing
  const pulse = 0.85 + 0.15 * Math.sin(ph * TAU * 6);
  p.circle(0, 0, 4.4 * pulse + 1, C[4]);
  p.circle(0, 0, 3.4 * pulse, C[6]);
  p.circle(-0.4, -0.4, 2 * pulse, WHITE);
  // the shell: a dark outer line, a lit rim, a specular arc upper left and a glint
  p.ring(0, 0, RG + 1.4, 1, C[1]);
  p.ring(0, 0, RG + 0.4, 1.1, (v, a) => (a > 2.2 && a < 3.4 ? RED[2] : a > 5.6 || a < 0.7 ? BLUE[2] : C[4]));
  p.arc(0, 0, RG - 1.8, 1.2, 3.55, 4.5, (u) => (u > 0.25 && u < 0.7 ? WHITE : C[6]));
  p.px(-RG * 0.42, -RG * 0.62, WHITE);

  // in front: the near halves of the rings and the twins
  for (const R of RINGS) tiltRing(p, C, R.r, R.sy, R.rot, ph, R.turn, R.beads, true, R.col);
  twins(p, ph, true);

  // glints winking round it
  cycle(t, D, 9, S * 3 + 4, 0.3, (age, life, R) => {
    const a = R.range(0, TAU), d = R.range(RG + 6, RG + 18), k = Math.sin((age / life) * Math.PI);
    sparkle(p, Math.cos(a) * d, Math.sin(a) * d * 0.9, 1 + 2.5 * k, C[6], C[4], 0);
  });
}
