import { SPRITE_DATA } from 'file:///D:/Dev/gotchi-battle-monsters/src/sprites/data.js';
import { trim } from './render.mjs';
import { grid, put, ellipse, poly, rect, line, stroke, outline, trimG, shot } from './lib.mjs';
import { toColors, crop, toChars, hex2rgb } from './resample.mjs';

const MAP = {
  O: '#161d2a', a: '#c1f1fc', b: '#96dff7', c: '#7fe2fd', d: '#e9fbff',
  h: '#8a6a5b', H: '#a6887a', j: '#664737', k: '#150e0b',
  p: '#fdbfbd', q: '#f0a0a0', n: '#f86c7b', s: '#f7d7c0', t: '#d9b9a0', u: '#b59780', w: '#fbfbfa', x: '#2a272d',
};
function padG(g, l, t, r, b) {
  const o = grid(g[0].length + l + r, g.length + t + b);
  g.forEach((row, y) => row.forEach((v, x) => (o[y + t][x + l] = v)));
  return o;
}
function crystal(g, bx, by, dx, dy, len, w) {
  const n = Math.hypot(dx, dy); dx /= n; dy /= n;
  const nx = -dy, ny = dx, tx = bx + dx * len, ty = by + dy * len;
  poly(g, [[bx + nx * w, by + ny * w], [bx - nx * w, by - ny * w], [tx, ty]], 'b');
  poly(g, [[bx + nx * w, by + ny * w], [bx, by], [tx, ty]], 'a');
  poly(g, [[bx - nx * w, by - ny * w], [bx, by], [tx, ty]], 'c');
  line(g, Math.round(bx + dx * len * 0.2), Math.round(by + dy * len * 0.2), Math.round(bx + dx * len * 0.75), Math.round(by + dy * len * 0.75), 'd', 1);
}

// ---------- 1ª: el actual con los pinchos pegados a la cabeza ----------
function c1() {
  const raw = SPRITE_DATA.cuarzi;
  const c = toColors(raw, 60); // sin contorno
  const isBlue = (h) => { const [r, g, b] = hex2rgb(h); return b > r + 25; };
  const H = c.length, W = c[0].length;
  let yc = -1, yh = 1e9;
  c.forEach((row, y) => { if (row.some((v) => v && isBlue(v))) yc = Math.max(yc, y); });
  yh = c.findIndex((row) => row.filter((v) => v && !isBlue(v)).length >= 8);
  // pixel suelto de otro color dentro de los cristales: se elimina
  c.forEach((row, y) => row.forEach((v, x) => { if (v && !isBlue(v) && y < yh) c[y][x] = null; }));
  const gap = yh - yc;
  const shift = gap + 3; // los cristales se hunden 3 filas en la cabeza
  const out = Array.from({ length: H }, () => Array(W).fill(null));
  // primero el cuerpo, luego los cristales desplazados encima
  c.forEach((row, y) => row.forEach((v, x) => { if (v && !isBlue(v)) out[y][x] = v; }));
  c.forEach((row, y) => row.forEach((v, x) => { if (v && isBlue(v) && y + shift < H) out[y + shift][x] = v; }));
  const { g, map } = toChars(out.map((r) => r.slice()), '#161d2a');
  const G = padG(g, 3, 3, 3, 3);
  outline(G, 'O');
  return trimG(G, map);
}

