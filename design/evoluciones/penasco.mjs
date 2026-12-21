import { SPRITE_DATA } from 'file:///D:/Dev/gotchi-battle-monsters/src/sprites/data.js';
import { trim } from './render.mjs';
import { grid, put, ellipse, poly, rect, line, outline, trimG, shot } from './lib.mjs';

const GRANITE = ['#d6d7de', '#bfc0c9', '#a8a9b4', '#90919d', '#797a86', '#62636f'];
const MARBLE = ['#ececf3', '#d6d6e2', '#bebecf', '#a4a4ba', '#8a8aa2', '#70708a'];
const mapFor = (tones, extra = {}) => ({
  O: '#1b1a26', 0: tones[0], 1: tones[1], 2: tones[2], 3: tones[3], 4: tones[4], 5: tones[5],
  c: '#2c2b3a', s: '#454554', l: '#f4f4fa', K: '#0e0d12', W: '#ffffff', e: '#ffcf5a', E: '#ff9a2a', ...extra,
});

let seed0 = 11;
const mkRnd = (s) => () => ((s = (s * 16807) % 2147483647) / 2147483647);

/** Rellena las celdas 'k' con una textura de piedra tipo Voronoi: facetas de distinto tono + grietas entre ellas. */
function rockify(g, { cells = 14, seed = 5, speck = 0.05, thr = 1.05, bias = 0 } = {}) {
  const r = mkRnd(seed);
  const pts = [];
  g.forEach((row, y) => row.forEach((c, x) => { if (c === 'k') pts.push([x, y]); }));
  const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
  const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
  const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, hw = (x1 - x0) / 2 || 1, hh = (y1 - y0) / 2 || 1;
  let seeds = [pts[Math.floor(r() * pts.length)]];
  while (seeds.length < cells) {
    let best = null, bd = -1;
    for (let k = 0; k < 40; k++) {
      const p = pts[Math.floor(r() * pts.length)];
      const d = Math.min(...seeds.map((s) => (s[0] - p[0]) ** 2 + (s[1] - p[1]) ** 2));
      if (d > bd) { bd = d; best = p; }
    }
    seeds.push(best);
  }
  for (let it = 0; it < 2; it++) { // relajación de Lloyd
    const acc = seeds.map(() => [0, 0, 0]);
    pts.forEach(([x, y]) => { let b = 0, bd = 1e9; seeds.forEach((s, i) => { const d = (s[0] - x) ** 2 + (s[1] - y) ** 2; if (d < bd) { bd = d; b = i; } }); acc[b][0] += x; acc[b][1] += y; acc[b][2]++; });
    seeds = seeds.map((s, i) => (acc[i][2] ? [acc[i][0] / acc[i][2], acc[i][1] / acc[i][2]] : s));
  }
  const hs = seeds.map(() => r());
  pts.forEach(([x, y]) => {
    const ds = seeds.map((s, i) => [Math.hypot(s[0] - x, s[1] - y), i]).sort((a, b) => a[0] - b[0]);
    const [d1, i1] = ds[0], d2 = ds[1][0];
    let ch;
    if (d2 - d1 < thr) ch = 'c';
    else {
      const l = -(((x - cx) / hw) + ((y - cy) / hh)) / 2;
      const ti = Math.max(0, Math.min(5, Math.round(2.3 + bias + l * 1.7 + (hs[i1] - 0.5) * 2.6)));
      ch = String(ti);
      const q = r();
      if (q < speck) ch = 's'; else if (q < speck * 1.6) ch = 'l';
    }
    g[y][x] = ch;
  });
}
function crack(g, x, y, ang, len, rnd, branch = 0.12, tone = 'c') {
  for (let i = 0; i < len; i++) {
    const xr = Math.round(x), yr = Math.round(y);
    if (g[yr]?.[xr] && g[yr][xr] !== '.' && g[yr][xr] !== 'O') g[yr][xr] = tone;
    ang += (rnd() - 0.5) * 1.1;
    x += Math.cos(ang); y += Math.sin(ang);
    if (rnd() < branch && len - i > 6) crack(g, x, y, ang + (rnd() < 0.5 ? 1 : -1) * (0.6 + rnd() * 0.6), Math.floor((len - i) * 0.55), rnd, branch * 0.5, tone);
  }
}
function chip(g, pts) { // arranca un trozo (queda hueco)
  const ys = pts.map((p) => p[1]), xs = pts.map((p) => p[0]);
  const tmp = grid(g[0].length, g.length); poly(tmp, pts, 'x');
  for (let y = 0; y < g.length; y++) for (let x = 0; x < g[0].length; x++) if (tmp[y][x] === 'x') g[y][x] = '.';
}

