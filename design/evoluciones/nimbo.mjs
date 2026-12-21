import { SPRITE_DATA } from 'file:///D:/Dev/gotchi-battle-monsters/src/sprites/data.js';
import { trim } from './render.mjs';
import { resize } from './resize.mjs';
import { grid, put, ellipse, poly, rect, line, stroke, outline, trimG, shot } from './lib.mjs';

const MAP1 = {
  O: '#1a1c2b', a: '#e7edf7', b: '#fefefe', c: '#c4cbd5', d: '#b2bcd3', k: '#0c0e10', n: '#8a93a8', s: '#2530d7', S: '#1d2cf8', p: '#82b6f9', P: '#8bb3eb', w: '#ffffff', q: '#f0b8c4', T: '#6c83ff', z: '#141b9c',
};
const MAP3 = {
  O: '#10131f', m: '#8793b4', h: '#a9b5d1', H: '#c4cee6', d: '#667394', D: '#4a5578', k: '#0c0e10', e: '#7ad8ff', E: '#c8f2ff', n: '#2a3150',
  s: '#1c25a8', S: '#2f3ad8', T: '#7d92ff', z: '#161c78', p: '#a8dcff', P: '#e8f6ff', i: '#e8f6ff', j: '#b9e4ff', l: '#7fc3f5', w: '#ffffff',
};

// pañuelo anudado al cuello: banda + triángulo colgante con lunares, nudo a un lado con dos puntas
function bandana(g, cx, cy, s, tilt = 0.12) {
  const hw = s, ty = (x) => cy + tilt * (x - cx);
  // triángulo colgante
  poly(g, [[cx - hw, ty(cx - hw)], [cx + hw, ty(cx + hw)], [cx + hw * 0.1, cy + s * 1.45]], 'S');
  poly(g, [[cx - hw, ty(cx - hw) + s * 0.3], [cx + hw * 0.1, cy + s * 1.45], [cx + hw * 0.5, ty(cx + hw * 0.5) + s * 0.9]], 'z');   // sombra del pliegue
  // banda superior
  poly(g, [[cx - hw - 1, ty(cx - hw) - s * 0.3], [cx + hw + 1, ty(cx + hw) - s * 0.3], [cx + hw + 1, ty(cx + hw) + s * 0.28], [cx - hw - 1, ty(cx - hw) + s * 0.28]], 'S');
  line(g, cx - hw - 1, Math.round(ty(cx - hw) - s * 0.3), cx + hw + 1, Math.round(ty(cx + hw) - s * 0.3), 'T', Math.max(1, Math.round(s / 7)));
  line(g, cx - hw - 1, Math.round(ty(cx - hw) + s * 0.28), cx + hw + 1, Math.round(ty(cx + hw) + s * 0.28), 'z', 1);
  // lunares blancos
  const r = Math.max(0.9, s / 10);
  for (const [dx, dy] of [[-0.5, 0.62], [0.12, 0.5], [-0.12, 0.98], [0.55, 0.3]]) ellipse(g, cx + dx * hw, ty(cx + dx * hw) + dy * s, r, r, 'w');
  // nudo y puntas
  ellipse(g, cx - hw - s * 0.12, ty(cx - hw) - s * 0.02, s * 0.26, s * 0.34, 'T');
  ellipse(g, cx - hw - s * 0.12, ty(cx - hw) - s * 0.02, s * 0.16, s * 0.22, 'S');
  poly(g, [[cx - hw - s * 0.25, ty(cx - hw) + s * 0.1], [cx - hw - s * 0.62, ty(cx - hw) + s * 0.9], [cx - hw - s * 0.05, ty(cx - hw) + s * 0.55]], 'S');
  poly(g, [[cx - hw - s * 0.1, ty(cx - hw) + s * 0.15], [cx - hw + s * 0.2, ty(cx - hw) + s * 0.95], [cx - hw + s * 0.32, ty(cx - hw) + s * 0.4]], 'z');
}

