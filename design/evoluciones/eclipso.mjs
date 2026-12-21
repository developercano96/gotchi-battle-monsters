import { SPRITE_DATA } from 'file:///D:/Dev/gotchi-battle-monsters/src/sprites/data.js';
import { trim } from './render.mjs';
import { grid, put, ellipse, poly, rect, line, stroke, outline, trimG, shot } from './lib.mjs';

const MAP = {
  O: '#1a1a29', a: '#585f77', b: '#767c94', c: '#343850', d: '#26252c', e: '#a0a4c0', f: '#d0c583', g: '#f3e7a0', h: '#fdfec1', k: '#0f111b',
  i: '#1c1e30', j: '#2c3048', y: '#ffd84a', Y: '#ffb92a', w: '#ffffff', r: '#ffe9a0', t: '#ff9d1a', n: '#0b0c14', p: '#4b3f86', P: '#2b2354',
};

function wolf(form) {
  const k = form === 2 ? 0.68 : 0.95;
  const g = grid(Math.round(170 * k) + 50, Math.round(140 * k) + 50);
  const ox = 24, oy = 24 + 26 * k;
  const X = (x) => ox + x * k, Y = (y) => oy + y * k;
  const E = (x, y, rx, ry, c) => ellipse(g, X(x), Y(y), rx * k, ry * k, c);
  const P = (pts, c) => poly(g, pts.map(([x, y]) => [X(x), Y(y)]), c);
  const L = (x0, y0, x1, y1, c, t = 1) => line(g, Math.round(X(x0)), Math.round(Y(y0)), Math.round(X(x1)), Math.round(Y(y1)), c, Math.max(1, Math.round(t * k)));
  const S = (fn, r0, r1, c, st = 40) => stroke(g, (t) => { const [x, y] = fn(t); return [X(x), Y(y)]; }, r0 * k, r1 * k, c, st);
  const dark = form === 3;
  const body = dark ? 'c' : 'a', hi = dark ? 'a' : 'b', lo = dark ? 'i' : 'c', leg = dark ? 'i' : 'c', snout = dark ? 'b' : 'e';
  const head = form === 3 ? [112, 52] : [108, 42];
  const neckTo = form === 3 ? [100, 56] : [96, 46];
  // ---- eclipse: disco/corona dorada detrás de la cabeza ----
  if (form === 2) { E(head[0] - 2, head[1] - 18, 16, 16, 'g'); E(head[0] - 3, head[1] - 19, 13, 13, 'h'); E(head[0] + 3, head[1] - 16, 9, 9, 'f'); }
  else {
    for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2, r0 = 27, r1 = 36 + (i % 2) * 6; P([[head[0] - 2 + Math.cos(a - 0.12) * r0, head[1] - 4 + Math.sin(a - 0.12) * r0], [head[0] - 2 + Math.cos(a + 0.12) * r0, head[1] - 4 + Math.sin(a + 0.12) * r0], [head[0] - 2 + Math.cos(a) * r1, head[1] - 4 + Math.sin(a) * r1]], 'y'); }
    E(head[0] - 2, head[1] - 4, 28, 28, 'Y'); E(head[0] - 2, head[1] - 4, 26, 26, 'y'); E(head[0] - 2, head[1] - 4, 22, 22, 'P'); E(head[0] - 2, head[1] - 4, 21, 21, 'p');
    E(head[0] - 14, head[1] - 16, 6, 3, 'r');
  }
  // ---- cola ----
  S((t) => [38 - 24 * t, 72 - 16 * t], 13, 10, body, 40); S((t) => [36 - 24 * t, 68 - 16 * t], 6, 4, hi, 40);
  P([[16, 52], [6, 44], [14, 40], [22, 50]], form === 3 ? 'y' : 'g'); E(11, 47, 5, 5, form === 3 ? 'y' : 'h');
  // ---- patas lejanas ----
  for (const x of [54, 90]) { S((t) => [x, 84 + 34 * t], 6, 4.4, 'd', 30); E(x, 120, 6, 2.6, 'd'); }
  // ---- cuerpo ----
  E(68, 74, 36, 21, body); E(58, 64, 22, 7, hi); E(70, 86, 32, 8, lo); E(98, 78, 15, 16, body); E(94, 72, 7, 10, hi);
  // cresta/pelaje del lomo
  if (form === 3) for (let i = 0; i < 8; i++) { const x = 44 + i * 8; P([[x - 3.4, 56 + (i > 3 ? -(i - 3) : 0)], [x + 3.4, 56 + (i > 3 ? -(i - 3) : 0)], [x - 4, 44 + (i % 2) * 4]], 'j'); P([[x - 1, 56], [x + 2, 56], [x - 4, 44 + (i % 2) * 4]], 'y'); }
  // ---- cuello y cabeza ----
  S((t) => [88 + (neckTo[0] - 88) * t, 70 + (neckTo[1] - 70) * t], 13, 9.4, body, 40); S((t) => [86 + (neckTo[0] - 88) * t, 66 + (neckTo[1] - 70) * t], 5, 3, hi, 40);
  E(head[0], head[1], 13, 11, dark ? 'a' : body); E(head[0] - 3, head[1] - 4, 7, 4, hi);
  P([[head[0] + 6, head[1] - 6], [head[0] + 34, head[1] + 2], [head[0] + 34, head[1] + 8], [head[0] + 6, head[1] + 10]], dark ? 'a' : body);
  P([[head[0] + 8, head[1] + 1], [head[0] + 34, head[1] + 4], [head[0] + 34, head[1] + 8], [head[0] + 8, head[1] + 10]], snout);
  E(head[0] + 34, head[1] + 4, 3.4, 3, 'n');
  // orejas
  P([[head[0] - 10, head[1] - 6], [head[0] - 12, head[1] - 26], [head[0], head[1] - 9]], body); P([[head[0] - 9, head[1] - 8], [head[0] - 10, head[1] - 20], [head[0] - 3, head[1] - 9]], lo);
  P([[head[0] + 2, head[1] - 8], [head[0] + 8, head[1] - 27], [head[0] + 13, head[1] - 4]], body); P([[head[0] + 4, head[1] - 9], [head[0] + 8, head[1] - 21], [head[0] + 10, head[1] - 6]], lo);
  // ojo y boca
  if (form === 3) {
    E(head[0] + 6, head[1] - 1, 3.4, 2.8, 'y'); L(head[0] + 6, head[1] - 3, head[0] + 6, head[1] + 1.6, 'n', 1); L(head[0], head[1] - 7, head[0] + 14, head[1] - 1, 'k', 3);
    P([[head[0] + 12, head[1] + 9], [head[0] + 34, head[1] + 8], [head[0] + 30, head[1] + 18], [head[0] + 14, head[1] + 17]], 'n'); E(head[0] + 24, head[1] + 15, 6, 2.2, 't');
    for (const x of [16, 22, 28]) P([[head[0] + x - 1.6, head[1] + 9], [head[0] + x + 1.6, head[1] + 9], [head[0] + x, head[1] + 14.5]], 'w');
    for (const x of [18, 25]) P([[head[0] + x - 1.4, head[1] + 17], [head[0] + x + 1.4, head[1] + 17], [head[0] + x, head[1] + 12.5]], 'w');
  } else {
    E(head[0] + 6, head[1] - 1, 3.2, 3, 'g'); E(head[0] + 6.4, head[1] - 0.6, 1.4, 1.8, 'd'); put(g, X(head[0] + 5), Y(head[1] - 2), 'w');
    L(head[0] + 12, head[1] + 9, head[0] + 28, head[1] + 9, 'd', 1);
  }
  // ---- patas cercanas ----
  const fl = form === 3 ? [[102, 24], [100, 20]] : [[102, 0], [100, 0]];
  S((t) => [52, 84 + 34 * t], 7, 5, leg, 30); S((t) => [fl[0][0] - 0, 84 + 34 * t], 7, 5, leg, 30);
  for (const x of [52, 102]) { E(x, 121, 8, 3.4, 'd'); if (form === 3) for (const d of [-3, 0, 3]) P([[x + 5 + d - 1.2, 121], [x + 5 + d + 1.2, 121], [x + 8 + d, 127]], 'w'); }
  // marcas doradas en el cuerpo
  E(76, 70, 4, 4, form === 3 ? 'y' : 'g'); L(60, 76, 90, 76, form === 3 ? 'Y' : 'f', 1);
  outline(g, 'O');
  return trimG(g, MAP);
}

shot([
  { label: '1ª forma', sub: 'la actual', sprite: trim(SPRITE_DATA.eclipso) },
  { label: '2ª forma', sub: 'lobo más grande, media luna dorada tras las orejas', sprite: wolf(2) },
  { label: '3ª forma', sub: 'lobo eclipse: corona solar tras la cabeza, colmillos y cresta dorada', sprite: wolf(3) },
], 'eclipso-formas', 4, 'Eclipso · línea evolutiva', 1500, 800);
