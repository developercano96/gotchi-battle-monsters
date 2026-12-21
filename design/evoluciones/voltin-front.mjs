import { grid, put, ellipse, poly, rect, line, stroke, outline, trimG, shot } from './lib.mjs';

const MAP = {
  O: '#201b1b', Y: '#f0b524', y: '#ffe068', M: '#d38d12', s: '#a9660a', S: '#6f3f05', z: '#fde74b', F: '#fff6d0', c: '#fffbe6',
  d: '#33261a', D: '#1c140c', k: '#101018', W: '#ffffff', e: '#ffc64a', E: '#ff7a1a', n: '#2a1f22', r: '#e8553a', q: '#3a0f14', B: '#7fd3ff', j: '#d85a0e',
};

function lem(form) {
  const k = form === 1 ? 0.6 : form === 2 ? 0.88 : 1.05;
  const g = grid(Math.round(150 * k) + 40, Math.round(160 * k) + 40);
  const ox = 20 + 8 * k, oy = 20 + 22 * k;
  const X = (x) => ox + x * k, Y = (y) => oy + y * k;
  const E = (x, y, rx, ry, c) => ellipse(g, X(x), Y(y), rx * k, ry * k, c);
  const P = (pts, c) => poly(g, pts.map(([x, y]) => [X(x), Y(y)]), c);
  const R = (x0, y0, x1, y1, c) => rect(g, Math.round(X(x0)), Math.round(Y(y0)), Math.round(X(x1)), Math.round(Y(y1)), c);
  const L = (x0, y0, x1, y1, c, t = 1) => line(g, Math.round(X(x0)), Math.round(Y(y0)), Math.round(X(x1)), Math.round(Y(y1)), c, Math.max(1, Math.round(t * k)));
  const S = (fn, r0, r1, c, st = 40) => stroke(g, (t) => { const [x, y] = fn(t); return [X(x), Y(y)]; }, r0 * k, r1 * k, c, st);
  const bolt = (x, y, ang, len, w = 3, n = 3, c = 'z', core = 'F') => {
    let px = x, py = y, a = ang; const seg = len / n, pts = [[x, y]];
    for (let i = 0; i < n; i++) { a = ang + (i % 2 ? 0.85 : -0.85) * (i === n - 1 ? 0.5 : 1); px += Math.cos(a) * seg; py += Math.sin(a) * seg; pts.push([px, py]); }
    for (let i = 0; i < pts.length - 1; i++) L(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], c, w);
    for (let i = 0; i < pts.length - 1; i++) L(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], core, 1);
  };
  const cx = 60;
  // ---- rayos de fondo (3ª): melena y hombros ----
  if (form === 3) for (const [dx, dy, a, l] of [[-24, 28, -2.6, 26], [24, 28, -0.55, 26], [-14, 18, -2.1, 26], [14, 18, -1.05, 26], [0, 14, -1.57, 28], [-30, 52, -3.0, 22], [30, 52, -0.15, 22]]) bolt(cx + dx, dy, a, l, 3, 3);
  // ---- cola anillada, subiendo por el lado derecho ----
  const tail = (t) => [cx + 24 + 22 * Math.sin(t * 2.6), 112 - 96 * t + (form === 1 ? 0 : 0)];
  const bands = form === 1 ? 7 : 10;
  for (let i = 0; i <= 90; i++) {
    const t = i / 90, [x, y] = tail(t), r = 8 - 3 * t;
    E(x, y, r, r, Math.floor(t * bands) % 2 ? 'd' : 'Y');
  }
  for (let i = 0; i <= 90; i++) { const t = i / 90, [x, y] = tail(t), r = 8 - 3 * t; if (Math.floor(t * bands) % 2 === 0) E(x - r * 0.3, y - r * 0.35, r * 0.4, r * 0.4, 'y'); }
  const tt = tail(1); bolt(tt[0], tt[1] - 2, -1.4, form === 1 ? 14 : 24, 3, 3);
  if (form >= 2) bolt(tail(0.55)[0] + 6, tail(0.55)[1], -0.2, 16, 2, 2);
  // ---- piernas y pies ----
  for (const s of [-1, 1]) {
    S((t) => [cx + s * 12, 100 + 16 * t], 8.4, 7, 'M', 30); E(cx + s * 14, 121, 10, 4.2, 'M');
    for (const d of [-4, 0, 4]) P([[cx + s * 14 + d - 1.4, 122], [cx + s * 14 + d + 1.4, 122], [cx + s * 14 + d, 127]], form === 3 ? 'W' : 'S');
  }
  // ---- torso y panza ----
  E(cx, 84, 21, 28, 'Y'); E(cx - 7, 74, 8, 14, 'y'); E(cx, 90, 12.6, 21, 'F'); E(cx, 94, 9, 15, 'c');
  for (let y = 76; y <= 104; y += 7) L(cx - 9, y, cx + 9, y, 'F', 1);
  // ---- brazos ----
  for (const s of [-1, 1]) {
    if (form === 3) {
      S((t) => [cx + s * (19 + 12 * t), 66 + 12 * t], 6.2, 5.6, 'Y'); S((t) => [cx + s * (31 + 2 * t), 78 - 24 * t], 5.8, 5, 'Y');
      E(cx + s * 33, 52, 6, 5.4, 'M');
      for (const d of [-4, 0, 4]) P([[cx + s * (33 + d) - 1.2, 49], [cx + s * (33 + d) + 1.2, 49], [cx + s * (33 + d * 1.2), 38]], 'W');
      bolt(cx + s * 34, 36, s > 0 ? -1.0 : -2.14, 20, 3, 3);
    } else {
      S((t) => [cx + s * (20 + 7 * t), 68 + 28 * t], 5.8, 5, 'Y'); E(cx + s * 28, 98, 5.8, 5, 'M');
      for (const d of [-3, 0, 3]) P([[cx + s * (28 + d) - 1, 101], [cx + s * (28 + d) + 1, 101], [cx + s * (28 + d), form === 2 ? 106 : 104]], 'S');
      if (form === 2) bolt(cx + s * 30, 96, s > 0 ? 0.6 : 2.54, 18, 3, 3);
    }
  }
  // ---- cabeza: orejas redondas, hocico claro y GRANDES ojos naranjas ----
  for (const s of [-1, 1]) { E(cx + s * 17, 28, 7.4, 8.6, 'Y'); E(cx + s * 17, 29, 4.2, 5.4, 'F'); }
  E(cx, 44, 21, 18, 'Y'); E(cx - 6, 36, 11, 7, 'y');
  E(cx, 56, 15, 8, 'F');
  E(cx, 53, 9.4, 7, 'F'); E(cx, 49, 3.4, 2.6, 'n'); L(cx, 51, cx, 55, 'S', 1);
  if (form === 3) {
    // boca abierta con colmillos
    P([[cx - 8, 55], [cx + 8, 55], [cx + 6, 63], [cx - 6, 63]], 'q');
    for (const x of [-6, -2, 2, 6]) P([[cx + x - 1.4, 55], [cx + x + 1.4, 55], [cx + x, 60]], 'W');
    for (const x of [-4, 0, 4]) P([[cx + x - 1.3, 63], [cx + x + 1.3, 63], [cx + x, 59]], 'W');
  } else {
    L(cx - 5, 57, cx, 59, 'S', 1); L(cx + 5, 57, cx, 59, 'S', 1);
  }
  for (const s of [-1, 1]) {
    E(cx + s * 9.5, 43, 7.6, 8.2, 'd');                         // antifaz oscuro
    E(cx + s * 9.5, 43, 6, 6.8, 'E'); E(cx + s * 9.5, 40.6, 5.4, 3.8, 'e'); E(cx + s * 9.5, 46, 4.4, 2.2, 'j');
    R(cx + s * 9.5 - 0.7, 38, cx + s * 9.5 + 0.7, 48, 'k');
    P([[cx + s * 6.5 - 1.2, 38.4], [cx + s * 6.5 + 1.4, 38.4], [cx + s * 6.5 + 0.2, 41.4]], 'W');
    if (form === 3) L(cx + s * 17, 31, cx + s * 4, 38, 'D', 3);   // ceño
  }
  // chispas sobre la cabeza
  bolt(cx, 28, -1.57, form === 1 ? 12 : 16, 2, 2);
  if (form >= 2) { bolt(cx - 9, 30, -2.0, 14, 2, 2); bolt(cx + 9, 30, -1.1, 14, 2, 2); }
  outline(g, 'O');
  return trimG(g, MAP);
}

shot([
  { label: '1ª forma', sub: 'lemurcito bebé, de frente', sprite: lem(1) },
  { label: '2ª forma', sub: 'lémur de frente, ojos naranjas, rayos en las manos', sprite: lem(2) },
  { label: '3ª forma', sub: 'erguido, garras en alto, más pequeño', sprite: lem(3) },
], 'voltin-lemur', 4, 'Voltín (lémur) · línea evolutiva', 1500, 800);
