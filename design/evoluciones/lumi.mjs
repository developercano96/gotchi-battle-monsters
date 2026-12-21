import { SPRITE_DATA } from 'file:///D:/Dev/gotchi-battle-monsters/src/sprites/data.js';
import { trim } from './render.mjs';
import { resize } from './resize.mjs';
import { grid, put, ellipse, poly, rect, line, stroke, outline, trimG, shot } from './lib.mjs';

const MAP = {
  O: '#1b1b24', d: '#494a3c', D: '#272316', h: '#67685a', w: '#f5fdfe', W: '#d9f0fd', V: '#b7cddc', y: '#f9e367', Y: '#fee359', z: '#fefe78', c: '#fefbd0', g: '#c5a01e', G: '#dbc036',
  k: '#191718', r: '#ff8a3a', s: '#8fb0c9', a: '#fff7c2',
};

/** elipse rotada como polígono */
function rotE(g, cx, cy, a, b, ang, c) {
  const pts = [];
  for (let i = 0; i < 28; i++) { const t = (i / 28) * Math.PI * 2, px = Math.cos(t) * a, py = Math.sin(t) * b; pts.push([cx + px * Math.cos(ang) - py * Math.sin(ang), cy + px * Math.sin(ang) + py * Math.cos(ang)]); }
  poly(g, pts, c);
}

// ---------- 1ª: gusano luciérnaga de perfil, con la cola brillante ----------
function worm() {
  const g = grid(150, 110);
  const seg = (i) => [108 - 17 * i, 74 - 8 * Math.sin((i / 5) * Math.PI * 0.9) + 3 * i * 0.2];
  // cuerpo segmentado (de atrás hacia delante para que las de delante queden encima)
  for (let i = 5; i >= 0; i--) {
    const [x, y] = seg(i), r = i === 0 ? 14 : 15 - i * 0.2, glow = i >= 3;
    ellipse(g, x, y, r, r - 1, glow ? 'g' : 'D'); ellipse(g, x, y, r - 1.4, r - 2.4, glow ? 'Y' : 'd');
    ellipse(g, x - 3, y - 4, r * 0.5, r * 0.36, glow ? 'z' : 'h');
    if (glow) ellipse(g, x, y + 2, r * 0.5, r * 0.5, i === 5 ? 'a' : 'c');
  }
  // patitas
  for (let i = 1; i < 5; i++) { const [x, y] = seg(i); for (const d of [-4, 3]) rect(g, Math.round(x + d), Math.round(y + 12), Math.round(x + d + 1), Math.round(y + 16), 'D'); }
  // alitas diminutas en el lomo
  for (const [x, y, a] of [[seg(2)[0] - 2, seg(2)[1] - 13, -0.7], [seg(2)[0] + 6, seg(2)[1] - 13, -0.3]]) { rotE(g, x, y - 6, 9, 4.4, a, 'W'); rotE(g, x - 1, y - 7, 6, 2, a, 'V'); }
  // cabeza
  const [hx, hy] = seg(0);
  ellipse(g, hx + 4, hy - 2, 13, 12, 'D'); ellipse(g, hx + 2, hy - 6, 8, 5, 'h');
  for (const [dx, dy] of [[1, -3], [9, -2]]) { ellipse(g, hx + dx + 2, hy + dy, 3.6, 4.6, 'w'); rect(g, Math.round(hx + dx + 2), Math.round(hy + dy - 1), Math.round(hx + dx + 3), Math.round(hy + dy + 2), 'k'); }
  // antenas con bolita brillante
  for (const [x0, a] of [[hx - 2, -2.2], [hx + 8, -1.1]]) { const x1 = x0 + Math.cos(a) * 14, y1 = hy - 12 + Math.sin(a) * 14; line(g, Math.round(x0), Math.round(hy - 12), Math.round(x1), Math.round(y1), 'D', 2); ellipse(g, x1, y1, 2.6, 2.6, 'Y'); }
  // destellos
  for (const [x, y] of [[20, 38], [136, 30], [16, 96]]) { put(g, x, y, 'z'); put(g, x - 1, y, 'Y'); put(g, x + 1, y, 'Y'); put(g, x, y - 1, 'Y'); put(g, x, y + 1, 'Y'); }
  outline(g, 'O');
  return trimG(g, MAP);
}

