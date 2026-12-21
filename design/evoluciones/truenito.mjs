import { SPRITE_DATA } from 'file:///D:/Dev/gotchi-battle-monsters/src/sprites/data.js';
import { trim } from './render.mjs';
import { grid, put, ellipse, poly, rect, line, stroke, outline, trimG, shot } from './lib.mjs';

const MAP = {
  O: '#1a1927', d: '#453f44', D: '#3e3d59', n: '#5c5c77', m: '#696a8a', M: '#8788a7', l: '#a6a4bd', L: '#c8c8e0', w: '#e6e6fd', W: '#ffffff',
  k: '#0f0f12', t: '#f67d9e', Y: '#fde84e', F: '#fffbd0', e: '#ffe14a', q: '#2a1020', x: '#464767',
};
function bolt(g, x, y, ang, len, w = 3, n = 3) {
  let px = x, py = y, a = ang;
  const seg = len / n, pts = [[x, y]];
  for (let i = 0; i < n; i++) { a = ang + (i % 2 ? 0.85 : -0.85) * (i === n - 1 ? 0.5 : 1); px += Math.cos(a) * seg; py += Math.sin(a) * seg; pts.push([px, py]); }
  for (let i = 0; i < pts.length - 1; i++) line(g, Math.round(pts[i][0]), Math.round(pts[i][1]), Math.round(pts[i + 1][0]), Math.round(pts[i + 1][1]), 'Y', w);
  for (let i = 0; i < pts.length - 1; i++) line(g, Math.round(pts[i][0]), Math.round(pts[i][1]), Math.round(pts[i + 1][0]), Math.round(pts[i + 1][1]), 'F', 1);
}

const rnd = (i, s) => { const v = Math.sin(i * 12.9898 + s * 78.233) * 43758.5453; return v - Math.floor(v); };
/** relieve del cuerpo: músculos con luz de borde, mechones de pelo, costillas y marcas eléctricas */
function bodyDetail(g, cx, cy, rx, ry, haunch, shoulder, seed) {
  // anca y hombro marcados, con luz en el borde superior
  for (const [x, y, r] of [haunch, shoulder]) { ellipse(g, x, y, r * 1.05, r, 'x'); ellipse(g, x, y + 1, r * 0.88, r * 0.86, 'n'); ellipse(g, x - r * 0.2, y - r * 0.3, r * 0.55, r * 0.36, 'M'); line(g, Math.round(x - r * 0.6), Math.round(y + r * 0.5), Math.round(x + r * 0.5), Math.round(y + r * 0.7), 'D', 1); }
  // costillas
  for (let i = 0; i < 4; i++) { const x = cx - rx * 0.1 + i * 5; line(g, Math.round(x), Math.round(cy - ry * 0.3), Math.round(x + 2), Math.round(cy + ry * 0.35), 'x', 1); }
  // mechones de pelo por el cuerpo
  for (let i = 0; i < 34; i++) {
    const a = rnd(i, seed) * Math.PI * 2, rr = Math.sqrt(rnd(i, seed + 1)) * 0.9, x = cx + Math.cos(a) * rx * rr, y = cy + Math.sin(a) * ry * rr;
    line(g, Math.round(x), Math.round(y), Math.round(x - 3), Math.round(y + 2 + rnd(i, seed + 2) * 2), i % 2 ? 'D' : 'M', 1);
  }
  // pelaje en el borde superior e inferior
  for (let x = cx - rx * 0.85; x <= cx + rx * 0.85; x += 4.6) {
    const k = Math.sqrt(Math.max(0, 1 - ((x - cx) / rx) ** 2)), top = cy - ry * k, bot = cy + ry * k;
    poly(g, [[x - 2, top + 1], [x + 1.6, top + 1], [x - 2.6, top - 3.4 - rnd(x, seed) * 2]], 'M');
    poly(g, [[x - 1.6, bot - 1], [x + 2, bot - 1], [x - 0.4, bot + 3.6 + rnd(x, seed + 3) * 2]], 'D');
  }
  // marcas eléctricas amarillas en el costado
  bolt(g, cx - rx * 0.32, cy - ry * 0.35, 0.9, 10, 2, 3); bolt(g, cx + rx * 0.3, cy - ry * 0.05, 0.7, 9, 2, 3);
}
/** pata con rodilla, relieve y pelo en el tobillo */
function legDetail(g, x, y0, y1, w) {
  ellipse(g, x, y0 + (y1 - y0) * 0.38, w * 0.62, w * 0.5, 'x');
  line(g, x - Math.round(w * 0.5), Math.round(y0 + (y1 - y0) * 0.65), x + Math.round(w * 0.5), Math.round(y0 + (y1 - y0) * 0.65), 'D', 1);
  for (const d of [-w * 0.5, 0, w * 0.5]) poly(g, [[x + d - 1.2, y1 - 3], [x + d + 1.2, y1 - 3], [x + d, y1 + 0.6]], 'M');
}

