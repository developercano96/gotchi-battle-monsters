import { SPRITE_DATA } from 'file:///D:/Dev/gotchi-battle-monsters/src/sprites/data.js';
import { trim } from './render.mjs';
import { grid, put, ellipse, poly, rect, line, stroke, outline, trimG, shot } from './lib.mjs';

const MAP = {
  O: '#1d192e', a: '#392f55', b: '#584d74', c: '#5b4980', P: '#d991f9', p: '#bd71f9', d: '#452b66', D: '#190f20', q: '#170d33', V: '#9d50de', g: '#736495',
  k: '#0a0614', W: '#f3e6ff', r: '#ff6ad5', m: '#2a2045',
};

function cat(form) {
  const k = form === 2 ? 0.8 : 0.92;
  const g = grid(Math.round(170 * k) + 40, Math.round(160 * k) + 40);
  const ox = 20 + 24 * k, oy = 20 + 20 * k;
  const X = (x) => ox + x * k, Y = (y) => oy + y * k;
  const E = (x, y, rx, ry, c) => ellipse(g, X(x), Y(y), rx * k, ry * k, c);
  const P = (pts, c) => poly(g, pts.map(([x, y]) => [X(x), Y(y)]), c);
  const R = (x0, y0, x1, y1, c) => rect(g, Math.round(X(x0)), Math.round(Y(y0)), Math.round(X(x1)), Math.round(Y(y1)), c);
  const L = (x0, y0, x1, y1, c, t = 1) => line(g, Math.round(X(x0)), Math.round(Y(y0)), Math.round(X(x1)), Math.round(Y(y1)), c, Math.max(1, Math.round(t * k)));
  const S = (fn, r0, r1, c, st = 40) => stroke(g, (t) => { const [x, y] = fn(t); return [X(x), Y(y)]; }, r0 * k, r1 * k, c, st);
  const cx = 60;
  // ---- humo de sombra detrás ----
  // zarcillos de humo ondulantes que suben, afinándose y deshaciéndose en volutas
  const wisp = (x0, y0, len, sway, ph, r0, c1, c2) => {
    const f = (t) => [x0 + sway * Math.sin(t * 5 + ph) * (0.4 + t), y0 - len * t];
    S(f, r0 * 0.55, 0.6, c1, 70);
    for (const t of [0.12, 0.3, 0.48, 0.66, 0.82, 0.95]) {
      const [x, y] = f(t), q = 1.15 - t * 0.7, j = Math.sin(t * 17 + ph) * 2.2;
      E(x + j, y, r0 * q, r0 * q * 0.85, c1); E(x + j - r0 * 0.3 * q, y - r0 * 0.3 * q, r0 * q * 0.5, r0 * q * 0.4, c2);
    }
  };
  const smoke = form === 3
    ? [[-36, 124, 58, 9, 0.4, 7], [-26, 132, 70, 8, 2.1, 6], [36, 126, 62, 9, 1.2, 7], [26, 134, 72, 8, 3.3, 6], [-44, 96, 50, 7, 0.9, 5.5], [46, 98, 52, 7, 2.7, 5.5], [-10, 138, 40, 7, 1.7, 5], [12, 138, 44, 7, 0.1, 5]]
    : [[-28, 122, 46, 7, 0.6, 5.6], [30, 124, 48, 7, 2.0, 5.6], [-16, 132, 34, 6, 1.4, 4.6], [16, 132, 36, 6, 2.9, 4.6]];
  for (const [dx, y, len, sw, ph, r] of smoke) wisp(cx + dx, y, len, sw, ph, r, 'm', 'a');
  // ---- cola con orbe ----
  const tail = (t) => [cx + 24 + 22 * Math.sin(t * 2.5), 118 - 84 * t];
  S(tail, form === 3 ? 7 : 6, 4.6, 'a', 50);
  S((t) => { const [x, y] = tail(t); return [x + 2, y + 1]; }, 3, 2, 'd', 50);
  const tt = tail(1);
  E(tt[0], tt[1] - 4, form === 3 ? 10 : 8, form === 3 ? 10 : 8, 'p'); E(tt[0] - 2, tt[1] - 6, form === 3 ? 6 : 5, form === 3 ? 6 : 5, 'P'); E(tt[0] - 3, tt[1] - 8, 2, 2, 'W');
  if (form === 3) { const t2 = tail(0.62); E(t2[0] + 8, t2[1] - 2, 4, 4, 'V'); }
  // ---- patas ----
  if (form === 3) {
    for (const s of [-1, 1]) {
      S((t) => [cx + s * (20 + 4 * t), 90 + 14 * t], 8, 7, 'a', 30); S((t) => [cx + s * (24 + 6 * t), 104 + 16 * t], 7, 6.4, 'a', 30);
      E(cx + s * 31, 126, 11, 5, 'g'); for (const d of [-5, 0, 5]) P([[cx + s * 31 + d - 1.4, 128], [cx + s * 31 + d + 1.4, 128], [cx + s * 31 + d * 1.2, 136]], 'W');
    }
  }
  // ---- cuerpo ----
  E(cx, 88, form === 3 ? 25 : 21, 30, 'a'); E(cx - 8, 72, 9, 14, 'c');
  // sombras del cuerpo como volutas de humo (no manchas planas)
  for (const [dx, y, len, sw, ph, r] of [[8, 118, 40, 5, 0.3, 6], [-6, 120, 34, 5, 1.8, 5], [14, 110, 26, 4, 2.6, 4]]) wisp(cx + dx, y, len, sw, ph, r, 'd', 'm');
  E(cx + 10, 108, 8, 6, 'd'); E(cx - 2, 100, 5, 7, 'm');
  if (form === 2) for (const s of [-1, 1]) { S((t) => [cx + s * 11, 104 + 18 * t], 7, 6, 'a', 30); E(cx + s * 11, 124, 9, 4.2, 'g'); for (const d of [-3, 0, 3]) L(cx + s * 11 + d, 126, cx + s * 11 + d, 128, 'O', 1); }
  // ---- cabeza ----
  for (const s of [-1, 1]) {
    P([[cx + s * 26, 42], [cx + s * 25, form === 3 ? -6 : 0], [cx + s * 8, 28]], 'a'); P([[cx + s * 22, 38], [cx + s * 22, form === 3 ? 2 : 6], [cx + s * 11, 30]], 'd');
    P([[cx + s * 20, 28], [cx + s * 22, form === 3 ? 6 : 10], [cx + s * 14, 28]], 'V');
  }
  E(cx, 50, 28, 21, 'a'); E(cx - 8, 38, 14, 6, 'c'); E(cx + 6, 66, 18, 6, 'd');
  // ojos
  for (const s of [-1, 1]) {
    if (form === 3) {
      P([[cx + s * 3, 50], [cx + s * 13, 44], [cx + s * 20, 49], [cx + s * 17, 57], [cx + s * 6, 56]], 'P'); P([[cx + s * 4, 52], [cx + s * 14, 47], [cx + s * 18, 52], [cx + s * 16, 56], [cx + s * 6, 55]], 'p');
      R(cx + s * 12 - 0.7, 46, cx + s * 12 + 0.7, 57, 'k'); put(g, X(cx + s * 9), Y(48), 'W');
      L(cx + s * 24, 38, cx + s * 3, 48, 'q', 3);
    } else {
      E(cx + s * 11, 51, 8.4, 9.4, 'P'); E(cx + s * 11, 54, 7.4, 6, 'p'); R(cx + s * 11 - 0.7, 43, cx + s * 11 + 0.7, 59, 'k'); put(g, X(cx + s * 11 - 3), Y(47), 'W');
    }
  }
  E(cx, 61, 2.6, 1.8, 'r');
  if (form === 3) {
    P([[cx - 10, 64], [cx + 10, 64], [cx + 8, 72], [cx - 8, 72]], 'D');
    for (const x of [-7, -2, 3, 8]) P([[cx + x - 1.5, 64], [cx + x + 1.5, 64], [cx + x + 0.4, 70]], 'W');
    for (const x of [-5, 0, 5]) P([[cx + x - 1.4, 72], [cx + x + 1.4, 72], [cx + x, 67]], 'W');
  } else { L(cx - 5, 65, cx, 67, 'D', 1); L(cx + 5, 65, cx, 67, 'D', 1); }
  // bigotes de sombra
  for (const s of [-1, 1]) for (const dy of [0, 4]) L(cx + s * 22, 58 + dy, cx + s * 38, 56 + dy * 1.4, 'g', 1);
  // chispas moradas
  for (const [x, y] of [[8, 70], [112, 80], [20, 118], [100, 122], [28, 40]]) if (form === 3 || y < 110) { put(g, X(x), Y(y), 'P'); put(g, X(x) + 1, Y(y), 'V'); }
  outline(g, 'O');
  return trimG(g, MAP);
}

shot([
  { label: '1ª forma', sub: 'la actual', sprite: trim(SPRITE_DATA.umbra) },
  { label: '2ª forma', sub: 'más grande y de pie, con humo de sombra y orbe en la cola', sprite: cat(2) },
  { label: '3ª forma', sub: 'pantera de sombras en ataque, colmillos y garras', sprite: cat(3) },
], 'umbra-formas', 4, 'Umbra · línea evolutiva', 1500, 800);
