import { SPRITE_DATA } from 'file:///D:/Dev/gotchi-battle-monsters/src/sprites/data.js';
import { trim } from './render.mjs';
import { grid, put, ellipse, poly, rect, line, stroke, outline, trimG, shot } from './lib.mjs';
import { scale, toColors, crop, toChars, hex2rgb, rgb2hex, lum } from './resample.mjs';

const MAP = {
  O: '#181b2a', d: '#0c183a', D: '#08122e', n: '#2a3c5f', N: '#485877', v: '#5a6c92', u: '#1f2dfb',
  w: '#fdfefe', c: '#f7ecd0', C: '#e8d9b0', o: '#fda031', p: '#d67d13', k: '#0f0f0c',
  G: '#f6b959', g: '#e0a022', h: '#fff0a0', i: '#82dffd', f: '#9aa3b5', F: '#d4d9e4', b: '#6b6f80', e: '#e9c46a',
  a: '#d7f6ff', j: '#4fb4e8', J: '#2f7fc0', S: '#b9c7d8', s: '#7e93b0', T: '#27457a', t: '#3b69ab', U: '#74a9e0', x: '#0b1733', q: '#eef9ff', Q: '#bfe0f5', y: '#c4f0ff', Z: '#e04848',
};
const lerp = (a, b, t) => rgb2hex(hex2rgb(a).map((v, i) => v + (hex2rgb(b)[i] - v) * t));

/** bufanda azul hielo con rayas blancas: banda al cuello + cola colgando */
function scarf(g, cx, y, hw, th, tail = 14, side = 1, wind = 0) {
  ellipse(g, cx, y, hw, th, 'i'); ellipse(g, cx, y - th * 0.35, hw * 0.92, th * 0.45, 'a'); ellipse(g, cx, y + th * 0.55, hw * 0.9, th * 0.4, 'j');
  for (let x = -hw + 3; x <= hw - 3; x += Math.max(5, Math.round(hw / 3))) rect(g, Math.round(cx + x), Math.round(y - th * 0.7), Math.round(cx + x + 1), Math.round(y + th * 0.7), 'w');
  const tx = cx + side * (hw * 0.55), ty = y + th * 0.4;
  poly(g, [[tx - 3.6, ty], [tx + 3.6, ty], [tx + 3.2 + wind, ty + tail], [tx - 3.6 + wind, ty + tail]], 'i');
  poly(g, [[tx + 0.4, ty], [tx + 3.6, ty], [tx + 3.2 + wind, ty + tail], [tx + 0.4 + wind, ty + tail]], 'j');
  for (let k = 3; k < tail - 1; k += 4) rect(g, Math.round(tx - 3 + wind * k / tail), Math.round(ty + k), Math.round(tx + 3 + wind * k / tail), Math.round(ty + k + 1), 'w');
  for (let k = 0; k < 4; k++) put(g, Math.round(tx - 3 + k * 2 + wind), Math.round(ty + tail + 1), 'a');
}
/** cuchilla de hielo (cristal) con facetas */
function blade(g, bx, by, dx, dy, len, w) {
  const n = Math.hypot(dx, dy); dx /= n; dy /= n;
  const nx = -dy, ny = dx, tx = bx + dx * len, ty = by + dy * len;
  poly(g, [[bx + nx * w, by + ny * w], [bx - nx * w, by - ny * w], [bx + dx * len * 0.84 - nx * w * 0.8, by + dy * len * 0.84 - ny * w * 0.8], [tx, ty], [bx + dx * len * 0.84 + nx * w * 0.8, by + dy * len * 0.84 + ny * w * 0.8]], 'j');
  poly(g, [[bx + nx * w, by + ny * w], [bx, by], [bx + dx * len * 0.84, by + dy * len * 0.84], [tx, ty]], 'a');
  poly(g, [[bx - nx * w, by - ny * w], [bx, by], [bx + dx * len * 0.84, by + dy * len * 0.84], [tx, ty]], 'y');
  line(g, Math.round(bx + dx * len * 0.12), Math.round(by + dy * len * 0.12), Math.round(bx + dx * len * 0.8), Math.round(by + dy * len * 0.8), 'w', 1);
  // empuñadura
  ellipse(g, bx - dx * 1.4, by - dy * 1.4, w * 0.9, w * 0.9, 'J');
}

// ---------- 1ª: el actual, solo cambiando los colores a pingüino bebé ----------
function c1() {
  const src = crop(toColors(SPRITE_DATA.copo, 0));
  const out = src.map((row) => row.map((v) => {
    if (!v) return v;
    const [r, gg, b] = hex2rgb(v), L = lum(v);
    if (r > gg + 40 && r > b + 60) return v;                                     // pico y patas naranjas
    if (b > 200 && gg > 190 && r < 170) return v;                                // bufanda azul hielo
    if (L > 235) return v;                                                       // blancos
    if (b > 200 && r < 70) return '#aab2c4';                                     // azules vivos de la mancha -> gris claro del plumón
    if (b >= r && L < 200) return lerp('#4a5163', '#a5adbd', Math.min(1, Math.max(0, (L - 14) / 100)));  // azul marino -> plumón gris
    return v;
  }));
  const { g, map } = toChars(out, '#181b2a');
  const G = Array.from({ length: g.length + 6 }, (_, y) => Array.from({ length: g[0].length + 6 }, (_, x) => g[y - 3]?.[x - 3] ?? '.'));
  outline(G, 'O');
  return trimG(G, map);
}

