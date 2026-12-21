// Diseño de las 3 formas de Brasi. Cada sprite = { palette[], rows[] } con el formato de data.js.
import { SPRITE_DATA } from 'file:///D:/Dev/gotchi-battle-monsters/src/sprites/data.js';
import { trim, page } from './render.mjs';
import { resize } from './resize.mjs';

const BASE = SPRITE_DATA.brasi;

// ---------- utilidades de lienzo de caracteres ----------
function grid(w, h) { return Array.from({ length: h }, () => Array(w).fill('.')); }
function put(g, x, y, c) { x = Math.round(x); y = Math.round(y); if (y >= 0 && y < g.length && x >= 0 && x < g[0].length) g[y][x] = c; }
function ellipse(g, cx, cy, rx, ry, c) {
  for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++)
    for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
      const dx = (x + 0.5 - cx) / rx, dy = (y + 0.5 - cy) / ry;
      if (dx * dx + dy * dy <= 1) put(g, x, y, c);
    }
}
function rect(g, x0, y0, x1, y1, c) { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) put(g, x, y, c); }
function inside(pts, x, y) {
  let c = false;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    const [xi, yi] = pts[i], [xj, yj] = pts[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c;
  }
  return c;
}
function poly(g, pts, c) {
  const ys = pts.map((p) => p[1]), xs = pts.map((p) => p[0]);
  for (let y = Math.floor(Math.min(...ys)); y <= Math.ceil(Math.max(...ys)); y++)
    for (let x = Math.floor(Math.min(...xs)); x <= Math.ceil(Math.max(...xs)); x++)
      if (inside(pts, x + 0.5, y + 0.5)) put(g, x, y, c);
}
/** Lengua de fuego: punta arriba, base abajo; `lean` la inclina hacia atrás (izquierda). */
function flame(g, cx, baseY, H, hw, lean = 0, cols = ['5', '9', 'a']) {
  for (let k = 0; k < H; k++) {
    const t = k / (H - 1 || 1); // 0 punta -> 1 base
    const w = Math.max(0, Math.round(hw * Math.pow(t, 0.75) + (k === 0 ? 0 : 0.2)));
    const x = cx - lean * (1 - t);
    const y = baseY - (H - 1 - k);
    for (let dx = -w; dx <= w; dx++) {
      let c = cols[0];
      if (Math.abs(dx) <= Math.max(0, w - 1) && t > 0.25) c = cols[1];
      if (Math.abs(dx) <= Math.floor(w * 0.4) && t > 0.5) c = cols[2];
      put(g, x + dx, y, c);
    }
  }
}
function outline(g, ch, only) {
  const h = g.length, w = g[0].length, add = [];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    if (g[y][x] !== '.') continue;
    const n = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => { const v = g[y + dy]?.[x + dx]; return v && v !== '.' && (!only || only.has(v)); });
    if (n) add.push([x, y]);
  }
  add.forEach(([x, y]) => (g[y][x] = ch));
}
const toRows = (g) => g.map((r) => r.join(''));

// ---------- 2ª forma: la actual ----------
const f2 = trim(BASE);

// ---------- 1ª forma: cachorro sentado ----------
function puppy() {
  const g = grid(34, 32);
  // cola enroscada hacia atrás con una llamita muy pequeña
  [[9, 26], [6.5, 26.5], [4.5, 25], [3.5, 22.5], [3.5, 20]].forEach(([x, y]) => ellipse(g, x, y, 2.3, 2.3, '3'));
  [[5, 27], [3, 24], [2.6, 21]].forEach(([x, y]) => ellipse(g, x, y, 1.2, 1.2, 'f'));
  // cuerpo sentado
  ellipse(g, 15, 23, 7.5, 7, '3');
  ellipse(g, 11.5, 26.5, 4, 3, '7'); // anca
  ellipse(g, 20, 24, 3.6, 5.5, 'c'); // pecho
  ellipse(g, 20.5, 22, 2.6, 3, 'd');
  // patas delanteras
  rect(g, 19, 24, 22, 29, '3');
  rect(g, 19, 24, 19, 29, '7');
  ellipse(g, 21, 29.6, 2.9, 1.6, 'c');
  // pata trasera (pie)
  ellipse(g, 13, 29.6, 4, 1.7, 'e');
  ellipse(g, 12, 29.2, 2.5, 1.2, 'c');
  // cabeza grande
  ellipse(g, 17.5, 11, 9.2, 8, '3');
  ellipse(g, 16.5, 7.5, 6.5, 3, '4');
  // orejas
  poly(g, [[9.5, 8.5], [10.5, 0.5], [17, 4.5]], '3');
  poly(g, [[20, 3.5], [25.5, 0], [27, 8]], '3');
  poly(g, [[11.5, 6.5], [11.8, 2.8], [14.8, 5]], 'f');
  poly(g, [[22.5, 4.2], [25, 2.2], [25.5, 6.2]], 'f');
  // hocico crema
  ellipse(g, 25.3, 14.2, 5, 3.6, 'c');
  ellipse(g, 25.5, 12.7, 3.6, 1.6, 'd');
  ellipse(g, 24.5, 16, 3.6, 1.2, 'e');
  // nariz
  rect(g, 28, 12, 30, 13, '2');
  put(g, 29, 14, '2');
  // boca
  put(g, 26, 16, '2'); put(g, 27, 16, '2');
  // ojo grande de cachorro
  rect(g, 20, 9, 22, 12, '8');
  put(g, 20, 9, 'd'); put(g, 21, 9, 'd'); put(g, 20, 10, 'd');
  put(g, 22, 12, 'e');
  // cejita
  put(g, 20, 7, '7'); put(g, 21, 7, '7'); put(g, 22, 7, '7');
  // llamita muy pequeña en la punta de la cola
  flame(g, 3.5, 18, 5, 1.6, 0.7);
  outline(g, '0');
  // la llama lleva un contorno rojo oscuro, no negro
  return trim({ palette: BASE.palette, rows: toRows(g) });
}