function mole({ W, H, cx, headY, bodyY, bodyRy, bodyRx, legs, armLen, crystals, biped }) {
  const g = grid(W, H);
  const armTop = bodyY - bodyRy * 0.55;
  // cristales traseros (espalda), detrás de todo
  (crystals.back || []).forEach((cr) => crystal(g, ...cr));
  // brazos
  for (const s of [-1, 1]) {
    const sx = cx + s * (bodyRx - 2), sy = armTop;
    const ex = cx + s * (bodyRx + 6), ey = sy + armLen;
    stroke(g, (t) => [sx + (ex - sx) * t, sy + (ey - sy) * t], 7, 6.4, 'h');
    stroke(g, (t) => [sx + (ex - sx) * t - s * 2, sy + (ey - sy) * t], 3, 2.4, 'H');
    // pata grande con garras
    ellipse(g, ex, ey + 2, 9.4, 7.2, 's'); ellipse(g, ex - s * 1.5, ey, 6, 4.4, 's'); ellipse(g, ex, ey + 5, 8, 3, 't');
    for (const d of [-4, 0, 4]) rect(g, ex + d - 1, ey + 8, ex + d, ey + 13, 'w');
    for (const d of [-4, 0, 4]) put(g, ex + d, ey + 13, 'x');
  }
  // piernas / pies
  if (biped) for (const s of [-1, 1]) {
    stroke(g, (t) => [cx + s * (10 + 2 * t), bodyY + bodyRy - 16 + (legs - 3 - (bodyY + bodyRy - 16)) * t], 8.5, 7.5, 'h');
    stroke(g, (t) => [cx + s * (8 + 2 * t), bodyY + bodyRy - 12 + (legs - 8 - (bodyY + bodyRy - 12)) * t], 3.4, 3, 'H');
    ellipse(g, cx + s * 12, legs, 11, 4.6, 's'); ellipse(g, cx + s * 12, legs + 1.5, 10, 3, 't');
    for (const d of [-5, 0, 5]) rect(g, cx + s * 12 + d + (s > 0 ? 3 : -3), legs + 1, cx + s * 12 + d + (s > 0 ? 4 : -2), legs + 4, 'w');
  }
  // cuerpo
  ellipse(g, cx, bodyY, bodyRx, bodyRy, 'h');
  ellipse(g, cx - 4, bodyY - 5, bodyRx * 0.6, bodyRy * 0.6, 'H');
  ellipse(g, cx, bodyY + 3, bodyRx * 0.62, bodyRy * 0.8, 's'); ellipse(g, cx + 3, bodyY + bodyRy * 0.5, bodyRx * 0.45, bodyRy * 0.4, 't');
  if (!biped) { ellipse(g, cx - 12, legs, 9, 4.2, 's'); ellipse(g, cx + 12, legs, 9, 4.2, 's'); }
  // cristales en brazos y espalda (delante del cuerpo pero detrás de la cabeza)
  (crystals.arms || []).forEach((cr) => crystal(g, ...cr));
  // cabeza
  ellipse(g, cx, headY, 20, 16.5, 'h'); ellipse(g, cx - 5, headY - 5, 12, 8, 'H');
  // pinchos de la cabeza, pegados
  (crystals.head || []).forEach((cr) => crystal(g, ...cr));
  for (const s of [-1, 1]) { rect(g, cx + s * 9 - 2, headY - 3, cx + s * 9 + 1, headY, 'k'); }
  ellipse(g, cx, headY + 8, 9, 7, 'p'); ellipse(g, cx, headY + 10, 8, 4.5, 'q'); rect(g, cx - 2, headY + 7, cx + 1, headY + 9, 'n');
  outline(g, 'O');
  return trimG(g, MAP);
}

