import { SPRITE_DATA } from 'file:///D:/Dev/gotchi-battle-monsters/src/sprites/data.js';
import { trim } from './render.mjs';
import { grid, put, ellipse, poly, rect, line, outline, trimG, shot } from './lib.mjs';

const MAP2 = {
  O: '#1a1a2e', a: '#6cc24b', b: '#8ae069', c: '#3e8a2c', d: '#499f28', K: '#111111', W: '#ffffff',
  p: '#ff7fc0', q: '#e49be8', r: '#b06ad8', v: '#8a4fd0', V: '#5c2a9a', l: '#f0e0ff', m: '#d9c1f4', n: '#b79ce0',
};
const MAP3 = {
  O: '#14102a', a: '#2f7a2a', b: '#4d9f3a', c: '#1c5420', d: '#256a28', K: '#0c0814', W: '#ffffff', y: '#ffe36a',
  p: '#ff6fae', q: '#e0a8ff', r: '#b27be8', v: '#7a3fc0', V: '#4a1f88', X: '#1c0836', Z: '#340a58', l: '#d7bff5', m: '#bfa0ec', n: '#8d6cc8', t: '#fff7e0', u: '#cbb890',
};

function mirror2(g, cx, fn) { for (const s of [-1, 1]) fn(s); }

// ---------- 2ª: un poco más grande, patitas, tonos violeta/rosa, púas pequeñas ----------
function ojin2() {
  const W = 60, H = 92, cx = 30, g = grid(W, H);
  // púas pequeñas (detrás de todo)
  const spike = (x, y, dx, dy, len, w = 2) => { const nx = -dy, ny = dx; poly(g, [[x + nx * w, y + ny * w], [x - nx * w, y - ny * w], [x + dx * len, y + dy * len]], 'v'); };
  for (const s of [-1, 1]) {
    spike(cx + s * 17, 38, s * 0.9, -0.4, 7); spike(cx + s * 18, 46, s, 0, 7); spike(cx + s * 15, 55, s * 0.9, 0.4, 6);
    spike(cx + s * 13, 66, s, 0.1, 6); spike(cx + s * 14, 72, s * 0.9, 0.5, 5);
  }
  // orejas
  for (const s of [-1, 1]) {
    ellipse(g, cx + s * 9.5, 18, 6, 16.5, 'a');
    ellipse(g, cx + s * 9.5, 19, 3.4, 13, 'q');
    ellipse(g, cx + s * 10.2, 21, 2, 10, 'r');
    ellipse(g, cx + s * 7.5, 11, 2, 5, 'b');
    spike(cx + s * 14.8, 12, s * 0.8, -0.6, 5, 1.6); spike(cx + s * 15, 20, s, -0.2, 5, 1.6);
  }
  // cuerpo
  ellipse(g, cx, 68, 15, 14, 'a');
  ellipse(g, cx - 3, 64, 9, 8, 'b');
  ellipse(g, cx + 5, 76, 11, 6, 'd');
  ellipse(g, cx, 71, 9, 9.5, 'm'); ellipse(g, cx - 1.5, 69, 7, 7.5, 'l'); ellipse(g, cx + 3, 76, 5, 3, 'n');
  // patitas delanteras
  for (const s of [-1, 1]) {
    ellipse(g, cx + s * 14.5, 68, 3.8, 8, 'a'); ellipse(g, cx + s * 13.8, 66, 2, 5, 'b');
    ellipse(g, cx + s * 14.5, 75.5, 4, 3, 'm'); put(g, cx + s * 13, 77, 'n'); put(g, cx + s * 15.5, 77, 'n');
  }
  // cabeza
  ellipse(g, cx, 42, 18, 15.5, 'a');
  ellipse(g, cx - 4, 36, 11, 8, 'b');
  ellipse(g, cx + 6, 52, 12, 5, 'd');
  // mechón de púas entre las orejas
  for (const dx of [-5, 0, 5]) spike(cx + dx, 29, dx * 0.08, -1, 6 - Math.abs(dx) * 0.2, 1.6);
  // ojos entrecerrados
  for (const s of [-1, 1]) {
    rect(g, cx + s * 8 - 2, 41, cx + s * 8 + 2, 45, 'K');
    put(g, cx + s * 8 - (s > 0 ? 2 : -2), 41, 'W');
    line(g, cx + s * 12, 37, cx + s * 4, 40, 'V', 2); // ceja
  }
  // nariz rosa y mejillas violeta
  ellipse(g, cx, 49, 2.5, 1.8, 'p');
  for (const s of [-1, 1]) ellipse(g, cx + s * 13, 49, 2.6, 1.7, 'q');
  // pies
  for (const s of [-1, 1]) { ellipse(g, cx + s * 11, 84.5, 8, 3.4, 'm'); ellipse(g, cx + s * 11, 83.5, 6, 2, 'l'); }
  outline(g, 'O');
  return trimG(g, MAP2);
}

