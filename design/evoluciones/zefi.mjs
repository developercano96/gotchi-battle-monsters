import { SPRITE_DATA } from 'file:///D:/Dev/gotchi-battle-monsters/src/sprites/data.js';
import { trim } from './render.mjs';
import { toColors, crop, scale, toChars } from './resample.mjs';
import { grid, put, ellipse, poly, rect, line, stroke, outline, trimG, shot } from './lib.mjs';

const MAP1 = {
  O: '#191b2d', a: '#e4d4f8', b: '#d0bcf0', c: '#b5a2cc', d: '#9a86b8', k: '#101b29', w: '#ffffff', p: '#f6b8d0',
  x: '#c8fdfd', y: '#abeffd', z: '#81cddd',
};
const MAP3 = {
  O: '#120e20', D: '#4d3a78', d: '#3a2a5c', H: '#7f67ac', h: '#a58bd0', k: '#0c0914', w: '#f4f0e4', x: '#d6ccb4', r: '#ff4a6a', R: '#ffb0c0',
  m: '#35687c', n: '#244a5c', v: '#58a3b9', V: '#8fd4e6', t: '#c49aa8', T: '#9a7482', c: '#d8c6ef', P: '#c46a8a',
};

function rotEllipse(g, cx, cy, a, b, ang, c) {
  const ca = Math.cos(ang), sa = Math.sin(ang), R = Math.max(a, b) + 1;
  for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
    const dx = x + 0.5 - cx, dy = y + 0.5 - cy, u = dx * ca + dy * sa, v = -dx * sa + dy * ca;
    if ((u / a) ** 2 + (v / b) ** 2 <= 1) put(g, x, y, c);
  }
}
function claw(g, x, y, dx, dy, len, w = 1.4) {
  const n = Math.hypot(dx, dy); dx /= n; dy /= n;
  poly(g, [[x - dy * w, y + dx * w], [x + dy * w, y - dx * w], [x + dx * len, y + dy * len]], 'w');
  poly(g, [[x, y], [x + dy * w, y - dx * w], [x + dx * len, y + dy * len]], 'x');
}

// ---------- 1ª: gusanito lila con alitas diminutas ----------
function z1() {
  const g = grid(76, 52);
  const segs = [[9, 38, 5.4], [17, 34, 6], [26, 31, 6.6], [35, 31, 7], [44, 34, 7.2]];
  // alitas pequeñitas en el lomo
  for (const [x, y, a] of [[27, 24, -0.5], [37, 23, 0.5]]) { rotEllipse(g, x, y, 7.6, 3, a, 'y'); rotEllipse(g, x, y - 0.4, 6, 1.6, a, 'x'); }
  // segmentos
  segs.forEach(([x, y, r], i) => {
    ellipse(g, x, y, r, r, i % 2 ? 'b' : 'a'); ellipse(g, x - 1, y - r * 0.35, r * 0.65, r * 0.5, 'a'); ellipse(g, x + 1, y + r * 0.55, r * 0.8, r * 0.35, 'c');
    rect(g, Math.round(x - 1), Math.round(y + r - 1), Math.round(x), Math.round(y + r + 2), 'd');
  });
  // cabeza
  ellipse(g, 56, 33, 9, 8.4, 'a'); ellipse(g, 54, 29, 6, 4.4, 'w'); ellipse(g, 58, 38, 7, 3.4, 'c');
  for (const x of [52, 60]) { ellipse(g, x, 32, 2.2, 2.8, 'k'); put(g, x - 1, 30.6, 'w'); }
  ellipse(g, 56.5, 37, 1.6, 1, 'p');
  // antenitas
  line(g, 52, 26, 49, 18, 'd'); line(g, 60, 26, 64, 18, 'd'); ellipse(g, 49, 17.5, 1.6, 1.6, 'p'); ellipse(g, 64, 17.5, 1.6, 1.6, 'p');
  outline(g, 'O');
  return trimG(g, MAP1);
}