// ---------- 1ª: piedrita pequeña ----------
function p1() {
  const g = grid(44, 34);
  poly(g, [[4, 25], [8, 22], [9, 26]], 'k'); // colita
  rect(g, 11, 24, 16, 30, 'k'); rect(g, 25, 24, 30, 30, 'k');
  poly(g, [[7, 19], [10, 10], [19, 5], [29, 6], [35, 12], [36, 22], [31, 27], [12, 27]], 'k');
  poly(g, [[33, 14], [40, 17], [42, 21], [41, 24], [34, 25], [31, 20]], 'k');
  poly(g, [[34, 14], [35, 9], [38, 14]], 'k');
  rockify(g, { cells: 8, seed: 21, speck: 0.04, bias: 0.3 });
  rect(g, 37, 17, 38, 19, 'K'); put(g, 37, 17, 'W');
  put(g, 41, 21, 'K');
  outline(g, 'O');
  return trimG(g, mapFor(GRANITE));
}

// ---------- 2ª: rediseño, armadillo claramente de roca ----------
function p2() {
  const rnd = mkRnd(77);
  const g = grid(86, 66);
  poly(g, [[6, 46], [16, 38], [18, 48], [10, 50]], 'k'); // cola
  rect(g, 22, 46, 33, 60, 'k'); rect(g, 49, 46, 60, 60, 'k'); // patas macizas
  poly(g, [[10, 36], [11, 24], [20, 13], [36, 8], [52, 12], [62, 22], [64, 36], [56, 48], [18, 48]], 'k'); // caparazón angular
  poly(g, [[58, 26], [68, 22], [82, 31], [84, 36], [70, 41], [58, 41]], 'k'); // cabeza
  poly(g, [[60, 24], [62, 14], [68, 22]], 'k'); // oreja de roca
  rockify(g, { cells: 18, seed: 33, speck: 0.045 });
  // arrugas de caparazón: grietas marcadas
  crack(g, 22, 12, 1.5, 16, rnd, 0.05); crack(g, 38, 9, 1.6, 22, rnd, 0.07); crack(g, 52, 14, 1.9, 16, rnd, 0.05);
  // desconchones en la silueta
  chip(g, [[18, 14], [23, 11], [21, 16]]); chip(g, [[60, 24], [64, 22], [62, 28]].map(([x, y]) => [x + 2, y + 6]));
  // ojo y nariz
  rect(g, 70, 28, 72, 31, 'K'); put(g, 70, 28, 'W');
  rect(g, 82, 33, 83, 34, 'K');
  // manchas de tierra marrón: más densas abajo (patas, vientre) y algunas en el lomo y las grietas
  const er = mkRnd(2024);
  const blobs = [[26, 58, 9], [54, 58, 10], [40, 50, 8], [72, 40, 6], [18, 40, 6], [46, 20, 5], [32, 14, 4], [60, 30, 5], [78, 36, 4]];
  const earthTone = (d) => (d < 0.45 ? 'b' : d < 0.8 ? 'a' : 'd');
  for (let y = 0; y < g.length; y++) for (let x = 0; x < g[0].length; x++) {
    const v = g[y][x]; if (v === '.' || v === 'O' || v === 'K' || v === 'W') continue;
    let best = 9;
    for (const [bx, by, br] of blobs) { const d = Math.hypot(x - bx, (y - by) * 1.15) / br; if (d < best) best = d; }
    const lowBias = y > 44 ? 0.28 : 0;
    if (best < 1 && er() < 0.88 - best * 0.55 + lowBias) g[y][x] = earthTone(best + (er() - 0.5) * 0.35);
    else if (y > 52 && er() < 0.16) g[y][x] = 'd';
    else if (v === 'c' && y > 34 && er() < 0.7) g[y][x] = 'b';
  }
  // terrones sueltos pegados al cuerpo
  for (const [x, y] of [[20, 50], [58, 54], [34, 56], [64, 46]]) { rect(g, x, y, x + 1, y + 1, 'a'); put(g, x, y, 'd'); }
  outline(g, 'O');
  return trimG(g, mapFor(GRANITE, { a: '#7c5a3a', b: '#5b4027', d: '#9d7a52' }));
}

