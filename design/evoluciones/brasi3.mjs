import { readFileSync } from 'node:fs';
import { SPRITE_DATA } from 'file:///D:/Dev/gotchi-battle-monsters/src/sprites/data.js';
import { trim } from './render.mjs';
import { grid, put, ellipse, poly, rect, line, stroke, outline, trimG, shot } from './lib.mjs';

const MAP = {
  O: '#1a0e0b', B: '#7a4423', H: '#9b5d31', J: '#b06f3d', S: '#55301a', D: '#40220f', X: '#2e1709',
  c: '#cdb07a', d: '#e8d2a2', e: '#a2804f',
  r: '#9c1d0e', o: '#fb5b21', a: '#ff9a2e', y: '#fed141', n: '#fff3a8',
  W: '#ffffff', w: '#e9e2d4', g: '#b9b0a2', q: '#2a1020', t: '#e0566a', k: '#0d0707', E: '#ffe14a',
};

// pinta solo encima de celdas que ya son `only`
function shade(g, fn, r0, r1, c, only = 'B', steps = 80) {
  const t = grid(g[0].length, g.length);
  stroke(t, fn, r0, r1, c, steps);
  for (let y = 0; y < g.length; y++) for (let x = 0; x < g[0].length; x++) if (t[y][x] !== '.' && g[y][x] === only) g[y][x] = c;
}
function flame(g, cx, baseY, H, hw, lean = 0, cols = ['o', 'a', 'y']) {
  for (let k = 0; k < H; k++) {
    const t = k / (H - 1 || 1);
    const w = Math.max(0, Math.round(hw * Math.pow(t, 0.7) + (k === 0 ? 0 : 0.2)));
    const x = cx - lean * (1 - t) * (1 + 0.25 * Math.sin(k * 0.9));
    const y = baseY - (H - 1 - k);
    for (let dx = -w; dx <= w; dx++) {
      let c = cols[0];
      if (Math.abs(dx) <= Math.max(0, w - 1) && t > 0.22) c = cols[1];
      if (Math.abs(dx) <= Math.floor(w * 0.45) && t > 0.5) c = cols[2];
      put(g, x + dx, y, c);
    }
  }
}