// ---------- 1ª: cachorrito, menos pelo ----------
function t1() {
  const g = grid(70, 70);
  bolt(g, 35, 14, -1.57, 12, 3, 2);
  // patitas y cuerpo pequeño
  ellipse(g, 35, 52, 14, 11, 'm'); ellipse(g, 32, 48, 9, 6, 'M'); ellipse(g, 39, 58, 10, 4, 'n');
  for (const s of [-1, 1]) { ellipse(g, 35 + s * 10, 63, 6.4, 3.6, 'L'); ellipse(g, 35 + s * 9.6, 62, 4.6, 2, 'w'); stroke(g, (t) => [35 + s * (13 + 8 * t), 48 + 8 * t], 3, 2.4, 'm'); }
  // orejas caídas pequeñas
  for (const s of [-1, 1]) { ellipse(g, 35 + s * 17, 27, 6, 10, 'd'); ellipse(g, 35 + s * 17.5, 29, 4, 7, 'D'); }
  // cabeza grande
  ellipse(g, 35, 29, 17.5, 16, 'L'); ellipse(g, 30, 22, 10, 6.4, 'w'); ellipse(g, 35, 36, 10, 7, 'w'); ellipse(g, 33, 33, 5, 2.6, 'W');   // hocico claro, sin gris intermedio
  ellipse(g, 35, 22, 8, 3.6, 'D'); // mechón oscuro
  for (const s of [-1, 1]) { ellipse(g, 35 + s * 8, 29, 2.6, 3.2, 'k'); put(g, 35 + s * 8 - 1, 27.6, 'W'); }
  ellipse(g, 35, 36, 3.2, 2.4, 'k'); ellipse(g, 35, 40, 2.2, 2.8, 't');
  outline(g, 'O');
  return trimG(g, MAP);
}