// ---------- 3ª: bípedo, piedra antigua y dura (granito/mármol) agrietada ----------
function p3Old() {
  const rnd = mkRnd(404);
  const g = grid(120, 150);
  poly(g, [[6, 112], [24, 100], [30, 112], [14, 124]], 'k'); // cola
  poly(g, [[16, 80], [14, 56], [26, 32], [48, 24], [66, 38], [70, 64], [64, 100], [40, 112], [24, 104]], 'k'); // caparazón
  poly(g, [[48, 54], [66, 46], [86, 56], [92, 82], [84, 108], [60, 116], [46, 100]], 'k'); // torso
  rect(g, 50, 112, 68, 136, 'k'); rect(g, 74, 112, 92, 136, 'k'); // piernas
  poly(g, [[44, 134], [70, 134], [74, 146], [40, 146]], 'k'); poly(g, [[72, 134], [98, 134], [104, 146], [70, 146]], 'k'); // pies
  poly(g, [[82, 62], [96, 60], [106, 76], [106, 96], [96, 104], [84, 96]], 'k'); // brazo
  poly(g, [[94, 98], [110, 96], [114, 108], [104, 116], [92, 112]], 'k'); // puño
  poly(g, [[70, 40], [80, 28], [96, 28], [104, 38], [100, 54], [76, 54]], 'k'); // cabeza
  poly(g, [[96, 38], [112, 42], [116, 50], [100, 54]], 'k'); // hocico
  poly(g, [[74, 32], [74, 20], [84, 28]], 'k'); // oreja
  // restos flotando
  poly(g, [[8, 70], [14, 66], [16, 72], [10, 76]], 'k'); poly(g, [[4, 88], [8, 84], [10, 90]], 'k'); poly(g, [[110, 130], [116, 126], [118, 134], [112, 136]], 'k');
  // trozos arrancados (roto)
  chip(g, [[26, 34], [34, 28], [32, 40], [28, 44]]); chip(g, [[62, 40], [68, 44], [64, 52]]);
  chip(g, [[84, 100], [92, 96], [90, 108]]); chip(g, [[52, 130], [58, 128], [56, 138]]); chip(g, [[98, 62], [104, 66], [100, 70]]);
  rockify(g, { cells: 44, seed: 909, speck: 0.07, thr: 1.0, bias: -0.2 });
  // grietas largas
  crack(g, 36, 30, 1.2, 52, rnd, 0.1); crack(g, 56, 56, 1.8, 46, rnd, 0.1); crack(g, 88, 62, 1.3, 36, rnd, 0.1);
  crack(g, 62, 114, 1.5, 22, rnd, 0.08); crack(g, 82, 28, 2.0, 20, rnd, 0.1); crack(g, 24, 74, 0.3, 34, rnd, 0.1);
  // ojo: ascua dentro de la roca
  rect(g, 90, 38, 93, 42, 'K'); put(g, 91, 39, 'e'); put(g, 92, 40, 'E');
  rect(g, 112, 46, 113, 47, 'K');
  outline(g, 'O');
  return trimG(g, mapFor(MARBLE));
}