// ---------- 2ª: gato esbelto, gris azulado medio ----------
const MAP2 = {
  O: '#171a29', a: '#b3bfd8', b: '#d2daec', c: '#97a4c2', d: '#7c89aa', k: '#0c0e10', e: '#9fe0ff', n: '#6f7a96', q: '#d9a7bb',
  p: '#8fc4f8', P: '#c1defc', w: '#ffffff', S: '#1d2cf8', T: '#6c83ff', z: '#141b9c', l: '#e8f1ff',
};
/** pata con muslo, rodilla marcada, caña fina y zarpa redondeada con dedos */
function leg(g, x, y0, y1, w, col, hi, sh, paw, pawSh, back = false) {
  const kx = x + (back ? 2.2 : -1.4), ky = y0 + (y1 - y0) * 0.5, ax = x + (back ? -0.6 : 0.4), ay = y0 + (y1 - y0) * 0.82;
  stroke(g, (t) => [x + (kx - x) * t, y0 + (ky - y0) * t], w * 1.15, w * 0.8, col, 24);          // muslo
  stroke(g, (t) => [kx + (ax - kx) * t, ky + (ay - ky) * t], w * 0.8, w * 0.52, col, 24);        // caña
  ellipse(g, kx, ky, w * 0.78, w * 0.72, col);                                                    // rodilla/corvejón
  stroke(g, (t) => [x - w * 0.55 + (kx - x) * t * 0.7, y0 + (ky - y0) * t], w * 0.35, w * 0.25, hi, 20);   // luz
  stroke(g, (t) => [kx + w * 0.4 + (ax - kx) * t, ky + (ay - ky) * t], w * 0.28, w * 0.2, sh, 20);        // sombra
  ellipse(g, ax - 2.4, y1 - 1.6, w * 0.95, w * 0.42, paw);                                                // zarpa (mirando hacia delante, a la izquierda)
  ellipse(g, ax - 1.6, y1 - 2.4, w * 0.6, w * 0.16, 'w');
  for (const d of [-0.2, 0.5, 1.2]) put(g, Math.round(ax - 2.4 - d * w * 0.6), Math.round(y1 - 0.8), pawSh);
}

function n2() {
  const g = grid(116, 100);
  // cola larga alzada con curva en S
  const tail = (t) => [92 + 16 * Math.sin(t * 2.6), 66 - 44 * t];
  stroke(g, tail, 5.4, 4.2, 'a', 50); stroke(g, (t) => { const [x, y] = tail(t); return [x - 2, y]; }, 2, 1.6, 'b', 50); stroke(g, (t) => { const [x, y] = tail(t); return [x + 2.4, y + 1]; }, 2, 1.4, 'c', 50);
  ellipse(g, tail(1)[0], tail(1)[1], 4.6, 4.6, 'b');
  // patas traseras y delanteras (las lejanas, más oscuras)
  for (const [x, back] of [[46, false], [88, true]]) leg(g, x, 70, 90, 4.4, 'c', 'a', 'c', 'p', 'P', back);
  // cuerpo alargado
  ellipse(g, 66, 66, 31, 14, 'a'); ellipse(g, 62, 58, 25, 6, 'b'); ellipse(g, 68, 76, 27, 5, 'c');
  ellipse(g, 88, 68, 11, 13, 'a'); ellipse(g, 86, 62, 6, 7, 'b');
  // rayas suaves de gato atigrado en el lomo
  for (const x of [56, 64, 72, 80]) line(g, x, 54, x - 2, 61, 'c', 2);
  // patas cercanas
  for (const [x, back] of [[40, false], [82, true]]) leg(g, x, 70, 90, 5, 'a', 'b', 'c', 'p', 'P', back);
  // cabeza
  ellipse(g, 28, 46, 18, 14.4, 'a'); ellipse(g, 24, 40, 11, 6.4, 'b'); ellipse(g, 34, 54, 12, 5, 'c');
  poly(g, [[12, 42], [8, 17], [25, 32]], 'a'); poly(g, [[33, 30], [48, 15], [46, 42]], 'a');
  poly(g, [[14, 38], [12, 24], [22, 33]], 'q'); poly(g, [[36, 31], [44, 22], [44, 38]], 'q');
  ellipse(g, 24, 53, 8.6, 5, 'b');
  // ojos de gato (iris claro, pupila vertical)
  for (const x of [20, 36]) { ellipse(g, x, 46, 4, 3.2, 'e'); rect(g, x - 1, 43, x, 49, 'k'); put(g, x - 2, 44, 'w'); }
  poly(g, [[22, 51], [28, 51], [25, 55]], 'n'); line(g, 25, 55, 25, 57, 'n', 1); line(g, 21, 58, 25, 57, 'n'); line(g, 29, 58, 25, 57, 'n');
  // bigotes
  for (const dy of [0, 4]) { line(g, 2, 54 + dy, 14, 55 + dy * 0.4, 'b'); line(g, 36, 55 + dy * 0.4, 48, 54 + dy, 'b'); }
  // pañuelo
  bandana(g, 28, 61, 11, 0.1);
  outline(g, 'O');
  return trimG(g, MAP2);
}

