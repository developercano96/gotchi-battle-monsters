import { SPRITE_DATA } from 'file:///D:/Dev/gotchi-battle-monsters/src/sprites/data.js';
import { trim } from './render.mjs';
import { grid, put, ellipse, poly, rect, line, stroke, outline, trimG, shot } from './lib.mjs';

const MAP = {
  O: '#1a1a2e', m: '#9aa5b3', M: '#d7e0e7', o: '#fe6a3a', d: '#5a6573', y: '#fef05d', Y: '#fed23f', g: '#dbaf1c', k: '#0b0b14',
  D: '#3b4452', E: '#2b323e', b: '#7f8b9a', r: '#ff3b2a', w: '#ffffff', c: '#ffa56b',
};

function gear(P, E, x, y, r, c1, c2, hole, teeth = 8) {
  for (let i = 0; i < teeth; i++) { const a = (i / teeth) * Math.PI * 2; P([[x + Math.cos(a - 0.2) * r, y + Math.sin(a - 0.2) * r], [x + Math.cos(a + 0.2) * r, y + Math.sin(a + 0.2) * r], [x + Math.cos(a + 0.16) * (r + 3), y + Math.sin(a + 0.16) * (r + 3)], [x + Math.cos(a - 0.16) * (r + 3), y + Math.sin(a - 0.16) * (r + 3)]], c1); }
  E(x, y, r, r, c1); E(x - 0.8, y - 0.8, r * 0.78, r * 0.78, c2); E(x, y, r * 0.36, r * 0.36, hole);
}

