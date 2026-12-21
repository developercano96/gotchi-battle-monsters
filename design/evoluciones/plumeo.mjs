import { SPRITE_DATA } from 'file:///D:/Dev/gotchi-battle-monsters/src/sprites/data.js';
import { trim } from './render.mjs';
import { scale, toChars } from './resample.mjs';
import { grid, put, ellipse, poly, rect, line, stroke, outline, trimG, shot } from './lib.mjs';

const MAP2 = {
  O: '#122038', a: '#86c7ed', b: '#5aa8e8', c: '#3f86d0', d: '#2a62ab', e: '#1b4a8c', w: '#f2fbfd', k: '#101112', W: '#ffffff',
  o: '#fbb24a', p: '#fbb0c0', n: '#1d2dfa', m: '#0305c5', f: '#a9eaf8',
};
const MAP3 = {
  O: '#0b1226', a: '#2f64b4', b: '#24509a', c: '#1b3c7c', d: '#142e62', e: '#0e2148', G: '#ffd24a', g: '#e8a92c', h: '#a8741c', H: '#fff0a8',
  w: '#fff3cf', u: '#e8d6a0', k: '#101112', W: '#ffffff', A: '#ffb02a', p: '#f6a8b8', n: '#3a86e6', m: '#1d5cc0', r: '#7a3b12',
};

function feather(g, x0, y0, ang, len, w, main, tip, tipLen = 0.28) {
  const dx = Math.cos(ang), dy = Math.sin(ang), nx = -dy, ny = dx;
  const mid = len * (1 - tipLen);
  poly(g, [[x0 + nx * w * 0.5, y0 + ny * w * 0.5], [x0 - nx * w * 0.5, y0 - ny * w * 0.5], [x0 + dx * mid - nx * w * 0.5, y0 + dy * mid - ny * w * 0.5], [x0 + dx * mid + nx * w * 0.5, y0 + dy * mid + ny * w * 0.5]], main);
  poly(g, [[x0 + dx * mid + nx * w * 0.5, y0 + dy * mid + ny * w * 0.5], [x0 + dx * mid - nx * w * 0.5, y0 + dy * mid - ny * w * 0.5], [x0 + dx * len, y0 + dy * len]], tip);
}

// ---------- 2ª: más estilizado y más azul ----------
function p2(noOut = false) {
  const g = grid(76, 116), cx = 38;
  // cola
  for (const [dx, a] of [[-5, 0.12], [5, -0.12], [0, 0]]) feather(g, cx + dx, 80, Math.PI / 2 + a, 28, 7, 'd', 'e', 0.3);
  // alas plegadas largas
  for (const s of [-1, 1]) {
    stroke(g, (t) => [cx + s * (17 - 3 * t), 46 + 40 * t], 7, 2.6, 'd');
    stroke(g, (t) => [cx + s * (15 - 3 * t), 46 + 36 * t], 3.2, 1.2, 'c');
  }
  // patas
  for (const s of [-1, 1]) {
    stroke(g, (t) => [cx + s * 6, 86 + 14 * t], 3, 2.4, 'c');
    for (const d of [-4, 0, 4]) line(g, cx + s * 6, 102, cx + s * 6 + d, 106, 'o', 2);
  }
  // cuerpo esbelto
  ellipse(g, cx, 62, 16.5, 27, 'c'); ellipse(g, cx - 5, 52, 9, 17, 'b'); ellipse(g, cx + 6, 74, 10, 14, 'd');
  // babero blanco con ribete azul
  ellipse(g, cx, 64, 11, 21, 'n'); ellipse(g, cx + 1, 65, 9, 19, 'w');
  ellipse(g, cx + 1, 68, 7, 13, 'W');
  // cabeza más fina
  ellipse(g, cx, 28, 14.4, 14, 'b'); ellipse(g, cx - 3, 22, 9, 8, 'a'); ellipse(g, cx + 5, 36, 9, 5, 'c');
  // cresta de plumas largas
  for (const [dx, a, l] of [[-7, -0.5, 18], [0, 0, 24], [7, 0.5, 18]]) feather(g, cx + dx, 18, -Math.PI / 2 + a, l, 7, 'a', 'f', 0.4);
  // cara
  for (const s of [-1, 1]) { ellipse(g, cx + s * 7.5, 28.5, 3, 3.6, 'k'); put(g, cx + s * 7.5 - 1, 27, 'W'); ellipse(g, cx + s * 12, 34, 3.4, 2.6, 'p'); }
  poly(g, [[cx - 3, 31], [cx + 3, 31], [cx, 40]], 'o');
  if (!noOut) outline(g, 'O');
  return trimG(g, MAP2);
}