// ---------- 1ª: gatito cachorro ----------
function n1() {
  const g = grid(64, 56);
  // cola corta
  stroke(g, (t) => [47 + 8 * Math.sin(t * 1.5), 38 - 18 * t], 4.2, 3.4, 'a'); ellipse(g, 53, 20, 3.6, 3.6, 'b');
  // cuerpo
  ellipse(g, 34, 40, 20, 11, 'a'); ellipse(g, 32, 36, 15, 6, 'b'); ellipse(g, 38, 46, 17, 5, 'c'); ellipse(g, 46, 40, 7, 8, 'a');
  // patitas
  for (const x of [21, 33, 44]) { rect(g, x, 48, x + 3, 52, 'p'); put(g, x, 52, 'P'); }
  // cabeza grande
  ellipse(g, 24, 24, 17, 15, 'a'); ellipse(g, 20, 17, 10, 6, 'b'); ellipse(g, 30, 33, 11, 4, 'c');
  poly(g, [[9, 17], [8, 1], [21, 11]], 'a'); poly(g, [[28, 10], [40, 0], [40, 18]], 'a');
  poly(g, [[11, 15], [10, 5], [18, 11]], 'q'); poly(g, [[31, 11], [38, 4], [38, 15]], 'q');
  // ojos grandes de cachorro
  for (const x of [16, 31]) { ellipse(g, x, 25, 3.6, 4.4, 'k'); put(g, x - 1, 23, 'w'); put(g, x, 22, 'w'); }
  ellipse(g, 24, 31, 2.6, 1.6, 'n'); put(g, 24, 33, 'k');
  // bufanda
  bandana(g, 24, 40, 9, 0.12);
  // bigotes
  line(g, 2, 29, 9, 30, 'c'); line(g, 2, 33, 9, 32, 'c'); line(g, 39, 29, 46, 28, 'c');
  outline(g, 'O');
  return trimG(g, MAP1);
}

