import { SPRITE_DATA } from 'file:///D:/Dev/gotchi-battle-monsters/src/sprites/data.js';
import { trim } from './render.mjs';
import { grid, put, ellipse, poly, rect, line, stroke, outline, trimG, shot } from './lib.mjs';
import { scale, toChars } from './resample.mjs';

const MAP = {
  E: '#ffa31a', F: '#ffe45a', O: '#27191a', B: '#97704e', b: '#b78a5c', d: '#7a512f', D: '#572f0c', m: '#d4a779', k: '#16110e',
  M: '#4a3320', N: '#6b4a2e', L: '#2e1e12', w: '#fbfbfa', x: '#d8d0b4', y: '#2a0a0a', r: '#ff3b30', R: '#ff9a80', S: '#2e1608', p: '#c25a5a',
};
let sd = 3;
const rnd = () => ((sd = (sd * 16807) % 2147483647) / 2147483647);

function drip(g, x, y, len, w = 3) {
  for (let i = 0; i < len; i++) {
    const ww = Math.max(1.6, w * (1.35 - 0.7 * (i / len)));
    rect(g, Math.round(x - ww / 2), y + i, Math.round(x + ww / 2 - 1), y + i, 'M');
    put(g, Math.round(x - ww / 2), y + i, 'N');
  }
  ellipse(g, x, y + len, w * 0.75, w * 0.8, 'M'); put(g, x - 1, y + len - 1, 'N');
}
function ellipseOn(g, cx, cy, rx, ry, c) { // solo sobre píxeles ya pintados (el barro se pega al oso)
  for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
    const dx = (x + 0.5 - cx) / rx, dy = (y + 0.5 - cy) / ry;
    if (dx * dx + dy * dy <= 1 && g[y]?.[x] && g[y][x] !== '.') g[y][x] = c;
  }
}
function mud(g, cx, cy, rx, ry) { ellipseOn(g, cx, cy, rx, ry, 'M'); ellipseOn(g, cx - rx * 0.25, cy - ry * 0.3, rx * 0.55, ry * 0.4, 'N'); ellipseOn(g, cx + rx * 0.3, cy + ry * 0.4, rx * 0.5, ry * 0.35, 'L'); }
function claw(g, x, y, dx, dy, len, w = 1.8) {
  const n = Math.hypot(dx, dy); dx /= n; dy /= n;
  poly(g, [[x - dy * w, y + dx * w], [x + dy * w, y - dx * w], [x + dx * len, y + dy * len]], 'w');
  poly(g, [[x, y], [x + dy * w, y - dx * w], [x + dx * len, y + dy * len]], 'x');
}
function fangs(g, cx, y, half, big = 1) {
  for (let x = -half; x <= half; x += 3) { const h = 3.4 * big * (Math.abs(x) > half - 3 ? 1.5 : 1); poly(g, [[cx + x - 1.5, y], [cx + x + 1.5, y], [cx + x, y + h]], 'w'); }
}
function stitches(g, x, y, n = 3, dx = 3) { for (let i = 0; i < n; i++) { line(g, x + i * dx - 1, y - 1, x + i * dx + 1, y + 1, 'S'); line(g, x + i * dx + 1, y - 1, x + i * dx - 1, y + 1, 'S'); } }

