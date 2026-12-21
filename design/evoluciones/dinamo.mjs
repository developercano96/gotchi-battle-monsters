import { SPRITE_DATA } from 'file:///D:/Dev/gotchi-battle-monsters/src/sprites/data.js';
import { trim } from './render.mjs';
import { grid, put, ellipse, poly, rect, line, outline, trimG, shot } from './lib.mjs';

const MAP = {
  O: '#0e1e2c', d: '#191c29', s: '#293443', S: '#222531', m: '#4a596a', n: '#3f5d6f', l: '#8a9fb0', L: '#a9bdcd', W: '#e8fbff',
  c: '#5bebf6', C: '#6cfafb', y: '#fbe74f', b: '#2f8cff', B: '#9fe6ff', E: '#35c8ff', w: '#ffffff',
};
let seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

function bolt(g, x, y, ang, len, n = 3, c1 = 'b', c2 = 'B', t = 1) {
  const pts = [[x, y]]; let px = x, py = y; const seg = len / n;
  for (let i = 0; i < n; i++) { const a = ang + (i % 2 ? 0.8 : -0.8) * (i === n - 1 ? 0.5 : 1); px += Math.cos(a) * seg; py += Math.sin(a) * seg; pts.push([px, py]); }
  for (let i = 0; i < pts.length - 1; i++) line(g, Math.round(pts[i][0]), Math.round(pts[i][1]), Math.round(pts[i + 1][0]), Math.round(pts[i + 1][1]), c1, t);
  if (t > 1) for (let i = 0; i < pts.length - 1; i++) line(g, Math.round(pts[i][0]), Math.round(pts[i][1]), Math.round(pts[i + 1][0]), Math.round(pts[i + 1][1]), c2, 1);
}
// pata articulada: puntos relativos al centro, con espejo
function leg(g, cx, cy, s, [a, k, f], th, col, hi, joint) {
  const P = [a, k, f].map(([x, y]) => [cx + s * x, cy + y]);
  line(g, P[0][0], P[0][1], P[1][0], P[1][1], col, th);
  line(g, P[1][0], P[1][1], P[2][0], P[2][1], col, Math.max(1, th - 1));
  if (hi) { line(g, P[0][0], P[0][1] - 1, P[1][0], P[1][1] - 1, hi, 1); }
  if (joint) ellipse(g, P[1][0], P[1][1], th / 2 + 0.8, th / 2 + 0.8, joint);
  return P;
}

// ---------- 1ª: robot araña pequeño con antenas ----------
function d1() {
  const g = grid(60, 56), cx = 30, cy = 30;
  const L = [[[5, -4], [14, -14], [19, -8]], [[7, -1], [17, -7], [24, 2]], [[7, 3], [17, 5], [23, 14]], [[5, 6], [13, 13], [17, 21]]];
  for (const s of [-1, 1]) L.forEach((l) => { const P = leg(g, cx, cy, s, l, 2, 's', null, 'm'); ellipse(g, P[2][0], P[2][1], 1, 1, 'l'); });
  // abdomen
  ellipse(g, cx, cy + 6, 9, 8, 'm'); ellipse(g, cx - 2, cy + 3, 5.4, 4.4, 'l'); ellipse(g, cx - 3, cy + 2, 2.6, 2, 'L'); ellipse(g, cx + 3, cy + 10, 7, 3.4, 'n');
  rect(g, cx, cy - 1, cx, cy + 13, 's');
  ellipse(g, cx, cy + 8, 2.4, 2.4, 'c'); put(g, cx - 1, cy + 7, 'C');
  // cabeza
  ellipse(g, cx, cy - 5, 7, 5.6, 'l'); ellipse(g, cx - 1, cy - 7, 4, 2, 'L'); ellipse(g, cx, cy - 2, 6, 2, 'm');
  rect(g, cx - 5, cy - 6, cx - 3, cy - 4, 'y'); rect(g, cx + 3, cy - 6, cx + 5, cy - 4, 'y');
  poly(g, [[cx - 2, cy - 9], [cx + 2, cy - 9], [cx, cy - 13]], 'l');
  // antenas
  for (const s of [-1, 1]) { line(g, cx + s * 4, cy - 9, cx + s * 9, cy - 19, 's', 1); ellipse(g, cx + s * 9.4, cy - 20, 2.2, 2.2, 'c'); put(g, cx + s * 9 - 1, cy - 21, 'C'); }
  outline(g, 'O');
  return trimG(g, MAP);
}

