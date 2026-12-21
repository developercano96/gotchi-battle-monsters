import { SPRITE_DATA } from 'file:///D:/Dev/gotchi-battle-monsters/src/sprites/data.js';
import { trim } from './render.mjs';
import { resize } from './resize.mjs';
import { grid, put, ellipse, poly, rect, line, stroke, outline, trimG, shot } from './lib.mjs';

const MAP = {
  O: '#2f1710', o: '#fc8a20', p: '#db6701', y: '#fecc4e', Y: '#e4b145', g: '#c48e1b', c: '#fef8a9', s: '#fffbd0', n: '#9c5617', k: '#1d1410', w: '#ffffff', m: '#f08f20', t: '#fede93',
};

function ray(g, cx, cy, a, r0, r1, wid, c1, c2) {
  const x0 = cx + Math.cos(a) * r0, y0 = cy + Math.sin(a) * r0, x1 = cx + Math.cos(a) * r1, y1 = cy + Math.sin(a) * r1;
  const nx = -Math.sin(a) * wid, ny = Math.cos(a) * wid;
  poly(g, [[x0 + nx, y0 + ny], [x0 - nx, y0 - ny], [x1, y1]], c1);
  poly(g, [[x0, y0], [x0 - nx, y0 - ny], [x1, y1]], c2);
}
function spark(g, x, y, r, c1, c2) { line(g, x - r, y, x + r, y, c1, 1); line(g, x, y - r, x, y + r, c1, 1); put(g, x, y, c2); }

// ---------- 1ª: cachorro, cabeza redonda, melenita corta ----------
function cub() {
  const g = grid(100, 110), cx = 50;
  // cola con mechón
  stroke(g, (t) => [cx + 22 + 12 * t, 92 - 14 * Math.sin(t * 2.6)], 3, 2.4, 'Y', 20); ellipse(g, cx + 36, 80, 5, 5, 'o');
  // cuerpo
  ellipse(g, cx, 84, 17, 15, 'Y'); ellipse(g, cx - 4, 80, 9, 8, 't'); ellipse(g, cx, 90, 14, 8, 'g');
  ellipse(g, cx - 10, 98, 8, 4.6, 'Y'); ellipse(g, cx + 10, 98, 8, 4.6, 'Y');
  for (const s of [-1, 1]) for (const d of [-2, 2]) line(g, cx + s * 10 + d, 100, cx + s * 10 + d, 101, 'g', 1);
  // melena corta: mechones redondeados
  for (let i = 0; i < 10; i++) { const a = Math.PI * 0.85 + (i / 9) * Math.PI * 1.3; ray(g, cx, 46, a, 22, 34, 6, 'o', 'p'); }
  ellipse(g, cx, 48, 27, 25, 'o'); ellipse(g, cx - 6, 40, 14, 10, 'm');
  // orejas
  for (const s of [-1, 1]) { ellipse(g, cx + s * 20, 28, 7, 7, 'Y'); ellipse(g, cx + s * 20, 29, 3.6, 3.6, 'n'); }
  // cara
  ellipse(g, cx, 52, 19, 18, 'y'); ellipse(g, cx - 4, 44, 10, 6, 'c');
  ellipse(g, cx, 60, 10, 7, 't'); ellipse(g, cx, 56, 3.6, 2.6, 'n');
  line(g, cx, 58, cx, 62, 'n', 1); line(g, cx - 4, 63, cx, 62, 'n', 1); line(g, cx + 4, 63, cx, 62, 'n', 1);
  for (const s of [-1, 1]) { ellipse(g, cx + s * 9, 49, 4.6, 5.2, 'k'); put(g, cx + s * 9 - 1, 47, 'w'); put(g, cx + s * 9 - 1, 48, 'w'); put(g, cx + s * 9 + 1, 51, 's'); }
  ellipse(g, cx - 14, 58, 3, 2, 'o'); ellipse(g, cx + 14, 58, 3, 2, 'o');
  spark(g, 14, 30, 3, 'y', 'w'); spark(g, 88, 62, 2, 'y', 'w');
  outline(g, 'O');
  return trimG(g, MAP);
}