// ---------- 3ª forma: más oscuro, marrón, fuego en cola y lomo completo ----------
function f3() {
  const src = BASE.rows.map((r) => [...r]);
  const W = 64, H = 64;
  // recolor marrón oscuro (los fuegos 5, 9 y a no cambian)
  const map = {
    1: '#7e4b27', 3: '#7a4423', 4: '#9b5d31', 7: '#6e3f20', b: '#b06f3d', f: '#55301a',
    c: '#cdb07a', d: '#e8d2a2', e: '#bf9b66', g: '#a2804f', h: '#4a2813', i: '#55301a', k: '#40220f', j: '#49230d', l: '#40220f',
  };
  const idx = (c) => (c >= '0' && c <= '9' ? +c : c.charCodeAt(0) - 87);
  const pal = [...BASE.palette];
  Object.entries(map).forEach(([c, col]) => (pal[idx(c)] = col));
  // paleta extra para fuego más vivo: añadimos 'm' (rojo oscuro de borde) y 'n' (blanco-amarillo del núcleo)
  pal[22] = '#9c1d0e'; // m
  pal[23] = '#fff3a8'; // n
  const g = src;
  // altura de la silueta (primer píxel no vacío) por columna, sin ojos/orejas
  const top = (x) => { for (let y = 0; y < H; y++) if (g[y][x] !== '.') return y; return -1; };
  const tops = Array.from({ length: W }, (_, x) => top(x));
  // melena de fuego: lenguas a lo largo del lomo, del cuello a la cola
  const tongues = [];
  for (let x = 34; x >= 14; x -= 4) tongues.push(x);
  const flames = grid(W, H);
  tongues.forEach((x, i) => {
    const hgt = 12 + ((i * 3) % 4);
    flame(flames, x, tops[x] + 2, hgt, 2.7, 2.6, ['5', '9', 'a']);
  });
  // cola: tres lenguas muy altas y más grandes que la actual
  flame(flames, 6, 24, 14, 3.4, 2.4, ['5', '9', 'a']);
  flame(flames, 10, 28, 10, 2.6, 2.4, ['5', '9', 'a']);
  flame(flames, 3, 24, 9, 2.4, 1.6, ['5', '9', 'a']);
  // volcamos las llamas SOLO sobre píxeles vacíos o contorno de la silueta (no sobre el cuerpo salvo la base)
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (flames[y][x] !== '.') {
    const cur = g[y][x];
    if (cur === '.' || cur === '0' || cur === '2' || cur === '6' || cur === '8') g[y][x] = flames[y][x];
  }
  // contorno rojo oscuro alrededor del fuego nuevo
  const fireSet = new Set(['5', '9', 'a']);
  const fg = g.map((r) => [...r]);
  outline(fg, 'm', fireSet);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (g[y][x] === '.' && fg[y][x] === 'm') g[y][x] = 'm';
  // chispas
  [[28, 14], [20, 13], [12, 12], [33, 17], [8, 8], [2, 12], [14, 6]].forEach(([x, y]) => { if (g[y][x] === '.') g[y][x] = '9'; });
  // ojo con brillo de brasa
  return trim({ palette: pal, rows: toRows(g) });
}
const f1 = puppy();
const f3s = f3();

const out = process.argv[2] || 'brasi-formas.html';
page([
  { label: '1ª forma', sub: 'Cachorro sentado', sprite: resize(f1, 1.35) },
  { label: '2ª forma — Brasi (actual)', sub: 'sin cambios', sprite: f2 },
  { label: '3ª forma', sub: 'Marrón oscuro, fuego en cola y lomo', sprite: f3s },
], out, 7, 'Brasi · línea evolutiva');
