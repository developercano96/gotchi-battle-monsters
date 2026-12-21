import { SPRITE_DATA } from 'file:///D:/Dev/gotchi-battle-monsters/src/sprites/data.js';
import { trim } from './render.mjs';
import { resize } from './resize.mjs';
import { grid, put, ellipse, poly, rect, line, stroke, outline, trimG, shot } from './lib.mjs';

const MAP = {
  O: '#1a1a2e', a: '#ffce7e', b: '#ffb061', c: '#de8d46', d: '#c06f2a', e: '#9d4c07', f: '#793a0f', g: '#571701',
  G: '#7cfece', H: '#5ee0b0', I: '#3bbd8d', J: '#2a7958', r: '#e03a3a', w: '#ffffff', k: '#111111', y: '#ffe9a8', v: '#b8662a', V: '#e8a257',
};

// ---------- 1ª: serpiente pequeñita, enroscada con la cabeza en alto ----------
function baby() {
  const g = grid(110, 120);
  // espirales del cuerpo
  ellipse(g, 54, 100, 40, 12, 'e'); ellipse(g, 54, 97, 40, 11, 'c'); ellipse(g, 50, 93, 20, 4, 'b');
  ellipse(g, 60, 84, 28, 11, 'e'); ellipse(g, 60, 82, 28, 10, 'c'); ellipse(g, 56, 78, 14, 3.6, 'b');
  for (const x of [-22, -8, 8, 22]) { rect(g, 54 + x, 90, 54 + x + 3, 104, 'd'); }
  // cuello que sube curvándose
  stroke(g, (t) => [58 + 6 * Math.sin(t * 2.2), 80 - 34 * t], 9, 8, 'c', 40);
  stroke(g, (t) => [55 + 6 * Math.sin(t * 2.2), 80 - 34 * t], 3, 2.6, 'b', 40);
  for (const y of [70, 62, 54]) rect(g, 56 - 2, y, 66, y + 2, 'a');
  // capuchita pequeña y cabeza redonda de ojos grandes
  ellipse(g, 62, 36, 18, 15, 'e'); ellipse(g, 62, 35, 16.6, 13.6, 'd');
  ellipse(g, 62, 36, 11, 11, 'c'); ellipse(g, 60, 30, 8, 5, 'b');
  for (const s of [-1, 1]) { ellipse(g, 62 + s * 6, 36, 4.6, 5.4, 'w'); ellipse(g, 62 + s * 6 + s * 0.6, 37, 2.8, 3.4, 'J'); rect(g, 62 + s * 6, 35, 62 + s * 6 + 1, 39, 'k'); put(g, 62 + s * 6 - 1, 34, 'w'); }
  ellipse(g, 62, 60, 3, 1.4, 'r'); line(g, 62, 46, 62, 56, 'r', 1); put(g, 61, 57, 'r'); put(g, 63, 57, 'r');
  ellipse(g, 62, 54, 5.6, 4, 'c');
  // gema diminuta en la capucha
  ellipse(g, 62, 46, 3.4, 3.4, 'H'); ellipse(g, 61, 45, 1.4, 1.4, 'G');
  outline(g, 'O');
  return trimG(g, MAP);
}