function brasiAttack({ fireK = 1, step = 2 } = {}) {
  const W = 240, H = 160;
  const g = grid(W, H);
  const spine = (t) => [52 + 72 * t, 66 + 16 * t * t + 2 * t];     // lomo: la grupa arriba, el pecho agachado
  // ---- cola levantada ----
  const tail = (t) => [50 - 34 * t, 66 - 40 * Math.sin(t * 1.5)];
  stroke(g, tail, 9, 5.5, 'B'); shade(g, (t) => { const [x, y] = tail(t); return [x + 1, y - 3]; }, 3, 2, 'H');
  // ---- patas lejanas (más oscuras) ----
  // trasera lejana
  stroke(g, (t) => [64 + 8 * t, 78 + 14 * t], 9, 6, 'S'); stroke(g, (t) => [72 - 14 * t, 92 + 22 * t], 6, 4.6, 'S');
  ellipse(g, 56, 118, 9, 3.6, 'D');
  // delantera lejana, adelantada y alzada
  stroke(g, (t) => [126 + 24 * t, 94 + 14 * t], 7, 5, 'S'); stroke(g, (t) => [150 + 30 * t, 108 + 12 * t], 5, 4.6, 'S');
  ellipse(g, 186, 124, 8, 4, 'D');
  for (const d of [0, 5, 10]) poly(g, [[190 + d, 121], [194 + d, 124], [202 + d, 130], [193 + d, 128]], 'g');
  // ---- cuerpo ----
  stroke(g, spine, 19, 21, 'B');
  ellipse(g, 52, 72, 18, 20, 'B');           // grupa
  ellipse(g, 124, 80, 20, 22, 'B');          // pecho/hombros
  shade(g, (t) => { const [x, y] = spine(t); return [x, y - 12]; }, 7, 7, 'H');
  shade(g, (t) => { const [x, y] = spine(t); return [x + 4, y - 14]; }, 3, 3, 'J');
  shade(g, (t) => { const [x, y] = spine(t); return [x, y + 17]; }, 9, 9, 'S');
  // ---- pata trasera cercana: muslo + caña + pie, agazapada ----
  ellipse(g, 56, 80, 19, 21, 'B'); ellipse(g, 52, 70, 12, 11, 'H'); ellipse(g, 52, 68, 6, 5, 'J');
  stroke(g, (t) => [58 + 4 * t, 92 + 8 * t], 9, 6, 'B');
  stroke(g, (t) => [64 - 26 * t, 100 + 18 * t], 6.4, 4.8, 'B');
  stroke(g, (t) => [64 - 24 * t, 99 + 18 * t], 2, 1.4, 'H');
  ellipse(g, 48, 121, 14, 4.4, 'S'); ellipse(g, 47, 120, 12, 2.6, 'B');
  for (const d of [0, 5, 10]) poly(g, [[56 + d, 120], [59 + d, 121], [61 + d, 126]], 'W');
  // ---- pata delantera cercana: estirada hacia delante con garras ----
  ellipse(g, 118, 84, 14, 16, 'B');
  stroke(g, (t) => [120 + 16 * t, 92 + 18 * t], 10, 7, 'B');
  stroke(g, (t) => [136 + 24 * t, 110 + 16 * t], 7, 5.6, 'B');
  stroke(g, (t) => [122 + 16 * t, 92 + 18 * t], 2.4, 1.6, 'H');
  ellipse(g, 166, 130, 12, 5.4, 'S'); ellipse(g, 165, 128.4, 10, 3.4, 'B');
  for (const d of [0, 5, 10]) poly(g, [[171 + d, 127], [175 + d, 130], [184 + d, 137], [174 + d, 134]], 'W');
  // ---- pecho con pelaje claro ----
  ellipse(g, 138, 90, 10, 15, 'c'); ellipse(g, 135, 86, 6, 10, 'd');
  for (let i = 0; i < 5; i++) poly(g, [[130 + i * 4, 100 + (i % 2) * 2], [135 + i * 4, 100], [133 + i * 4, 108 + (i % 2) * 3]], 'c');
  // ---- cabeza: cuello grueso, cráneo, hocico con la boca abierta ----
  stroke(g, (t) => [128 + 22 * t, 66 + 8 * t], 17, 15, 'B');
  ellipse(g, 154, 74, 17, 15, 'B'); ellipse(g, 150, 66, 10, 6, 'H');
  // hocico superior
  poly(g, [[158, 62], [184, 68], [206, 80], [207, 87], [176, 88], [156, 84]], 'B');
  poly(g, [[160, 64], [182, 69], [202, 80], [180, 78]], 'H');
  poly(g, [[160, 80], [186, 85], [206, 86], [176, 90], [158, 86]], 'S');
  // boca (interior) y mandíbula inferior
  poly(g, [[162, 86], [206, 87], [198, 102], [170, 104]], 'q');
  poly(g, [[158, 92], [196, 100], [190, 112], [160, 104]], 'S'); poly(g, [[162, 96], [190, 103], [188, 109], [164, 103]], 'B');
  ellipse(g, 182, 99, 10, 3.6, 't');
  // colmillos
  for (const [x, l] of [[170, 11], [180, 13], [192, 11], [201, 9]]) poly(g, [[x - 2.4, 87], [x + 2.4, 87], [x, 87 + l]], 'W');
  for (const [x, l] of [[176, 8], [188, 9], [196, 7]]) poly(g, [[x - 2, 103], [x + 2, 100], [x + 1, 100 - l]], 'W');
  // nariz y ojo
  ellipse(g, 206, 81, 3.6, 3.2, 'k');
  poly(g, [[158, 66], [176, 70], [172, 78], [160, 74]], 'E'); rect(g, 166, 68, 168, 76, 'k'); put(g, 165, 69, 'n');
  line(g, 150, 56, 182, 70, 'X', 4.4);                   // ceño muy fruncido
  // arrugas del hocico (gruñido)
  line(g, 190, 74, 198, 78, 'X', 1); line(g, 186, 72, 194, 76, 'X', 1);
  // orejas pegadas hacia atrás
  poly(g, [[146, 58], [118, 44], [140, 70]], 'S'); poly(g, [[142, 60], [124, 50], [138, 66]], 'D');
  poly(g, [[158, 62], [128, 40], [150, 68]], 'B'); poly(g, [[154, 62], [134, 46], [148, 66]], 'D');
  // pelo erizado del cuello/barbilla
  for (let i = 0; i < 4; i++) poly(g, [[142 + i * 5, 84], [147 + i * 5, 86], [143 + i * 5, 96 + (i % 2) * 3]], 'c');
  // ---- relieve: rayas de tigre, músculos y costillas ----
  for (let i = 0; i < 7; i++) { const x0 = 66 + i * 9, y0 = 66 + i * 1.6; shade(g, (t) => [x0 + 3 * t, y0 + 16 * t], 1.7, 1.1, 'S', 'B', 12); }
  shade(g, (t) => [100 + 28 * t, 62 + 6 * t], 3, 2.4, 'J', 'B', 20);                                        // luz del hombro
  shade(g, (t) => [118 + 6 * t, 70 + 20 * t], 2, 1.6, 'S', 'B', 20);                                        // hendidura hombro/pecho
  shade(g, (t) => [56 + 40 * t, 96 + 6 * t], 3, 3.4, 'D', 'S', 20);                                         // vientre más oscuro
  for (let i = 0; i < 4; i++) shade(g, (t) => [84 + i * 8 + 2 * t, 86 + 8 * t], 1.2, 1, 'D', 'S', 8);      // costillas
  for (let i = 0; i < 5; i++) poly(g, [[56 + i * 4.4, 86], [60 + i * 4.4, 88], [57 + i * 4.4, 96 + (i % 2) * 3]], 'S');
  // mejillas erizadas y sombra bajo el ceño (más enfadado)
  poly(g, [[156, 60], [186, 68], [183, 73], [158, 68]], 'X');
  for (let i = 0; i < 3; i++) poly(g, [[154, 80 + i * 3], [160, 82 + i * 3], [148 - i, 88 + i * 4]], 'H');
  outline(g, 'O');

  // ---- melena de fuego continua: de la nuca hasta la cola ----
  const top = (x) => { for (let y = 0; y < H; y++) if (g[y][x] !== '.' && g[y][x] !== 'O') return y; return -1; };
  const fl = grid(W, H);
  // base de brasa pegada al lomo
  for (let x = 40; x <= 150; x++) { const ty = top(x); if (ty > 0) for (let y = ty - 3; y <= ty + 4; y++) put(fl, x, y, y < ty ? 'r' : 'o'); }
  for (let x = 40; x <= 150; x += step) {
    const ty = top(x); if (ty < 0) continue;
    const hh = Math.round((15 + 8 * Math.abs(Math.sin(x * 0.37)) + 5 * Math.abs(Math.sin(x * 0.91))) * fireK);
    const big = x > 120 ? 0.8 : 1;                      // más baja junto a la nuca
    flame(fl, x, ty + 2, Math.round(hh * big), Math.max(2.6, 3.4 * fireK), 3 + (x % 6) * 0.35);
  }
  // cola: gran penacho
  const tt = tail(1);
  flame(fl, tt[0], tt[1] + 4, Math.round(30 * fireK), 6.4 * Math.max(0.8, fireK), 4); flame(fl, tt[0] + 6, tt[1] + 6, Math.round(22 * fireK), 5 * Math.max(0.8, fireK), 3.4); flame(fl, tt[0] - 6, tt[1] + 6, Math.round(20 * fireK), 4.4 * Math.max(0.8, fireK), 4.4);
  for (let t = 0.1; t < 1; t += 0.12) { const [x, y] = tail(t); if (fireK >= 1 || t > 0.5) flame(fl, x - 1, y - 2, Math.round((14 + 8 * Math.sin(t * 9)) * fireK), 3, 3.4); }
  // volcado: sobre vacío y contorno, nunca sobre el cuerpo salvo por debajo de la base
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (fl[y][x] !== '.') {
    const cur = g[y][x];
    if (cur === '.' || cur === 'O') g[y][x] = fl[y][x];
    else if (y <= top(x) + 4 && x > 36 && x < 152 && (cur === 'B' || cur === 'H' || cur === 'J')) g[y][x] = fl[y][x];
  }
  // contorno rojo oscuro del fuego
  const fs = new Set(['o', 'a', 'y', 'r']);
  const fg = g.map((r) => [...r]); outline(fg, 'r', fs);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (g[y][x] === '.' && fg[y][x] === 'r') g[y][x] = 'r';
  // chispas
  for (const [x, y] of [[100, 18], [78, 12], [60, 22], [30, 6], [14, 14], [120, 30], [20, 40], [90, 6], [44, 10], [138, 42]]) if (g[y]?.[x] === '.') { g[y][x] = 'a'; if (g[y][x + 1] === '.') g[y][x + 1] = 'y'; }
  return trimG(g, MAP);
}


