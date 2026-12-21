import { SPRITE_DATA } from 'file:///D:/Dev/gotchi-battle-monsters/src/sprites/data.js';
import { grid, put, ellipse, poly, rect, line, stroke, outline, trimG, shot } from './lib.mjs';
import { resize } from './resize.mjs';
import { toColors, crop, scale, toChars, hex2rgb, rgb2hex, lum } from './resample.mjs';

const MAP = {
  O: '#3a4256', m: '#69717e', h: '#a7b0b9', H: '#e8e8e8', l: '#464e5c', D: '#3d434d', s: '#89919c', k: '#111111',
  r: '#8a5a34', R: '#5e3d22', u: '#b07a4a', e: '#ff8a3a', y: '#ffd24a', x: '#2c2f3c', w: '#ffffff', g: '#c9ced6',
};
const hash = (x, y) => { const v = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453; return v - Math.floor(v); };
const pad = (g, n = 3) => Array.from({ length: g.length + 2 * n }, (_, y) => Array.from({ length: g[0].length + 2 * n }, (_, x) => g[y - n]?.[x - n] ?? '.'));

// ---------- 1ª: ternero de rinoceronte, pequeño y redondeado ----------
function y1() {
  const src = crop(toColors(SPRITE_DATA.yunque, 0));
  const small = scale(src, 0.56);
  // aclara un poco el tono para que se vea más joven
  const col = small.map((r) => r.map((v) => (v ? rgb2hex(hex2rgb(v).map((c) => Math.min(255, c + 14))) : v)));
  const { g, map } = toChars(col, '#1a1a2e');
  const G = pad(g); outline(G, 'O');
  return trimG(G, map);
}

// ---------- 2ª: el actual, con óxido y tierra como los detalles de Peñasco ----------
function y2() {
  const src = crop(toColors(SPRITE_DATA.yunque, 0));
  const out = src.map((row, y) => row.map((v, x) => {
    if (!v) return v;
    const L = lum(v);
    if (L < 40 || L > 220) return v;                              // contornos, ojo y cuerno
    const n = hash(x, y), blob = hash(Math.floor(x / 3), Math.floor(y / 3));
    const low = y > src.length * 0.45;
    if (n > 0.985) return '#e8eaee';                                // remaches/destellos
    return v;
  }));
  const { g, map } = toChars(out, '#1a1a2e');
  const G = pad(g); outline(G, 'O');
  return trimG(G, map);
}

