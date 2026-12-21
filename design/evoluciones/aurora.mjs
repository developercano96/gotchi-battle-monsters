import { SPRITE_DATA } from 'file:///D:/Dev/gotchi-battle-monsters/src/sprites/data.js';
import { grid, put, ellipse, poly, rect, line, stroke, outline, trimG, shot } from './lib.mjs';
import { toColors, crop, scale, toChars } from './resample.mjs';
import { resize } from './resize.mjs';

const MAP = {
  O: '#231830', a: '#f7c3f4', b: '#fc9ad7', c: '#db77b5', d: '#c77fb2', e: '#be8dfc', f: '#9f71fc', h: '#7c4eda', i: '#623f8e', j: '#48177e',
  w: '#ffffff', k: '#231442', n: '#a3f9fb', m: '#72b4cd', t: '#e0c7f3', x: '#8a57b7', s: '#fdeefd', y: '#ffd6f6',
};
const pad = (g, n = 3) => Array.from({ length: g.length + 2 * n }, (_, y) => Array.from({ length: g[0].length + 2 * n }, (_, x) => g[y - n]?.[x - n] ?? '.'));
function spark(g, x, y, r) { line(g, x - r, y, x + r, y, 'y', 1); line(g, x, y - r, x, y + r, 'y', 1); put(g, x, y, 'w'); }

// ---------- 1ª: gusano rosa y morado con manchitas ----------
function worm() {
  const g = grid(150, 90);
  const segs = [[24, 62, 11], [42, 58, 12.5], [62, 54, 13.5], [82, 50, 14], [103, 44, 14.5]];
  for (const [x, y, r] of segs) {
    ellipse(g, x, y + 4, r * 0.8, 4, 'j');
    ellipse(g, x, y, r, r, 'f'); ellipse(g, x + 1, y + 2, r * 0.8, r * 0.78, 'e'); ellipse(g, x - r * 0.25, y - r * 0.35, r * 0.5, r * 0.34, 'a');
    ellipse(g, x + r * 0.1, y - r * 0.15, 3, 3, 'b');
    for (const dx of [-3, 3]) ellipse(g, x + dx, y + r - 1, 2, 3, 'i');
  }
  // cabeza
  const hx = 126, hy = 36;
  ellipse(g, hx, hy, 17, 16, 'h'); ellipse(g, hx + 1, hy + 1, 15.4, 14.4, 'b'); ellipse(g, hx - 4, hy - 6, 8, 5, 'a');
  for (const s of [-1, 1]) { line(g, hx + s * 6, hy - 14, hx + s * 10, hy - 26, 'i', 2); ellipse(g, hx + s * 10, hy - 28, 3.4, 3.4, 'n'); put(g, hx + s * 10 - 1, hy - 29, 'w'); }
  for (const dx of [-6, 6]) { ellipse(g, hx + dx + 3, hy + 2, 5, 5.6, 'w'); ellipse(g, hx + dx + 4, hy + 3, 3, 3.6, 'k'); put(g, hx + dx + 3, hy + 1, 'w'); }
  ellipse(g, hx + 12, hy + 6, 2, 1.4, 'c'); line(g, hx + 6, hy + 10, hx + 12, hy + 10, 'c', 1);
  ellipse(g, hx - 10, hy + 8, 3, 2, 'c');
  spark(g, 18, 26, 3); spark(g, 140, 76, 2); spark(g, 70, 20, 2);
  outline(g, 'O');
  return trimG(g, MAP);
}

// ---------- 2ª: capullo colgando con destellos ----------
function cocoonOld() {
  const g = grid(120, 170), cx = 60;
  // rama / hilo
  rect(g, 6, 6, 114, 14, 'i'); rect(g, 6, 6, 114, 8, 'x');
  for (const x of [20, 46, 84, 100]) { ellipse(g, x, 16, 5, 3, 'f'); }
  line(g, cx, 14, cx, 34, 't', 2); line(g, cx - 1, 14, cx - 1, 34, 's', 1);
  // capullo
  ellipse(g, cx, 100, 33, 62, 'j');
  ellipse(g, cx, 100, 31, 60, 'h'); ellipse(g, cx + 4, 104, 25, 54, 'f'); ellipse(g, cx - 12, 84, 9, 34, 'e');
  // hilos en bandas envolventes
  for (let i = 0; i < 9; i++) {
    const y = 52 + i * 11, w = 31 * Math.sqrt(Math.max(0.05, 1 - ((y - 100) / 62) ** 2));
    for (let x = -w; x < w; x += 1) { const yy = y + (Math.abs(x) / w) ** 2 * 3 + x * 0.12; put(g, Math.round(cx + x), Math.round(yy), i % 2 ? 'a' : 'x'); }
  }
  for (const [x, y] of [[-14, 76], [8, 92], [-6, 118], [16, 136], [-18, 138], [14, 70]]) { put(g, cx + x, y, 'w'); put(g, cx + x, y - 1, 'a'); }
  // seda en la punta inferior
  poly(g, [[cx - 8, 154], [cx + 8, 154], [cx, 168]], 'i'); poly(g, [[cx - 3, 156], [cx + 3, 156], [cx, 166]], 'x');
  // un ojito asomando y un brillo rosa dentro
  ellipse(g, cx, 100, 8, 12, 'k'); ellipse(g, cx, 100, 6.4, 10.4, 'j');
  ellipse(g, cx - 2, 96, 3, 3.4, 'b'); ellipse(g, cx + 3, 105, 2.4, 2.8, 'n'); put(g, cx - 3, 95, 'w');
  spark(g, 14, 64, 4); spark(g, 106, 90, 3); spark(g, 20, 130, 3); spark(g, 102, 40, 2); spark(g, 96, 142, 2);
  outline(g, 'O');
  return trimG(g, MAP);
}

