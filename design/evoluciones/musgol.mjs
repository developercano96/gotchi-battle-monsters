import { SPRITE_DATA } from 'file:///D:/Dev/gotchi-battle-monsters/src/sprites/data.js';
import { trim } from './render.mjs';
import { grid, put, ellipse, poly, rect, line, stroke, outline, trimG, shot } from './lib.mjs';

const MAP = {
  O: '#1a1a2e', T: '#d8c78f', t: '#f6e5ad', u: '#b5a46c', m: '#6b9a4a', M: '#89b868', n: '#487727', N: '#3e5e29',
  s: '#7a6238', S: '#5c4727', h: '#3a2c18', z: '#a8895a', y: '#c2a46c',
  r: '#e74949', R: '#fe6868', d: '#c42626', W: '#ffffff', b: '#f3eacf', B: '#d8c9a0', g: '#9b6a43', G: '#6e4528', K: '#111111',
};
let seed = 7;
const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);

function moss(g, cx, cy, rx, ry, fuzz = 0.5) {
  ellipse(g, cx, cy, rx, ry, 'm');
  ellipse(g, cx - rx * 0.25, cy - ry * 0.3, rx * 0.6, ry * 0.5, 'M');
  ellipse(g, cx + rx * 0.3, cy + ry * 0.35, rx * 0.5, ry * 0.4, 'n');
  // pelusilla del borde
  for (let a = 0; a < 360; a += 14) {
    if (rnd() > fuzz + 0.3) continue;
    const r = (a * Math.PI) / 180;
    put(g, cx + Math.cos(r) * (rx + 1), cy + Math.sin(r) * (ry + 1), rnd() > 0.5 ? 'm' : 'M');
  }
}
function ellipseIf(g, cx, cy, rx, ry, c, cond) {
  for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
    const dx = (x + 0.5 - cx) / rx, dy = (y + 0.5 - cy) / ry;
    if (dx * dx + dy * dy <= 1 && cond(x, y)) put(g, x, y, c);
  }
}

// ---------- 1ª: tortuguita con caparazón bien visible y musgo por encima ----------
function m1() {
  const g = grid(64, 46);
  // cola, patas, cabeza
  poly(g, [[8, 31], [3, 36], [13, 36]], 'T');
  rect(g, 14, 33, 21, 41, 'T'); rect(g, 33, 33, 41, 41, 'T');
  rect(g, 14, 33, 15, 41, 'u'); rect(g, 33, 33, 34, 41, 'u');
  ellipse(g, 50, 27, 8, 6.4, 'T'); ellipse(g, 52, 25, 5.5, 3.6, 't'); ellipse(g, 49, 31, 6, 2.2, 'u');
  rect(g, 53, 24, 54, 26, 'K'); put(g, 53, 24, 'W');
  line(g, 54, 31, 58, 31, 'h', 1);
  // caparazón: borde inferior + cúpula
  ellipse(g, 28, 29, 22, 6, 'z');
  ellipse(g, 28, 22, 20, 15, 's');
  ellipse(g, 24, 17, 13, 9, 'y');
  ellipse(g, 28, 22, 20, 15, 's'); // recomponer borde de la cúpula
  ellipse(g, 24, 16, 12, 8, 'y');
  // placas hexagonales
  const L = 'h';
  line(g, 28, 8, 28, 36, L); line(g, 16, 13, 40, 13, L); line(g, 10, 22, 46, 22, L);
  line(g, 15, 14, 12, 21, L); line(g, 41, 14, 44, 21, L); line(g, 20, 8, 15, 14, L); line(g, 36, 8, 41, 14, L);
  line(g, 18, 22, 22, 30, L); line(g, 38, 22, 34, 30, L);
  for (let x = 12; x <= 46; x += 4) put(g, x, 30, 'S');
  // sombras de placa
  ellipse(g, 38, 25, 7, 5, 'S');
  // musgo por encima del caparazón
  moss(g, 20, 11, 8, 4.6); moss(g, 33, 9.5, 6, 3.6); moss(g, 11, 20, 4, 3.4); moss(g, 41, 19, 3.6, 3);
  for (const [x, y] of [[26, 14], [18, 17], [30, 17], [24, 22]]) { put(g, x, y, 'M'); put(g, x + 1, y, 'm'); }
  outline(g, 'O');
  return trimG(g, MAP);
}

