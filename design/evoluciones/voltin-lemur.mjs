import { grid, put, ellipse, poly, rect, line, stroke, outline, trimG, shot } from './lib.mjs';

const MAP = {
  O: '#201b1b', Y: '#fde74b', y: '#fff08a', M: '#f1c231', s: '#cf9f10', S: '#a46805', F: '#fff6d0', c: '#fffbe6',
  d: '#33261a', D: '#1c140c', k: '#101018', W: '#ffffff', e: '#ffb21e', E: '#ff7a1a', n: '#2a1f22', r: '#e8553a', q: '#3a0f14', B: '#7fd3ff',
};

/** Rayo en zigzag */
function bolt(g, x, y, ang, len, w = 3, n = 3, c = 'Y', core = 'F') {
  let px = x, py = y, a = ang;
  const seg = len / n, pts = [[x, y]];
  for (let i = 0; i < n; i++) { a = ang + (i % 2 ? 0.85 : -0.85) * (i === n - 1 ? 0.5 : 1); px += Math.cos(a) * seg; py += Math.sin(a) * seg; pts.push([px, py]); }
  for (let i = 0; i < pts.length - 1; i++) line(g, Math.round(pts[i][0]), Math.round(pts[i][1]), Math.round(pts[i + 1][0]), Math.round(pts[i + 1][1]), c, w);
  for (let i = 0; i < pts.length - 1; i++) line(g, Math.round(pts[i][0]), Math.round(pts[i][1]), Math.round(pts[i + 1][0]), Math.round(pts[i + 1][1]), core, 1);
}
/** Cola anillada: bandas alternas amarillo / marrón oscuro, con el reflejo arriba */
function ringTail(g, fn, r0, r1, bands, c1 = 'Y', c2 = 'd', steps = 90) {
  for (let i = 0; i <= steps; i++) {
    const t = i / steps, [x, y] = fn(t), r = r0 + (r1 - r0) * t;
    ellipse(g, x, y, r, r, Math.floor(t * bands) % 2 ? c2 : c1);
  }
  for (let i = 0; i <= steps; i++) { // reflejo claro en el lado de la luz
    const t = i / steps, [x, y] = fn(t), r = r0 + (r1 - r0) * t;
    if (Math.floor(t * bands) % 2 === 0) ellipse(g, x - r * 0.3, y - r * 0.35, r * 0.4, r * 0.4, 'y');
  }
}
/** Antifaz oscuro en rombo con ojo ámbar y pupila vertical, como los lémures */
function eye(g, cx, cy, s = 1, look = 0) {
  poly(g, [[cx - 6.4 * s, cy + 0.6 * s], [cx - 1 * s, cy - 6.2 * s], [cx + 7.4 * s, cy - 1.4 * s], [cx + 1.6 * s, cy + 6 * s]], 'd');
  ellipse(g, cx + look, cy, 3.4 * s, 3.8 * s, 'e'); ellipse(g, cx + look, cy + 1.2 * s, 2.6 * s, 2 * s, 'E');
  rect(g, Math.round(cx + look - 0.5), Math.round(cy - 3 * s), Math.round(cx + look), Math.round(cy + 3 * s), 'k');
  put(g, Math.round(cx + look - 2 * s), Math.round(cy - 2 * s), 'W');
}

