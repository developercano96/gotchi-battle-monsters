import { SPRITE_DATA } from 'file:///D:/Dev/gotchi-battle-monsters/src/sprites/data.js';
import { trim } from './render.mjs';
import { grid, put, ellipse, poly, rect, line, outline, trimG, shot } from './lib.mjs';
import { toColors, crop, scale, toChars } from './resample.mjs';

const OUT = '#1b1b2d';
const base0 = crop(toColors(SPRITE_DATA.espinoso));
// sin cactus: quita las filas por encima de la franja de púas (más anchas)
const cnt = base0.map((r) => r.filter(Boolean).length);
const spineTop = cnt.findIndex((n) => n >= 30);
const body = crop(base0.map((r, y) => (y < spineTop - 1 ? r.map(() => null) : r)));
const f2 = trim(SPRITE_DATA.espinoso);

function padG(g, l, t, r, b) {
  const o = grid(g[0].length + l + r, g.length + t + b);
  g.forEach((row, y) => row.forEach((v, x) => (o[y + t][x + l] = v)));
  return o;
}

// ---- 1ª: solo el cuerpecito, más pequeño y menos rechoncho, púas pequeñitas ----
function e1() {
  // compacta: más estrecho y bajo; las púas se reducen con la escala
  const s = scale(body, 0.6, 0.64);
  const { g, map } = toChars(s, OUT, {});
  const G = padG(g, 3, 4, 3, 3);
  outline(G, 'O');
  return trimG(G, map);
}

