import { SPRITE_DATA } from 'file:///D:/Dev/gotchi-battle-monsters/src/sprites/data.js';
import { trim } from './render.mjs';
import { grid, put, ellipse, poly, stroke, outline, trimG, shot } from './lib.mjs';

const MAP = {
  O: '#1c1e28', H: '#3e8edf', S: '#1c6bbc', L: '#5cacfc', J: '#9dd8fd', W: '#fbfdfd', N: '#1731ec', K: '#111011',
  B: '#e7f6fd', C: '#c4d1dc', G: '#c4d1dc',
  T: '#9a9aa8', U: '#c0c0cc', V: '#6c6c7a', g: '#bdbdca',
  P: '#8b45d6', Q: '#b987f5', R: '#5a24a0',
};

function burbi({ W, H, cx, hy, rx, ry, tents, r0, spots, spike, bubbles }) {
  const g = grid(W, H);
  // tentáculos grises (los exteriores primero)
  const order = tents.map((t, i) => [Math.abs(i - (tents.length - 1) / 2), t]).sort((a, b) => b[0] - a[0]).map((a) => a[1]);
  for (const t of order) {
    const [bx, by, ex, ey, amp, ph] = t;
    const f = (u) => [bx + (ex - bx) * u + Math.sin(u * Math.PI * 1.4 + ph) * amp * u, by + (ey - by) * u];
    stroke(g, f, r0, r0 * 0.62, 'T');
    stroke(g, (u) => { const [x, y] = f(u); return [x + r0 * 0.45 * (1 - u * 0.4), y]; }, r0 * 0.42, r0 * 0.28, 'V');
    stroke(g, (u) => { const [x, y] = f(u); return [x - r0 * 0.38 * (1 - u * 0.4), y]; }, r0 * 0.3, r0 * 0.2, 'U');
  }
  // cabeza
  ellipse(g, cx, hy, rx, ry, 'S');
  ellipse(g, cx - 1.2, hy - 1.2, rx - 2.6, ry - 2.6, 'H');
  ellipse(g, cx - rx * 0.12, hy - ry * 0.2, rx * 0.72, ry * 0.62, 'L');
  ellipse(g, cx - rx * 0.05, hy - ry * 0.55, rx * 0.5, ry * 0.26, 'J');
  // ojos
  for (const s of [-1, 1]) {
    const ex = cx + s * rx * 0.46, ey = hy + ry * 0.1;
    ellipse(g, ex, ey, rx * 0.31, ry * 0.4, 'N');
    ellipse(g, ex - s * 0.6, ey + 1, rx * 0.27, ry * 0.35, 'W');
    ellipse(g, ex - s * 0.9, ey + 1.6, rx * 0.11, ry * 0.21, 'K');
    put(g, ex - s * 2, ey - 1, 'W');
  }
  // boca
  ellipse(g, cx, hy + ry * 0.66, rx * 0.11, ry * 0.07 + 0.6, 'G');
  // pintitas grises en la cabeza
  if (spots) for (const [dx, dy, r] of spots) ellipse(g, cx + dx * rx / 20, hy + dy * ry / 19, r, r, 'g');
  // pincho morado
  if (spike) {
    const top = hy - ry, b = 6;
    poly(g, [[cx - b, top + 5], [cx + b, top + 5], [cx + 2, top - spike], [cx - 1, top - spike]], 'P');
    poly(g, [[cx - b, top + 5], [cx - 1, top + 5], [cx - 1, top - spike]], 'Q');
    poly(g, [[cx + 2, top + 5], [cx + b, top + 5], [cx + 2, top - spike]], 'R');
    ellipse(g, cx, top + 5, b + 1, 2.2, 'R');
  }
  // burbujas
  for (const [bx, by, r] of bubbles) { ellipse(g, bx, by, r, r, 'C'); ellipse(g, bx - 0.6, by - 0.7, r - 1, r - 1, 'B'); }
  outline(g, 'O');
  return trimG(g, MAP);
}

// 2ª forma: 6 tentáculos grises + pintitas grises en la cabeza
const f2 = burbi({
  W: 80, H: 76, cx: 40, hy: 24, rx: 20, ry: 19, r0: 4.6,
  tents: [[-18, 36, -27, 68, 2, 0.3], [-11, 39, -17, 71, -2, 0.9], [-4, 41, -7, 72, 3, 0.2], [4, 41, 7, 72, -3, 0.2], [11, 39, 17, 71, 2, 0.9], [18, 36, 27, 68, -2, 0.3]]
    .map(([a, b, c, d, e, f]) => [40 + a, b, 40 + c, d, e, f]),
  spots: [[-10, -12, 1.6], [0, -14, 1.2], [9, -12, 1.6], [-14, -5, 1.2], [14, -6, 1.2], [-4, -8, 1], [5, -9, 1.4], [-7, -16, 1], [13, -11, 1]],
  bubbles: [[8, 8, 5], [72, 8, 5], [5, 30, 4.4], [75, 30, 4.4]],
});
// 3ª forma: aún más grande, tentáculos gordos, pincho morado
const f3 = burbi({
  W: 100, H: 108, cx: 50, hy: 46, rx: 25, ry: 23.5, r0: 5.8, spike: 20,
  tents: [[-23, 62, -35, 100, 2, 0.3], [-14, 66, -22, 104, -2, 0.9], [-5, 68, -9, 104, 3, 0.2], [5, 68, 9, 104, -3, 0.2], [14, 66, 22, 104, 2, 0.9], [23, 62, 35, 100, -2, 0.3]]
    .map(([a, b, c, d, e, f]) => [50 + a, b, 50 + c, d, e, f]),
  spots: [[-10, -12, 1.8], [0, -14, 1.4], [9, -12, 1.8], [-14, -5, 1.4], [14, -6, 1.4], [-4, -8, 1.2], [5, -9, 1.6], [-7, -16, 1.2], [13, -11, 1.2], [-16, -11, 1]],
  bubbles: [[10, 24, 6], [90, 24, 6], [6, 52, 5], [94, 52, 5]],
});
const f1 = trim(SPRITE_DATA.burbi);
shot([
  { label: '1ª forma', sub: 'el actual', sprite: f1 },
  { label: '2ª forma', sub: '6 tentáculos grises + pintitas', sprite: f2 },
  { label: '3ª forma', sub: 'más grande, pincho morado', sprite: f3 },
], 'burbi-formas', 4, 'Burbi · línea evolutiva', 1000, 620);