// ---------- 1ª: lemurcito bebé sentado, cola enroscada con anillos ----------
function l1() {
  const g = grid(70, 76);
  ringTail(g, (t) => [18 - 14 * Math.sin(t * 2.9), 66 - 46 * t + 6 * Math.sin(t * 6)], 4.8, 3.6, 7);
  bolt(g, 7, 22, -2.2, 12, 2, 2);
  // cuerpo y panza
  ellipse(g, 34, 58, 15, 13, 'Y'); ellipse(g, 30, 52, 9, 6, 'y'); ellipse(g, 38, 61, 9.4, 9.4, 'F'); ellipse(g, 30, 67, 12, 4, 'M');
  // patitas
  for (const x of [26, 44]) { ellipse(g, x, 70, 6.4, 3.4, 'M'); for (const d of [-3, 0, 3]) put(g, x + d, 72, 'S'); }
  stroke(g, (t) => [44 + 3 * t, 52 + 12 * t], 3.2, 2.8, 'M'); ellipse(g, 47, 65, 3.2, 3, 'M');
  // cabeza grande
  ellipse(g, 38, 33, 16, 14, 'Y'); ellipse(g, 33, 27, 9, 6, 'y'); ellipse(g, 34, 42, 12, 5, 'F');
  // orejas redondas
  for (const [x, y] of [[26, 22], [48, 20]]) { ellipse(g, x, y, 5.4, 6.4, 'Y'); ellipse(g, x, y + 1, 3, 4, 'F'); }
  // hocico claro y nariz
  ellipse(g, 50, 40, 8.6, 6.4, 'F'); ellipse(g, 52, 37, 4, 2.2, 'c'); ellipse(g, 58, 38, 2.6, 2.2, 'n'); line(g, 53, 44, 59, 43, 'S', 1);
  eye(g, 41, 31, 0.9, 0.4); eye(g, 29, 32, 0.78, 0.2);
  // mechón de chispa en la frente
  bolt(g, 38, 20, -1.55, 12, 2, 2);
  outline(g, 'O');
  return trimG(g, MAP);
}

// ---------- 2ª: lémur ágil de pie, rayos en la cola y las manos ----------
function l2() {
  const g = grid(130, 130);
  // cola alta en arco con anillos y rayo en la punta
  const tail = (t) => [34 - 26 * Math.sin(t * 3.1), 98 - 78 * t];
  ringTail(g, tail, 7.4, 5, 9);
  const tt = tail(1); bolt(g, tt[0] - 1, tt[1] - 2, -1.9, 26, 3, 3);
  bolt(g, tail(0.55)[0] - 4, tail(0.55)[1], 3.1, 16, 2, 2); bolt(g, tail(0.3)[0] - 4, tail(0.3)[1], 3.0, 14, 2, 2);
  // pata trasera lejana y brazo lejano
  stroke(g, (t) => [52 + 4 * t, 98 + 6 * t], 8, 6, 's'); stroke(g, (t) => [56 - 4 * t, 104 + 14 * t], 6, 4.6, 's'); ellipse(g, 56, 121, 9, 3.6, 'S');
  stroke(g, (t) => [66 + 20 * t, 70 + 4 * t], 5, 4, 's'); stroke(g, (t) => [86 + 12 * t, 74 - 8 * t], 4, 3.4, 's'); ellipse(g, 100, 66, 4.6, 4, 'S');
  bolt(g, 102, 66, -0.7, 20, 3, 3);
  // torso inclinado
  stroke(g, (t) => [48 + 14 * t, 98 - 40 * t], 17, 14, 'Y', 50); stroke(g, (t) => [44 + 14 * t, 94 - 40 * t], 8, 6, 'y', 50);
  stroke(g, (t) => [56 + 12 * t, 98 - 36 * t], 9, 7, 'F', 40); ellipse(g, 62, 84, 6, 9, 'c');
  // pata trasera cercana
  ellipse(g, 48, 100, 14, 15, 'M'); ellipse(g, 45, 96, 8, 8, 'Y');
  stroke(g, (t) => [50 + 2 * t, 108 + 4 * t], 8, 6.4, 'M'); stroke(g, (t) => [52 - 6 * t, 112 + 10 * t], 6.2, 5, 'M');
  ellipse(g, 52, 124, 12, 4.4, 'M'); for (const d of [4, 8, 12]) poly(g, [[52 + d, 123], [55 + d, 125], [54 + d, 128]], 'S');
  // brazo cercano largo con manita
  stroke(g, (t) => [66 + 10 * t, 62 + 10 * t], 6.4, 5.4, 'Y'); stroke(g, (t) => [76 + 16 * t, 72 + 14 * t], 5.4, 4.6, 'Y'); ellipse(g, 94, 88, 5.6, 5, 'M');
  for (const d of [-3, 0, 3]) poly(g, [[96 + d * 0.3, 90 + d], [104, 93 + d * 1.4], [96, 92 + d]], 'W');
  bolt(g, 98, 88, 0.5, 22, 3, 3);
  // cabeza
  ellipse(g, 70, 46, 15, 13, 'Y'); ellipse(g, 65, 40, 9, 6, 'y'); ellipse(g, 66, 54, 12, 5, 'F');
  for (const [x, y] of [[58, 34], [82, 36]]) { ellipse(g, x, y, 5.6, 7, 'Y'); ellipse(g, x, y + 1, 3, 4.4, 'F'); }
  ellipse(g, 84, 52, 10, 6.6, 'F'); ellipse(g, 82, 49, 5, 2.4, 'c'); ellipse(g, 93, 51, 3, 2.4, 'n'); line(g, 86, 56, 92, 55, 'S', 1);
  eye(g, 74, 45, 1, 0.5); eye(g, 61, 46, 0.8, 0.2);
  // cresta de rayitos sobre la cabeza y hombros
  bolt(g, 70, 34, -1.57, 16, 2, 2); bolt(g, 62, 36, -2.1, 14, 2, 2); bolt(g, 78, 36, -1.0, 14, 2, 2);
  bolt(g, 58, 62, -2.4, 16, 2, 2); bolt(g, 52, 74, -2.8, 15, 2, 2);
  outline(g, 'O');
  return trimG(g, MAP);
}

