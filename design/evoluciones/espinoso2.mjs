import { SPRITE_DATA } from 'file:///D:/Dev/gotchi-battle-monsters/src/sprites/data.js';
import { grid, put, ellipse, poly, rect, line, stroke, outline, trimG, shot } from './lib.mjs';

const MAP = {
  O: '#14281a', m: '#4ea34a', M: '#7cc767', n: '#2d8b39', N: '#1f6a2a', D: '#164d20',
  c: '#c8e8a6', C: '#a5c57d', S: '#f2f5bf', T: '#b9cd8a', u: '#8fa863', w: '#ffffff',
  k: '#101820', P: '#ff79a8', p: '#d94a82', Y: '#ffd84a', y: '#ff9f3a', b: '#e0a0a0',
};
const hash = (x, y) => { const v = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453; return v - Math.floor(v); };

function esp(form) {
  const k = form === 1 ? 0.52 : form === 2 ? 0.7 : 0.92;
  const g = grid(Math.round(190 * k) + 30, Math.round(175 * k) + 34);
  const ox = 14 + 14 * k, oy = 14 + 52 * k;
  const X = (x) => ox + x * k, Y = (y) => oy + y * k;
  const E = (x, y, rx, ry, c) => ellipse(g, X(x), Y(y), rx * k, ry * k, c);
  const P = (pts, c) => poly(g, pts.map(([x, y]) => [X(x), Y(y)]), c);
  const R = (x0, y0, x1, y1, c) => rect(g, Math.round(X(x0)), Math.round(Y(y0)), Math.round(X(x1)), Math.round(Y(y1)), c);
  const L = (x0, y0, x1, y1, c, t = 1) => line(g, Math.round(X(x0)), Math.round(Y(y0)), Math.round(X(x1)), Math.round(Y(y1)), c, Math.max(1, Math.round(t * k)));
  const S = (fn, r0, r1, c, st = 30) => stroke(g, (t) => { const [x, y] = fn(t); return [X(x), Y(y)]; }, r0 * k, r1 * k, c, st);
  const cx = 62, cy = 70, rx = 42, ry = 29;
  const big = form === 3;
  const base = big ? 'n' : 'm', hi = big ? 'm' : 'M', lo = big ? 'N' : 'n';

  // ---- cactus del lomo (detrás de las púas) ----
  const cactus = (x, y, h, w, armL, armR, flower) => {
    R(x - w, y - h, x + w, y, 'm'); E(x, y - h, w, w * 0.8, 'm');
    R(x - w, y - h, x - w + 1.6, y, 'M'); R(x + w - 1.8, y - h, x + w, y, 'n'); L(x, y - h + 2, x, y, 'N', 1);
    for (let yy = y - h + 4; yy < y - 2; yy += 6) { put(g, Math.round(X(x - w - 0.5)), Math.round(Y(yy)), 'S'); put(g, Math.round(X(x + w + 0.5)), Math.round(Y(yy + 3)), 'S'); }
    const arm = (s, a) => { if (!a) return; const ax = x + s * (w + 7); R(Math.min(x, ax) - 1, y - a, Math.max(x, ax) + 1, y - a + 5, 'm'); R(ax - 2.6, y - a - 9, ax + 2.6, y - a + 5, 'm'); E(ax, y - a - 9, 2.6, 2.2, 'm'); R(ax - (s > 0 ? 2.6 : -1), y - a - 9, ax - (s > 0 ? 1 : -2.6), y - a + 5, 'M'); R(ax + (s > 0 ? 1.2 : -2.6), y - a - 9, ax + (s > 0 ? 2.6 : -1.2), y - a + 5, 'n'); };
    arm(-1, armL); arm(1, armR);
    if (flower) { E(x, y - h - 2.6, 4.6, 4.2, flower); E(x - 1.4, y - h - 3.6, 2, 1.8, flower === 'P' ? 'b' : 'S'); E(x, y - h - 2, 1.4, 1.4, flower === 'P' ? 'p' : 'y'); }
  };
  if (form === 2) cactus(58, 52, 30, 5, 14, 0, 'P');
  if (form === 3) { cactus(34, 56, 24, 5, 0, 8, 'Y'); cactus(60, 48, 42, 6.4, 20, 14, 'P'); cactus(88, 54, 28, 5, 0, 0, 'P'); }
  if (form === 1) { R(60, 40, 62.4, 48, 'm'); E(61.2, 38, 3, 3.4, 'P'); E(60.4, 37, 1.2, 1.2, 'b'); }

  // ---- patas lejanas (más oscuras) ----
  for (const x of [38, 84]) { S((t) => [x + 2 * t, 86 + 18 * t], 6.6, 5.4, lo); E(x + 4, 106, 8, 3.2, 'N'); }
  // ---- cola corta ----
  P([[22, 74], [8, 76], [14, 82], [24, 84]], base); E(12, 78, 3, 3, lo);
  // ---- cuerpo con volumen ----
  E(cx, cy, rx, ry, lo); E(cx, cy - 1, rx - 1.4, ry - 1.4, base);
  E(cx + 8, cy + 14, rx - 8, 12, 'C'); E(cx + 10, cy + 12, rx - 12, 9, 'c');                        // barriga clara
  E(cx - 6, cy - 12, rx - 12, 10, hi); E(cx - 16, cy - 16, 14, 5, form === 3 ? 'M' : 'S');          // luz del lomo
  for (let i = 0; i < 5; i++) L(cx - 18 + i * 9, cy + 6, cx - 14 + i * 9, cy + 16, lo, 1);           // pliegues del pelaje
  // anca y hombro con volumen
  for (const [x, y, r] of [[36, 78, 15], [88, 76, 13]]) { E(x, y, r, r, lo); E(x, y - 1, r - 1.4, r - 1.4, base); E(x - r * 0.25, y - r * 0.35, r * 0.55, r * 0.4, hi); L(x - r * 0.5, y + r * 0.55, x + r * 0.5, y + r * 0.7, lo, 1); }
  // ---- púas: dos filas por el lomo y la nuca ----
  const spikes = (row, back) => {
    for (let x = 26; x <= 96; x += back ? 4.4 : 5) {
      const dxn = (x - cx) / rx, top = cy - ry * Math.sqrt(Math.max(0, 1 - dxn * dxn)), nx = dxn / rx, ny = -Math.sqrt(Math.max(0.05, 1 - dxn * dxn)) / ry;
      const nl = Math.hypot(nx, ny), ang = Math.atan2(ny / nl, nx / nl) - 0.32 - (back ? 0.12 : 0);
      const len = (big ? 15 : 11) + (hash(x, row) * 5) - (back ? 3 : 0), x0 = x, y0 = top + (back ? 6 : 8), w = big ? 3.2 : 2.8;
      const tx = x0 + Math.cos(ang) * len, ty = y0 + Math.sin(ang) * len, nx2 = -Math.sin(ang) * w, ny2 = Math.cos(ang) * w;
      P([[x0 + nx2, y0 + ny2], [x0 - nx2, y0 - ny2], [tx, ty]], back ? 'u' : 'S'); if (!back) P([[x0, y0], [x0 - nx2, y0 - ny2], [tx, ty]], 'T');
    }
  };
  spikes(0, true); spikes(1, false);
  E(cx - 2, cy - ry + 10, rx - 8, 5, form === 3 ? 'n' : 'm');                                      // base de las púas
  // ---- cabeza con hocico, mofletes y ojo ----
  E(104, 76, 20, 17, lo); E(104, 75, 18.6, 15.6, 'c'); E(100, 70, 11, 6, 'S'); E(106, 86, 14, 5, 'C');
  E(120, 78, 8, 6.4, 'c'); E(122, 79, 5.6, 4.4, 'C');
  E(127, 77, 4.4, 3.6, 'k'); put(g, Math.round(X(126)), Math.round(Y(75.6)), 'w');                  // nariz
  L(112, 84, 124, 85, 'u', 1);                                                                      // boca
  E(98, 80, 4.6, 3, 'P'); E(97, 79, 1.8, 1.2, 'b');                                                 // mofletes
  E(104, 69, 4, 4.4, 'w'); E(105, 70, 2.4, 3, 'k'); put(g, Math.round(X(103.6)), Math.round(Y(68)), 'w');
  L(98, 63, 110, 66, big ? 'D' : 'N', big ? 3 : 2);
  P([[88, 62], [84, 50], [96, 58]], base); P([[89, 60], [87, 54], [93, 58]], 'P');                   // oreja
  if (big) {                                                                                        // perilla y cresta de pinchos
    for (const [bx, by, ex, ey] of [[98, 88, -1, 15], [106, 90, 7, 15], [114, 87, 17, 11]]) { P([[bx - 3.6, by - 4], [bx + 3.6, by - 4], [bx + ex, by + ey]], 'S'); P([[bx, by - 4], [bx + 3.6, by - 4], [bx + ex, by + ey]], 'T'); }
  }
  // ---- patas cercanas con rodilla, pie y garras ----
  for (const x of [48, 96]) {
    S((t) => [x + 3 * t, 86 + 16 * t], 8, 6.4, base); S((t) => [x + 3 * t - 1.6, 86 + 16 * t], 2.4, 1.8, hi);
    E(x + 4, 103, 9, 3.6, lo); E(x + 4, 102, 8, 2.8, 'C');
    for (const d of [-3, 1, 5]) P([[x + 8 + d - 0.8, 103], [x + 8 + d + 0.8, 103], [x + 8 + d + 1, 106.4]], 'S');
  }
  outline(g, 'O');
  return trimG(g, MAP);
}

shot([
  { label: '1ª forma', sub: 'erizo-cactus bebé, con un brote', sprite: esp(1) },
  { label: '2ª forma', sub: 'más grande, un cactus con flor y más púas', sprite: esp(2) },
  { label: '3ª forma', sub: 'gran erizo-cactus: varios cactus con flores, púas largas y perilla', sprite: esp(3) },
], 'espinoso-formas', 5, 'Espinoso · línea evolutiva', 1500, 900);