// ---- 3ª: varios cactus, púas hacia fuera (pez globo) y perilla de pinchos ----
function e3() {
  const big = scale(base0, 1.0);
  const { g, map } = toChars(big, OUT, { S: '#f2f5bf', T: '#a5c57d', C: '#2d8b39', D: '#4ea34a', E: '#1f6a2a', P: '#ff79a8', Y: '#ffd84a', X: '#2b8027' });
  const PAD = 12;
  const G = padG(g, PAD, 26, PAD + 6, PAD + 14);
  const H = G.length, W = G[0].length;
  // máscara del cuerpo (todo lo no vacío salvo cactus: se detecta por colores C/E/P/D arriba)
  const solid = (x, y) => G[y]?.[x] && G[y][x] !== '.';
  // cactus extra (se dibujan antes que las púas para que queden detrás/encima de ellas)
  const cactus = (x, y, h, armL, armR, flower) => {
    rect(G, x - 3, y - h, x + 2, y, 'C'); rect(G, x - 3, y - h, x - 2, y, 'D'); rect(G, x + 2, y - h, x + 2, y, 'E');
    ellipse(G, x - 0.5, y - h, 3, 2, 'C');
    if (armL) { rect(G, x - 9, y - armL - 6, x - 7, y - armL, 'C'); rect(G, x - 9, y - armL, x - 3, y - armL + 2, 'C'); ellipse(G, x - 8, y - armL - 6, 1.6, 1.6, 'C'); }
    if (armR) { rect(G, x + 5, y - armR - 6, x + 7, y - armR, 'C'); rect(G, x + 2, y - armR, x + 7, y - armR + 2, 'C'); ellipse(G, x + 6, y - armR - 6, 1.6, 1.6, 'C'); }
    if (flower) { ellipse(G, x - 0.5, y - h - 2, 3, 3, flower); put(G, x - 1, y - h - 3, 'S'); }
  };
  // la silueta de la espalda: primera fila no vacía por columna (en el área de la franja de púas)
  const top = (x) => { for (let y = 0; y < H; y++) if (G[y][x] !== '.') return y; return -1; };
  const cx0 = PAD + Math.round(big[0].length * 0.5);
  [[0.1, 12, 0, 0, 'Y'], [0.26, 17, 7, 0, 'P'], [0.72, 17, 0, 7, 'Y'], [0.86, 11, 0, 0, 'P']].forEach(([f, h, aL, aR, fl]) => {
    const x = PAD + Math.round(big[0].length * f), y = top(x) + 3;
    if (y > 3) cactus(x, y, h, aL, aR, fl);
  });
  // cuatro patas cortas y gruesas (las lejanas, más oscuras)
  const bot = (x) => { for (let y = H - 1; y >= 0; y--) if (G[y][x] !== '.') return y; return -1; };
  const legXs = [0.16, 0.32, 0.46, 0.58].map((f) => PAD + Math.round(big[0].length * f));
  const floor = Math.max(...legXs.map((x) => bot(x))) + 5;
  [[0, 'E'], [2, 'E'], [1, 'C'], [3, 'C']].forEach(([i, col]) => {
    const x = legXs[i], y = bot(x) - 4;
    rect(G, x - 2, y, x + 1, floor - 2, col);
    if (col === 'C') { rect(G, x - 2, y, x - 2, floor - 2, 'D'); rect(G, x + 1, y, x + 1, floor - 2, 'E'); }
    ellipse(G, x - 0.5, floor - 1, 4.4, 2, col);
    for (const dx of [-2, 1]) poly(G, [[x + dx - 1, floor], [x + dx + 1, floor], [x + dx, floor + 3]], 'S');
  });
  // púas hacia fuera por todo el contorno (como un pez globo)
  const inBody = (x, y) => x >= 0 && y >= 0 && x < W && y < H && G[y][x] !== '.';
  const cxm = PAD + big[0].length / 2, cym = 26 + base0.length * 0.52;
  const pts = [];
  for (let a = 0; a < 360; a += 12) {
    const rad = (a * Math.PI) / 180, dx = Math.cos(rad), dy = Math.sin(rad);
    // avanza desde el centro hasta salir del cuerpo
    let r = 0; while (inBody(Math.round(cxm + dx * r), Math.round(cym + dy * r)) && r < 120) r += 0.5;
    pts.push([cxm + dx * (r - 1.5), cym + dy * (r - 1.5), dx, dy]);
  }
  pts.forEach(([x, y, dx, dy], i) => {
    if (dy > 0.6) return; // abajo van las patas
    if (dy < -0.5 && x > PAD + big[0].length * 0.12 && x < PAD + big[0].length * 0.88) return; // la espalda ya tiene cactus y púas
    const len = 6 + (i % 3), nx = -dy, ny = dx;
    poly(G, [[x + nx * 2.2, y + ny * 2.2], [x - nx * 2.2, y - ny * 2.2], [x + dx * len, y + dy * len]], 'S');
    poly(G, [[x, y], [x - nx * 2.2, y - ny * 2.2], [x + dx * len, y + dy * len]], 'T');
  });
  // perilla de pinchos delante de la barbilla
  const rightX = PAD + big[0].length - 1;
  let chinY = 0; for (let y = H - 1; y >= 0; y--) if (G[y][rightX - 12] !== '.' && G[y][rightX - 12]) { chinY = y; break; }
  chinY = Math.min(chinY, 26 + base0.length * 0.72);
  [[rightX - 15, chinY - 2, 0.55, 0.85, 9], [rightX - 9, chinY - 1, 0.95, 0.5, 11], [rightX - 3, chinY - 2, 1, 0.1, 10]].forEach(([x, y, dx, dy, len]) => {
    const nx = -dy, ny = dx;
    poly(G, [[x + nx * 2.4, y + ny * 2.4], [x - nx * 2.4, y - ny * 2.4], [x + dx * len, y + dy * len]], 'S');
    poly(G, [[x, y], [x - nx * 2.4, y - ny * 2.4], [x + dx * len, y + dy * len]], 'T');
  });
  outline(G, 'O');
  return trimG(G, map);
}

shot([
  { label: '1ª forma', sub: 'solo el cuerpecito, púas pequeñas', sprite: e1() },
  { label: '2ª forma — actual', sub: 'sin cambios', sprite: f2 },
  { label: '3ª forma', sub: 'varios cactus, púas tipo pez globo, perilla', sprite: e3() },
], 'espinoso-formas', 5, 'Espinoso · línea evolutiva', 1250, 760);