// ---------- 3ª: lémur eléctrico agazapado, en posición de ataque ----------
function l3() {
  const g = grid(200, 150);
  const spine = (t) => [40 + 52 * t, 72 + 10 * t];
  // rayos del lomo y melena (detrás de todo)
  for (const [t, a, l] of [[0.05, -2.2, 24], [0.2, -2.0, 28], [0.36, -1.8, 30], [0.52, -1.6, 28], [0.68, -1.45, 26], [0.84, -1.3, 22]]) { const [x, y] = spine(t); bolt(g, x, y - 12, a, l, 3, 3); }
  // cola anillada: arco alto sobre la espalda
  const tail = (t) => [36 - 20 * Math.sin(t * 3.3), 76 - 66 * t];
  ringTail(g, tail, 9.4, 6.6, 11);
  const tt = tail(1); bolt(g, tt[0], tt[1] - 2, -1.8, 30, 4, 3);
  bolt(g, tail(0.5)[0] - 8, tail(0.5)[1], 3.1, 20, 3, 2); bolt(g, tail(0.7)[0] - 6, tail(0.7)[1] - 4, -2.6, 20, 3, 2);
  // extremidades lejanas (más oscuras)
  stroke(g, (t) => [56 + 6 * t, 90 + 10 * t], 9, 7, 's'); stroke(g, (t) => [62 - 14 * t, 100 + 22 * t], 7, 5.4, 's'); ellipse(g, 50, 124, 11, 4, 'S');
  stroke(g, (t) => [96 + 22 * t, 80 + 12 * t], 7, 6, 's'); stroke(g, (t) => [118 + 24 * t, 92 + 12 * t], 6, 5, 's'); ellipse(g, 146, 104, 6, 5.4, 'S');
  for (const d of [-4, 0, 4]) poly(g, [[149, 103 + d], [166, 105 + d * 1.5], [149, 107 + d]], 'W');
  bolt(g, 152, 104, 0.2, 26, 3, 3);
  // torso encorvado
  stroke(g, spine, 22, 19, 'M', 60); stroke(g, (t) => { const [x, y] = spine(t); return [x - 2, y - 9]; }, 11, 9, 'Y', 60);
  stroke(g, (t) => { const [x, y] = spine(0.25 + 0.6 * t); return [x + 8, y + 11]; }, 11, 9, 'F', 40); stroke(g, (t) => { const [x, y] = spine(0.3 + 0.4 * t); return [x + 10, y + 14]; }, 5, 4, 'c', 30);
  // pata trasera cercana: muslo, caña, pie plano con garras
  ellipse(g, 46, 92, 18, 20, 'M'); ellipse(g, 42, 86, 10, 11, 'Y');
  stroke(g, (t) => [52 + 4 * t, 102 + 8 * t], 10, 8, 'M'); stroke(g, (t) => [58 - 16 * t, 110 + 12 * t], 7.6, 6, 'M');
  ellipse(g, 48, 130, 15, 5.4, 'M'); for (const d of [6, 11, 16]) poly(g, [[48 + d, 128], [52 + d, 131], [52 + d, 135]], 'W');
  // brazo cercano: zarpa con garras largas hacia delante
  stroke(g, (t) => [92 + 20 * t, 84 + 8 * t], 10, 8.4, 'M'); stroke(g, (t) => [112 + 28 * t, 92 + 12 * t], 8.4, 7, 'M'); stroke(g, (t) => [94 + 20 * t, 80 + 8 * t], 3, 2.4, 'Y');
  ellipse(g, 144, 106, 8.6, 7.6, 'M'); ellipse(g, 142, 103, 5, 4, 'Y');
  for (const d of [-5, -1, 3, 7]) poly(g, [[148, 104 + d], [170, 106 + d * 1.5], [148, 108 + d]], 'W');
  bolt(g, 168, 104, -0.2, 28, 4, 3);
  // cabeza baja y adelantada: hocico largo con la boca abierta
  ellipse(g, 112, 68, 18, 15, 'Y'); ellipse(g, 107, 61, 10, 7, 'y');
  poly(g, [[116, 62], [146, 70], [150, 78], [122, 82]], 'F'); poly(g, [[118, 62], [140, 68], [128, 70]], 'c');
  poly(g, [[122, 78], [150, 80], [146, 92], [126, 90]], 'F'); poly(g, [[124, 80], [148, 82], [146, 87], [127, 86]], 'q');
  for (const x of [128, 134, 140, 146]) poly(g, [[x - 1.6, 80], [x + 1.6, 80], [x, 86]], 'W');
  for (const x of [131, 137, 143]) poly(g, [[x - 1.4, 87], [x + 1.4, 87], [x, 82.5]], 'W');
  ellipse(g, 149, 72, 3.6, 3, 'n');
  // orejas hacia atrás, ceño y ojo
  for (const [x, y] of [[98, 54], [112, 50]]) { poly(g, [[x - 6, y + 8], [x - 10, y - 12], [x + 6, y + 2]], 'Y'); poly(g, [[x - 4, y + 5], [x - 7, y - 7], [x + 2, y + 2]], 'F'); }
  eye(g, 122, 66, 1.15, 0.8); eye(g, 108, 67, 0.9, 0.2);
  line(g, 114, 55, 130, 62, 'D', 3);
  // melena de chispas alrededor del cuello y de la cabeza
  for (const [x, y, a, l] of [[100, 76, 2.3, 22], [104, 84, 2.0, 22], [96, 66, 3.0, 20], [112, 54, -1.4, 22], [124, 54, -1.0, 20], [100, 56, -2.2, 20]]) bolt(g, x, y, a, l, 3, 3);
  outline(g, 'O');
  return trimG(g, MAP);
}

shot([
  { label: '1ª forma', sub: 'lemurcito bebé, cola con anillos', sprite: l1() },
  { label: '2ª forma', sub: 'lémur ágil, rayos en cola y manos', sprite: l2() },
  { label: '3ª forma', sub: 'lémur eléctrico agazapado, en ataque', sprite: l3() },
], 'voltin-lemur', 4, 'Voltín (lémur) · línea evolutiva', 1900, 800);