// ---------- 2ª: la actual con destellos alrededor y en la melena ----------
function withSparks() {
  const base = resize(trim(SPRITE_DATA.solario), 1.3);
  const bmap = base.map || Object.fromEntries(base.palette.map((c, i) => [i < 10 ? String(i) : String.fromCharCode(87 + i), c]));
  const rows = base.rows.map((r) => [...r]);
  const pad = 6;
  const W = rows[0].length + pad * 2, H = rows.length + pad * 2;
  const g = Array.from({ length: H }, (_, y) => Array.from({ length: W }, (_, x) => rows[y - pad]?.[x - pad] ?? '.'));
  const map = { ...bmap, '+': '#fffbd0', '*': '#fede93', '!': '#ffffff' };
  const star = (x, y, r) => { for (let d = -r; d <= r; d++) { if (g[y]?.[x + d] === '.') g[y][x + d] = d === 0 ? '!' : '*'; if (g[y + d]?.[x] === '.') g[y + d][x] = d === 0 ? '!' : '*'; } g[y][x] = '!'; };
  const H2 = rows.length;
  for (const [x, y, r] of [[4, 8, 3], [W - 5, 10, 3], [3, H / 2 + 4, 3], [W - 4, H / 2 + 3, 3], [W / 2 - 12, 3, 3], [W / 2 + 14, 3, 2], [5, H - 6, 2], [W - 6, H - 7, 3]]) star(Math.round(x), Math.round(y), r);
  // destellos dentro de la melena (sobre naranja)
  const mane = [];
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (g[y][x] !== '.' && ['#fc8a20', '#f38e34', '#f08f20'].includes(bmap[g[y][x]])) mane.push([x, y]);
  let n = 0; for (const [x, y] of mane) if (((x * 7 + y * 13) % 41) === 0 && n++ < 8) { g[y][x] = '!'; if (g[y][x - 1] && g[y][x - 1] !== '.' && g[y][x - 1] !== 'O') g[y][x - 1] = '+'; if (g[y][x + 1] && g[y][x + 1] !== '.' && g[y][x + 1] !== 'O') g[y][x + 1] = '+'; }
  return { rows: g.map((r) => r.join('')), map };
}

