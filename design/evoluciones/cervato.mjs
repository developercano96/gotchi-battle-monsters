import { SPRITE_DATA } from 'file:///D:/Dev/gotchi-battle-monsters/src/sprites/data.js';
import { grid, put, ellipse, poly, rect, line, stroke, outline, trimG, shot } from './lib.mjs';
import { toColors, crop, toChars } from './resample.mjs';

const MAP = {
  O: '#181c2a', f: '#b1def8', F: '#dbecf6', W: '#fbfefe', J: '#c6fbfd', g: '#85bddc', G: '#4e80ba', h: '#6dafdd', H: '#3c6aa0',
  k: '#0d151f', i: '#84dffb', I: '#3fa6dc', n: '#4e80ba', e: '#7fe8ff', r: '#ff5a4a', d: '#2b4a78', D: '#1b3150',
};

// ---------- 1ª: el actual sin cuernos ----------
function c1() {
  const col = crop(toColors(SPRITE_DATA.cervato, 0));
  // quita los cuernos: todo lo que hay por encima de la cabeza (filas 0-11 del sprite original)
  const src = toColors(SPRITE_DATA.cervato, 0);
  for (let y = 0; y < 12; y++) for (let x = 0; x < src[y].length; x++) src[y][x] = null;
  // orejas: dos triángulos puntiagudos hacia atrás y arriba, con el interior más oscuro
  const tri = (pts, color) => {
    const ys = pts.map((p) => p[1]), y0 = Math.floor(Math.min(...ys)), y1 = Math.ceil(Math.max(...ys));
    for (let y = y0; y <= y1; y++) for (let x = 30; x < 60; x++) {
      const [a, b, c] = pts; const d = (p, q, r) => (p[0] - r[0]) * (q[1] - r[1]) - (q[0] - r[0]) * (p[1] - r[1]);
      const p = [x + 0.5, y + 0.5], d1 = d(p, a, b), d2 = d(p, b, c), d3 = d(p, c, a);
      if (!((d1 < 0 || d2 < 0 || d3 < 0) && (d1 > 0 || d2 > 0 || d3 > 0))) src[y][x] = color;
    }
  };
  tri([[41, 14], [36, 5], [47, 12]], '#a7e0fe'); tri([[41, 13], [38, 8], [45, 12]], '#85bddc');
  tri([[47, 12], [47, 3], [53, 13]], '#c6fbfd'); tri([[48, 12], [49, 6], [51, 12]], '#85bddc');
  const c = crop(src);
  const { g, map } = toChars(c, '#181c2a');
  const G = Array.from({ length: g.length + 6 }, (_, y) => Array.from({ length: g[0].length + 6 }, (_, x) => g[y - 3]?.[x - 3] ?? '.'));
  outline(G, 'O');
  return trimG(G, map);
}

