import { SPRITE_DATA } from 'file:///D:/Dev/gotchi-battle-monsters/src/sprites/data.js';
import { trim } from './render.mjs';
import { grid, put, ellipse, poly, rect, line, stroke, outline, trimG, shot } from './lib.mjs';

const GREY = {
  O: '#1e1a25', B: '#5a4a4a', H: '#776868', S: '#393030', D: '#242029', R: '#fc792d', Q: '#ed7e3f', Y: '#ffc04a', W: '#b7b5b2', K: '#111111', E: '#ffe27a',
};
const GARNET = {
  O: '#14070d', B: '#5b1426', H: '#8a2540', S: '#3c0b19', D: '#240510', R: '#ff7a1f', Q: '#e0501a', Y: '#ffc23a', W: '#d9c3a8', K: '#0c0508', E: '#fff0a0',
};

function drip(g, x, y, len, w = 2.4) {
  for (let i = 0; i < len; i++) {
    const ww = Math.max(1.4, w * (1.3 - 0.8 * (i / len)));
    rect(g, Math.round(x - ww / 2), y + i, Math.round(x + ww / 2 - 0.5), y + i, i % 5 === 4 ? 'Y' : 'R');
    put(g, Math.round(x - ww / 2), y + i, 'Y');
  }
  ellipse(g, x, y + len + 1, w * 0.8, w * 0.95, 'R'); put(g, x - 1, y + len, 'E');
}
function crack(g, pts, c = 'R') { for (let i = 0; i < pts.length - 1; i++) line(g, pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], c, 1); }