function robo(form) {
  const k = form === 2 ? 0.8 : 0.95;
  const g = grid(Math.round(170 * k) + 50, Math.round(170 * k) + 50);
  const ox = 24, oy = 24 + 10 * k;
  const X = (x) => ox + x * k, Y = (y) => oy + y * k;
  const E = (x, y, rx, ry, c) => ellipse(g, X(x), Y(y), rx * k, ry * k, c);
  const P = (pts, c) => poly(g, pts.map(([x, y]) => [X(x), Y(y)]), c);
  const R = (x0, y0, x1, y1, c) => rect(g, Math.round(X(x0)), Math.round(Y(y0)), Math.round(X(x1)), Math.round(Y(y1)), c);
  const L = (x0, y0, x1, y1, c, t = 1) => line(g, Math.round(X(x0)), Math.round(Y(y0)), Math.round(X(x1)), Math.round(Y(y1)), c, Math.max(1, Math.round(t * k)));
  const dark = form === 3;
  const body = dark ? 'D' : 'm', hi = dark ? 'b' : 'M', lo = dark ? 'E' : 'd';
  const cx = 60;
  // ---- cola en zigzag con punta luminosa ----
  const tp = [[cx + 24, 118], [cx + 48, 108], [cx + 38, 90], [cx + 58, 80], [cx + 48, 62]];
  for (let i = 0; i < tp.length - 1; i++) L(tp[i][0], tp[i][1], tp[i + 1][0], tp[i + 1][1], lo, 7);
  for (let i = 0; i < tp.length - 1; i++) L(tp[i][0], tp[i][1] - 1, tp[i + 1][0], tp[i + 1][1] - 1, dark ? 'D' : 'b', 3);
  const tt = tp[tp.length - 1];
  E(tt[0], tt[1] - 3, 6, 6, dark ? 'r' : 'o'); E(tt[0] - 1, tt[1] - 4, 3, 3, dark ? 'c' : 'y');
  // ---- piernas y pies ----
  for (const s of [-1, 1]) {
    R(cx + s * 14 - 7, 108, cx + s * 14 + 6, 134, lo); R(cx + s * 14 - 7, 108, cx + s * 14 - 5, 134, body);
    R(cx + s * 14 - 10, 132, cx + s * 14 + 10, 140, dark ? 'E' : 'd'); R(cx + s * 14 - 10, 132, cx + s * 14 + 10, 134, hi);
    if (dark) for (const d of [-6, 0, 6]) P([[cx + s * 14 + d - 1.4, 140], [cx + s * 14 + d + 1.4, 140], [cx + s * 14 + d, 146]], 'w');
  }
  // ---- torso ----
  R(cx - 24, 70, cx + 24, 114, body); R(cx - 24, 70, cx - 20, 114, hi); R(cx + 18, 70, cx + 24, 114, lo); R(cx - 24, 104, cx + 24, 114, lo);
  L(cx - 24, 84, cx - 12, 84, lo, 1); L(cx + 12, 84, cx + 24, 84, lo, 1);
  for (const [x, y] of [[-20, 74], [20, 74], [-20, 108], [20, 108]]) E(cx + x, y, 1.6, 1.6, dark ? 'b' : 'd');
  gear(P, E, cx, 92, dark ? 10 : 8.4, dark ? 'r' : 'g', dark ? 'o' : 'Y', dark ? 'k' : 'd', 8);
  if (form >= 2) { L(cx - 16, 100, cx - 6, 100, 'd', 1); L(cx + 6, 100, cx + 16, 100, 'd', 1); }
  // ---- brazos ----
  for (const s of [-1, 1]) {
    R(cx + s * 30 - 5, 74, cx + s * 30 + 5, 104, lo); R(cx + s * 30 - 5, 74, cx + s * 30 - 3, 104, body);
    E(cx + s * 30, 74, 7, 6, body); E(cx + s * 30, 104, 6.4, 5.4, hi);
    if (dark) { for (const d of [-3.6, 0, 3.6]) P([[cx + s * (30 + d) - 1.3, 108], [cx + s * (30 + d) + 1.3, 108], [cx + s * (30 + d), 118]], 'w'); gear(P, E, cx + s * 33, 66, 6, 'b', 'm', 'E', 6); }
  }
  // ---- cabeza cuadrada con orejas ----
  for (const s of [-1, 1]) {
    P([[cx + s * 28, 36], [cx + s * 28, dark ? -6 : 2], [cx + s * 8, 28]], body); P([[cx + s * 24, 34], [cx + s * 24, dark ? 4 : 8], [cx + s * 11, 29]], dark ? 'r' : 'd');
    if (form === 2) P([[cx + s * 28, 6], [cx + s * 25, 6], [cx + s * 28, 2]], 'o');
  }
  R(cx - 28, 26, cx + 28, 72, body); R(cx - 28, 26, cx - 24, 72, hi); R(cx + 22, 26, cx + 28, 72, lo); R(cx - 28, 68, cx + 28, 72, lo);
  R(cx - 25, 28, cx + 25, 33, dark ? 'b' : 'M');
  for (const [x, y] of [[-24, 30], [24, 30]]) E(cx + x, y, 1.4, 1.4, 'd');
  // antena y detalles de la 2ª
  if (form === 2) { L(cx, 26, cx - 2, 12, 'd', 2); E(cx - 2, 10, 4, 4, 'o'); E(cx - 3, 9, 1.6, 1.6, 'y'); for (const s of [-1, 1]) { R(cx + s * 24 - 2, 54, cx + s * 24 + 1, 64, 'd'); } }
  // púas de engranaje sobre la cabeza (3ª)
  if (dark) for (const [dx, h] of [[-10, 16], [0, 22], [10, 16]]) { P([[cx + dx - 4, 28], [cx + dx + 4, 28], [cx + dx, 28 - h]], 'b'); P([[cx + dx, 28], [cx + dx + 4, 28], [cx + dx, 28 - h]], 'd'); }
  // ojos
  for (const s of [-1, 1]) {
    if (dark) { P([[cx + s * 4, 46], [cx + s * 22, 40], [cx + s * 22, 54], [cx + s * 6, 54]], 'k'); P([[cx + s * 6, 47], [cx + s * 20, 42], [cx + s * 20, 52], [cx + s * 8, 52]], 'r'); P([[cx + s * 9, 48], [cx + s * 18, 44], [cx + s * 18, 49], [cx + s * 10, 50]], 'c'); L(cx + s * 26, 36, cx + s * 4, 45, 'k', 3); }
    else { R(cx + s * 14 - 7, 38, cx + s * 14 + 6, 52, 'o'); R(cx + s * 14 - 7, 38, cx + s * 14 - 3, 42, 'c'); if (form === 2) R(cx + s * 14 - 8, 37, cx + s * 14 + 7, 53, 'o'), R(cx + s * 14 - 5, 40, cx + s * 14 + 4, 50, 'r'), R(cx + s * 14 - 5, 40, cx + s * 14 - 2, 43, 'y'); }
  }
  // boca/rejilla
  if (dark) { R(cx - 14, 60, cx + 14, 68, 'k'); for (let x = -12; x <= 12; x += 4) R(cx + x, 60, cx + x + 1, 68, 'w'); } else R(cx - 9, 60, cx + 9, 63, lo);
  // chispas
  for (const [x, y] of [[8, 60], [118, 44], [14, 128], [112, 126]]) if (form === 3 || y > 100) { put(g, X(x), Y(y), dark ? 'c' : 'y'); put(g, X(x) + 1, Y(y), dark ? 'r' : 'Y'); }
  outline(g, 'O');
  return trimG(g, MAP);
}

shot([
  { label: '1ª forma', sub: 'la actual (robot gatito)', sprite: trim(SPRITE_DATA.tuerquin) },
  { label: '2ª forma', sub: 'gato robot más grande, antena, ojos que brillan y engranaje', sprite: robo(2) },
  { label: '3ª forma', sub: 'gato robot de acero oscuro, ojos furiosos, rejilla de dientes y púas', sprite: robo(3) },
], 'tuerquin-formas', 4, 'Tuerquín · línea evolutiva', 1500, 900);
