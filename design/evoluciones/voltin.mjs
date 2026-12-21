import { SPRITE_DATA } from 'file:///D:/Dev/gotchi-battle-monsters/src/sprites/data.js';
import { trim } from './render.mjs';
import { grid, put, ellipse, poly, rect, line, stroke, outline, trimG, shot } from './lib.mjs';
import { toColors, crop, toChars } from './resample.mjs';

const MAP = {
  O: '#201b1b', Y: '#fde74b', y: '#f8e65d', F: '#fef2af', M: '#f1c231', m: '#fcde4d', s: '#ce9f10', S: '#a46805', c: '#fff3b8', k: '#1c1a2b', W: '#ffffff',
  L: '#fdf08a', l: '#f5dc5a', t: '#e0c040', b: '#fff6c0', n: '#d8a53a', r: '#e8553a',
};
function padG(g, l, t, r, b) {
  const o = grid(g[0].length + l + r, g.length + t + b);
  g.forEach((row, y) => row.forEach((v, x) => (o[y + t][x + l] = v)));
  return o;
}
/** Rayo en zigzag: arranca en (x,y) hacia `ang`, `n` tramos. */
function bolt(g, x, y, ang, len, w = 3, n = 3) {
  let px = x, py = y, a = ang;
  const seg = len / n, pts = [[x, y]];
  for (let i = 0; i < n; i++) { a = ang + (i % 2 ? 0.85 : -0.85) * (i === n - 1 ? 0.5 : 1); px += Math.cos(a) * seg; py += Math.sin(a) * seg; pts.push([px, py]); }
  for (let i = 0; i < pts.length - 1; i++) line(g, Math.round(pts[i][0]), Math.round(pts[i][1]), Math.round(pts[i + 1][0]), Math.round(pts[i + 1][1]), 'Y', w);
  for (let i = 0; i < pts.length - 1; i++) line(g, Math.round(pts[i][0]), Math.round(pts[i][1]), Math.round(pts[i + 1][0]), Math.round(pts[i + 1][1]), 'F', 1);
}

// ---------- 1ª: ratoncito pequeño, a cuatro patas, más clarito ----------
function v1() {
  const g = grid(70, 50);
  bolt(g, 9, 30, -2.3, 12, 2, 3); // colita en rayito pequeño
  ellipse(g, 28, 32, 15, 9.4, 'L'); ellipse(g, 26, 29, 10, 5, 'c'); ellipse(g, 30, 38, 13, 4, 'l'); ellipse(g, 36, 33, 6, 6, 'b');
  for (const x of [16, 22, 36, 42]) { rect(g, x, 38, x + 3, 44, x > 30 ? 'L' : 'l'); ellipse(g, x + 2, 45, 3.4, 1.6, 't'); }
  ellipse(g, 46, 24, 11, 9.6, 'L'); ellipse(g, 43, 21, 7, 4.6, 'c'); ellipse(g, 50, 29, 8, 3.4, 'l');
  poly(g, [[38, 18], [36, 4], [46, 15]], 'L'); poly(g, [[48, 15], [54, 3], [56, 18]], 'L'); poly(g, [[36, 6], [36.4, 3.6], [38.4, 5.4]], 'k'); poly(g, [[53, 3], [54.4, 5], [55, 4]], 'k');
  ellipse(g, 52, 23, 2.2, 2.6, 'k'); put(g, 51, 22, 'W');
  ellipse(g, 57, 27, 1.6, 1.2, 'k');
  ellipse(g, 51, 29, 2.6, 2, 'r');
  outline(g, 'O');
  return trimG(g, MAP);
}

// ---------- 2ª: el actual sin el rayo del lado; rayos que salen de la espalda ----------
function v2() {
  const sp = SPRITE_DATA.voltin;
  const idx = (ch) => (ch >= '0' && ch <= '9' ? +ch : ch.charCodeAt(0) - 87);
  let c = sp.rows.map((r) => [...r].map((ch) => (ch === '.' ? null : sp.palette[idx(ch)])));
  // quita el rayo del lado: píxeles de su color y los contornos que se quedan sin nada colorido al lado
  const BOLT = '#fde74b';
  c = c.map((r, y) => r.map((v, x) => (v === BOLT || x >= (y <= 54 ? 38 : 39) ? null : v)));
  const dark = (v) => v && ['#201b1b', '#282224', '#1c1a2b', '#1b1822', '#291e13', '#1f1609', '#393124', '#353136', '#3a2b0f'].includes(v);
  for (let pass = 0; pass < 2; pass++) {
    const kill = [];
    c.forEach((r, y) => r.forEach((v, x) => {
      if (!dark(v)) return;
      let colored = false;
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const n = c[y + dy]?.[x + dx]; if (n && !dark(n)) colored = true; }
      if (!colored) kill.push([x, y]);
    }));
    kill.forEach(([x, y]) => (c[y][x] = null));
  }
  const cc = crop(c);
  const { g, map } = toChars(cc, '#201b1b', { Y: '#fde74b', F: '#fef2af' });
  const G = padG(g, 34, 16, 6, 4);
  const H = G.length;
  // borde izquierdo (espalda) por fila
  const leftX = (y) => { for (let x = 0; x < G[0].length; x++) if (G[y][x] !== '.') return x; return -1; };
  const rows = []; for (let y = 0; y < H; y++) if (leftX(y) >= 0) rows.push(y);
  const y0 = rows[0], y1 = rows[rows.length - 1], hh = y1 - y0;
  const tmp = grid(G[0].length, H);
  [[0.22, -2.45, 30], [0.4, -2.85, 32], [0.58, -3.25, 30], [0.74, -3.55, 24], [0.1, -2.2, 24]].forEach(([f, a, l]) => { const y = Math.round(y0 + hh * f); bolt(tmp, leftX(y) + 3, y, a, l, 4, 3); });
  for (let y = 0; y < H; y++) for (let x = 0; x < G[0].length; x++) if (G[y][x] === '.' && tmp[y][x] !== '.') G[y][x] = tmp[y][x];
  outline(G, 'O');
  return trimG(G, { ...map, Y: '#fde74b', F: '#fef2af', O: '#201b1b' });
}

