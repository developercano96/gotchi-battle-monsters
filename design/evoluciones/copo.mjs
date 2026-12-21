import { SPRITE_DATA } from 'file:///D:/Dev/gotchi-battle-monsters/src/sprites/data.js';
import { trim } from './render.mjs';
import { grid, put, ellipse, poly, rect, line, stroke, outline, trimG, shot } from './lib.mjs';

const MAP = {
  O: '#181b2a', d: '#0c183a', D: '#08122e', n: '#2a3c5f', N: '#485877', v: '#5a6c92', u: '#1f2dfb',
  w: '#fdfefe', c: '#f7ecd0', C: '#e8d9b0', o: '#fda031', p: '#d67d13', k: '#0f0f0c',
  G: '#f6b959', g: '#e0a022', h: '#fff0a0', i: '#82dffd', f: '#9aa3b5', F: '#d4d9e4', b: '#6b6f80', e: '#e9c46a',
};

// ---------- 1ª: pingüino bebé, plumón gris, máscara blanca ----------
function c1() {
  const g = grid(60, 64), cx = 30;
  // pies
  for (const s of [-1, 1]) { ellipse(g, cx + s * 8, 58, 6, 2.8, 'o'); ellipse(g, cx + s * 8, 57, 4, 1.2, 'G'); }
  // cuerpo de plumón
  ellipse(g, cx, 42, 17, 16, 'f'); ellipse(g, cx - 3, 36, 9, 8, 'F');
  for (const [dx, dy, r] of [[-15, 38, 3.4], [15, 38, 3.4], [-12, 50, 3.4], [12, 50, 3.4], [-6, 56, 3], [6, 56, 3], [-16, 44, 3], [16, 44, 3]]) ellipse(g, cx + dx, dy, r, r, 'f');
  ellipse(g, cx, 46, 10, 10, 'F'); ellipse(g, cx - 3, 43, 5, 5, 'w');
  // aletas cortas
  for (const s of [-1, 1]) poly(g, [[cx + s * 15, 34], [cx + s * 22, 40], [cx + s * 20, 49], [cx + s * 15, 45]], 'b');
  // cabeza
  ellipse(g, cx, 22, 13, 12, 'b'); ellipse(g, cx - 3, 16, 7, 4, 'v');
  for (const dx of [-8, -4, 0, 4, 8]) ellipse(g, cx + dx, 11 + Math.abs(dx) * 0.2, 2.2, 2.6, 'b'); // mechones de plumón
  // máscara blanca
  ellipse(g, cx, 25, 10, 7.4, 'w'); ellipse(g, cx - 5, 22, 3, 2, 'F'); ellipse(g, cx + 5, 22, 3, 2, 'F');
  for (const s of [-1, 1]) { ellipse(g, cx + s * 6, 23, 2.4, 2.8, 'k'); put(g, cx + s * 6 - 1, 21.6, 'w'); }
  // pico
  poly(g, [[cx - 3, 27], [cx + 3, 27], [cx, 32]], 'o'); line(g, cx - 2, 28, cx + 2, 28, 'p', 1);
  outline(g, 'O');
  return trimG(g, MAP);
}

// ---------- 2ª: pingüino de verdad ----------
function c2() {
  const g = grid(80, 100), cx = 40;
  // aletas largas (detrás)
  for (const s of [-1, 1]) {
    poly(g, [[cx + s * 15, 38], [cx + s * 27, 62], [cx + s * 25, 74], [cx + s * 20, 66], [cx + s * 14, 54]], 'd');
    poly(g, [[cx + s * 18, 42], [cx + s * 25, 62], [cx + s * 22, 66]], 'n');
    line(g, cx + s * 20, 66, cx + s * 25, 74, 'w', 1);
  }
  // cuerpo
  ellipse(g, cx, 58, 19, 33, 'd'); ellipse(g, cx - 6, 46, 8, 20, 'n'); ellipse(g, cx - 8, 40, 3, 12, 'N');
  // vientre blanco
  ellipse(g, cx + 1, 62, 13, 28, 'w'); ellipse(g, cx + 4, 66, 8, 20, 'F'); ellipse(g, cx - 3, 52, 6, 14, 'c');
  // cuello y cabeza
  ellipse(g, cx, 30, 12, 10, 'd'); ellipse(g, cx, 21, 11, 12, 'd'); ellipse(g, cx - 4, 14, 5, 5, 'n');
  // parches de oreja amarillo-naranja
  for (const s of [-1, 1]) { ellipse(g, cx + s * 9, 27, 4, 6, 'G'); ellipse(g, cx + s * 9.4, 25, 1.8, 3, 'h'); }
  // degradado garganta
  ellipse(g, cx, 36, 8, 5, 'e'); ellipse(g, cx, 40, 8, 4, 'c');
  // pico
  poly(g, [[cx - 3.4, 20], [cx + 3.4, 20], [cx + 1.4, 33], [cx - 1.4, 33]], 'o'); poly(g, [[cx - 3, 20], [cx - 1, 20], [cx - 1, 31]], 'G'); line(g, cx, 20, cx, 32, 'p', 1);
  // ojos
  for (const s of [-1, 1]) { ellipse(g, cx + s * 6, 17, 2, 2, 'k'); put(g, cx + s * 6 - 1, 16, 'w'); }
  // cola
  poly(g, [[cx - 6, 88], [cx + 6, 88], [cx + 3, 96], [cx - 3, 96]], 'd');
  // patas palmeadas
  for (const s of [-1, 1]) { ellipse(g, cx + s * 9, 92, 8, 3.2, 'o'); ellipse(g, cx + s * 9, 91, 6, 1.4, 'G'); for (const t of [-3, 0, 3]) line(g, cx + s * 9 + t, 91, cx + s * 9 + t + s * 1, 95, 'p', 1); }
  outline(g, 'O');
  return trimG(g, MAP);
}