// ---------- 3ª: armadillo de mármol, encorvado, con volumen (sombreado esférico + placas) ----------
function p3() {
  const W = 140, H = 96, g = grid(W, H);
  const M = (a, b) => Math.max(0, Math.min(5, Math.round(a + b)));
  const tone = (t) => String(M(t, 0));
  const GROUND = 86;
  // luz desde arriba-izquierda
  const L = (() => { const v = [-0.55, -0.75, 0.5]; const n = Math.hypot(...v); return v.map((c) => c / n); })();
  const lit = (nx, ny, nz) => nx * L[0] + ny * L[1] + nz * L[2];
  // cilindro/elipsoide sombreado: pinta una elipse con relieve esférico
  const ball = (cx, cy, rx, ry, base = 2.6, gain = 3.4, only = null) => {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
      const nx = (x + 0.5 - cx) / rx, ny = (y + 0.5 - cy) / ry, r2 = nx * nx + ny * ny; if (r2 > 1) continue;
      if (only && !only(x, y)) continue;
      const nz = Math.sqrt(1 - r2), i = lit(nx, ny, nz);
      put(g, x, y, tone(base - gain * (i - 0.35)));
    }
  };
  // extremidad con sección redonda: trazo con tono según distancia al eje (luz arriba-izquierda)
  const limb = (pts, r0, r1, dark = 0) => {
    for (let s = 0; s <= 40; s++) {
      const t = s / 40, k = Math.min(pts.length - 2, Math.floor(t * (pts.length - 1))), u = t * (pts.length - 1) - k;
      const cx = pts[k][0] + (pts[k + 1][0] - pts[k][0]) * u, cy = pts[k][1] + (pts[k + 1][1] - pts[k][1]) * u, r = r0 + (r1 - r0) * t;
      for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
        const nx = (x + 0.5 - cx) / r, ny = (y + 0.5 - cy) / r, r2 = nx * nx + ny * ny; if (r2 > 1) continue;
        const i = lit(nx, ny, Math.sqrt(1 - r2));
        put(g, x, y, tone(2.9 + dark - 3 * (i - 0.35)));
      }
    }
  };
  const claws = (x, y, dir, n, len, col = 'W') => { for (let i = 0; i < n; i++) poly(g, [[x + dir * i * 0, y + i * 3.4 - 2], [x + dir * 3, y + i * 3.4 + 0.6], [x + dir * (len + i * 0.6), y + i * 3.4 + 2.2 + i * 0.6]], col); };

  // ---- extremidades lejanas (más oscuras, detrás) ----
  limb([[54, 66], [52, 78], [54, 86]], 8, 6.4, 1.6); ellipse(g, 59, 86, 8, 3, '4');
  limb([[84, 62], [90, 74], [98, 84]], 7, 5.6, 1.6); claws(100, 82, 1, 3, 8, '2');
  // ---- cola acorazada ----
  poly(g, [[22, 52], [8, 62], [1, 74], [6, 72], [18, 68], [28, 62]], '4');
  for (let i = 0; i < 4; i++) line(g, 20 - i * 5, 56 + i * 4, 24 - i * 5, 64 + i * 3, 'c', 1);
  // ---- caparazón: cúpula con relieve (cuerpo) ----
  const cx = 54, cy = 52, rx = 40, ry = 34;
  ball(cx, cy, rx, ry, 2.7, 3.6, (x, y) => y <= 74);
  // bandas centrales (como las de un armadillo) y escudos de placas delante y detrás
  const inShell = (x, y) => { const nx = (x + 0.5 - cx) / rx, ny = (y + 0.5 - cy) / ry; return nx * nx + ny * ny <= 1 && y <= 74; };
  const darker = (x, y, d) => { const v = g[y][x]; if (v >= '0' && v <= '5') g[y][x] = String(Math.min(5, +v + d)); };
  const lighter = (x, y, d) => { const v = g[y][x]; if (v >= '0' && v <= '5') g[y][x] = String(Math.max(0, +v - d)); };
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    if (!inShell(x, y)) continue;
    if (x >= 38 && x <= 70) {                                  // bandas: cada una solapa a la siguiente
      const bx = x - 0.1 * (y - cy) * ((x - 54) / 16);
      const k = Math.floor((bx - 38) / 4.6), u = (bx - 38) - k * 4.6;
      if (u < 0.9) g[y][x] = 'c'; else if (u < 2) darker(x, y, 1); else if (u > 3.6) lighter(x, y, 1);
    } else {                                                   // escudos: placas escalonadas
      const row = Math.floor((y - 12) / 6), off = (row % 2) * 3, u = (x + off) % 6, v = (y - 12) % 6;
      if (u === 0 || v === 0) g[y][x] = 'c'; else if (v === 1 || u === 1) lighter(x, y, 1); else if (v >= 4 || u >= 4) darker(x, y, 1);
    }
  }
  // sombra de contacto del escudo trasero sobre la cola y reborde inferior del caparazón
  for (let x = 16; x <= 92; x++) { for (let y = 70; y <= 74; y++) if (inShell(x, y)) darker(x, y, y >= 73 ? 2 : 1); }
  // ---- pata trasera cercana: muslo grande + pie con garras ----
  ball(32, 68, 12, 13, 2.4, 3.2);
  limb([[30, 74], [28, 82], [30, 87]], 7.4, 6, 0);
  ellipse(g, 36, 87, 10, 3.6, '2'); claws(44, 83, 1, 3, 7);
  for (let i = 0; i < 3; i++) put(g, 30 + i * 3, 74, 'c');
  line(g, 22, 70, 40, 78, 'c', 1);
  // ---- cabeza larga y puntiaguda (armadillo), agachada ----
  const head = [[78, 36], [90, 32], [104, 40], [118, 54], [121, 60], [113, 63], [98, 62], [84, 58], [76, 50]];
  poly(g, head, 'p');
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (g[y][x] === 'p') {
    // relieve: más claro arriba, más oscuro abajo y hacia la punta
    const t = (y - 32) / 32;
    g[y][x] = tone(1.3 + 3.2 * t + (x > 108 ? 0.4 : 0));
  }
  // escudo de la cabeza: placas
  for (let y = 33; y <= 54; y++) for (let x = 78; x <= 112; x++) if (g[y][x] >= '0' && g[y][x] <= '5') { const v = (x + y * 0.8) % 7; if (v < 0.9 && y < 52) g[y][x] = 'c'; }
  line(g, 80, 55, 118, 60, 'c', 1);                                   // boca
  ellipse(g, 98, 56, 14, 2.6, '5');                                   // sombra bajo la mandíbula
  rect(g, 119, 57, 121, 59, 'K');                                      // nariz
  rect(g, 96, 42, 99, 46, 'K'); put(g, 97, 43, 'e'); put(g, 98, 44, 'E'); line(g, 92, 39, 103, 44, 'c', 2);     // ojo con ceño
  ball(86, 33, 4, 6, 2.4, 2.6);                                        // oreja redonda pequeña
  // ---- pata delantera cercana: antebrazo fuerte con garras de excavar ----
  ball(78, 62, 10, 10, 2.5, 3.2);
  limb([[78, 66], [90, 76], [102, 82]], 8, 6.6, 0);
  ball(104, 82, 6, 5.4, 2.4, 2.6);
  claws(108, 79, 1, 3, 11);
  line(g, 72, 62, 84, 70, 'c', 1);
  // ---- detalles de roca: grietas finas y astillas ----
  const rnd = mkRnd(88);
  crack(g, 44, 24, 1.7, 22, rnd, 0.08); crack(g, 70, 28, 1.9, 16, rnd, 0.06);
  chip(g, [[26, 46], [30, 41], [30, 48]]); chip(g, [[84, 52], [88, 50], [86, 56]]);
  // motas de brillo del mármol
  for (let i = 0; i < 40; i++) { const x = Math.floor(rnd() * W), y = Math.floor(rnd() * H); if (g[y][x] >= '1' && g[y][x] <= '3' && rnd() < 0.9) g[y][x] = 'l'; }
  // sombra de apoyo en el suelo (da profundidad)
  for (let x = 20; x <= 112; x++) for (let y = GROUND + 2; y <= GROUND + 4; y++) if (g[y][x] === '.' && ((x + y) % 2 === 0 || y === GROUND + 2)) g[y][x] = 's';
  outline(g, 'O');
  return trimG(g, mapFor(MARBLE));
}

const f2old = trim(SPRITE_DATA.penasco);
shot([
  { label: '1ª forma', sub: 'piedra pequeñita', sprite: p1() },
  { label: '2ª forma', sub: 'armadillo de roca con detalles de tierra', sprite: p2() },
  { label: '3ª forma', sub: 'armadillo de mármol, encorvado, con volumen', sprite: p3() },
], 'penasco-formas', 5, 'Peñasco · línea evolutiva', 1500, 700);