// ---------- 2ª: crisálida de pie (tipo Kakuna), mismo morado, con ojos y bracitos ----------
function cocoon() {
  const g = grid(110, 150), cx = 55;
  ellipse(g, cx, 142, 30, 5, 'k');                                       // sombra en el suelo
  // bracitos laterales
  // cuerpo en huso con punta arriba
  poly(g, [[cx - 12, 30], [cx + 12, 30], [cx, 4]], 'h'); poly(g, [[cx, 30], [cx + 12, 30], [cx, 4]], 'f');
  ellipse(g, cx, 82, 31, 58, 'j'); ellipse(g, cx, 82, 29.4, 56.4, 'h'); ellipse(g, cx + 5, 86, 23, 50, 'f'); ellipse(g, cx - 12, 66, 8, 28, 'e');
  // bracitos pegados al costado del cuerpo (dibujados encima, solapando el borde)
  for (const s of [-1, 1]) { stroke(g, (t) => [cx + s * (21 + 7 * t), 74 + 22 * t], 6.4, 5.4, 'i', 20); ellipse(g, cx + s * 28.4, 96, 5, 5, 'x'); ellipse(g, cx + s * 27.4, 95, 2.4, 2.4, 'e'); }
  // bandas de segmentos que envuelven el cuerpo
  for (const [y, w] of [[44, 21], [60, 27], [76, 29], [92, 28], [108, 24], [122, 17]]) {
    for (let x = -w; x <= w; x++) { const yy = y + (x * x) / (w * 3.2); put(g, cx + x, Math.round(yy), 'j'); put(g, cx + x, Math.round(yy) + 1, 'e'); }
  }
  // ojos entrecerrados, expresivos
  for (const s of [-1, 1]) {
    poly(g, [[cx + s * 5, 52], [cx + s * 19, 48], [cx + s * 19, 58], [cx + s * 7, 58]], 'k');
    poly(g, [[cx + s * 7, 53], [cx + s * 17, 50], [cx + s * 17, 56], [cx + s * 8, 56]], 'n'); rect(g, cx + s * 12 - 1, 50, cx + s * 12 + 0, 56, 'k'); put(g, cx + s * 14, 51, 'w');
  }
  ellipse(g, cx - 18, 62, 3, 2, 'b'); ellipse(g, cx + 18, 62, 3, 2, 'b');
  line(g, cx - 4, 68, cx + 4, 68, 'k', 1);
  // hilitos de seda y destellos
  for (const [x, y] of [[-14, 98], [10, 112], [-4, 38], [16, 90]]) { put(g, cx + x, y, 'w'); put(g, cx + x, y - 1, 'a'); }
  spark(g, 12, 46, 3); spark(g, 100, 70, 3); spark(g, 16, 112, 2); spark(g, 98, 120, 2);
  outline(g, 'O');
  return trimG(g, { ...MAP, O: '#4a2f80' });
}

// ---------- 3ª: la actual, más grande y con cara ----------
function big() {
  const src = crop(toColors(SPRITE_DATA.aurora, 0));
  const px = (x, y, c) => { if (src[y] && src[y][x] !== undefined) src[y][x] = c; };
  // cara en la cabeza (la bolita morada del centro)
  for (const x of [29, 33]) { px(x, 12, '#fcfafd'); px(x, 13, '#fcfafd'); px(x + 1, 12, '#fcfafd'); px(x + 1, 13, '#231442'); }
  px(30, 15, '#fc9ad7'); px(31, 16, '#fc9ad7'); px(32, 16, '#fc9ad7'); px(33, 15, '#fc9ad7');
  px(28, 14, '#fc9ad7'); px(34, 14, '#fc9ad7');
  const { g, map } = toChars(scale(src, 1.75), '#231830');
  const G = pad(g); outline(G, 'O');
  return trimG(G, map);
}

shot([
  { label: '1ª forma', sub: 'gusano rosa y morado', sprite: resize(worm(), 0.6) },
  { label: '2ª forma', sub: 'crisálida de pie, con ojos y bracitos', sprite: resize(cocoon(), 0.7) },
  { label: '3ª forma', sub: 'la actual, más grande', sprite: big() },
], 'aurora-formas', 4, 'Aurora · línea evolutiva', 1500, 1000);