// ---------- 2ª: pingüino adulto, cuchillas de hielo pequeñas y bufanda ----------
function c2() {
  const g = grid(100, 110), cx = 50;
  for (const s of [-1, 1]) {
    poly(g, [[cx + s * 15, 38], [cx + s * 27, 62], [cx + s * 25, 74], [cx + s * 20, 66], [cx + s * 14, 54]], 'd');
    poly(g, [[cx + s * 18, 42], [cx + s * 25, 62], [cx + s * 22, 66]], 'n');
    line(g, cx + s * 20, 66, cx + s * 25, 74, 'w', 1);
  }
  ellipse(g, cx, 58, 19, 33, 'd'); ellipse(g, cx - 6, 46, 8, 20, 'n'); ellipse(g, cx - 8, 40, 3, 12, 'N');
  ellipse(g, cx + 1, 62, 13, 28, 'w'); ellipse(g, cx + 4, 66, 8, 20, 'F'); ellipse(g, cx - 3, 52, 6, 14, 'c');
  ellipse(g, cx, 30, 12, 10, 'd'); ellipse(g, cx, 21, 11, 12, 'd'); ellipse(g, cx - 4, 14, 5, 5, 'n');
  for (const s of [-1, 1]) { ellipse(g, cx + s * 9, 27, 4, 6, 'G'); ellipse(g, cx + s * 9.4, 25, 1.8, 3, 'h'); }
  poly(g, [[cx - 3.4, 20], [cx + 3.4, 20], [cx + 1.4, 33], [cx - 1.4, 33]], 'o'); poly(g, [[cx - 3, 20], [cx - 1, 20], [cx - 1, 31]], 'G'); line(g, cx, 20, cx, 32, 'p', 1);
  for (const s of [-1, 1]) { ellipse(g, cx + s * 6, 17, 2, 2, 'k'); put(g, cx + s * 6 - 1, 16, 'w'); }
  poly(g, [[cx - 6, 88], [cx + 6, 88], [cx + 3, 96], [cx - 3, 96]], 'd');
  for (const s of [-1, 1]) { ellipse(g, cx + s * 9, 92, 8, 3.2, 'o'); ellipse(g, cx + s * 9, 91, 6, 1.4, 'G'); for (const t of [-3, 0, 3]) line(g, cx + s * 9 + t, 91, cx + s * 9 + t + s * 1, 95, 'p', 1); }
  // cuchillas de hielo pequeñas en las puntas de las aletas
  for (const s of [-1, 1]) blade(g, cx + s * 25, 74, s * 0.55, 1, 16, 3.2);
  // bufanda
  scarf(g, cx, 37, 15, 4.4, 20, 1, 2);
  outline(g, 'O');
  return trimG(g, MAP);
}