/** Ciervo de hielo de perfil mirando a la derecha. form 2: elegante con cuernos; form 3: carga con la cabeza baja */
function stag(form) {
  const k = form === 2 ? 0.95 : 1.12;
  const g = grid(Math.round(170 * k) + 40, Math.round(160 * k) + 40);
  const ox = 20, oy = 20 + 40 * k;
  const X = (x) => ox + x * k, Y = (y) => oy + y * k;
  const E = (x, y, rx, ry, c) => ellipse(g, X(x), Y(y), rx * k, ry * k, c);
  const P = (pts, c) => poly(g, pts.map(([x, y]) => [X(x), Y(y)]), c);
  const L = (x0, y0, x1, y1, c, t = 1) => line(g, Math.round(X(x0)), Math.round(Y(y0)), Math.round(X(x1)), Math.round(Y(y1)), c, Math.max(1, Math.round(t * k)));
  const S = (fn, r0, r1, c, st = 40) => stroke(g, (t) => { const [x, y] = fn(t); return [X(x), Y(y)]; }, r0 * k, r1 * k, c, st);
  const body = form === 3 ? 'g' : 'f', hi = form === 3 ? 'f' : 'F', lo = form === 3 ? 'G' : 'g', leg = form === 3 ? 'H' : 'h';
  const head = form === 3 ? [118, 58] : [112, 34];     // centro de la cabeza
  const neckTo = form === 3 ? [106, 54] : [98, 40];
  // cola
  P([[30, 58], [14, 50], [20, 64], [32, 70]], 'W'); P([[30, 60], [20, 56], [24, 64]], 'J');
  // patas lejanas
  for (const x of [48, 88]) { S((t) => [x, 82 + 36 * t], 5, 3.6, 'd'); E(x, 120, 5, 2.6, 'D'); }
  // cuerpo
  E(62, 70, 36, 21, body); E(52, 60, 22, 7, hi); E(64, 84, 32, 9, lo);
  // pecho/cuello con mechones de escarcha
  S((t) => [86 + (neckTo[0] - 86) * t, 66 + (neckTo[1] - 66) * t], 13, 8.6, body, 40); S((t) => [84 + (neckTo[0] - 86) * t, 60 + (neckTo[1] - 62) * t], 5, 3, hi, 40);
  for (let i = 0; i < 4; i++) { const t = i / 3, x = 82 + (neckTo[0] - 86) * t, y = 72 + (neckTo[1] - 66) * t; P([[x - 3, y + 6], [x + 4, y + 6], [x + 1, y + 15]], 'W'); }
  // lomo con cristales (3ª)
  if (form === 3) for (let i = 0; i < 7; i++) { const x = 38 + i * 8, y = 52 + (i > 3 ? (i - 3) * -0.2 : 0); P([[x - 3.4, y + 4], [x + 3.4, y + 4], [x - 2, y - 14 - (i % 3) * 3]], 'i'); P([[x, y + 4], [x + 3.4, y + 4], [x - 2, y - 14 - (i % 3) * 3]], 'I'); }
  // patas cercanas
  S((t) => [46, 82 + 36 * t], 6, 4.2, leg); S((t) => [86, 82 + 36 * t], 6, 4.2, leg);
  for (const x of [46, 86]) { E(x, 120, 6, 3, 'H'); L(x - 4, 117, x - 4, 119, 'k', 1); }
  // cabeza
  E(head[0], head[1], 11, 9, body); E(head[0] - 3, head[1] - 4, 6, 3.4, hi);
  E(head[0] + 11, head[1] + 5, 9, 6, body); E(head[0] + 11, head[1] + 9, 8, 2.6, lo);
  E(head[0] + 19, head[1] + 4, 3.4, 2.8, 'n');
  P([[head[0] - 6, head[1] - 6], [head[0] - 16, head[1] - 12], [head[0] - 4, head[1] - 1]], body); P([[head[0] - 7, head[1] - 6], [head[0] - 13, head[1] - 9], [head[0] - 5, head[1] - 3]], 'g');
  // ojo
  if (form === 3) { E(head[0] + 3, head[1], 3.2, 2.6, 'e'); L(head[0] + 3, head[1] - 2.6, head[0] + 3, head[1] + 2.6, 'k', 1); L(head[0] - 3, head[1] - 5, head[0] + 8, head[1] - 1, 'D', 3); }
  else { E(head[0] + 3, head[1], 2.6, 2.6, 'k'); put(g, X(head[0] + 2), Y(head[1] - 1.4), 'W'); }
  if (form === 3) { for (const x of [4, 8, 12]) P([[head[0] + x + 8 - 1.2, head[1] + 9], [head[0] + x + 8 + 1.2, head[1] + 9], [head[0] + x + 8, head[1] + 13]], 'W'); }
  // cuernos de hielo
  const antler = (bx, by, dir, len, tines) => {
    const tx = bx + dir * len * 0.5, ty = by - len;
    L(bx, by, tx, ty, 'W', 4); L(bx, by, tx, ty, 'J', 1);
    for (let i = 0; i < tines; i++) {
      const t = 0.3 + (0.6 * i) / Math.max(1, tines - 1), px = bx + (tx - bx) * t, py = by + (ty - by) * t, tl = len * (0.45 - 0.06 * i);
      const ex = px + dir * tl * 0.55 + (i % 2 ? -dir * tl * 0.9 : 0), ey = py - tl * 0.7;
      L(px, py, ex, ey, 'W', 3); L(px, py, ex, ey, 'J', 1);
      P([[ex - 2, ey + 2], [ex + 2, ey + 2], [ex + (ex > px ? 1 : -1), ey - 5]], 'i');
    }
    P([[tx - 2.4, ty + 3], [tx + 2.4, ty + 3], [tx, ty - 7]], 'i'); P([[tx, ty + 3], [tx + 2.4, ty + 3], [tx, ty - 7]], 'I');
  };
  const ax = head[0] - 4, ay = head[1] - 6;
  if (form === 2) { antler(ax, ay, -1, 36, 3); antler(ax + 7, ay + 1, 1, 30, 2); }
  else { antler(ax - 2, ay, 1, 46, 4); antler(ax + 8, ay + 2, 1, 40, 3); P([[ax - 2, ay + 2], [ax - 4, ay - 30], [ax + 4, ay]], 'i'); }
  outline(g, 'O');
  return trimG(g, MAP);
}

shot([
  { label: '1ª forma', sub: 'el actual, sin cuernos', sprite: c1() },
  { label: '2ª forma', sub: 'más grande y esbelto, con cuernos de hielo', sprite: stag(2) },
  { label: '3ª forma', sub: 'ciervo de hielo cargando, cuernos enormes y cristales en el lomo', sprite: stag(3) },
], 'cervato-formas', 4, 'Cervato · línea evolutiva', 1500, 800);