// ---------- 3ª: planta carnívora, verde oscuro, lilas y violetas ----------
function ojin3() {
  const W = 92, H = 124, cx = 46, g = grid(W, H);
  const spike = (x, y, dx, dy, len, w = 2, c = 'v') => { const nx = -dy, ny = dx; poly(g, [[x + nx * w, y + ny * w], [x - nx * w, y - ny * w], [x + dx * len, y + dy * len]], c); };
  const L = (s) => (s < 0 ? 'b' : 'c');
  // zarcillos/hojas del cuello (detrás de la cabeza)
  for (const s of [-1, 1]) {
    poly(g, [[cx + s * 8, 86], [cx + s * 32, 78], [cx + s * 40, 70], [cx + s * 34, 90], [cx + s * 16, 98]], 'V');
    poly(g, [[cx + s * 10, 88], [cx + s * 31, 80], [cx + s * 36, 78], [cx + s * 30, 89], [cx + s * 16, 95]], 'v');
    line(g, cx + s * 12, 90, cx + s * 33, 81, 'r', 1);
  }
  // orejas-hoja con púas
  for (const s of [-1, 1]) {
    ellipse(g, cx + s * 17, 24, 8, 23, 'a');
    ellipse(g, cx + s * 17, 25, 4.6, 19, 'r');
    ellipse(g, cx + s * 17.8, 27, 2.6, 14, 'v');
    ellipse(g, cx + s * 14, 14, 2.4, 6, 'b');
    for (const [y, l] of [[8, 6], [16, 7], [25, 7], [34, 6]]) spike(cx + s * 24, y, s * 0.9, -0.3, l, 1.8, 'V');
  }
  // cuerpo
  ellipse(g, cx, 104, 19, 17, 'a'); ellipse(g, cx - 4, 100, 11, 10, 'b'); ellipse(g, cx + 7, 112, 13, 8, 'c');
  ellipse(g, cx, 108, 11.5, 11.5, 'n'); ellipse(g, cx - 1.5, 106, 9, 9.5, 'm'); ellipse(g, cx - 3, 103, 5, 5, 'l');
  for (const x of [-8, -4, 0, 4, 8]) line(g, cx + x, 112, cx + x + 1, 118, 'n', 1);
  // brazos con garras
  for (const s of [-1, 1]) {
    ellipse(g, cx + s * 21, 104, 5, 11, 'a'); ellipse(g, cx + s * 19.5, 100, 2.6, 6, 'b');
    for (const d of [-2, 0, 2]) poly(g, [[cx + s * 21 + d - 1, 113], [cx + s * 21 + d + 1, 113], [cx + s * 21 + d * 1.4, 118]], 't');
  }
  // cabeza ancha
  ellipse(g, cx, 60, 29, 24, 'a');
  ellipse(g, cx - 6, 48, 18, 11, 'b');
  ellipse(g, cx + 8, 76, 18, 7, 'c');
  // púas de las mejillas
  for (const s of [-1, 1]) for (const [y, a, l] of [[46, -0.5, 8], [56, 0, 9], [66, 0.5, 8]]) spike(cx + s * 27, y, s, a, l, 2.2, 'v');
  // boca enorme
  const my = 66, mrx = 24, mry = 13;
  ellipse(g, cx, my, mrx, mry, 'X');
  ellipse(g, cx, my + 2, mrx - 6, mry - 4, 'Z');
  ellipse(g, cx, my + 6, 11, 5.2, 'p'); ellipse(g, cx - 2, my + 5, 6, 2.4, 'q');
  // dientes (arriba hacia abajo y abajo hacia arriba)
  for (let x = -21; x <= 21; x += 4.2) {
    const k = Math.sqrt(Math.max(0, 1 - (x / mrx) ** 2)), yt = my - mry * k, yb = my + mry * k, h = 3 + 4 * k;
    poly(g, [[cx + x - 2, yt - 0.5], [cx + x + 2, yt - 0.5], [cx + x, yt + h]], 't');
    poly(g, [[cx + x + 0.8, yt - 0.5], [cx + x + 2, yt - 0.5], [cx + x, yt + h]], 'u');
    if (Math.abs(x) < 19) {
      poly(g, [[cx + x + 2.1 - 2, yb + 0.5], [cx + x + 2.1 + 2, yb + 0.5], [cx + x + 2.1, yb - h * 0.9]], 't');
    }
  }
  // ojos furiosos
  for (const s of [-1, 1]) {
    ellipse(g, cx + s * 12, 44, 5.4, 5.6, 'y');
    ellipse(g, cx + s * 12 - s * 0.5, 45, 2.2, 4.4, 'K');
    put(g, cx + s * 12 - s * 1.5, 42, 'W');
    line(g, cx + s * 19, 36, cx + s * 6, 41.5, 'V', 3);
  }
  // fosas nasales y rubor lila
  for (const s of [-1, 1]) { put(g, cx + s * 2, 52, 'V'); put(g, cx + s * 2, 53, 'V'); ellipse(g, cx + s * 21, 55, 2.6, 1.6, 'q'); }
  // pies
  for (const s of [-1, 1]) { ellipse(g, cx + s * 13, 121, 10, 3.6, 'n'); ellipse(g, cx + s * 13, 120, 8, 2.2, 'm'); }
  outline(g, 'O');
  return trimG(g, MAP3);
}

const f1 = trim(SPRITE_DATA.hojin);
shot([
  { label: '1ª forma', sub: 'el actual', sprite: f1 },
  { label: '2ª forma', sub: 'más grande, patitas, violeta/rosa, púas', sprite: ojin2() },
  { label: '3ª forma', sub: 'planta carnívora, verde oscuro, lilas', sprite: ojin3() },
], 'ojin-formas', 5, 'Ojín · línea evolutiva', 1250, 760);