// ---------- 2ª: la actual, más araña, con rayos azules ----------
function d2() {
  const g = grid(100, 92), cx = 50, cy = 48;
  const L = [[[8, -6], [24, -24], [34, -16]], [[10, -2], [30, -12], [43, 3]], [[10, 4], [30, 8], [41, 25]], [[8, 9], [23, 24], [29, 38]]];
  const feet = [];
  for (const s of [-1, 1]) L.forEach((l) => { const P = leg(g, cx, cy, s, l, 4, 's', 'm', 'c'); ellipse(g, P[2][0], P[2][1], 1.6, 1.6, 'l'); feet.push(P); });
  // abdomen/élitros
  ellipse(g, cx, cy + 9, 16, 15, 'm'); ellipse(g, cx - 4, cy + 3, 6, 9, 'l'); ellipse(g, cx + 6, cy + 4, 6, 9, 'l'); ellipse(g, cx - 5, cy + 1, 2.4, 5, 'L'); ellipse(g, cx + 5, cy + 2, 2.4, 5, 'L');
  ellipse(g, cx, cy + 18, 14, 6, 'n'); rect(g, cx - 1, cy - 6, cx, cy + 24, 's');
  for (const s of [-1, 1]) { ellipse(g, cx + s * 8, cy + 14, 3.6, 3.6, 'c'); ellipse(g, cx + s * 8 - 1, cy + 13, 1.4, 1.4, 'C'); }
  // cabeza
  ellipse(g, cx, cy - 8, 11, 8, 'l'); ellipse(g, cx - 2, cy - 11, 6, 3, 'L'); ellipse(g, cx, cy - 3, 10, 3, 'm');
  rect(g, cx - 8, cy - 10, cx - 4, cy - 7, 'y'); rect(g, cx + 4, cy - 10, cx + 8, cy - 7, 'y');
  poly(g, [[cx - 3, cy - 15], [cx + 3, cy - 15], [cx, cy - 22]], 'l');
  // colmillos mecánicos
  for (const s of [-1, 1]) poly(g, [[cx + s * 3, cy - 1], [cx + s * 6, cy - 1], [cx + s * 4, cy + 5]], 'L');
  // antenas
  for (const s of [-1, 1]) { line(g, cx + s * 6, cy - 14, cx + s * 14, cy - 32, 's', 2); ellipse(g, cx + s * 14.6, cy - 33, 3.2, 3.2, 'c'); ellipse(g, cx + s * 14, cy - 34, 1.2, 1.2, 'C'); }
  // rayos azules: arcos entre antenas y desde las rodillas
  bolt(g, cx - 14, cy - 33, 0, 28, 5, 'b', 'B', 2);
  feet.forEach((P, i) => { const s = i < 4 ? -1 : 1; bolt(g, P[1][0], P[1][1], s * 0 + (s < 0 ? Math.PI : 0) - 0.5 * (i % 4 < 2 ? 1 : -1) * s, 10, 3, 'b', 'B', 1); });
  for (const [x, y, a, l] of [[cx - 12, cy + 12, Math.PI * 0.8, 14], [cx + 12, cy + 12, Math.PI * 0.2, 14], [cx, cy + 24, Math.PI * 0.5, 12]]) bolt(g, x, y, a, l, 3, 'b', 'B', 2);
  outline(g, 'O');
  return trimG(g, MAP);
}