// ---------- 3ª: gato oscuro con lomo erizado y escarcha ----------
function n3() {
  const g = grid(150, 136);
  let sd = 9; const rnd = () => ((sd = (sd * 16807) % 2147483647) / 2147483647);
  // cola larga arriba, con pinchos de hielo
  const tail = (t) => [108 + 26 * Math.sin(t * 1.7), 86 - 66 * t];
  stroke(g, tail, 11, 8, 'm'); stroke(g, (t) => { const [x, y] = tail(t); return [x - 3, y]; }, 5, 4, 'h'); stroke(g, (t) => { const [x, y] = tail(t); return [x + 4, y + 1]; }, 5, 3.4, 'd');
  // cuerpo
  ellipse(g, 70, 86, 46, 26, 'm'); ellipse(g, 62, 74, 34, 11, 'h'); ellipse(g, 76, 100, 40, 9, 'd'); ellipse(g, 100, 88, 17, 19, 'm'); ellipse(g, 96, 82, 9, 11, 'h');
  // patas azul hielo
  for (const [x, back, c] of [[66, false, 'd'], [40, false, 'm'], [98, true, 'm']]) leg(g, x, 98, 128, 6, c, 'h', 'd', 'p', 'l', back);
  // cabeza
  ellipse(g, 36, 52, 23, 20, 'm'); ellipse(g, 30, 44, 14, 9, 'h'); ellipse(g, 44, 63, 14, 6, 'd');
  poly(g, [[16, 44], [12, 14], [32, 32]], 'm'); poly(g, [[40, 30], [58, 10], [60, 42]], 'm');
  poly(g, [[18, 40], [16, 22], [28, 33]], 'D'); poly(g, [[44, 32], [54, 20], [55, 40]], 'D');
  for (const [x, y, l] of [[13, 14, 7], [58, 10, 7]]) poly(g, [[x - 2, y + 3], [x + 2, y + 3], [x, y - l]], 'i');
  // ojos helados
  for (const x of [28, 46]) { ellipse(g, x, 53, 4.4, 3.4, 'e'); ellipse(g, x, 53.2, 1.5, 3.2, 'k'); put(g, x - 2, 51.6, 'w'); }
  // ceño fruncido: párpados oscuros inclinados hacia el centro
  poly(g, [[22, 45], [34, 51], [34, 53], [22, 49]], 'D'); poly(g, [[52, 45], [40, 51], [40, 53], [52, 49]], 'D');
  line(g, 21, 44, 35, 51, 'k', 2); line(g, 53, 44, 39, 51, 'k', 2);
  line(g, 37, 47, 38, 52, 'D', 1); line(g, 41, 47, 40, 52, 'D', 1);
  // hocico arrugado y boca gruñendo con colmillos
  ellipse(g, 38, 60, 3, 2, 'n'); put(g, 38, 63, 'k');
  line(g, 31, 65, 38, 64, 'k', 1); line(g, 45, 65, 38, 64, 'k', 1);
  poly(g, [[31, 64], [45, 64], [43, 68], [33, 68]], 'k');
  poly(g, [[32, 64], [35, 64], [33.5, 69]], 'w'); poly(g, [[41, 64], [44, 64], [42.5, 69]], 'w');
  line(g, 33, 58, 29, 56, 'D', 1); line(g, 43, 58, 47, 56, 'D', 1);
  // bigotes con escarcha
  for (const dy of [0, 4]) { line(g, 6, 62 + dy, 18, 63 + dy * 0.5, 'j'); line(g, 56, 61 + dy * 0.5, 68, 60 + dy, 'j'); }
  // bufanda oscura
  bandana(g, 34, 73, 19, 0.1);
  // lomo erizado: pinchos de escarcha a lo largo del espinazo y la cola
  const topY = (x) => { for (let y = 0; y < g.length; y++) if (g[y][x] !== '.') return y; return -1; };
  const tops = {}; for (let x = 52; x <= 112; x += 4) tops[x] = topY(x);
  for (let x = 52; x <= 112; x += 4) {
    const y = tops[x]; if (y < 0) continue;
    const h = 8 + Math.round(rnd() * 5), lean = 0.3 + (x - 52) / 150;
    poly(g, [[x - 3.4, y + 3], [x + 3.4, y + 3], [x + lean * h, y - h]], 'i'); poly(g, [[x, y + 3], [x + 3.4, y + 3], [x + lean * h, y - h]], 'l'); poly(g, [[x - 3.4, y + 3], [x - 1, y + 3], [x + lean * h, y - h]], 'P');
  }
  for (let t = 0.15; t < 1; t += 0.14) { const [x, y] = tail(t); poly(g, [[x + 6, y - 3], [x + 6, y + 3], [x + 15, y - 3]], 'i'); poly(g, [[x + 6, y], [x + 6, y + 3], [x + 15, y - 3]], 'l'); }
  // escarcha en el pelaje
  for (let i = 0; i < 70; i++) { const x = 28 + rnd() * 90, y = 62 + rnd() * 40; if (g[Math.round(y)]?.[Math.round(x)] === 'm' || g[Math.round(y)]?.[Math.round(x)] === 'h') put(g, x, y, rnd() > 0.5 ? 'i' : 'j'); }
  for (const [x, y] of [[44, 24], [92, 58], [126, 40], [20, 96], [118, 104]]) { put(g, x, y, 'w'); put(g, x - 1, y, 'P'); put(g, x + 1, y, 'P'); put(g, x, y - 1, 'P'); put(g, x, y + 1, 'P'); }
  outline(g, 'O');
  return trimG(g, MAP3);
}

shot([
  { label: '1ª forma', sub: 'gatito cachorro', sprite: n1() },
  { label: '2ª forma', sub: 'más gato y algo más oscuro', sprite: n2() },
  { label: '3ª forma', sub: 'más oscuro, lomo erizado y escarchado', sprite: resize(n3(), 0.82) },
], 'nimbo-formas', 5, 'Nimbo · línea evolutiva', 1900, 860);