// ---------- 3ª: luciérnaga imperial, alas en X, abdomen solar con rayos ----------
function emperor() {
  const k = 0.8;
  const g = grid(Math.round(190 * k) + 40, Math.round(190 * k) + 40);
  const ox = 20, oy = 20;
  const X = (x) => ox + x * k, Y = (y) => oy + y * k;
  const E = (x, y, rx, ry, c) => ellipse(g, X(x), Y(y), rx * k, ry * k, c);
  const P = (pts, c) => poly(g, pts.map(([x, y]) => [X(x), Y(y)]), c);
  const L = (x0, y0, x1, y1, c, t = 1) => line(g, Math.round(X(x0)), Math.round(Y(y0)), Math.round(X(x1)), Math.round(Y(y1)), c, Math.max(1, Math.round(t * k)));
  const RE = (x, y, a, b, ang, c) => rotE(g, X(x), Y(y), a * k, b * k, ang, c);
  const cx = 95;
  // rayos de luz detrás del abdomen
  for (let i = 0; i < 14; i++) { const a = Math.PI * (0.12 + 0.76 * (i / 13)), r0 = 30, r1 = 58 + (i % 2) * 14; P([[cx + Math.cos(a - 0.07) * r0, 132 + Math.sin(a - 0.07) * r0], [cx + Math.cos(a + 0.07) * r0, 132 + Math.sin(a + 0.07) * r0], [cx + Math.cos(a) * r1, 132 + Math.sin(a) * r1]], i % 2 ? 'Y' : 'c'); }
  // alas en X (cuatro): grandes arriba, algo menores abajo
  for (const s of [-1, 1]) {
    for (const [ang, len, w, edge, main] of [[-0.62, 84, 17, 'g', 'W'], [0.5, 66, 14, 'g', 'W']]) {
      const a = s > 0 ? ang : Math.PI - ang, sx = cx + s * 14, sy = 74, ex = sx + Math.cos(a) * len, ey = sy + Math.sin(a) * len;
      RE((sx + ex) / 2, (sy + ey) / 2, len / 2, w, a, edge); RE((sx + ex) / 2, (sy + ey) / 2, len / 2 - 1.8, w - 2.8, a, main);
      RE((sx + ex) / 2 - s * 2, (sy + ey) / 2 - 3, len / 2 - 10, w * 0.36, a, 'w');
      L(sx, sy, ex - Math.cos(a) * 8, ey - Math.sin(a) * 8, 'V', 1);
      L(sx + Math.cos(a) * 16, sy + Math.sin(a) * 16 - 4, sx + Math.cos(a) * 50 + Math.cos(a + 1.4) * 8, sy + Math.sin(a) * 50 - 5, 'V', 1);
    }
  }
  // patas finas articuladas
  for (const s of [-1, 1]) for (const [dy, dx, ex] of [[82, 22, 40], [90, 20, 34], [98, 16, 26]]) { L(cx + s * 10, dy, cx + s * dx, dy + 8, 'D', 2); L(cx + s * dx, dy + 8, cx + s * ex, dy + 26, 'D', 2); P([[cx + s * ex - 1.4, dy + 26], [cx + s * ex + 1.4, dy + 26], [cx + s * (ex + 3), dy + 31]], 'D'); }
  // abdomen solar
  E(cx, 134, 27, 38, 'g'); E(cx, 134, 25.4, 36.4, 'Y'); E(cx - 7, 120, 12, 18, 'z'); E(cx, 138, 15, 21, 'c'); E(cx, 140, 8.6, 12.6, 'a'); E(cx - 2, 134, 3, 4, 'w');
  for (const y of [112, 124, 150, 160]) L(cx - 24 + Math.abs(y - 136) * 0.2, y, cx + 24 - Math.abs(y - 136) * 0.2, y, 'g', 2);
  // tórax acorazado con placas doradas
  E(cx, 82, 19, 17, 'D'); E(cx - 5, 76, 11, 8, 'h'); P([[cx - 14, 76], [cx + 14, 76], [cx + 8, 94], [cx - 8, 94]], 'd'); L(cx, 74, cx, 94, 'g', 2);
  for (const s of [-1, 1]) { E(cx + s * 18, 70, 8, 6, 'D'); E(cx + s * 18, 69, 6, 3.6, 'G'); }
  // cabeza con cuerno, mandíbulas y ojos furiosos
  E(cx, 50, 17, 15, 'D'); E(cx - 4, 44, 9, 5, 'h');
  P([[cx - 5, 40], [cx + 5, 40], [cx, 14]], 'g'); P([[cx - 3, 40], [cx + 3, 40], [cx + 0.6, 20]], 'Y');
  for (const s of [-1, 1]) {
    P([[cx + s * 6, 60], [cx + s * 14, 58], [cx + s * 10, 74], [cx + s * 3, 72]], 'D'); P([[cx + s * 11, 62], [cx + s * 16, 80], [cx + s * 6, 72]], 'g');
    P([[cx + s * 3, 49], [cx + s * 15, 44], [cx + s * 15, 54], [cx + s * 6, 56]], 'w'); P([[cx + s * 8, 47], [cx + s * 15, 45], [cx + s * 15, 51], [cx + s * 9, 52]], 'z'); L(cx + s * 10, 46, cx + s * 11, 54, 'k', 2);
    L(cx + s * 19, 38, cx + s * 4, 47, 'k', 3);
    // antenas largas con bulbo luminoso
    const ax = cx + s * 40, ay = 8; L(cx + s * 8, 38, cx + s * 26, 18, 'D', 2); L(cx + s * 26, 18, ax, ay, 'D', 2); E(ax, ay, 4, 4, 'g'); E(ax, ay, 3, 3, 'Y'); E(ax - 1, ay - 1, 1.2, 1.2, 'w');
  }
  // destellos
  for (const [x, y] of [[20, 70], [172, 80], [28, 150], [164, 148], [95, 4]]) { E(x, y, 1.4, 4, 'Y'); E(x, y, 4, 1.4, 'Y'); E(x, y, 1, 1, 'w'); }
  outline(g, 'O');
  return trimG(g, MAP);
}

shot([
  { label: '1ª forma', sub: 'gusano luciérnaga con la cola brillante', sprite: resize(worm(), 0.65) },
  { label: '2ª forma', sub: 'la actual, más grande', sprite: resize(trim(SPRITE_DATA.lumi), 1.5) },
  { label: '3ª forma', sub: 'luciérnaga imperial: alas en X, abdomen solar con rayos, cuerno y mandíbulas', sprite: resize(emperor(), 0.82) },
], 'lumi-formas', 4, 'Lumi · línea evolutiva', 1500, 1000);