// ---------- 3ª: ave real, alas abiertas, plumaje más oscuro con dorados ----------
function p3(noOut = false) {
  const g = grid(176, 150), cx = 88;
  // alas abiertas: abanico de plumas
  for (const s of [-1, 1]) {
    const sx = cx + s * 14, sy = 56;
    // plumas primarias (atrás) y secundarias
    const N = 9;
    for (let i = 0; i < N; i++) {
      const t = i / (N - 1);
      const ang = (s < 0 ? Math.PI : 0) + s * (-0.95 + 1.9 * t) * (s < 0 ? -1 : 1) * -1;
      const a = s > 0 ? -0.78 + 1.2 * t : Math.PI + 0.78 - 1.2 * t;
      const len = 74 - 14 * t;
      feather(g, sx, sy, a, len, 12, i % 2 ? 'b' : 'c', 'g', 0.16);
    }
    // cubiertas (más claras, cerca del hombro)
    for (let i = 0; i < 6; i++) {
      const t = i / 5, a = s > 0 ? -0.7 + 1.1 * t : Math.PI + 0.7 - 1.1 * t;
      feather(g, sx, sy, a, 40, 11, 'a', 'G', 0.16);
    }
    ellipse(g, cx + s * 22, 56, 12, 10, 'a');
  }
  // cola en abanico
  for (const [dx, a, l] of [[-12, 0.95, 40], [-9, 0.7, 46], [-6, 0.45, 52], [-3, 0.2, 56], [0, 0, 58], [3, -0.2, 56], [6, -0.45, 52], [9, -0.7, 46], [12, -0.95, 40]]) feather(g, cx + dx * 0.5, 84, Math.PI / 2 + a, l, 11, 'd', 'g', 0.3);
  // patas doradas con garras
  for (const s of [-1, 1]) {
    stroke(g, (t) => [cx + s * 11, 94 + 18 * t], 5.2, 4.6, 'O');
    for (const d of [-7, -2, 3, 8]) line(g, cx + s * 11 + d * 0.3, 111, cx + s * 11 + d, 118, 'O', 4);
  }
  for (const s of [-1, 1]) {
    stroke(g, (t) => [cx + s * 11, 94 + 18 * t], 3.6, 3, 'G');
    stroke(g, (t) => [cx + s * 11 + 1, 94 + 18 * t], 1.2, 1, 'g');
    for (const d of [-7, -2, 3, 8]) line(g, cx + s * 11 + d * 0.3, 111, cx + s * 11 + d, 118, 'G', 2);
  }
  // cuerpo
  ellipse(g, cx, 66, 20, 30, 'b'); ellipse(g, cx - 6, 54, 10, 18, 'a'); ellipse(g, cx + 8, 80, 11, 14, 'c');
  // pechera crema con bandas doradas
  ellipse(g, cx, 70, 12.5, 24, 'g'); ellipse(g, cx + 0.5, 70.5, 11, 22.5, 'w');
  for (let y = 56; y <= 86; y += 7) line(g, cx - 8, y, cx + 8, y + 2, 'G', 1);
  ellipse(g, cx - 3, 62, 5, 9, 'W');
  // collar dorado
  ellipse(g, cx, 44, 15, 4.4, 'g'); ellipse(g, cx, 43, 14, 3, 'G');
  // cabeza
  ellipse(g, cx, 28, 16.5, 15.4, 'b'); ellipse(g, cx - 4, 22, 10, 8.6, 'a');
  // corona de plumas doradas
  for (const [dx, a, l] of [[-14, -1.15, 12], [-10, -0.85, 15], [-5, -0.4, 17], [0, 0, 19], [5, 0.4, 17], [10, 0.85, 15], [14, 1.15, 12]]) feather(g, cx + dx, 21, -Math.PI / 2 + a, l, 5, 'g', 'G', 0.75);
  ellipse(g, cx, 15, 14, 3.4, 'h'); ellipse(g, cx, 14, 13, 2.2, 'g');
  for (const dx of [-9, -3, 3, 9]) poly(g, [[cx + dx - 2.4, 20], [cx + dx + 2.4, 20], [cx + dx, 10]], 'a');
  // ojos ámbar, mirada real
  for (const s of [-1, 1]) {
    ellipse(g, cx + s * 8.5, 29, 4.6, 4.4, 'A'); ellipse(g, cx + s * 8.2, 29.4, 2.4, 3.2, 'k'); put(g, cx + s * 8.2 - 1, 27.6, 'W');
    line(g, cx + s * 13, 24, cx + s * 4, 26.4, 'e', 2);
  }
  // pico dorado curvo
  poly(g, [[cx - 4.4, 31], [cx + 4.4, 31], [cx + 2.4, 38.5], [cx, 42], [cx - 1.4, 38]], 'G'); poly(g, [[cx, 31], [cx + 4.4, 31], [cx + 2.4, 38.5], [cx, 42]], 'g');
  if (!noOut) outline(g, 'O');
  return trimG(g, MAP3);
}

function shrink(raw, f, outlineHex) {
  const col = raw.rows.map((r) => [...r].map((ch) => (ch === '.' ? null : raw.map[ch])));
  const { g, map } = toChars(scale(col, f), outlineHex);
  const G = Array.from({ length: g.length + 6 }, (_, y) => Array.from({ length: g[0].length + 6 }, (_, x) => g[y - 3]?.[x - 3] ?? '.'));
  outline(G, 'O');
  return trimG(G, map);
}
shot([
  { label: '1ª forma', sub: 'el actual (bebé)', sprite: trim(SPRITE_DATA.plumeo) },
  { label: '2ª forma', sub: 'más estilizado y más azul', sprite: shrink(p2(true), 0.82, '#122038') },
  { label: '3ª forma', sub: 'ave real: alas abiertas, plumaje oscuro y dorado', sprite: shrink(p3(true), 0.8, '#0b1226') },
], 'plumeo-formas', 4, 'Plumeo · línea evolutiva', 1500, 720);
