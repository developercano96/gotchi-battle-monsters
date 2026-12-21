import { SPRITE_DATA } from 'file:///D:/Dev/gotchi-battle-monsters/src/sprites/data.js';
import { trim } from './render.mjs';
import { grid, put, ellipse, poly, rect, line, stroke, outline, trimG, shot } from './lib.mjs';
import { readFileSync } from 'node:fs';
import { toColors, crop, scale, toChars } from './resample.mjs';

const MAP = {
  O: '#1a1a2e', T: '#d8c78f', t: '#f6e5ad', u: '#b5a46c', m: '#6b9a4a', M: '#89b868', n: '#487727', N: '#3e5e29',
  s: '#7a6238', S: '#5c4727', h: '#3a2c18', z: '#a8895a', y: '#c2a46c',
  r: '#e74949', R: '#fe6868', d: '#c42626', W: '#ffffff', b: '#f3eacf', B: '#d8c9a0', g: '#9b6a43', G: '#6e4528', K: '#111111',
};
let seed = 11;
const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
function padG(g, l, t, r, b) {
  const o = grid(g[0].length + l + r, g.length + t + b);
  g.forEach((row, y) => row.forEach((v, x) => (o[y + t][x + l] = v)));
  return o;
}
function moss(g, cx, cy, rx, ry, c = { a: 'm', b: 'M', c: 'n' }) {
  ellipse(g, cx, cy, rx, ry, c.a);
  ellipse(g, cx - rx * 0.25, cy - ry * 0.3, rx * 0.6, ry * 0.5, c.b);
  ellipse(g, cx + rx * 0.3, cy + ry * 0.35, rx * 0.5, ry * 0.4, c.c);
  for (let a = 0; a < 360; a += 16) {
    if (rnd() > 0.7) continue;
    const r = (a * Math.PI) / 180;
    put(g, cx + Math.cos(r) * (rx + 1), cy + Math.sin(r) * (ry + 1), rnd() > 0.5 ? c.a : c.b);
  }
}
// setita: tronco beige + sombrero rojo con lunares. (x,y) = base del tronco; s = tamaño del sombrero (semiancho); lean = inclinación
function shroom(g, x, y, s, lean = 0, h = null) {
  h = h ?? Math.round(s * 1.1);
  const tx = x + lean, ty = y - h;
  stroke(g, (t) => [x + lean * t, y - h * t], Math.max(1.4, s * 0.32), Math.max(1.1, s * 0.26), 'b', 20);
  rect(g, Math.round(tx + s * 0.1), ty, Math.round(tx + s * 0.1), y, 'B');
  ellipse(g, tx, ty + 0.5, s, s * 0.52, 'd');                 // borde inferior más oscuro
  ellipse(g, tx, ty - s * 0.12, s, s * 0.62, 'r');
  ellipse(g, tx - s * 0.25, ty - s * 0.32, s * 0.55, s * 0.32, 'R');
  // lunares
  const dots = s >= 5 ? [[-s * 0.45, -s * 0.12, 1.1], [s * 0.25, -s * 0.3, 1.1], [s * 0.5, 0, 0.8]] : [[-s * 0.2, -s * 0.2, 0.7]];
  dots.forEach(([dx, dy, r]) => ellipse(g, tx + dx, ty + dy, r, r, 'W'));
}