import { toColors, scale, toChars } from './resample.mjs';
const MAP_BROWN = MAP;
const MAP_ORANGE = { ...MAP, B: '#ee8a2c', H: '#f7a54c', J: '#ffc274', S: '#c4601a', D: '#9a4410', X: '#5e2408', c: '#f8dca0', d: '#fff0cc', e: '#d9b87a', g: '#d9d2c2' };
function shrink(raw, f, map) {
  const m = { ...raw.map, ...map };
  const col = raw.rows.map((r) => [...r].map((ch) => (ch === '.' || ch === 'O' ? null : m[ch])));
  const { g, map: mm } = toChars(scale(col, f), '#1a0e0b');
  const G = Array.from({ length: g.length + 6 }, (_, y) => Array.from({ length: g[0].length + 6 }, (_, x) => g[y - 3]?.[x - 3] ?? '.'));
  outline(G, 'O');
  return trimG(G, mm);
}
const f2 = shrink(brasiAttack({ fireK: 0.5, step: 4 }), 0.42, MAP_ORANGE);
const f3 = shrink(brasiAttack({ fireK: 1, step: 2 }), 0.52, MAP_BROWN);
shot([
  { label: '2ª forma', sub: 'posición de ataque, enfadado', sprite: f2 },
  { label: '3ª forma', sub: 'más pequeña, orejas pegadas', sprite: f3 },
], 'brasi3-ataque', 5, 'Brasi · 2ª y 3ª forma', 1400, 760);