function magmon({ garnet, orange, big, drips, guard }) {
  const sc = big ? 1.18 : 1;
  const W = 96, H = 112, g = grid(W, H);
  const ox = 14;
  const X = (x) => Math.round(ox + x * sc), Yv = (y) => Math.round(y * sc);
  const E = (cx, cy, rx, ry, c) => ellipse(g, ox + cx * sc, cy * sc, rx * sc, ry * sc, c);
  const P = (pts, c) => poly(g, pts.map(([x, y]) => [ox + x * sc, y * sc]), c);
  const L = (x0, y0, x1, y1, c, t = 1) => line(g, ox + x0 * sc, y0 * sc, ox + x1 * sc, y1 * sc, c, t);
  const R_ = (x0, y0, x1, y1, c) => rect(g, X(x0), Yv(y0), X(x1), Yv(y1), c);
  const ST = (fn, r0, r1, c) => stroke(g, (t) => { const [x, y] = fn(t); return [ox + x * sc, y * sc]; }, r0 * sc, r1 * sc, c);
  // cola gruesa
  P([[20, 38], [22, 52], [10, 62], [0, 64], [-2, 60], [6, 54], [13, 44]], 'B');
  P([[20, 40], [20, 46], [10, 56], [2, 61], [5, 55], [12, 46]], 'H');
  P([[-2, 60], [0, 64], [5, 63], [3, 58]], orange ? 'R' : 'S');
  // púas del lomo
  for (const [bx, by, tx, ty] of [[17, 22, 8, 12], [14, 30, 3, 23], [14, 38, 4, 35]]) P([[bx + 2, by - 3], [bx + 2, by + 6], [tx, ty]], 'D');
  if (orange) for (const [tx, ty] of [[8, 12], [3, 23], [4, 35]]) { put(g, X(tx), Yv(ty), 'R'); put(g, X(tx) + 1, Yv(ty) + 1, 'R'); put(g, X(tx) + 1, Yv(ty), 'Q'); }
  // pierna trasera (lejana)
  ST((t) => [30 + 0 * t, 50 + 18 * t], 8, 6.6, 'S'); E(33, 68, 7, 2.8, 'S');
  // brazo lejano
  if (guard) { ST((t) => [37 + 6 * t, 30 + 13 * t], 4.6, 4.2, 'S'); ST((t) => [43 + 4 * t, 43 - 17 * t], 4.2, 4, 'S'); E(47, 25, 6.4, 6.4, 'S'); E(46, 24, 4, 4, 'D'); }
  else { ST((t) => [37 + 3 * t, 30 + 12 * t], 4.4, 4, 'S'); E(41, 45, big ? 4.4 : 3.8, big ? 4.4 : 3.8, 'S'); }
  // torso
  E(26, 34, 11.8, 16, 'S'); E(27, 33, 10.6, 14.4, 'B'); E(24, 26, 7, 8, 'H'); E(31, 44, 8, 6, 'S');
  // plastrón/barriga naranja con placas
  if (orange) { E(33, 36, 5.6, 12, 'Q'); E(33.5, 36, 4.6, 11, 'R'); for (let y = 27; y <= 46; y += 4) L(29, y, 38, y, 'S'); E(34, 31, 2, 3, 'Y'); }
  else { E(33, 36, 4.4, 10, 'H'); for (let y = 28; y <= 44; y += 5) L(30, y, 37, y, 'S'); }
  // cuello y cabeza de lagarto
  E(32, 20, 6, 5.4, 'B');
  E(37, 13, 9, 7, 'B'); E(35, 10, 6, 3.6, 'H');
  E(45, 15, 7, 4.4, 'B'); E(44, 19, 6.4, 2.2, 'S');
  P([[40, 7], [43, 1], [45, 8]], 'D'); P([[33, 7], [34, 1], [38, 7]], 'D');
  R_(41, 10, 43, 12, 'K'); put(g, X(41), Yv(10), orange ? 'E' : 'W'); R_(40, 9, 42, 11, orange ? 'R' : 'K'); R_(41, 10, 42, 11, 'K');
  put(g, X(47), Yv(13), 'D');
  for (let x = 41; x <= 49; x += 2) put(g, X(x), Yv(21), 'W');
  // pierna cercana
  ST((t) => [22 + 4 * t, 50 + 17 * t], 9, 7.4, 'B'); ST((t) => [20 + 4 * t, 50 + 17 * t], 3.4, 2.6, 'H');
  E(27, 70, 9, 3.4, 'B'); for (const d of [-4, 0, 4]) P([[30 + d, 70], [32 + d, 70], [32 + d, 73]], 'W');
  // brazo cercano
  
  if (guard) { ST((t) => [36 + 8 * t, 28 + 17 * t], 6.2, 5.8, 'B'); ST((t) => [44 + 8 * t, 45 - 17 * t], 5.6, 5.4, 'B'); ST((t) => [35 + 8 * t, 27 + 17 * t], 2.2, 1.8, 'H'); }
  else { ST((t) => [36 + 12 * t, 28 + 22 * t], big ? 6.2 : 5.2, big ? 5.8 : 4.8, 'B');
  ST((t) => [35 + 12 * t, 27 + 22 * t], 2.2, 1.8, 'H'); }
  // puño
  const fx = guard ? 53 : 48, fy = guard ? 27 : 52, fr = big ? 8 : 6.4;
  E(fx, fy, fr, fr, garnet ? 'R' : 'B');
  if (garnet) { E(fx - 1.5, fy - 1.5, fr * 0.62, fr * 0.6, 'Y'); E(fx + 2, fy + 3, fr * 0.6, fr * 0.4, 'Q'); }
  else { E(fx - 1, fy - 1, fr * 0.7, fr * 0.7, 'H'); if (orange) for (const d of [-3, 0, 3]) L(fx + d, fy - 4, fx + d, fy + 2, 'R'); }
  for (const d of [-3, 0, 3]) P([[fx + d - 1, fy + fr - 1], [fx + d + 1, fy + fr - 1], [fx + d, fy + fr + 4]], 'W');
  // grietas de magma
  const cr = orange || garnet ? 'R' : 'R';
  crack(g, [[X(20), Yv(28)], [X(24), Yv(33)], [X(23), Yv(38)], [X(27), Yv(42)]].map(([x, y]) => [x, y]), cr);
  crack(g, [[X(26), Yv(24)], [X(29), Yv(27)]], cr);
  if (orange || garnet) { crack(g, [[X(21), Yv(52)], [X(24), Yv(58)], [X(22), Yv(62)]], cr); crack(g, [[X(40), Yv(33)], [X(43), Yv(38)], [X(41), Yv(42)]], cr); L(15, 42, 20, 46, 'Q'); }
  if (garnet) { for (const [x, y] of [[23, 31], [28, 40], [22, 57]]) { put(g, X(x), Yv(y), 'Y'); } }
  // goteo de magma de los puños
  if (drips && guard) {
    const ex = X(44), ey = Yv(46) + 4;
    drip(g, ex - 1, ey, 20, 2.8); drip(g, ex + 3, ey + 2, 30, 3.2);
    drip(g, X(40), Yv(46) + 3, 14, 2.4);
    ellipse(g, ex + 1, ey + 36, 8, 2.4, 'R'); ellipse(g, ex, ey + 35, 4, 1.1, 'Y');
    drip(g, X(fx) + 2, Yv(fy) + Math.round(fr * sc) + 1, 8, 2.2);
  } else if (drips) {
    const bx = X(fx), by = Yv(fy) + Math.round(fr * sc) + 4;
    drip(g, bx - 4, by + 2, 18, 2.8); drip(g, bx + 1, by + 4, 28, 3.2); drip(g, bx + 5, by + 1, 12, 2.4);
    ellipse(g, bx, by + 50, 9, 2.6, 'R'); ellipse(g, bx - 1, by + 49, 5, 1.2, 'Y');
    const lx = X(41), ly = Yv(46) + 6;
    drip(g, lx - 1, ly, 15, 2.4); drip(g, lx + 3, ly + 1, 22, 2.8);
  }
  outline(g, 'O');
  return trimG(g, garnet ? GARNET : GREY);
}

const m2 = magmon({ garnet: false, orange: true, big: false, drips: false });
const m3 = magmon({ garnet: true, orange: true, big: true, drips: true, guard: true });
shot([
  { label: '1ª forma', sub: 'el actual', sprite: trim(SPRITE_DATA.magmon) },
  { label: '2ª forma', sub: 'bípedo, más naranja', sprite: m2 },
  { label: '3ª forma', sub: 'granate oscuro, en guardia de boxeo, magma goteando', sprite: m3 },
], 'magmon-formas', 5, 'Magmon · línea evolutiva', 1300, 760);