// ---------- 3ª: pingüino real de hielo, en ataque, con grandes cuchillas ----------
function c3() {
  const g = grid(190, 170), cx = 95;
  // grandes cuchillas detrás de las aletas
  for (const s of [-1, 1]) blade(g, cx + s * 38, 104, s * 0.36, -1, 62, 7.4);
  // aletas bajadas y pegadas al cuerpo, empuñando cada espada con el extremo
  for (const s of [-1, 1]) {
    poly(g, [[cx + s * 14, 62], [cx + s * 30, 76], [cx + s * 42, 100], [cx + s * 38, 110], [cx + s * 26, 98], [cx + s * 16, 82]], 'x');
    poly(g, [[cx + s * 16, 66], [cx + s * 30, 78], [cx + s * 37, 100], [cx + s * 26, 92], [cx + s * 18, 80]], 'T');
    poly(g, [[cx + s * 22, 74], [cx + s * 33, 88], [cx + s * 29, 94]], 't');
    for (let i = 0; i < 4; i++) { const t = i / 3, x = cx + s * (24 + 12 * t), y = 82 + 18 * t; poly(g, [[x - s * 2, y + 3], [x + s * 3, y + 5], [x, y + 9]], 'S'); }
    ellipse(g, cx + s * 38, 106, 5.4, 5.4, 'x'); ellipse(g, cx + s * 37.6, 105.6, 3.6, 3.6, 's');
    // guarda de la espada
    line(g, Math.round(cx + s * 38 - 7), 102, Math.round(cx + s * 38 + 7), 99, 'S', 2);
  }
  // patas separadas, flexionadas, con garras
  for (const s of [-1, 1]) {
    stroke(g, (t) => [cx + s * (10 + 12 * t), 128 + 14 * t], 7, 5.6, 'x', 30);
    ellipse(g, cx + s * 24, 150, 11, 4, 'o'); ellipse(g, cx + s * 24, 149, 8, 1.8, 'G');
    for (const t of [-5, 0, 5]) poly(g, [[cx + s * 24 + t - 1.4, 151], [cx + s * 24 + t + 1.4, 151], [cx + s * 24 + t + s * 1.6, 157]], 'w');
  }
  // cuerpo: torso inclinado hacia delante (algo más ancho abajo)
  ellipse(g, cx, 106, 25, 40, 'x'); ellipse(g, cx - 8, 92, 9, 24, 'T'); ellipse(g, cx - 11, 82, 3.4, 12, 'U');
  poly(g, [[cx - 8, 140], [cx + 8, 140], [cx + 5, 152], [cx - 5, 152]], 'x');
  // pechera blanca azulada con rayas de plata
  ellipse(g, cx + 1, 112, 16, 31, 'q'); ellipse(g, cx + 5, 120, 10, 21, 'Q'); ellipse(g, cx - 4, 98, 6, 14, 'w');
  for (let y = 90; y < 138; y += 5) line(g, cx - 12, y, cx + 12, y + 1, 'S', 1);
  // cabeza algo adelantada y baja
  ellipse(g, cx, 66, 13, 10, 'x'); ellipse(g, cx, 42, 17, 22, 'x'); ellipse(g, cx - 6, 30, 7, 7, 'T');
  // parches de oreja plateados
  for (const s of [-1, 1]) { ellipse(g, cx + s * 13, 48, 4, 8, 'S'); ellipse(g, cx + s * 13.4, 45, 1.6, 4, 'q'); }
  ellipse(g, cx, 61, 9, 5, 'Q');
  // pico fuerte, ligeramente abierto
  poly(g, [[cx - 5, 44], [cx + 5, 44], [cx + 2, 64], [cx - 2, 64]], 'o'); poly(g, [[cx - 4.4, 44], [cx - 1.4, 44], [cx - 1.4, 58]], 'G'); line(g, cx, 44, cx, 62, 'p', 1);
  line(g, cx - 3, 61, cx + 3, 61, 'k', 1);
  // ojos helados, mirada de ataque
  for (const s of [-1, 1]) { ellipse(g, cx + s * 8, 38, 4.4, 3.6, 'y'); ellipse(g, cx + s * 8, 38, 2.4, 3.2, 'k'); put(g, cx + s * 8 - 1, 36.4, 'w'); line(g, cx + s * 14, 30, cx + s * 3, 36, 'k', 2); }
  // corona de cristales de hielo
  rect(g, cx - 12, 22, cx + 12, 26, 'S'); rect(g, cx - 12, 26, cx + 12, 27, 's');
  for (const [dx, h] of [[-11, 12], [-6, 20], [0, 28], [6, 20], [11, 12]]) { poly(g, [[cx + dx - 3.4, 22], [cx + dx + 3.4, 22], [cx + dx, 22 - h]], 'a'); poly(g, [[cx + dx, 22], [cx + dx + 3.4, 22], [cx + dx, 22 - h]], 'j'); }
  put(g, cx, 24, 'Z'); put(g, cx - 5, 24, 'j'); put(g, cx + 5, 24, 'j');
  // bufanda ondeando hacia atrás
  scarf(g, cx, 66, 20, 5.4, 34, -1, -4);
  poly(g, [[cx + 14, 64], [cx + 34, 58], [cx + 40, 66], [cx + 24, 72]], 'i'); poly(g, [[cx + 18, 66], [cx + 34, 62], [cx + 36, 66], [cx + 22, 70]], 'a');
  for (const x of [22, 28, 34]) line(g, cx + x, 61 - (x - 22) * 0.3, cx + x - 1, 69 - (x - 22) * 0.2, 'w', 1);
  outline(g, 'O');
  return trimG(g, MAP);
}

function shrink(raw, f) {
  const col = raw.rows.map((r) => [...r].map((ch) => (ch === '.' || ch === 'O' ? null : raw.map[ch])));
  const { g, map } = toChars(scale(col, f), '#181b2a');
  const G = Array.from({ length: g.length + 6 }, (_, y) => Array.from({ length: g[0].length + 6 }, (_, x) => g[y - 3]?.[x - 3] ?? '.'));
  outline(G, 'O');
  return trimG(G, map);
}
shot([
  { label: '1ª forma', sub: 'el actual con colores de pingüino bebé', sprite: c1() },
  { label: '2ª forma', sub: 'pingüino adulto, cuchillas de hielo pequeñas y bufanda', sprite: c2() },
  { label: '3ª forma', sub: 'pingüino real de hielo, en ataque, grandes cuchillas', sprite: shrink(c3(), 0.72) },
], 'copo-formas', 4, 'Copo · línea evolutiva', 1700, 820);