// ---------- 3ª: rinoceronte de acero cargando, encorvado y con volumen ----------
function y3() {
  const g = grid(200, 150);
  const spine = (t) => [34 + 62 * t, 62 - 8 * Math.sin(t * Math.PI)];
  // patas lejanas
  stroke(g, (t) => [58 + 4 * t, 90 + 36 * t], 10, 8, 'D'); ellipse(g, 62, 128, 11, 4.6, 'x');
  stroke(g, (t) => [112 + 16 * t, 92 + 28 * t], 9, 7.6, 'D'); ellipse(g, 132, 122, 10, 4.4, 'x');
  // cola
  stroke(g, (t) => [30 - 14 * t, 66 + 20 * t], 3.6, 2.4, 'l'); ellipse(g, 15, 90, 4, 5, 'D');
  // cuerpo: gran masa con hombros altos
  stroke(g, spine, 30, 26, 'm', 60);
  ellipse(g, 100, 66, 30, 28, 'm'); ellipse(g, 44, 74, 24, 24, 'm');
  stroke(g, (t) => { const [x, y] = spine(t); return [x - 2, y - 14]; }, 9, 8, 'h', 60);
  stroke(g, (t) => { const [x, y] = spine(t); return [x + 2, y + 20]; }, 14, 12, 'l', 60);
  ellipse(g, 110, 56, 14, 11, 'h');
  // placas de acero a lo largo del lomo con remaches
  for (let i = 0; i < 6; i++) {
    const [x, y] = spine(0.06 + i * 0.16);
    poly(g, [[x - 7, y + 14], [x - 5, y - 18], [x + 6, y - 18], [x + 8, y + 14]], i % 2 ? 'D' : 'l'); poly(g, [[x - 7, y + 12], [x - 5, y - 17], [x - 2, y - 17], [x - 3, y + 12]], 's');
    put(g, Math.round(x), Math.round(y - 14), 'g'); put(g, Math.round(x), Math.round(y + 8), 'g');
    poly(g, [[x - 4, y - 18], [x + 5, y - 18], [x + 0.6, y - 28 - (i % 2) * 4]], 'h'); poly(g, [[x, y - 18], [x + 5, y - 18], [x + 0.6, y - 28 - (i % 2) * 4]], 'm');
  }
  // vientre y costuras
  line(g, 40, 90, 108, 92, 'x', 1);
  // pata trasera cercana
  ellipse(g, 54, 90, 18, 20, 'm'); ellipse(g, 50, 84, 10, 10, 'h');
  stroke(g, (t) => [56 + 4 * t, 98 + 18 * t], 12, 10, 'm'); stroke(g, (t) => [58 - 12 * t, 114 + 12 * t], 10, 9, 'm');
  ellipse(g, 44, 130, 15, 5.4, 'x'); for (const d of [-6, 0, 6]) rect(g, 44 + d - 1, 133, 44 + d + 1, 135, 'D');
  // pata delantera cercana flexionada y adelantada (a punto de embestir)
  ellipse(g, 112, 84, 16, 18, 'm');
  stroke(g, (t) => [116 + 14 * t, 92 + 12 * t], 12, 10, 'm'); stroke(g, (t) => [130 + 12 * t, 104 + 24 * t], 10, 9.4, 'm');
  stroke(g, (t) => [118 + 14 * t, 90 + 12 * t], 3, 2.4, 'h');
  ellipse(g, 144, 130, 15, 5.4, 'x'); for (const d of [-6, 0, 6]) rect(g, 144 + d - 1, 133, 144 + d + 1, 135, 'D');
  for (const [x, y] of [[152, 136], [160, 133], [138, 138]]) { put(g, x, y, 'e'); put(g, x + 1, y, 'y'); }
  // cabeza baja y cargada
  stroke(g, (t) => [112 + 24 * t, 62 + 10 * t], 20, 17, 'm'); ellipse(g, 138, 76, 24, 19, 'm'); ellipse(g, 132, 68, 12, 7, 'h');
  poly(g, [[150, 80], [170, 84], [172, 94], [150, 96]], 'm'); poly(g, [[150, 80], [170, 84], [166, 86], [150, 86]], 'h'); ellipse(g, 168, 90, 6, 6, 'l');
  put(g, 166, 86, 'k'); put(g, 167, 86, 'k');
  // cuernos de acero: uno enorme y uno pequeño
  poly(g, [[158, 76], [172, 76], [196, 34], [176, 56]], 'g'); poly(g, [[158, 76], [172, 76], [196, 34]], 'H'); poly(g, [[158, 76], [166, 76], [182, 50]], 'g');
  poly(g, [[146, 66], [156, 68], [162, 50]], 'g'); poly(g, [[146, 66], [152, 67], [158, 56]], 'H');
  // oreja, ojo furioso
  poly(g, [[124, 58], [118, 44], [134, 56]], 'l'); poly(g, [[125, 56], [121, 48], [131, 56]], 'D');
  ellipse(g, 144, 72, 3.4, 3, 'e'); rect(g, 143, 70, 144, 73, 'k'); line(g, 134, 64, 150, 71, 'k', 3);
  line(g, 150, 92, 168, 94, 'x', 1);
  // sombra en el suelo
  for (let x = 28; x < 170; x += 2) if ((x / 2) % 2 === 0) put(g, x, 140, 'x');
  outline(g, 'O');
  return trimG(g, MAP);
}

function shrink(raw, f) {
  const col = raw.rows.map((r) => [...r].map((ch) => (ch === '.' || ch === 'O' ? null : raw.map[ch])));
  const { g, map } = toChars(scale(col, f), '#1a1a2e');
  const G = pad(g); outline(G, 'O');
  return trimG(G, map);
}
shot([
  { label: '1ª forma', sub: 'ternero de rinoceronte, pequeño', sprite: resize(y1(), 1.3) },
  { label: '2ª forma', sub: 'el actual, con remaches', sprite: resize(y2(), 1.25) },
  { label: '3ª forma', sub: 'rinoceronte de acero cargando, placas remachadas y gran cuerno', sprite: shrink(y3(), 0.6) },
], 'yunque-formas', 4, 'Yunque · línea evolutiva', 1500, 800);