// ---------- 2ª: oso de pie, dientes, barro goteando ----------
function b2(noOut = false) {
  const g = grid(84, 128), cx = 42;
  // brazos (detrás)
  for (const s of [-1, 1]) {
    stroke(g, (t) => [cx + s * (21 - 8 * t), 64 + 30 * t], 7.4, 6.4, 'B');
    ellipse(g, cx + s * 14, 97, 7.2, 6, 'b');
    for (const d of [-3, 0, 3]) claw(g, cx + s * 14 + d, 100, 0.1 * d, 1, 6, 1.4);
  }
  // piernas
  for (const s of [-1, 1]) {
    stroke(g, (t) => [cx + s * (10 + 1 * t), 98 + 12 * t], 9.6, 9, 'B');
    ellipse(g, cx + s * 11, 117, 10.5, 5, 'b'); ellipse(g, cx + s * 11, 119, 9, 3, 'd');
  }
  // cuerpo
  ellipse(g, cx, 78, 22, 26, 'B'); ellipse(g, cx - 6, 68, 11, 13, 'b'); ellipse(g, cx + 8, 90, 14, 12, 'd');
  ellipse(g, cx, 82, 13.5, 18, 'b'); ellipse(g, cx, 84, 11, 15, 'm');
  stitches(g, cx - 6, 74, 3, 5); line(g, cx - 7, 76, cx + 7, 76, 'S');
  // orejas y cabeza
  for (const s of [-1, 1]) { ellipse(g, cx + s * 19, 13, 8.4, 8.4, 'B'); ellipse(g, cx + s * 19, 14, 4.4, 4.4, 'D'); }
  ellipse(g, cx, 34, 21, 18, 'B'); ellipse(g, cx - 5, 26, 12, 8, 'b'); ellipse(g, cx + 8, 44, 12, 7, 'd');
  // hocico y boca con dientes
  ellipse(g, cx, 43, 11, 8.4, 'm'); ellipse(g, cx, 52, 9, 5.4, 'y'); ellipse(g, cx, 54, 5, 3, 'p');
  fangs(g, cx, 47.6, 7.5); for (let x = -6; x <= 6; x += 3) poly(g, [[cx + x - 1.4, 57.8], [cx + x + 1.4, 57.8], [cx + x, 54.6]], 'w');
  ellipse(g, cx, 39, 3.6, 2.6, 'k');
  // ojos malvados
  for (const s of [-1, 1]) { ellipse(g, cx + s * 10, 30, 3.8, 3.8, 'k'); ellipse(g, cx + s * 10, 30.5, 2.2, 2.4, 'E'); put(g, cx + s * 10, 31, 'F'); put(g, cx + s * 10 - 1, 29, 'F'); line(g, cx + s * 16, 23, cx + s * 5, 27.5, 'D', 3); }
  stitches(g, cx + 12, 40, 3, 3);
  // barro goteando
  mud(g, cx - 9, 19, 11, 4.4); mud(g, cx + 14, 38, 6, 3);
  drip(g, cx - 14, 21, 14, 3.4); drip(g, cx - 7, 22, 9, 2.6); drip(g, cx + 14, 40, 10, 2.6);
  mud(g, cx - 16, 64, 6, 3.4); drip(g, cx - 19, 66, 16, 3); drip(g, cx - 13, 67, 8, 2.4);
  mud(g, cx + 17, 74, 5, 3); drip(g, cx + 18, 76, 20, 3);
  mud(g, cx + 4, 98, 13, 4.4); drip(g, cx - 3, 100, 11, 3); drip(g, cx + 6, 101, 16, 3.4); drip(g, cx + 12, 101, 8, 2.4);
  for (const s of [-1, 1]) { mud(g, cx + s * 11, 119, 8, 2.6); }
  if (!noOut) outline(g, 'O');
  return trimG(g, MAP);
}
// 2ª reducida (~78%): se escala sin contorno y se vuelve a perfilar
function b2small() {
  const raw = b2(true);
  const col = raw.rows.map((r) => [...r].map((ch) => (ch === '.' ? null : raw.map[ch])));
  const { g, map } = toChars(scale(col, 0.78), '#27191a');
  const G = Array.from({ length: g.length + 6 }, (_, y) => Array.from({ length: g[0].length + 6 }, (_, x) => g[y - 3]?.[x - 3] ?? '.'));
  outline(G, 'O');
  return trimG(G, map);
}