// ---------- 3ª: pingüino real, espigado, dorado y oscuro ----------
function c3() {
  const g = grid(110, 160), cx = 55;
  // aletas semi abiertas con ribete dorado
  for (const s of [-1, 1]) {
    poly(g, [[cx + s * 15, 56], [cx + s * 44, 84], [cx + s * 48, 112], [cx + s * 38, 104], [cx + s * 22, 92], [cx + s * 14, 78]], 'd');
    poly(g, [[cx + s * 18, 62], [cx + s * 40, 84], [cx + s * 36, 94], [cx + s * 20, 80]], 'n');
    poly(g, [[cx + s * 28, 78], [cx + s * 44, 90], [cx + s * 40, 100]], 'v');
    for (let i = 0; i < 6; i++) { const t = i / 5, x = cx + s * (44 + 4 * (1 - Math.abs(t - 0.4))), y = 84 + t * 28; poly(g, [[cx + s * (42 - 2 * t), y - 3], [x + s * 4, y + 1], [cx + s * (40 - 4 * t), y + 5]], 'G'); }
    line(g, cx + s * 14, 58, cx + s * 44, 84, 'g', 1);
  }
  // cuerpo estilizado
  ellipse(g, cx, 94, 17, 46, 'd'); ellipse(g, cx - 6, 78, 6, 26, 'n'); ellipse(g, cx - 8, 66, 2.6, 12, 'N');
  // pechera crema con rayas doradas
  ellipse(g, cx + 1, 98, 12, 38, 'c'); ellipse(g, cx + 4, 104, 7, 26, 'C'); ellipse(g, cx - 3, 78, 5, 14, 'w');
  for (let y = 72; y < 128; y += 5) line(g, cx - 8, y, cx + 9, y + 1, 'e', 1);
  // cuello, collar dorado, cabeza
  ellipse(g, cx, 52, 11, 10, 'd'); ellipse(g, cx, 28, 11, 14, 'd'); ellipse(g, cx - 4, 18, 5, 5, 'n');
  ellipse(g, cx, 52, 14, 4.4, 'G'); ellipse(g, cx - 3, 51, 8, 1.6, 'h'); ellipse(g, cx, 54, 13, 2.2, 'g');
  // parches de oreja grandes
  for (const s of [-1, 1]) { ellipse(g, cx + s * 10, 34, 3.4, 6.5, 'G'); ellipse(g, cx + s * 10.2, 32, 1.4, 3, 'h'); }
  ellipse(g, cx, 44, 8, 5, 'e');
  // pico largo y fino
  poly(g, [[cx - 3, 28], [cx + 3, 28], [cx + 1.2, 46], [cx - 1.2, 46]], 'o'); poly(g, [[cx - 2.6, 28], [cx - 1, 28], [cx - 1, 42]], 'G'); line(g, cx, 28, cx, 45, 'p', 1);
  // ojos severos
  for (const s of [-1, 1]) { ellipse(g, cx + s * 5.4, 24, 3.2, 3, 'G'); ellipse(g, cx + s * 5.4, 24, 1.8, 2.2, 'k'); put(g, cx + s * 6 - 1, 23, 'w'); }
  line(g, cx - 10, 21, cx - 3, 22.5, 'k', 1); line(g, cx + 3, 22.5, cx + 10, 21, 'k', 1);
  // corona dorada
  rect(g, cx - 10, 10, cx + 10, 13, 'G'); rect(g, cx - 10, 13, cx + 10, 14, 'g');
  for (const [dx, h] of [[-10, 7], [-5, 11], [0, 14], [5, 11], [10, 7]]) poly(g, [[cx + dx - 3, 10], [cx + dx + 3, 10], [cx + dx, 10 - h]], 'G');
  put(g, cx, 11, 'u'); put(g, cx - 5, 11, 'i'); put(g, cx + 5, 11, 'i'); put(g, cx, -3 + 10 - 1 + 0, 'h');
  // cola y patas con garras
  poly(g, [[cx - 8, 136], [cx + 8, 136], [cx + 4, 148], [cx - 4, 148]], 'd');
  for (const s of [-1, 1]) { ellipse(g, cx + s * 10, 146, 9, 3.6, 'o'); ellipse(g, cx + s * 10, 145, 7, 1.6, 'G'); for (const t of [-4, 0, 4]) { line(g, cx + s * 10 + t, 146, cx + s * 10 + t + s, 150, 'p', 1); } }
  outline(g, 'O');
  return trimG(g, MAP);
}

shot([
  { label: '1ª forma', sub: 'pingüino bebé con plumón', sprite: c1() },
  { label: '2ª forma', sub: 'pingüino real, sin bufanda ni ojos de juguete', sprite: c2() },
  { label: '3ª forma', sub: 'pingüino real espigado, corona y dorados', sprite: c3() },
  { label: 'actual (referencia)', sub: '', sprite: trim(SPRITE_DATA.copo) },
], 'copo-formas', 4, 'Copo · línea evolutiva', 1450, 760);