// ---------- 2ª: la actual, más grande y con musgo como la primera ----------
function m2() {
  const base = crop(toColors(SPRITE_DATA.musgol));
  const { g, map } = toChars(scale(base, 1.55), '#1a1a2e', {});
  const G = padG(g, 6, 4, 6, 4);
  const H = G.length, W = G[0].length;
  const top = (x) => { for (let y = 0; y < H; y++) if (G[y][x] !== '.') return y; return -1; };
  const left = (y) => { for (let x = 0; x < W; x++) if (G[y][x] !== '.') return x; return -1; };
  const C = { a: '#79b24a', b: '#a8d56d', c: '#3f7a24' };
  // ampliamos el mapa con los colores de musgo (letras reservadas por si acaso)
  map.P = C.a; map.Q = C.b; map.V = C.c;
  const cc = { a: 'P', b: 'Q', c: 'V' };
  // el musgo solo se pinta sobre el verde del caparazón (nunca sobre las setas)
  const isShell = (ch) => { const hx = map[ch]; if (!hx || ch === 'P' || ch === 'Q' || ch === 'V') return false; const [r, gg, b] = [1, 3, 5].map((i) => parseInt(hx.slice(i, i + 2), 16)); return gg > r + 12 && gg > b + 12; };
  const mossOn = (cx, cy, rx, ry) => {
    const t = grid(W, H); moss(t, cx, cy, rx, ry, cc);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (t[y][x] !== '.' && isShell(G[y][x])) G[y][x] = t[y][x];
  };
  const shellL = 6 + Math.round(base[0].length * 1.55 * 0.1), shellR = 6 + Math.round(base[0].length * 1.55 * 0.72);
  const shellTop = (x) => { for (let y = 0; y < H; y++) if (isShell(G[y][x])) return y; return -1; };
  for (const f of [0.14, 0.34, 0.5, 0.66, 0.82]) { const x = Math.round(shellL + (shellR - shellL) * f); const y = shellTop(x); if (y >= 0) mossOn(x, y + 5, 8, 4.6); }
  { const y = Math.round(H * 0.52); const x = left(y); mossOn(x + 6, y, 6, 7); }
  { const y = Math.round(H * 0.7); const x = left(y); mossOn(x + 7, y, 5, 6); }
  mossOn(Math.round(W * 0.5), Math.round(H * 0.58), 5, 3.4); mossOn(Math.round(W * 0.33), Math.round(H * 0.62), 4, 3);
  outline(G, 'O');
  return trimG(G, map);
}