// ---------- 2ª: perro grande cuadrúpedo, rayos de boca y cabeza, cola erizada ----------
function t2() {
  const g = grid(185, 100);
  // cola con el pelo erizado
  stroke(g, (t) => [26 - 14 * Math.sin(t * 1.4), 52 - 36 * t], 7.6, 5.6, 'd'); stroke(g, (t) => [27 - 14 * Math.sin(t * 1.4), 52 - 36 * t], 3, 2, 'D');
  for (let t = 0.1; t <= 1; t += 0.12) { const x = 26 - 14 * Math.sin(t * 1.4), y = 52 - 36 * t; poly(g, [[x - 2, y - 2], [x - 2, y + 2], [x - 12, y - 4 - 6 * t]], 'D'); poly(g, [[x + 1, y - 3], [x + 4, y], [x + 6, y - 10 - 4 * t]], 'd'); }
  // patas lejanas
  for (const x of [48, 98]) { stroke(g, (t) => [x, 66 + 18 * t], 5.4, 5, 'n'); ellipse(g, x + 1, 87, 7.4, 3.4, 'l'); }
  // cuerpo
  ellipse(g, 66, 52, 42, 20, 'm'); ellipse(g, 66, 42, 40, 10, 'n'); ellipse(g, 74, 63, 30, 7, 'M');
  bodyDetail(g, 66, 52, 42, 20, [42, 56, 13], [92, 56, 12], 3);
  // patas cercanas
  for (const x of [38, 90]) { stroke(g, (t) => [x, 66 + 19 * t], 6.4, 5.6, 'm'); stroke(g, (t) => [x - 2, 66 + 19 * t], 2, 1.6, 'M'); ellipse(g, x + 2, 88, 8.4, 3.8, 'L'); ellipse(g, x + 1, 87, 6, 2, 'w'); legDetail(g, x, 66, 88, 6.4); }
  // melena oscura en el cuello
  for (const [x, y, rx, ry] of [[100, 40, 11, 14], [94, 30, 9, 9], [104, 54, 8, 8]]) ellipse(g, x, y, rx, ry, 'd'); ellipse(g, 98, 36, 6, 8, 'D');
  // cabeza
  ellipse(g, 112, 36, 15, 13, 'L'); ellipse(g, 108, 30, 8, 5, 'w');
  ellipse(g, 128, 42, 13, 7, 'L'); ellipse(g, 126, 39, 8, 3, 'w');
  ellipse(g, 138, 41, 3.4, 2.8, 'k');
  // boca abierta con lengua y colmillos
  ellipse(g, 128, 51, 11, 4.4, 'q'); ellipse(g, 127, 52, 7, 2.4, 't');
  for (const x of [121, 126, 131, 135]) poly(g, [[x - 1.3, 47], [x + 1.3, 47], [x, 51.4]], 'W');
  // ojo y orejas
  ellipse(g, 113, 32, 2.8, 3.2, 'k'); put(g, 112, 30.6, 'W');
  ellipse(g, 104, 24, 5.4, 10, 'd'); ellipse(g, 120, 22, 4.6, 9, 'd'); ellipse(g, 120, 24, 2.6, 6, 'D');
  // rayos: de la boca y de la cabeza sobre todo
  for (const [a, l] of [[-0.35, 22], [0.25, 26], [0.8, 20]]) bolt(g, 140, 50, a, l, 3, 3);
  for (const [x, y, a, l] of [[112, 24, -1.55, 22], [104, 22, -2.0, 20], [120, 20, -1.15, 20], [98, 28, -2.6, 16], [126, 28, -0.7, 14]]) bolt(g, x, y, a, l, 3, 3);
  outline(g, 'O');
  return trimG(g, MAP);
}