// 2ª: más alargado, pinchos en cabeza y brazos
const c2 = mole({
  W: 96, H: 118, cx: 48, headY: 42, bodyY: 78, bodyRy: 26, bodyRx: 19, legs: 108, armLen: 24, biped: false,
  crystals: {
    head: [[48, 31, 0, -1, 26, 6], [37, 33, -0.8, -1, 20, 5], [59, 33, 0.8, -1, 20, 5]],
    arms: [[24, 66, -1, -0.5, 14, 4], [22, 76, -1, -0.2, 14, 4], [72, 66, 1, -0.5, 14, 4], [74, 76, 1, -0.2, 14, 4]],
  },
});
// 3ª: de perfil, encorvado y listo para atacar: brazos con garras por delante, cabeza baja, cristales en la espalda
const _E = ellipse, _P = poly, _R = rect, _L = line, _S = stroke, _C = crystal;
function c3Attack() {
  const g = grid(170, 150);
  let ox = 0, oy = 0;
  const ellipse = (g_, x, y, ...r) => _E(g_, x + ox, y + oy, ...r);
  const poly = (g_, pts, c) => _P(g_, pts.map(([x, y]) => [x + ox, y + oy]), c);
  const rect = (g_, x0, y0, x1, y1, c) => _R(g_, x0 + ox, y0 + oy, x1 + ox, y1 + oy, c);
  const line = (g_, x0, y0, x1, y1, c, t) => _L(g_, x0 + ox, y0 + oy, x1 + ox, y1 + oy, c, t);
  const stroke = (g_, fn, ...r) => _S(g_, (t) => { const [x, y] = fn(t); return [x + ox, y + oy]; }, ...r);
  const crystal = (g_, x, y, ...r) => _C(g_, x + ox, y + oy, ...r);
  const hip = [44, 100], sh = [80, 60];
  const spine = (t) => [hip[0] + (sh[0] - hip[0]) * t, hip[1] + (sh[1] - hip[1]) * t];
  // cristales del lomo, hacia atrás y arriba (detrás de todo)
  for (const [t, len, w] of [[0.08, 34, 7], [0.22, 38, 7.4], [0.38, 40, 7.6], [0.54, 38, 7.2], [0.7, 32, 6.6], [0.86, 26, 6]]) {
    const [x, y] = spine(t); crystal(g, x, y - 10, -0.55 - t * 0.5, -1, len, w);
  }
  // pata trasera lejana
  oy = 20;
  stroke(g, (t) => [62 + 4 * t, 84 + 22 * t], 9, 8, 'j'); ellipse(g, 68, 110, 11, 4.4, 'u');
  // brazo lejano levantado hacia delante
  ox = -12; oy = -6;
  stroke(g, (t) => [92 + 20 * t, 66 - 6 * t], 7, 6, 'j'); ellipse(g, 118, 58, 9, 7, 'u');
  for (const d of [-5, 0, 5]) poly(g, [[122, 56 + d], [136, 55 + d * 1.4], [122, 59 + d]], 'w');
  // tronco inclinado y barriga
  ox = 0; oy = 0;
  stroke(g, spine, 25, 22, 'h', 60);
  stroke(g, (t) => { const [x, y] = spine(t); return [x - 2, y - 8]; }, 12, 10, 'H', 60);
  stroke(g, (t) => { const [x, y] = spine(0.15 + 0.7 * t); return [x + 8, y + 10]; }, 15, 12, 's', 40);
  stroke(g, (t) => { const [x, y] = spine(0.2 + 0.5 * t); return [x + 11, y + 14]; }, 8, 6, 't', 40);
  // pata trasera cercana: muslo y pie plano con garras
  oy = 20;
  ellipse(g, 44, 88, 17, 19, 'h'); ellipse(g, 41, 83, 10, 11, 'H');
  stroke(g, (t) => [48 - 6 * t, 98 + 8 * t], 10, 8.4, 'h');
  ellipse(g, 46, 112, 16, 5.6, 's'); ellipse(g, 46, 110, 13, 3, 't');
  for (const d of [8, 13, 18]) poly(g, [[46 + d, 111], [49 + d, 113], [49 + d, 117]], 'w');
  // cabeza adelantada, hocico rosa, ojos con ceño
  ox = -12; oy = -6;
  ellipse(g, 106, 56, 21, 18, 'h'); ellipse(g, 100, 49, 12, 9, 'H');
  for (const [x, y] of [[98, 40], [112, 38]]) { crystal(g, x, y, (x - 104) * 0.08 - 0.3, -1, 28, 6.2); }
  crystal(g, 92, 42, -0.9, -1, 22, 5);
  ellipse(g, 124, 64, 11, 9, 'p'); ellipse(g, 125, 66, 9, 6, 'q'); rect(g, 129, 61, 132, 64, 'n');
  rect(g, 112, 51, 116, 55, 'k'); line(g, 106, 46, 120, 52, 'j', 3);
  rect(g, 98, 54, 100, 57, 'k');
  // brazo cercano: zarpa grande por delante con garras largas
  stroke(g, (t) => [92 + 26 * t, 68 + 8 * t], 9, 8, 'h'); stroke(g, (t) => [92 + 26 * t, 65 + 8 * t], 3.6, 3, 'H');
  ellipse(g, 124, 80, 12, 9.6, 's'); ellipse(g, 122, 77.6, 8, 5, 't');
  for (const d of [-6, -2, 2, 6]) poly(g, [[130, 78 + d], [146, 79 + d * 1.5], [130, 81 + d]], 'w');
  crystal(g, 100, 66, 0.9, -0.7, 18, 4.6); crystal(g, 108, 72, 0.9, -0.4, 16, 4.2);
  outline(g, 'O');
  return trimG(g, MAP);
}
const c3 = c3Attack();
shot([
  { label: '1ª forma', sub: 'pinchos pegados a la cabeza', sprite: c1() },
  { label: '2ª forma', sub: 'más alargado, pinchos en cabeza y brazos', sprite: c2 },
  { label: '3ª forma', sub: 'encorvado, en posición de ataque, cristales en el lomo', sprite: c3 },
  { label: 'antes (referencia)', sub: '', sprite: trim(SPRITE_DATA.cuarzi) },
], 'cuarzi-formas', 4, 'Cuarzi · línea evolutiva', 1500, 800);