// ---------- 3ª: león grande, melena de rayos de luz ----------
function lion() {
  const g = grid(220, 230), cx = 110, hy = 92;
  // halo de rayos: tres capas (largos naranja, medios amarillos, cortos casi blancos)
  const N = 26;
  for (let i = 0; i < N; i++) { const a = (i / N) * Math.PI * 2 + 0.06; const L = 92 + (i % 2) * 16; ray(g, cx, hy, a, 38, L, 5.4, 'o', 'p'); }
  for (let i = 0; i < N; i++) { const a = ((i + 0.5) / N) * Math.PI * 2 + 0.06; const L = 74 + (i % 3) * 8; ray(g, cx, hy, a, 34, L, 4.2, 'y', 'o'); }
  for (let i = 0; i < 18; i++) { const a = (i / 18) * Math.PI * 2 + 0.2; ray(g, cx, hy, a, 34, 58 + (i % 2) * 8, 3, 's', 'c'); }
  ellipse(g, cx, hy, 46, 44, 'o'); ellipse(g, cx, hy, 42, 40, 'm');
  // cola con mechón de luz
  stroke(g, (t) => [cx + 40 + 24 * t, 198 - 40 * Math.sin(t * 2.2)], 4.6, 3.4, 'Y', 30);
  for (let i = 0; i < 7; i++) ray(g, cx + 66, 168, -1.3 + i * 0.45, 2, 16 + (i % 2) * 5, 3.4, i % 2 ? 'y' : 'o', 'c');
  ellipse(g, cx + 66, 168, 6, 6, 'c');
  // cuerpo sentado, grande
  ellipse(g, cx, 170, 34, 40, 'Y'); ellipse(g, cx - 8, 160, 16, 24, 't'); ellipse(g, cx + 14, 188, 18, 18, 'g');
  for (const s of [-1, 1]) {
    stroke(g, (t) => [cx + s * (18 + 4 * t), 150 + 40 * t], 10, 9, 'Y', 20); ellipse(g, cx + s * 22, 196, 13, 6, 'Y'); ellipse(g, cx + s * 22, 198, 13, 4, 'g');
    for (const d of [-5, 0, 5]) line(g, cx + s * 22 + d, 199, cx + s * 22 + d, 202, 'n', 1);
    ellipse(g, cx + s * 40, 192, 12, 6, 'Y'); for (const d of [-4, 2]) line(g, cx + s * 40 + d, 196, cx + s * 40 + d, 199, 'n', 1);
  }
  // cuello de luz y cabeza
  ellipse(g, cx, 124, 24, 14, 'o');
  ellipse(g, cx, hy, 32, 30, 'y'); ellipse(g, cx - 8, hy - 12, 16, 9, 'c'); ellipse(g, cx + 6, hy + 14, 22, 8, 'Y');
  for (const s of [-1, 1]) { poly(g, [[cx + s * 22, hy - 24], [cx + s * 34, hy - 36], [cx + s * 36, hy - 18]], 'Y'); poly(g, [[cx + s * 25, hy - 24], [cx + s * 33, hy - 32], [cx + s * 34, hy - 21]], 'n'); }
  // hocico
  ellipse(g, cx, hy + 14, 15, 11, 't'); ellipse(g, cx, hy + 8, 6, 4.4, 'n'); put(g, cx - 1, hy + 6, 'c');
  line(g, cx, hy + 11, cx, hy + 17, 'n', 1); line(g, cx - 7, hy + 19, cx, hy + 17, 'n', 1); line(g, cx + 7, hy + 19, cx, hy + 17, 'n', 1);
  for (const s of [-1, 1]) for (const d of [0, 3]) line(g, cx + s * 13, hy + 12 + d, cx + s * 24, hy + 10 + d * 1.4, 's', 1);
  // ojos seguros y brillantes
  for (const s of [-1, 1]) { poly(g, [[cx + s * 5, hy - 2], [cx + s * 20, hy - 8], [cx + s * 20, hy + 3], [cx + s * 7, hy + 4]], 'k'); poly(g, [[cx + s * 8, hy - 2], [cx + s * 18, hy - 6], [cx + s * 18, hy + 1], [cx + s * 9, hy + 2]], 'y'); put(g, cx + s * 14, hy - 3, 'w'); put(g, cx + s * 14 + 1, hy - 3, 'w'); }
  line(g, cx - 22, hy - 12, cx - 4, hy - 3, 'p', 2); line(g, cx + 22, hy - 12, cx + 4, hy - 3, 'p', 2);
  // destellos sueltos
  for (const [x, y, r] of [[22, 40, 5], [196, 70, 4], [14, 150, 3], [204, 150, 4], [60, 8, 3], [168, 12, 3], [30, 206, 3], [194, 214, 3]]) spark(g, x, y, r, 'y', 'w');
  outline(g, 'O');
  return trimG(g, MAP);
}

function shrink(raw, f) { return raw; }

shot([
  { label: '1ª forma', sub: 'cachorro: cabeza redonda y melenita corta', sprite: resize(cub(), 0.6) },
  { label: '2ª forma', sub: 'la actual, con destellos', sprite: withSparks() },
  { label: '3ª forma', sub: 'león grande con la melena hecha de rayos de luz', sprite: resize(lion(), 0.62) },
], 'solario-formas', 4, 'Solario · línea evolutiva', 1500, 1000);