// ---------- 3ª: posición de ataque, zarpa adelante, derritiéndose en barro ----------
function b3() {
  const g = grid(132, 132);
  // charco de barro en el suelo
  ellipse(g, 62, 126, 46, 5, 'M'); ellipse(g, 52, 125, 24, 2.4, 'N');
  // brazo trasero levantado
  stroke(g, (t) => [38 - 18 * t, 60 - 22 * t], 7.4, 6.6, 'd');
  ellipse(g, 17, 35, 8.4, 7.4, 'b'); for (const [dx, dy] of [[-1, -1], [-0.3, -1], [0.5, -1]]) claw(g, 17 + dx * 3, 33, dx, dy, 9, 2);
  // piernas
  stroke(g, (t) => [42 - 6 * t, 96 + 22 * t], 9.4, 8.6, 'd'); ellipse(g, 34, 121, 11, 4.6, 'b');
  stroke(g, (t) => [64 + 8 * t, 94 + 24 * t], 10, 9, 'B'); ellipse(g, 76, 121, 12, 4.8, 'b');
  for (const d of [-4, 0, 4]) claw(g, 83 + d, 121, 1, 0.2 * d, 6, 1.4);
  // torso inclinado hacia delante
  ellipse(g, 52, 74, 25, 31, 'B'); ellipse(g, 44, 62, 13, 15, 'b'); ellipse(g, 62, 92, 17, 12, 'd');
  ellipse(g, 60, 80, 14.5, 20, 'b'); ellipse(g, 62, 82, 11.4, 16, 'm');
  stitches(g, 54, 78, 3, 5);
  // orejas, cabeza, hocico
  for (const [x, y] of [[46, 22], [72, 17]]) { ellipse(g, x, y, 8.6, 8.6, 'B'); ellipse(g, x, y + 1, 4.4, 4.4, 'D'); }
  ellipse(g, 62, 38, 22, 18.6, 'B'); ellipse(g, 56, 30, 12, 8, 'b'); ellipse(g, 70, 48, 12, 7, 'd');
  ellipse(g, 80, 46, 13, 9.6, 'm'); ellipse(g, 87, 41, 3.8, 3, 'k');
  ellipse(g, 80, 56, 11, 5.8, 'y'); ellipse(g, 80, 58, 6, 3, 'p');
  fangs(g, 80, 50.8, 8.6, 1.15); for (let x = -7; x <= 7; x += 3.5) poly(g, [[80 + x - 1.6, 61.6], [80 + x + 1.6, 61.6], [80 + x, 57.8]], 'w');
  // ojos
  ellipse(g, 70, 34, 4, 4, 'k'); ellipse(g, 70.6, 34.6, 2.2, 2.4, 'r'); put(g, 69, 33, 'R'); line(g, 77, 27, 64, 32, 'D', 3);
  ellipse(g, 54, 35, 3, 3, 'k'); ellipse(g, 54.5, 35.5, 1.6, 1.8, 'r'); line(g, 59, 30, 48, 31, 'D', 2);
  stitches(g, 52, 44, 3, 3);
  // brazo delantero: zarpa hacia adelante
  stroke(g, (t) => [66 + 34 * t, 66 + 2 * t - 4 * Math.sin(Math.PI * t)], 8.8, 8, 'B');
  stroke(g, (t) => [66 + 34 * t, 62 + 2 * t - 4 * Math.sin(Math.PI * t)], 3.6, 3, 'b');
  ellipse(g, 106, 68, 10, 8.4, 'b'); ellipse(g, 105, 66, 6, 4.4, 'm');
  for (const [dy, l] of [[-6, 11], [-2, 13], [2, 13], [6, 11]]) claw(g, 112, 68 + dy, 1, dy * 0.05, l, 2);
  // barro: casquete en la cabeza, hombros, brazos, vientre y piernas, con goteras
  mud(g, 54, 21, 11, 4.6); drip(g, 47, 23, 16, 3.6); drip(g, 57, 25, 9, 2.6); drip(g, 85, 56, 14, 2.8); drip(g, 76, 56, 8, 2.4);
  mud(g, 82, 78, 15, 4.8); drip(g, 76, 82, 22, 3.4); drip(g, 88, 82, 14, 3); drip(g, 98, 82, 24, 3.4); drip(g, 108, 78, 18, 3);
  mud(g, 24, 52, 7, 3.6); drip(g, 22, 55, 26, 3.2); drip(g, 29, 56, 14, 2.6); mud(g, 17, 40, 5, 3); drip(g, 15, 42, 14, 2.6);
  mud(g, 46, 100, 22, 6.4); mud(g, 62, 106, 14, 5); for (const [x, l] of [[36, 18], [56, 14], [74, 16]]) drip(g, x, 104, l, 3.2);
  mud(g, 36, 84, 8, 4); drip(g, 32, 86, 18, 3); drip(g, 40, 88, 12, 2.6);
  mud(g, 72, 70, 5, 3);
  outline(g, 'O');
  return trimG(g, MAP);
}

shot([
  { label: '1ª forma', sub: 'el actual (sentadito)', sprite: trim(SPRITE_DATA.barrito) },
  { label: '2ª forma', sub: 'de pie, dientes, barro goteando', sprite: b2small() },
  { label: '3ª forma', sub: 'posición de ataque, derritiéndose en barro', sprite: b3() },
], 'barrito-formas', 4, 'Barrito · línea evolutiva', 1300, 700);