// ---------- 3ª: cobra acorazada con capas de metal cobrizo ----------
function armored() {
  const g = grid(190, 230);
  const cx = 95;
  const plate = (x, y, rx, ry, base, hi, edge = 'g') => { ellipse(g, x, y, rx, ry, edge); ellipse(g, x, y - 0.4, rx - 1.2, ry - 1.2, base); ellipse(g, x - rx * 0.25, y - ry * 0.35, rx * 0.5, ry * 0.32, hi); };
  const pal = ['e', 'd', 'c', 'V'];
  // ---- espirales de la base: anillos con placas solapadas ----
  for (const [y, rx, ry] of [[196, 78, 22], [178, 66, 19], [162, 54, 16]]) {
    ellipse(g, cx, y + 6, rx, ry, 'g'); ellipse(g, cx, y + 4, rx - 1, ry - 1, 'f');
    for (let x = -rx + 10; x <= rx - 10; x += 16) { const yy = y + ry * 0.34 * Math.sqrt(1 - (x / rx) ** 2) * 1.7; plate(cx + x, yy, 7, 6, pal[((x + rx) / 9 | 0) % 3], 'a'); }
    ellipse(g, cx - rx * 0.4, y - ry * 0.4, rx * 0.45, 2.6, 'V');
  }
  // ---- cuello en bandas metálicas ----
  stroke(g, (t) => [cx, 164 - 56 * t], 16, 13, 'g', 40); stroke(g, (t) => [cx, 164 - 56 * t], 14.6, 11.8, 'd', 40);
  for (let i = 0; i < 6; i++) { const y = 156 - i * 9; ellipse(g, cx, y, 15 - i * 0.4, 5.4, 'g'); ellipse(g, cx, y - 0.6, 13.6 - i * 0.4, 4.4, i % 2 ? 'c' : 'V'); ellipse(g, cx - 4, y - 2, 6, 1.4, 'y'); }
  // ---- capucha ancha hecha de capas de placas de cobre ----
  const hy = 78, hw = 54, hh = 50;
  ellipse(g, cx, hy, hw + 3, hh + 3, 'g'); ellipse(g, cx, hy, hw, hh, 'f');
  const rows = [[44, 'd', 12, 9], [64, 'c', 13, 10], [84, 'c', 13, 10], [102, 'd', 12, 9]];
  for (const [y, col, rx, ry] of rows) {
    const dy = y - hy, half = hw * Math.sqrt(Math.max(0, 1 - (dy / hh) ** 2)) - 5;
    let i = 0;
    for (let x = -half; x <= half + 1; x += rx * 1.7, i++) { const xo = x + (rows.findIndex((r) => r[0] === y) % 2 ? rx * 0.85 : 0); if (Math.abs(xo) <= half) plate(cx + xo, y, rx, ry, col, col === 'V' ? 'y' : 'b'); }
  }
  // borde dentado verdoso (pátina) y púas de cobre
  for (let a = Math.PI * 1.02; a < Math.PI * 2.0; a += 0.34) { const x = cx + Math.cos(a) * (hw + 2), y = hy + Math.sin(a) * (hh + 2); poly(g, [[x - 3, y + 3], [x + 3, y + 3], [x + Math.cos(a) * 9, y + Math.sin(a) * 9]], 'd'); poly(g, [[x, y + 3], [x + 3, y + 3], [x + Math.cos(a) * 9, y + Math.sin(a) * 9]], 'e'); }
  // ---- gema central con aura ----
  ellipse(g, cx, 92, 17, 17, 'g'); ellipse(g, cx, 92, 15, 15, 'J'); ellipse(g, cx, 92, 12.6, 12.6, 'I'); ellipse(g, cx + 2, 94, 9, 9, 'H'); ellipse(g, cx - 3, 88, 5, 4, 'G'); put(g, cx - 5, 86, 'w'); put(g, cx - 4, 86, 'w');
  // ---- cabeza con placas, ceño y colmillos ----
  ellipse(g, cx, 52, 22, 19, 'g'); ellipse(g, cx, 52, 20.6, 17.6, 'd'); ellipse(g, cx, 47, 17, 11, 'c'); ellipse(g, cx - 5, 42, 9, 4.6, 'V');
  for (let i = 0; i < 3; i++) plate(cx + (i - 1) * 7, 38 - Math.abs(i - 1) * 2, 5.4, 4.2, i === 1 ? 'V' : 'b', 'y');
  P2(g, cx, 47);
  line(g, cx - 18, 36, cx - 2, 45, 'g', 3); line(g, cx + 18, 36, cx + 2, 45, 'g', 3);
  for (const s of [-1, 1]) { poly(g, [[cx + s * 4, 50], [cx + s * 16, 46], [cx + s * 15, 55], [cx + s * 6, 56]], 'k'); poly(g, [[cx + s * 6, 50.6], [cx + s * 14, 47.4], [cx + s * 14, 53], [cx + s * 7, 54]], 'G'); rect(g, cx + s * 10 - 0.5, 47, cx + s * 10 + 0.5, 55, 'k'); }
  poly(g, [[cx - 8, 61], [cx + 8, 61], [cx + 6, 66], [cx - 6, 66]], 'k');
  for (const s of [-1, 1]) poly(g, [[cx + s * 6.4 - 1.8, 61], [cx + s * 6.4 + 1.8, 61], [cx + s * 6, 74]], 'w');
  // lengua bífida
  line(g, cx, 66, cx, 80, 'r', 2); poly(g, [[cx - 1, 80], [cx + 1, 80], [cx - 4, 86]], 'r'); poly(g, [[cx - 1, 80], [cx + 1, 80], [cx + 4, 86]], 'r');
  outline(g, 'O');
  return trimG(g, MAP);
}
function P2(g, cx, y) { put(g, cx, y + 7, 'k'); }

shot([
  { label: '1ª forma', sub: 'serpiente pequeñita enroscada', sprite: resize(baby(), 0.9) },
  { label: '2ª forma', sub: 'la actual, más grande', sprite: resize(trim(SPRITE_DATA.cobrix), 1.9) },
  { label: '3ª forma', sub: 'cobra acorazada: capas de metal cobrizo, capucha de placas y gema', sprite: resize(armored(), 0.7) },
], 'cobrix-formas', 4, 'Cobrix · línea evolutiva', 1500, 1000);