// ---------- 3ª: lobo agresivo con rayos en patas, boca y cabeza ----------
function t3() {
  const g = grid(230, 130);
  // cola de lobo, erizada y baja
  poly(g, [[22, 58], [4, 70], [-4, 92], [10, 82], [20, 76], [32, 64]], 'D');
  for (let i = 0; i < 6; i++) poly(g, [[16 - i * 3, 64 + i * 4], [18 - i * 3, 68 + i * 4], [4 - i * 3, 70 + i * 4.4]], 'd');
  // patas lejanas
  for (const x of [52, 112]) { stroke(g, (t) => [x + 3 * t, 74 + 34 * t], 4.6, 3.4, 'n'); ellipse(g, x + 5, 110, 6, 3, 'M'); for (const d of [-2, 1, 4]) poly(g, [[x + 6 + d, 111], [x + 8 + d, 111], [x + 8 + d, 115]], 'W'); }
  // cuerpo delgado y musculoso
  ellipse(g, 72, 62, 48, 21, 'D'); ellipse(g, 70, 51, 46, 10, 'n'); ellipse(g, 82, 72, 34, 8, 'm');
  bodyDetail(g, 72, 62, 48, 21, [48, 68, 14], [100, 66, 13], 7);
  // lomo con pinchos de pelo
  for (let x = 40; x <= 112; x += 6) poly(g, [[x - 3, 48], [x + 3, 48], [x + 2, 36 + (x % 12) * 0.4]], 'd');
  // patas cercanas
  for (const x of [40, 98]) {
    stroke(g, (t) => [x + 2 * t, 72 + 34 * t], 6, 4.6, 'm'); stroke(g, (t) => [x, 72 + 34 * t], 2, 1.4, 'M');
    ellipse(g, x + 7, 109, 9, 3.8, 'L'); legDetail(g, x + 1, 72, 108, 6);
    for (const d of [0, 4, 8]) poly(g, [[x + 7 + d - 1, 110], [x + 7 + d + 1, 110], [x + 7 + d + 1, 116]], 'W');
  }
  // pecho con pelaje claro
  for (let i = 0; i < 5; i++) poly(g, [[116, 50 + i * 5], [122, 54 + i * 5], [128 + (i % 2) * 4, 62 + i * 5]], 'l');
  ellipse(g, 118, 58, 8, 13, 'l');
  // cabeza baja y hocico largo
  poly(g, [[112, 34], [136, 30], [154, 44], [172, 50], [172, 58], [140, 62], [118, 62]], 'n');
  poly(g, [[118, 38], [136, 33], [152, 44], [170, 50], [140, 52], [122, 52]], 'm');
  ellipse(g, 130, 44, 6, 3, 'M');
  poly(g, [[136, 62], [172, 60], [150, 76]], 'D'); poly(g, [[140, 62], [168, 61], [150, 72]], 'q'); ellipse(g, 156, 66, 7, 2.6, 't');
  // colmillos
  for (const [x, y, l] of [[144, 58, 8], [152, 59, 9], [162, 59.4, 8]]) poly(g, [[x - 2, y], [x + 2, y], [x, y + l]], 'W');
  for (const [x, y, l] of [[148, 68, 6], [158, 66, 6]]) poly(g, [[x - 2, y], [x + 2, y], [x, y - l]], 'W');
  ellipse(g, 171, 51, 3.6, 3, 'k');
  // ojo amarillo y ceño
  poly(g, [[128, 38], [142, 38], [140, 44], [130, 42]], 'e'); rect(g, 135, 39, 137, 42, 'k'); line(g, 126, 34, 143, 40, 'k', 2);
  // orejas puntiagudas
  poly(g, [[116, 36], [112, 10], [128, 30]], 'D'); poly(g, [[130, 30], [138, 8], [142, 34]], 'D'); poly(g, [[117, 32], [114, 16], [124, 29]], 'x'); poly(g, [[132, 30], [137, 14], [139, 31]], 'x');
  // rayos: boca, cabeza y puntas de las patas
  for (const [a, l] of [[-0.3, 22], [0.35, 26], [0.9, 20]]) bolt(g, 174, 62, a, l, 3, 3);
  for (const [x, y, a, l] of [[114, 14, -1.9, 22], [122, 20, -1.5, 24], [138, 10, -1.2, 22], [130, 26, -1.7, 20]]) bolt(g, x, y, a, l, 3, 3);
  for (const [x, a] of [[52, 0.4], [112, 0.4], [48, 0.5], [106, 0.5]]) { const base = x < 80 ? x : x; bolt(g, base + 12, 114, a - 1.6, 14, 2, 2); bolt(g, base + 14, 116, a, 12, 2, 2); }
  // más rayos en la cola
  for (const [x, y, a, l, n] of [[14, 66, -1.75, 24, 3], [24, 58, -1.45, 22, 3], [8, 76, -1.95, 20, 3], [11, 90, 1.35, 22, 3], [3, 84, 1.9, 18, 2], [18, 74, 0.2, 18, 2], [20, 68, -0.5, 18, 2]]) bolt(g, x, y, a, l, 3, n);
  outline(g, 'O');
  return trimG(g, MAP);
}

shot([
  { label: '1ª forma', sub: 'cachorrito, menos pelo', sprite: t1() },
  { label: '2ª forma', sub: 'perro grande cuadrúpedo, rayos de boca y cabeza', sprite: t2() },
  { label: '3ª forma', sub: 'lobo agresivo, rayos en patas, boca y cabeza', sprite: t3() },
  { label: 'antes (referencia)', sub: '', sprite: trim(SPRITE_DATA.truenito) },
], 'truenito-formas', 3, 'Truenito · línea evolutiva', 1800, 560);