// ---------- 3ª: bípedo agazapado, caparazón grande, muchas setitas ----------
function m3() {
  const g = grid(130, 120);
  const spine = (t) => [44 + 34 * t, 76 - 28 * t];                 // cadera -> hombros (inclinado hacia delante)
  // cola corta de tortuga
  poly(g, [[34, 76], [14, 90], [20, 94], [40, 86]], 'T'); poly(g, [[34, 80], [18, 91], [24, 92], [38, 86]], 'u');
  // pierna lejana (más oscura)
  stroke(g, (t) => [66 + 8 * t, 80 + 6 * t], 9, 7, 'u', 30); stroke(g, (t) => [74 - 12 * t, 86 + 14 * t], 7, 5.4, 'u', 30);
  ellipse(g, 70, 103, 12, 4.6, 'u');
  for (const d of [4, 9, 14]) poly(g, [[70 + d, 101], [73 + d, 104], [73 + d, 107]], 'W');
  // brazo lejano levantado hacia delante
  // torso inclinado y plastrón en la barriga
  stroke(g, spine, 17, 15, 'T', 60);
  stroke(g, (t) => { const [x, y] = spine(t); return [x + 8, y + 5]; }, 8, 7, 't', 60);
  for (let i = 0; i < 6; i++) { const [x, y] = spine(i / 5); line(g, x + 2 + i * 1.2, y + 5 - i, x + 15 + i * 1.2, y + 12 - i, 'u', 1); }
  // ---- caparazón: cúpula sobre la espalda, con borde inferior y placas ----
  ellipse(g, 46, 54, 28, 30, 's');
  ellipse(g, 41, 47, 20, 20, 'y');
  ellipse(g, 46, 54, 28, 30, 's'); ellipse(g, 40, 45, 18, 18, 'y');
  // sombra hacia abajo/adentro y borde (reborde claro)
  for (let y = 50; y <= 84; y++) for (let x = 14; x <= 70; x++) { const dx = (x - 46) / 28, dy = (y - 54) / 30; if (dx * dx + dy * dy <= 1 && dx * dx + dy * dy > 0.78 && y > 58) put(g, x, y, 'S'); }
  ellipse(g, 58, 70, 14, 12, 'S');
  // placas hexagonales
  const L = 'h';
  line(g, 44, 26, 46, 82, L); line(g, 22, 44, 68, 44, L); line(g, 18, 62, 72, 62, L); line(g, 24, 76, 66, 76, L);
  line(g, 33, 28, 24, 44, L); line(g, 56, 28, 66, 44, L); line(g, 26, 62, 32, 76, L); line(g, 64, 62, 58, 76, L); line(g, 24, 44, 26, 62, L); line(g, 66, 44, 64, 62, L);
  // reborde inferior del caparazón
  ellipse(g, 44, 82, 24, 4.6, 'z'); for (let x = 22; x <= 66; x += 4) put(g, x, 84, 'S');
  // musgo y setitas sobre el caparazón
  moss(g, 38, 31, 9, 4.8); moss(g, 56, 36, 6.4, 4); moss(g, 20, 52, 4.6, 5.4); moss(g, 28, 70, 5, 4);
  shroom(g, 42, 30, 5.6, -2); shroom(g, 60, 36, 4, 1); shroom(g, 22, 49, 4.4, -2, 5); shroom(g, 33, 33, 3, -1);
  // ---- pierna cercana: muslo, rodilla adelantada, pie plano con garras ----
  ellipse(g, 56, 78, 14, 13, 'T'); ellipse(g, 53, 74, 8, 7, 't');
  stroke(g, (t) => [58 + 10 * t, 84 + 6 * t], 10, 8, 'T', 30);
  stroke(g, (t) => [68 - 10 * t, 90 + 14 * t], 8, 6, 'T', 30);
  stroke(g, (t) => [70 - 10 * t, 90 + 14 * t], 2.4, 1.6, 'u', 30);
  ellipse(g, 66, 107, 14, 5.4, 'T'); ellipse(g, 66, 105.4, 11, 3, 't');
  for (const d of [6, 11, 16]) poly(g, [[66 + d, 104], [70 + d, 106], [70 + d, 110]], 'W');
  moss(g, 68, 82, 7, 5); moss(g, 62, 100, 5, 3.2);
  shroom(g, 54, 70, 4, -1, 5);
  // ---- brazo cercano estirado hacia delante y abajo, con garras (con contorno propio) ----
  stroke(g, (t) => [78 + 12 * t, 56 + 10 * t], 8.4, 7, 'S', 30); stroke(g, (t) => [90 + 16 * t, 66 + 6 * t], 7, 6, 'S', 30);
  stroke(g, (t) => [78 + 12 * t, 56 + 10 * t], 7, 5.6, 'T', 30);
  stroke(g, (t) => [90 + 16 * t, 66 + 6 * t], 5.6, 4.6, 'T', 30);
  stroke(g, (t) => [80 + 12 * t, 54 + 10 * t], 2, 1.4, 't', 30);
  ellipse(g, 108, 73, 6.4, 5.6, 'S'); ellipse(g, 108, 73, 5.2, 4.4, 'T');
  for (const d of [-4, 0, 4]) poly(g, [[111, 71 + d], [120, 73 + d * 1.5], [111, 75 + d]], 'W');
  moss(g, 78, 50, 6, 4.4);
  shroom(g, 88, 64, 3.4, 1, 4);
  // ---- cuello y cabeza adelantada, hocico de tortuga, ceño ----
  stroke(g, (t) => [74 + 20 * t, 52 - 6 * t], 7, 5.6, 'S', 30); stroke(g, (t) => [74 + 20 * t, 52 - 6 * t], 5.8, 4.6, 'T', 30);
  // cabeza de tortuga: redonda, con pico corto, ojo grande y una sola línea de boca
  ellipse(g, 100, 42, 11, 9, 'T'); ellipse(g, 97, 38, 6, 3.4, 't'); ellipse(g, 102, 47, 8, 3.2, 'u');
  ellipse(g, 109, 45, 5.4, 4, 'T'); ellipse(g, 108, 43.6, 3, 1.6, 't');
  poly(g, [[111, 43], [115, 46], [110, 48]], 'u');
  put(g, 112, 44, 'h');                                                   // fosa nasal
  line(g, 104, 47.6, 113, 47.6, 'h', 1);                                  // boca
  ellipse(g, 100, 40, 3, 3, 'W'); ellipse(g, 100.8, 40.4, 1.8, 2, 'K'); put(g, 100, 39, 'W');   // ojo
  line(g, 96, 36, 103, 37, 'h', 1);                                       // ceja suave
  moss(g, 86, 31, 7, 3.4); shroom(g, 84, 31, 3.6, -1, 4); shroom(g, 94, 32, 2.6, 1, 3);
  outline(g, 'O');
  return trimG(g, MAP);
}

shot([
  { label: '1ª forma', sub: 'tortuguita, caparazón con musgo', sprite: JSON.parse(readFileSync('musgol1.json', 'utf8')) },
  { label: '2ª forma', sub: 'más grande, con musgo y setas', sprite: m2() },
  { label: '3ª forma', sub: 'agazapado, caparazón grande, muchas setitas', sprite: m3() },
].filter((i) => i.sprite), 'musgol-formas', 5, 'Musgol · línea evolutiva', 1500, 800);