// ---------- 3ª: bípedo con manitas con garritas y rayitos por todas partes ----------
function v3() {
  const g = grid(150, 150);
  // rayitos de la espalda (detrás)
  for (let i = 0; i < 9; i++) bolt(g, 36 + i * 1.6, 44 + i * 9, -2.7 - i * 0.11, 15 + (i % 3) * 5, 3, 3);
  for (const [x, y, a] of [[38, 30, -2.4], [50, 24, -2.0], [62, 22, -1.6]]) bolt(g, x, y, a, 16, 3, 3);
  // piernas
  for (const [x, c] of [[34, 's'], [52, 'M']]) {
    ellipse(g, x, 100, 12, 16, c); stroke(g, (t) => [x + 2 * t, 104 + 14 * t], 8, 6.4, c);
    ellipse(g, x + 8, 124, 14, 5.4, c === 's' ? 'S' : 's'); ellipse(g, x + 9, 123, 10, 3, c);
    for (const d of [10, 15, 20]) { poly(g, [[x + d, 126], [x + d + 2, 126], [x + d + 1.4, 130]], 'S'); }
  }
  // cuerpo
  ellipse(g, 44, 76, 21, 30, 'M'); ellipse(g, 38, 64, 11, 18, 'm'); ellipse(g, 52, 90, 14, 14, 's');
  ellipse(g, 50, 80, 11.6, 20, 'F'); ellipse(g, 52, 84, 9, 16, 'c');
  // brazo lejano
  stroke(g, (t) => [32 + 18 * t, 62 + 22 * t], 5, 4.4, 's'); ellipse(g, 52, 86, 5.6, 4.6, 's');
  // cabeza
  poly(g, [[32, 30], [26, 4], [46, 24]], 'M'); poly(g, [[27, 10], [26, 4], [32, 7]], 'k');
  poly(g, [[56, 22], [66, 2], [70, 30]], 'M'); poly(g, [[64, 6], [66, 2], [69, 10]], 'k');
  ellipse(g, 48, 40, 21, 17.4, 'M'); ellipse(g, 42, 33, 12, 8, 'm'); ellipse(g, 58, 49, 13, 6.4, 's');
  ellipse(g, 60, 37, 3, 3.6, 'k'); put(g, 59, 35, 'W'); ellipse(g, 70, 44, 2.2, 1.8, 'k'); ellipse(g, 62, 50, 3, 2.4, 'r');
  line(g, 64, 50, 70, 50, 'S', 1);
  // brazo cercano hacia delante con manita y garritas
  stroke(g, (t) => [58 + 20 * t, 64 + 14 * t], 5.6, 5, 'M'); stroke(g, (t) => [57 + 20 * t, 62 + 14 * t], 2, 1.6, 'm');
  ellipse(g, 80, 80, 6.6, 5.6, 'M'); ellipse(g, 79, 78, 4, 3, 'm');
  for (const [dx, dy] of [[0, 1], [0.7, 0.8], [1, 0.3]]) { const x = 82 + dx * 2, y = 82 + dy * 2; poly(g, [[x - 1.2, y - 1.2], [x + 1.2, y + 1.2], [x + dx * 7, y + dy * 7]], 'S'); }
  // rayitos de las manos
  for (const [x, y, a] of [[84, 78, -0.6], [86, 84, 0.2], [82, 88, 1.0], [78, 90, 1.7], [76, 72, -1.2]]) bolt(g, x, y, a, 15, 3, 3);
  for (const [x, y, a] of [[53, 92, 1.2], [47, 92, 1.8]]) bolt(g, x, y, a, 12, 2, 2);
  // rayitos de la cabeza
  for (const [x, y, a] of [[36, 26, -2.0], [48, 24, -1.5], [54, 28, -1.0], [30, 38, -2.7], [40, 22, -1.8]]) bolt(g, x, y, a, 14, 3, 3);
  outline(g, 'O');
  return trimG(g, MAP);
}

shot([
  { label: '1ª forma', sub: 'ratoncito pequeño a cuatro patas, más claro', sprite: v1() },
  { label: '2ª forma', sub: 'el actual, con rayos saliendo de la espalda', sprite: v2() },
  { label: '3ª forma', sub: 'bípedo, manitas con garras, muchos rayitos', sprite: v3() },
], 'voltin-formas', 4, 'Voltín · línea evolutiva', 1300, 780);