// ---------- 3ª: murciélago-rata terrorífico, alas oscuras en X, garras y colmillos ----------
function z3(noOut = false) {
  const g = grid(176, 146), cx = 88;
  // alas en X (cuatro) detrás del cuerpo
  for (const s of [-1, 1]) {
    const sx = cx + s * 12, sy = 62;
    for (const [ang, len, w, mainC, edgeC] of [[-0.62, 84, 13.5, 'm', 'n'], [0.62, 78, 12.5, 'm', 'n']]) {
      const a = s > 0 ? ang : Math.PI - ang;
      const ex = sx + Math.cos(a) * len, ey = sy + Math.sin(a) * len;
      rotEllipse(g, (sx + ex) / 2, (sy + ey) / 2, len / 2, w, a, edgeC);
      rotEllipse(g, (sx + ex) / 2, (sy + ey) / 2, len / 2 - 1.6, w - 2.6, a, mainC);
      rotEllipse(g, (sx + ex) / 2 - s * 2, (sy + ey) / 2 - 3, len / 2 - 8, w * 0.38, a, 'v');
      line(g, Math.round(sx), Math.round(sy), Math.round(ex - Math.cos(a) * 8), Math.round(ey - Math.sin(a) * 8), 'V', 1);
    }
  }
  // cola de rata, larga y fina
  stroke(g, (t) => [cx + 4 + 40 * Math.sin(t * 2.4), 112 + 24 * t - 8 * Math.sin(t * 5)], 2.4, 1, 'T');
  stroke(g, (t) => [cx + 4 + 40 * Math.sin(t * 2.4), 111 + 24 * t - 8 * Math.sin(t * 5)], 1, 0.4, 't');
  // piernas con garras
  for (const s of [-1, 1]) {
    stroke(g, (t) => [cx + s * (9 + 3 * t), 100 + 20 * t], 6.4, 5, 'D');
    ellipse(g, cx + s * 13, 122, 8, 3.4, 'D');
    for (const d of [-5, 0, 5]) claw(g, cx + s * 13 + d, 123, 0.2 * s + d * 0.1, 1, 7, 1.5);
  }
  // torso encorvado
  ellipse(g, cx, 82, 17, 28, 'D'); ellipse(g, cx - 5, 70, 8, 14, 'H'); ellipse(g, cx, 92, 10.5, 17, 'H'); ellipse(g, cx, 94, 8.6, 14, 'h');
  for (let y = 84; y <= 104; y += 5) line(g, cx - 7, y, cx + 7, y, 'H', 1);
  // brazos con garras largas
  for (const s of [-1, 1]) {
    stroke(g, (t) => [cx + s * (14 + 14 * t), 66 + 22 * t], 5, 3.6, 'D');
    ellipse(g, cx + s * 30, 92, 5, 4, 'D');
    for (const d of [-4, 0, 4]) claw(g, cx + s * 30 + d, 94, s * 0.5 + d * 0.15, 1, 11, 1.7);
  }
  // cabeza de rata
  for (const s of [-1, 1]) {
    poly(g, [[cx + s * 15, 36], [cx + s * 24, 4], [cx + s * 6, 26]], 'D'); poly(g, [[cx + s * 14, 33], [cx + s * 21, 10], [cx + s * 8, 27]], 'P');
  }
  ellipse(g, cx, 40, 17, 14.6, 'D'); ellipse(g, cx - 5, 32, 9, 6, 'H');
  ellipse(g, cx, 50, 11, 8.6, 'D'); ellipse(g, cx, 51, 8, 5.6, 'H');
  ellipse(g, cx, 45.6, 3.2, 2.4, 'P'); put(g, cx - 1, 44.6, 'R');
  // ojos asesinos
  for (const s of [-1, 1]) {
    poly(g, [[cx + s * 4, 37], [cx + s * 13, 33], [cx + s * 12, 41], [cx + s * 6, 42]], 'r');
    const xa = s > 0 ? cx + 8 : cx - 9;
    rect(g, xa, 36, xa + 1, 40, 'k'); put(g, s > 0 ? cx + 8 : cx - 8, 36, 'R');
    line(g, cx + s * 15, 30, cx + s * 3, 36, 'd', 3);
  }
  // boca abierta con colmillos enormes
  ellipse(g, cx, 54.4, 8, 3.6, 'k');
  for (const s of [-1, 1]) { poly(g, [[cx + s * 6.4 - 2.4, 51], [cx + s * 6.4 + 2.4, 51], [cx + s * 5.6, 65]], 'w'); poly(g, [[cx + s * 6.4, 51], [cx + s * 6.4 + 2.4, 51], [cx + s * 5.6, 65]], 'x'); }
  for (const x of [-3, 0, 3]) poly(g, [[cx + x - 1.3, 52], [cx + x + 1.3, 52], [cx + x, 57]], 'w');
  for (const x of [-4, -1, 2, 5]) poly(g, [[cx + x - 1.2, 58], [cx + x + 1.2, 58], [cx + x + 0.2, 54.5]], 'w');
  // bigotes
  for (const s of [-1, 1]) for (const dy of [-1, 2, 5]) line(g, cx + s * 9, 47 + dy, cx + s * 26, 46 + dy * 1.6, 'c', 1);
  if (!noOut) outline(g, 'O');
  return trimG(g, MAP3);
}

function pad3(g) { return Array.from({ length: g.length + 6 }, (_, y) => Array.from({ length: g[0].length + 6 }, (_, x) => g[y - 3]?.[x - 3] ?? '.')); }
// 2ª: la actual, un poco más grande (x1.3)
function z2big() {
  const { g, map } = toChars(scale(crop(toColors(SPRITE_DATA.zefi, 60)), 1.3), '#191b2d');
  const G = pad3(g); outline(G, 'O');
  return trimG(G, map);
}
// 3ª: un poco más pequeña (x0.82)
function z3small() {
  const raw = z3(true);
  const col = raw.rows.map((r) => [...r].map((ch) => (ch === '.' ? null : raw.map[ch])));
  const { g, map } = toChars(scale(col, 0.82), '#120e20');
  const G = pad3(g); outline(G, 'O');
  return trimG(G, map);
}
shot([
  { label: '1ª forma', sub: 'gusanito lila con alitas', sprite: z1() },
  { label: '2ª forma', sub: 'la actual, algo más grande', sprite: z2big() },
  { label: '3ª forma', sub: 'oscuro, alas en X, garras y colmillos', sprite: z3small() },
], 'cephii-formas', 4, 'Cephii (Zefí) · línea evolutiva', 1300, 740);
