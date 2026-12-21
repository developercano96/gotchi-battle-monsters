import { SPRITE_DATA } from 'file:///D:/Dev/gotchi-battle-monsters/src/sprites/data.js';
import { trim } from './render.mjs';
import { grid, put, ellipse, poly, rect, line, stroke, outline, trimG, shot } from './lib.mjs';

const MAP = {
  O: '#10162e',
  // medusa (2ª)
  c: '#6fd6f0', C: '#bff3ff', d: '#2f8fb8', D: '#1d5f8c', v: '#9a7cf0', V: '#6a4cc0', y: '#f2ffff', W: '#ffffff', K: '#0e1230', N: '#1731ec', e: '#9fe8d8',
  // abisal (3ª)
  n: '#2e2f78', h: '#4a4cb0', l: '#191a4a', g: '#5ff4ff', G: '#25a8c8', p: '#c46bff', P: '#8a3ed0', Y: '#ffe55a', r: '#ff6ac0', s: '#8f90e0', B: '#ffffff',
};
const hash = (x, y) => { const v = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453; return v - Math.floor(v); };

function make(form) {
  const k = form === 2 ? 0.58 : 0.8;
  const g = grid(Math.round(170 * k) + 34, Math.round(180 * k) + 34);
  const ox = 17 + 10 * k, oy = 17 + 28 * k;
  const X = (x) => ox + x * k, Y = (y) => oy + y * k;
  const E = (x, y, rx, ry, c) => ellipse(g, X(x), Y(y), rx * k, ry * k, c);
  const P = (pts, c) => poly(g, pts.map(([x, y]) => [X(x), Y(y)]), c);
  const L = (x0, y0, x1, y1, c, t = 1) => line(g, Math.round(X(x0)), Math.round(Y(y0)), Math.round(X(x1)), Math.round(Y(y1)), c, Math.max(1, Math.round(t * k)));
  const S = (fn, r0, r1, c, st = 50) => stroke(g, (t) => { const [x, y] = fn(t); return [X(x), Y(y)]; }, r0 * k, r1 * k, c, st);
  const pt = (x, y, c) => put(g, Math.round(X(x)), Math.round(Y(y)), c);
  const cx = 75;

  if (form === 2) {
    // ---- MEDUSA-PULPO: campana translúcida con costillas, brazos orales en cinta y 4 hilos con luz ----
    // hilos largos finos con puntas luminosas
    for (const [bx, a, len, ph] of [[-36, -0.2, 108, 0.4], [-14, 0.08, 118, 1.2], [14, -0.08, 118, 2.0], [36, 0.2, 108, 2.8]]) {
      const f = (t) => [cx + bx + a * len * t + Math.sin(t * 6 + ph) * 5 * t, 78 + len * t];
      S(f, 2.6, 1.2, 'd', 60); S((t) => { const [x, y] = f(t); return [x - 0.8, y]; }, 1, 0.5, 'C', 60);
      const [tx, ty] = f(1); E(tx, ty + 2, 4.4, 4.4, 'e'); E(tx, ty + 2, 2.2, 2.2, 'W');
    }
    // brazos orales en cinta violeta (ondulados)
    for (const [bx, ph, w] of [[-18, 0.2, 7], [0, 1.4, 8], [18, 2.6, 7]]) {
      const f = (t) => [cx + bx + Math.sin(t * 7 + ph) * 7 * t, 80 + 74 * t];
      S(f, w, w * 0.4, 'V', 60); S((t) => { const [x, y] = f(t); return [x - w * 0.18, y]; }, w * 0.5, w * 0.2, 'v', 60);
      for (let t = 0.15; t < 1; t += 0.2) { const [x, y] = f(t); pt(x + 1, y, 'y'); }
    }
    // campana
    E(cx, 52, 48, 40, 'D'); E(cx, 51, 46.4, 38.4, 'd'); E(cx - 2, 46, 43, 33, 'c'); E(cx - 10, 32, 24, 14, 'C');
    // costillas de la campana
    for (let i = -3; i <= 3; i++) { const bx = cx + i * 13; S((t) => [cx + i * 5 * (1 - t) + (bx - cx - i * 5) * t, 22 + 52 * t], 1.5, 1, 'd', 20); }
    // faldón festoneado
    for (let i = -4; i <= 4; i++) { const x = cx + i * 10.4, y = 82 - Math.abs(i) * 1.9; E(x, y, 6.4, 5.6, 'D'); E(x, y - 0.8, 5.2, 4.4, 'd'); E(x - 1, y - 1.6, 2.6, 1.8, 'c'); }
    // pintitas luminosas
    for (const [x, y, r] of [[-30, 22, 2.4], [-18, 12, 1.8], [10, 10, 2.4], [28, 20, 2], [36, 40, 1.6], [-36, 44, 1.8], [2, 16, 1.4], [20, 8, 1.4]]) { E(cx + x, y + 18, r, r, 'y'); }
    // ojos grandes y tiernos
    for (const s of [-1, 1]) {
      E(cx + s * 17, 56, 11.4, 12.4, 'N'); E(cx + s * 16.4, 57, 10, 11, 'W'); E(cx + s * 15.4, 58.4, 5.6, 7, 'K'); pt(cx + s * 13.4, 53, 'W'); pt(cx + s * 13.4, 54, 'W');
    }
    E(cx, 72, 3, 1.6, 'D');
  } else {
    // ---- KRAKEN ABISAL: manto oscuro con aletas, ojos furiosos, 8 tentáculos con ventosas y farol luminoso ----
    // tentáculos curvados (detrás)
    const tents = [[-46, 0.0, -1], [-32, 0.5, -1], [-17, 0.9, -1], [-5, 0.3, -1], [5, 0.3, 1], [17, 0.9, 1], [32, 0.5, 1], [46, 0.0, 1]];
    for (const [bx, cu, s] of tents) {
      const len = 96 - Math.abs(bx) * 0.3;
      const f = (t) => [cx + bx + s * (24 * t * t + (cu * 18) * Math.sin(t * 3.4)) * (Math.abs(bx) > 25 ? 1.2 : 0.8), 86 + len * t - (Math.abs(bx) > 25 ? 14 * Math.sin(t * Math.PI) : 0)];
      S(f, 9, 2.4, 'l', 60); S((t) => { const [x, y] = f(t); return [x, y - 0.6]; }, 7.6, 1.6, 'n', 60); S((t) => { const [x, y] = f(t); return [x - 2.2 * (1 - t), y]; }, 3, 0.7, 'h', 60);
      for (let t = 0.12; t < 0.92; t += 0.1) { const [x, y] = f(t); E(x + s * 1.4, y + 2.2, 2 * (1 - t * 0.5), 2 * (1 - t * 0.5), 'r'); pt(x + s * 1.4, y + 1.6, 'B'); }
    }
    // aletas laterales del manto
    for (const s of [-1, 1]) { P([[cx + s * 28, 34], [cx + s * 66, 12], [cx + s * 62, 50], [cx + s * 30, 62]], 'l'); P([[cx + s * 30, 38], [cx + s * 62, 18], [cx + s * 58, 46], [cx + s * 32, 58]], 'P'); for (const [a, b] of [[44, 34], [48, 42], [40, 50]]) L(cx + s * 30, 48, cx + s * a, b, 'p', 1); }
    // manto / cabeza grande, con volumen
    E(cx, 52, 40, 46, 'l'); E(cx, 51, 38.4, 44.4, 'n'); E(cx - 8, 36, 24, 28, 'h'); E(cx - 16, 20, 10, 9, 's');
    E(cx + 14, 68, 28, 22, 'l');
    // lunares bioluminiscentes del manto
    for (const [x, y, r] of [[-24, 14, 3], [-8, 6, 2.4], [14, 8, 3], [28, 22, 2.4], [-30, 34, 2.4], [32, 40, 2], [0, 18, 1.8]]) { E(cx + x, y + 14, r + 1.4, r + 1.4, 'G'); E(cx + x, y + 14, r, r, 'g'); pt(cx + x - 1, y + 13, 'B'); }
    // farol (anguila) que cuelga hacia delante
    S((t) => [cx - 2 + 14 * t, 8 - 30 * Math.sin(t * 2.3) * 0.9 + 12 * t * t], 2.2, 1.4, 'P', 30);
    E(cx + 26, 8, 11, 11, 'G'); E(cx + 26, 8, 8, 8, 'g'); E(cx + 24, 6, 3.4, 3.4, 'B');
    // pico en forma de pico de loro debajo
    P([[cx - 9, 82], [cx + 9, 82], [cx, 96]], 'Y'); P([[cx, 82], [cx + 9, 82], [cx, 96]], 'G');
    // ojos furiosos
    for (const s of [-1, 1]) {
      E(cx + s * 19, 60, 14, 12.4, 'K'); E(cx + s * 19, 60, 12.4, 10.8, 'Y'); E(cx + s * 17.6, 60, 4.6, 10, 'K'); pt(cx + s * 22, 56, 'W'); pt(cx + s * 22, 57, 'W');
      P([[cx + s * 33, 40], [cx + s * 4, 54], [cx + s * 4, 59], [cx + s * 34, 48]], 'l');                  // párpado de ceño fruncido
    }
    // corona de espinas violetas sobre el manto
    for (const [dx, h] of [[-26, 18], [-14, 28], [0, 34], [14, 28], [26, 18]]) { P([[cx + dx - 5, 12 + Math.abs(dx) * 0.2], [cx + dx + 5, 12 + Math.abs(dx) * 0.2], [cx + dx * 1.1, 12 - h]], 'p'); P([[cx + dx, 12 + Math.abs(dx) * 0.2], [cx + dx + 5, 12 + Math.abs(dx) * 0.2], [cx + dx * 1.1, 12 - h]], 'P'); }
    // burbujas
    for (const [x, y, r] of [[8, 30, 6], [150, 40, 7], [16, 76, 4.4], [142, 90, 5]]) { E(x, y, r, r, 's'); E(x - 1, y - 1.2, r - 1.6, r - 1.6, 'B'); }
  }
  // burbujas de la medusa
  if (form === 2) for (const [x, y, r] of [[10, 34, 7], [140, 30, 8], [18, 80, 5], [134, 86, 6]]) { E(x, y, r, r, 'C'); E(x - 1, y - 1.2, r - 1.6, r - 1.6, 'W'); }
  outline(g, 'O');
  return trimG(g, MAP);
}

shot([
  { label: '1ª forma', sub: 'el actual: pulpito azul', sprite: trim(SPRITE_DATA.burbi) },
  { label: '2ª forma', sub: 'medusa-pulpo: campana con costillas, brazos en cinta y luces', sprite: make(2) },
  { label: '3ª forma', sub: 'kraken abisal: manto oscuro, aletas, ojos furiosos, farol y espinas', sprite: make(3) },
], 'burbi-formas', 4, 'Burbi · línea evolutiva', 1300, 820);