// ---------- 3ª: bípedo, cresta mohicana de musgo, musgo en patas y seta gigante ----------
function m3() {
  const W = 120, H = 132, g = grid(W, H), ox = 30;
  const X = (x) => x + ox;
  // seta gigante que le sale de la pierna trasera: tronco beige
  // sombrero: interior con láminas (marrón) y parte superior roja
  ellipse(g, X(-8), 46, 24, 7.5, 'g');
  for (let x = -29; x <= 13; x += 2) line(g, X(x), 42, X(x + (x < -8 ? 1 : -1) * 0.5), 52, 'G', 1);
  ellipseIf(g, X(-8), 46, 24, 7.5, 'G', (x, y) => y > 49);
  ellipseIf(g, X(-8), 38, 25, 17, 'r', (x, y) => y <= 46);
  ellipseIf(g, X(-11), 34, 17, 10, 'R', (x, y) => y <= 40);
  ellipseIf(g, X(-2), 44, 22, 8, 'd', (x, y) => y >= 41 && y <= 46);
  for (const [x, y, r] of [[-20, 30, 3.4], [-6, 25, 3], [-1, 36, 2.4], [-26, 40, 2]]) ellipse(g, X(x), y, r, r * 0.85, 'W');
  // caparazón (detrás del torso)
  ellipse(g, X(44), 60, 25, 30, 's');
  ellipse(g, X(40), 50, 17, 19, 'y');
  ellipse(g, X(44), 60, 25, 30, 's'); ellipse(g, X(39), 48, 16, 17, 'y');
  ellipse(g, X(50), 70, 18, 20, 'S');
  line(g, X(44), 30, X(44), 90, 'h'); line(g, X(26), 48, X(62), 48, 'h'); line(g, X(22), 64, X(66), 64, 'h'); line(g, X(28), 78, X(60), 78, 'h');
  line(g, X(34), 34, X(28), 48, 'h'); line(g, X(54), 34, X(60), 48, 'h'); line(g, X(30), 64, X(36), 78, 'h'); line(g, X(58), 64, X(52), 78, 'h');
  moss(g, X(38), 36, 9, 5.4); moss(g, X(52), 40, 6, 4); moss(g, X(26), 56, 5, 4); moss(g, X(60), 58, 4, 5);
  // tronco de la seta: brota de la pierna trasera, delante del caparazón
  stroke(g, (t) => [X(34 - 38 * t) - 7 * Math.sin(Math.PI * t), 102 - 52 * t], 7.4, 5, 'b', 90);
  stroke(g, (t) => [X(34 - 38 * t) - 7 * Math.sin(Math.PI * t) + 3, 102 - 52 * t], 3, 2, 'B', 90);
  // piernas
  for (const [lx, sh] of [[46, 0], [70, 1]]) {
    ellipse(g, X(lx), 92, 11, 15, 'T'); ellipse(g, X(lx - 3), 89, 6, 9, 't');
    rect(g, X(lx - 8), 100, X(lx + 7), 116, 'T'); rect(g, X(lx + 3), 100, X(lx + 7), 116, 'u');
    ellipse(g, X(lx + 5), 121, 15, 5.4, 'T'); ellipse(g, X(lx + 3), 119, 11, 3, 't');
    for (const d of [8, 13, 18]) rect(g, X(lx + d), 120, X(lx + d + 1), 123, 'u');
    moss(g, X(lx), 86, 8, 5.4); moss(g, X(lx - 1), 107, 7, 3.6); moss(g, X(lx + 4), 117, 6, 2.6, 0.3);
  }
  // torso y plastrón
  ellipse(g, X(60), 62, 15, 24, 'T'); ellipse(g, X(66), 64, 10, 19, 't');
  for (let y = 50; y <= 76; y += 5) line(g, X(58), y, X(74), y, 'u');
  // brazo
  ellipse(g, X(78), 62, 5.4, 14, 'T'); ellipse(g, X(77), 58, 2.8, 8, 't'); ellipse(g, X(79), 77, 5, 4, 'T');
  moss(g, X(77), 51, 6, 4.4);
  // cuello y cabeza
  ellipse(g, X(66), 41, 8, 9, 'T');
  ellipse(g, X(70), 28, 13, 11, 'T'); ellipse(g, X(72), 24, 9, 6, 't');
  ellipse(g, X(81), 33, 8, 5.6, 'T'); ellipse(g, X(79), 38, 7, 2.4, 'u');
  rect(g, X(75), 26, X(77), 30, 'K'); put(g, X(75), 26, 'W');
  line(g, X(78), 37, X(86), 37, 'h', 1);
  poly(g, [[X(84), 30], [X(90), 33], [X(84), 36]], 't');
  // cresta mohicana de musgo (de la frente a la nuca)
  const crest = [[80, 21], [76, 16], [71, 13], [66, 13], [61, 16], [57, 21], [55, 28], [53, 35]];
  crest.forEach(([x, y], i) => {
    const hgt = 8 + ((i * 5) % 4), dx = (i - 3) * -0.6;
    poly(g, [[X(x - 3), y + 3], [X(x + 3), y + 3], [X(x + dx), y - hgt]], i % 2 ? 'm' : 'n');
    poly(g, [[X(x - 3), y + 3], [X(x), y + 3], [X(x + dx), y - hgt]], 'M');
  });
  moss(g, X(66), 18, 10, 3.4, 0.7);
  outline(g, 'O');
  return trimG(g, MAP);
}

const f2 = trim(SPRITE_DATA.musgol);
shot([
  { label: '1ª forma', sub: 'tortuguita, caparazón con musgo', sprite: m1() },
  { label: '2ª forma — actual', sub: 'sin cambios', sprite: f2 },
  { label: '3ª forma', sub: 'bípedo, cresta de musgo, seta gigante', sprite: m3() },
], 'musgol-formas', 5, 'Musgol · línea evolutiva', 1300, 780);