// ---------- 3ª: tarántula gigante, rayos en vez de pelo, muchos ojos ----------
function d3() {
  const W = 190, H = 150, g = grid(W, H), cx = 95, cy = 66;
  const L = [[[16, -4], [40, -40], [72, -28]], [[19, 0], [54, -24], [86, 0]], [[20, 6], [56, -4], [80, 30]], [[17, 12], [44, 20], [62, 56]]];
  const legPts = [];
  for (const s of [-1, 1]) L.forEach((l) => {
    const P = l.map(([x, y]) => [cx + s * x, cy + y]);
    line(g, P[0][0], P[0][1], P[1][0], P[1][1], 'm', 7); line(g, P[1][0], P[1][1], P[2][0], P[2][1], 'm', 5);
    line(g, P[0][0], P[0][1] - 2, P[1][0], P[1][1] - 2, 'l', 2); line(g, P[1][0], P[1][1] - 1, P[2][0], P[2][1] - 1, 'l', 1);
    line(g, P[0][0], P[0][1] + 2, P[1][0], P[1][1] + 2, 's', 1);
    ellipse(g, P[1][0], P[1][1], 5, 5, 'n'); ellipse(g, P[1][0], P[1][1], 2.4, 2.4, 'E');
    legPts.push([P, s]);
  });
  // abdomen
  const ab = [cx, cy + 36, 34, 30];
  ellipse(g, ...ab, 's'); ellipse(g, cx - 6, cy + 28, 26, 20, 'm'); ellipse(g, cx - 10, cy + 22, 14, 9, 'n'); ellipse(g, cx + 10, cy + 56, 24, 8, 'S');
  // cefalotórax
  ellipse(g, cx, cy - 2, 24, 19, 'm'); ellipse(g, cx - 5, cy - 8, 15, 9, 'l'); ellipse(g, cx - 8, cy - 11, 7, 3.4, 'L'); ellipse(g, cx, cy + 8, 22, 6, 'n');
  // placa central con núcleo
  ellipse(g, cx, cy + 6, 6, 5, 'c'); ellipse(g, cx - 1, cy + 5, 2.4, 1.8, 'C');
  // ojos
  const eyes = [[-9, -9, 4.4], [9, -9, 4.4], [-17, -6, 3], [17, -6, 3], [-4, -17, 2.8], [4, -17, 2.8], [-13, -14, 2.2], [13, -14, 2.2]];
  eyes.forEach(([x, y, r]) => { ellipse(g, cx + x, cy + y, r + 1, r + 1, 'd'); ellipse(g, cx + x, cy + y, r, r, 'E'); ellipse(g, cx + x, cy + y, r * 0.55, r * 0.55, 'B'); put(g, cx + x - 1, cy + y - 1, 'w'); });
  // quelíceros
  for (const s of [-1, 1]) { poly(g, [[cx + s * 5, cy + 12], [cx + s * 11, cy + 12], [cx + s * 9, cy + 26], [cx + s * 6, cy + 30]], 'L'); line(g, cx + s * 8, cy + 26, cx + s * 7, cy + 33, 'c', 2); put(g, cx + s * 7, cy + 34, 'C'); }
  // pedipalpos
  for (const s of [-1, 1]) { line(g, cx + s * 14, cy + 10, cx + s * 22, cy + 22, 'm', 4); ellipse(g, cx + s * 22, cy + 23, 3, 3, 'n'); }
  // "pelos" = rayitos azules por abdomen, cefalotórax y patas
  const hair = (x, y, ang) => bolt(g, x, y, ang, 7 + rnd() * 7, 2 + (rnd() > 0.5 ? 1 : 0), 'b', 'B', 1);
  for (let i = 0; i < 55; i++) { const a = rnd() * Math.PI * 2, r = 0.72 + rnd() * 0.25; hair(ab[0] + Math.cos(a) * ab[2] * r, ab[1] + Math.sin(a) * ab[3] * r, a + (rnd() - 0.5) * 0.6); }
  for (let i = 0; i < 12; i++) { const a = Math.PI * 1.05 + rnd() * Math.PI * 0.9; hair(cx + Math.cos(a) * 21, cy - 2 + Math.sin(a) * 16, a); }
  legPts.forEach(([P, s]) => {
    for (let seg = 0; seg < 2; seg++) for (let k = 0; k < 4; k++) { const t = (k + 0.5) / 5, x = P[seg][0] + (P[seg + 1][0] - P[seg][0]) * t, y = P[seg][1] + (P[seg + 1][1] - P[seg][1]) * t; hair(x, y, -Math.PI / 2 + (rnd() - 0.5) * 1.6 + s * 0.3); hair(x, y + 2, Math.PI / 2 + (rnd() - 0.5) * 1.2); }
  });
  // rayos grandes que saltan entre patas
  for (const [x, y, a, l] of [[cx - 60, cy - 36, -2.2, 24], [cx + 60, cy - 36, -0.9, 24], [cx - 28, cy - 22, -2.0, 22], [cx + 28, cy - 22, -1.1, 22], [cx, cy + 66, Math.PI / 2, 16]]) bolt(g, x, y, a, l, 4, 'b', 'B', 2);
  outline(g, 'O');
  return trimG(g, MAP);
}

shot([
  { label: '1ª forma', sub: 'robot araña pequeño con antenas', sprite: d1() },
  { label: '2ª forma', sub: 'más araña, rayos azules', sprite: d2() },
  { label: '3ª forma', sub: 'tarántula: rayitos por pelo, muchos ojos', sprite: d3() },
  { label: 'actual (referencia)', sub: '', sprite: trim(SPRITE_DATA.dinamo) },
], 'dinamo-formas', 3, 'Dínamo · línea evolutiva', 1500, 720);
