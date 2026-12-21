import { SPRITE_DATA } from 'file:///D:/Dev/gotchi-battle-monsters/src/sprites/data.js';
import { trim } from './render.mjs';
import { grid, put, ellipse, poly, rect, line, stroke, outline, trimG, shot } from './lib.mjs';

const MAP = {
  O: '#1c1b29',
  // grises (se rellenan por forma)
  a: '#aaaab6', b: '#8c8c98', c: '#727286', d: '#545468', e: '#939080',
  f: '#bfbfca', g: '#c5c4d2', h: '#d8d8e1', i: '#e7e7ee', j: '#f5f6fc', l: '#6a6a76',
  y: '#fcfb6c', Y: '#e8b244', z: '#f8fa86', k: '#11100d', W: '#ffffff', A: '#e8b244',
  r: '#ff8a2a', t: '#ffc04a', u: '#ff5a1a',
};
let sd = 5;
const rnd = () => ((sd = (sd * 16807) % 2147483647) / 2147483647);

function feather(g, x0, y0, ang, len, w, main, tip, tipLen = 0.2) {
  const dx = Math.cos(ang), dy = Math.sin(ang), nx = -dy, ny = dx, mid = len * (1 - tipLen);
  poly(g, [[x0 + nx * w / 2, y0 + ny * w / 2], [x0 - nx * w / 2, y0 - ny * w / 2], [x0 + dx * mid - nx * w / 2, y0 + dy * mid - ny * w / 2], [x0 + dx * mid + nx * w / 2, y0 + dy * mid + ny * w / 2]], main);
  poly(g, [[x0 + dx * mid + nx * w / 2, y0 + dy * mid + ny * w / 2], [x0 + dx * mid - nx * w / 2, y0 + dy * mid - ny * w / 2], [x0 + dx * len, y0 + dy * len]], tip);
}

/** Búho de frente. tone: 0 = actual, 1 = más claro. */
function owl({ W, H, cx, ry, rx, headY, crown, wings, embers, light }) {
  const g = grid(W, H);
  const T = light; // tonos de gris: [lado oscuro, cuerpo, cara, vientre]
  const side = T >= 2 ? 'b' : T >= 1 ? 'b' : 'c', main = T >= 2 ? 'g' : T >= 1 ? 'f' : 'a', face = T >= 2 ? 'h' : T >= 1 ? 'g' : 'a';
  const shade = T >= 2 ? 'a' : 'b';
  // alas abiertas
  if (wings) for (const s of [-1, 1]) {
    const sx = cx + s * (rx - 6), sy = headY + 20;
    for (let i = 0; i < 9; i++) {
      const t = i / 8, a = s > 0 ? -0.75 + 1.25 * t : Math.PI + 0.75 - 1.25 * t;
      feather(g, sx, sy, a, 64 - 12 * t, 12, i % 2 ? 'b' : 'c', 'a', 0.22);
    }
    for (let i = 0; i < 6; i++) { const t = i / 5, a = s > 0 ? -0.65 + 1.05 * t : Math.PI + 0.65 - 1.05 * t; feather(g, sx, sy, a, 38, 11, 'f', 'h', 0.2); }
  }
  // cuerpo
  ellipse(g, cx, headY + ry * 0.85, rx, ry, side);
  ellipse(g, cx, headY + ry * 0.85, rx - 5, ry - 1, main);
  ellipse(g, cx - 6, headY + ry * 0.5, rx * 0.4, ry * 0.5, T >= 1 ? 'g' : 'f');
  // orejas (mechones)
  for (const s of [-1, 1]) {
    poly(g, [[cx + s * (rx * 0.97), headY + 20], [cx + s * (rx * 0.74), headY - 24], [cx + s * (rx * 0.25), headY + 4]], main);
    poly(g, [[cx + s * (rx * 0.97), headY + 20], [cx + s * (rx * 0.74), headY - 24], [cx + s * (rx * 0.62), headY + 2]], shade);
  }
  // corona de picos amarillos
  if (crown) for (const [dx, h] of [[-12, 12], [-6, 17], [0, 22], [6, 17], [12, 12]]) {
    poly(g, [[cx + dx - 3, headY - 7], [cx + dx + 3, headY - 7], [cx + dx, headY - 7 - h]], 'y');
    poly(g, [[cx + dx, headY - 7], [cx + dx + 3, headY - 7], [cx + dx, headY - 7 - h]], 'Y');
  }
  // cara
  ellipse(g, cx, headY + 8, rx - 4, ry * 0.36, face);
  for (const s of [-1, 1]) {
    ellipse(g, cx + s * rx * 0.38, headY + 6, rx * 0.32, rx * 0.34, 'Y');
    ellipse(g, cx + s * rx * 0.38, headY + 6, rx * 0.28, rx * 0.3, 'y');
    ellipse(g, cx + s * rx * 0.38, headY + 6.4, rx * 0.1, rx * 0.2, 'k');
    put(g, cx + s * rx * 0.38 - 1, headY + 3, 'W');
  }
  poly(g, [[cx - 3.4, headY + 12], [cx + 3.4, headY + 12], [cx, headY + 20]], 'A'); poly(g, [[cx - 2.4, headY + 11], [cx + 2.4, headY + 11], [cx, headY + 14]], 'j');
  // vientre blanco con motas
  ellipse(g, cx, headY + ry * 1.15, rx * 0.6, ry * 0.62, T >= 1 ? 'i' : 'h'); ellipse(g, cx, headY + ry * 1.2, rx * 0.5, ry * 0.52, 'j');
  for (let i = 0; i < 26; i++) { const px = cx + (rnd() - 0.5) * rx * 0.8, py = headY + ry * 0.7 + rnd() * ry * 0.5; put(g, px, py, 'd'); }
  // patas
  for (const s of [-1, 1]) { rect(g, cx + s * 8 - 3, headY + ry * 1.7 - 2, cx + s * 8 + 3, headY + ry * 1.7 + 3, 'A'); }
  // brasas que arden
  if (embers) for (let i = 0; i < embers; i++) {
    const sgn = i % 2 ? 1 : -1, px = cx + sgn * (rx + 14 + rnd() * 52), py = headY + rnd() * 70;
    put(g, px, py, rnd() > 0.4 ? 'r' : 't'); if (rnd() > 0.7) put(g, px + 1, py, 'u');
  }
  outline(g, 'O');
  return trimG(g, MAP);
}

const f1 = trim(SPRITE_DATA.cenizo);
const f2 = owl({ W: 76, H: 112, cx: 38, rx: 23, ry: 34, headY: 30, crown: false, wings: false, embers: 0, light: 1 });
const f3 = owl({ W: 200, H: 136, cx: 100, rx: 26, ry: 38, headY: 38, crown: true, wings: true, embers: 40, light: 2 });
shot([
  { label: '1ª forma', sub: 'el actual', sprite: f1 },
  { label: '2ª forma', sub: 'más grande, alargado y más claro', sprite: f2 },
  { label: '3ª forma', sub: 'corona amarilla, alas abiertas con cenizas ardiendo', sprite: f3 },
], 'cenizo-formas', 4, 'Cenizo · línea evolutiva', 1500, 700);
