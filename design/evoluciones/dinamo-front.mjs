import { scale, toChars } from './resample.mjs';
import { grid, put, ellipse, poly, rect, line, stroke, outline, trimG, shot } from './lib.mjs';

const MAP = {
  O: '#0b1420', A: '#f2f6fa', B: '#d3dce5', C: '#b0bcc9', D: '#8b98a7', E: '#677482', F: '#47525f', G: '#2c3540', H: '#1b222b',
  c: '#7fe3ff', q: '#c4f6ff', u: '#2fb4e6', y: '#fbe74f', Y: '#fff7b0', e: '#35d0ff', z: '#d9f9ff', b: '#2f8cff', w: '#f4f7f9', k: '#06090e', r: '#ff4a4a',
};
let seed = 5; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

function bolt(g, x, y, ang, len, n = 2, c1 = 'b', c2 = 'q', t = 1) {
  const pts = [[x, y]]; let px = x, py = y; const seg = len / n;
  for (let i = 0; i < n; i++) { const a = ang + (i % 2 ? 0.8 : -0.8) * (i === n - 1 ? 0.5 : 1); px += Math.cos(a) * seg; py += Math.sin(a) * seg; pts.push([px, py]); }
  for (let i = 0; i < pts.length - 1; i++) line(g, Math.round(pts[i][0]), Math.round(pts[i][1]), Math.round(pts[i + 1][0]), Math.round(pts[i + 1][1]), c1, t);
  if (t > 1) for (let i = 0; i < pts.length - 1; i++) line(g, Math.round(pts[i][0]), Math.round(pts[i][1]), Math.round(pts[i + 1][0]), Math.round(pts[i + 1][1]), c2, 1);
}
/** segmento redondeado de un punto a otro, con grosor que cambia y reflejo superior */
function seg(g, [x0, y0], [x1, y1], r0, r1, col, hi) {
  stroke(g, (t) => [x0 + (x1 - x0) * t, y0 + (y1 - y0) * t], r0, r1, col, 40);
  if (hi) stroke(g, (t) => [x0 + (x1 - x0) * t - 0.4, y0 + (y1 - y0) * t - (r0 + (r1 - r0) * t) * 0.45], Math.max(0.6, r0 * 0.3), Math.max(0.5, r1 * 0.3), hi, 40);
}
/** pata de araña vista de frente (espejada con s): puntos = [hombro, rodilla, pie] en coordenadas relativas a cx */
function leg(g, cx, s, pts, rs, col, hi, accent, joint, spikes = 0) {
  const P = pts.map(([x, y]) => [cx + s * x, y]);
  for (let i = 0; i < P.length - 1; i++) {
    seg(g, P[i], P[i + 1], rs[i], rs[i + 1], col, hi);
    if (accent && i === 0) { // franja celeste a lo largo del primer segmento
      stroke(g, (t) => [P[0][0] + (P[1][0] - P[0][0]) * (0.2 + 0.6 * t), P[0][1] + (P[1][1] - P[0][1]) * (0.2 + 0.6 * t)], 0.9, 0.9, accent, 20);
    }
  }
  for (let i = 1; i < P.length - 1; i++) { ellipse(g, P[i][0], P[i][1], rs[i] + 1.2, rs[i] + 1.2, joint); if (accent) ellipse(g, P[i][0], P[i][1], rs[i] * 0.5, rs[i] * 0.5, accent); }
  // pie con puntera
  const f = P[P.length - 1]; ellipse(g, f[0], f[1], rs[rs.length - 1] + 0.8, rs[rs.length - 1] + 0.8, 'F');
  if (spikes) for (let k = 1; k <= spikes; k++) {
    const t = k / (spikes + 1), x = P[0][0] + (P[1][0] - P[0][0]) * t, y = P[0][1] + (P[1][1] - P[0][1]) * t - (rs[0] + 1);
    poly(g, [[x - 2.4, y + 1.4], [x + 2.4, y + 1.4], [x - s * 0.6, y - 7]], 'G');
  }
  return P;
}

// ---------- 1ª: robot araña pequeña, metal claro, de frente ----------
function d1() {
  const g = grid(76, 66), cx = 38;
  const L = [[[10, 34], [21, 14], [29, 56]], [[11, 37], [27, 24], [35, 59]], [[11, 40], [27, 34], [33, 60]], [[10, 43], [22, 46], [25, 60]]];
  for (const s of [-1, 1]) L.forEach((l) => leg(g, cx, s, l, [2.2, 1.8, 1.2], 'D', 'B', null, 'C'));
  // abdomen asomando por detrás
  ellipse(g, cx, 26, 12, 11, 'D'); ellipse(g, cx - 3, 22, 7, 5, 'C'); ellipse(g, cx - 4, 20, 3, 2, 'B'); rect(g, cx, 16, cx, 34, 'E');
  // cabeza-escudo
  ellipse(g, cx, 38, 14, 10.6, 'C'); ellipse(g, cx - 2, 33, 9, 4.6, 'B'); ellipse(g, cx - 3, 31, 4, 1.6, 'A'); ellipse(g, cx, 44, 12, 3.6, 'D');
  // ojos: dos grandes amarillos y dos pequeños
  for (const s of [-1, 1]) { ellipse(g, cx + s * 5.6, 38, 3.4, 3.6, 'k'); ellipse(g, cx + s * 5.6, 38, 2.5, 2.7, 'y'); put(g, cx + s * 5.6 - 1, 37, 'Y'); ellipse(g, cx + s * 9, 32.6, 1.5, 1.5, 'y'); }
  // colmillitos y antenas con punta celeste
  for (const s of [-1, 1]) { poly(g, [[cx + s * 4 - 1.6, 44], [cx + s * 4 + 1.6, 44], [cx + s * 3.6, 51]], 'w'); line(g, cx + s * 5, 29, cx + s * 11, 12, 'E', 1); ellipse(g, cx + s * 11.4, 11, 2.2, 2.2, 'c'); put(g, cx + s * 11, 10, 'q'); }
  outline(g, 'O');
  return trimG(g, MAP);
}

// ---------- 2ª: más grande, colmillos y detalles celestes ----------
function d2() {
  const g = grid(130, 112), cx = 65;
  const L = [[[16, 52], [36, 18], [50, 94]], [[18, 56], [46, 32], [58, 100]], [[18, 61], [46, 48], [54, 102]], [[16, 66], [36, 68], [40, 100]]];
  for (const s of [-1, 1]) L.forEach((l) => leg(g, cx, s, l, [4.4, 3.6, 2.4], 'E', 'C', 'c', 'D'));
  // abdomen con placas y vetas celestes
  ellipse(g, cx, 40, 22, 20, 'E'); ellipse(g, cx - 6, 32, 13, 9, 'D'); ellipse(g, cx - 8, 28, 6, 3.4, 'C');
  rect(g, cx, 22, cx, 58, 'F'); for (const y of [30, 40, 50]) line(g, cx - 18, y, cx + 18, y, 'F', 1);
  for (const s of [-1, 1]) { line(g, cx + s * 10, 24, cx + s * 14, 54, 'c', 1); ellipse(g, cx + s * 14, 40, 2.4, 2.4, 'c'); }
  // cefalotórax
  ellipse(g, cx, 66, 24, 17, 'D'); ellipse(g, cx - 3, 58, 16, 8, 'C'); ellipse(g, cx - 4, 55, 8, 3, 'B'); ellipse(g, cx, 78, 20, 5.4, 'E');
  line(g, cx - 22, 70, cx + 22, 70, 'c', 1);
  // ojos: grandes amarillos, pequeños y aro celeste
  for (const s of [-1, 1]) {
    ellipse(g, cx + s * 10, 64, 6.2, 6.6, 'c'); ellipse(g, cx + s * 10, 64, 5, 5.4, 'k'); ellipse(g, cx + s * 10, 64, 4, 4.4, 'y'); put(g, cx + s * 10 - 1, 62, 'Y');
    ellipse(g, cx + s * 18, 57.5, 2.6, 2.6, 'y'); ellipse(g, cx + s * 4, 55.5, 2, 2, 'y');
  }
  // colmillos: quelíceros con punta celeste
  for (const s of [-1, 1]) {
    ellipse(g, cx + s * 8, 79, 6, 5.6, 'D'); ellipse(g, cx + s * 8, 78, 4.4, 3.4, 'C');
    poly(g, [[cx + s * 8 - 3.6, 80], [cx + s * 8 + 3.6, 80], [cx + s * 6.4, 98]], 'w'); poly(g, [[cx + s * 8, 80], [cx + s * 8 + 3.6, 80], [cx + s * 6.4, 98]], 'B');
    poly(g, [[cx + s * 6.4 - 1.5, 93], [cx + s * 6.4 + 1.5, 93], [cx + s * 6.4, 98]], 'c');
  }
  // antenitas
  for (const s of [-1, 1]) { line(g, cx + s * 10, 52, cx + s * 18, 30, 'E', 2); ellipse(g, cx + s * 18.6, 28.6, 3, 3, 'c'); put(g, cx + s * 18, 27, 'q'); }
  outline(g, 'O');
  return trimG(g, MAP);
}

// ---------- 3ª: tarántula mecánica gigante, muchos ojos, aspecto aterrador ----------
function d3() {
  const g = grid(250, 200), cx = 125;
  const L = [[[28, 84], [74, 20], [104, 160]], [[30, 92], [96, 50], [124, 170]], [[30, 100], [98, 84], [116, 176]], [[28, 108], [70, 118], [80, 172]]];
  // rayitos por pelo (detrás de las patas)
  for (let i = 0; i < 60; i++) { const s = rnd() < 0.5 ? -1 : 1, l = L[Math.floor(rnd() * 4)], t = rnd(), seg0 = rnd() < 0.5; const a = seg0 ? l[0] : l[1], b = seg0 ? l[1] : l[2]; bolt(g, cx + s * (a[0] + (b[0] - a[0]) * t), a[1] + (b[1] - a[1]) * t, rnd() * 6.28, 7 + rnd() * 6, 2); }
  for (const s of [-1, 1]) L.forEach((l) => leg(g, cx, s, l, [9, 7.6, 4.6], 'F', 'D', 'u', 'G', 3));
  // abdomen enorme y oscuro con marcas
  ellipse(g, cx, 60, 50, 44, 'G'); ellipse(g, cx - 12, 44, 30, 20, 'F'); ellipse(g, cx - 18, 36, 14, 6, 'E');
  for (let i = 0; i < 6; i++) line(g, cx - 40 + i * 2, 70 + i * 4, cx + 40 - i * 2, 70 + i * 4, 'H', 1);
  rect(g, cx, 18, cx, 100, 'H');
  poly(g, [[cx - 14, 40], [cx, 30], [cx + 14, 40], [cx + 6, 62], [cx, 74], [cx - 6, 62]], 'H'); poly(g, [[cx - 8, 42], [cx, 36], [cx + 8, 42], [cx + 3, 60], [cx, 66], [cx - 3, 60]], 'u');
  // cefalotórax acorazado
  ellipse(g, cx, 100, 40, 28, 'F'); ellipse(g, cx - 6, 86, 26, 11, 'E'); ellipse(g, cx - 10, 82, 12, 4, 'D'); ellipse(g, cx, 118, 34, 8, 'G');
  for (let x = -32; x <= 32; x += 8) poly(g, [[cx + x - 3, 76], [cx + x + 3, 76], [cx + x * 0.9, 64 - Math.abs(x) * 0.12]], 'G'); // crestas de púas sobre la frente
  // muchos ojos azul eléctrico: dos grandes, hilera de medianos, laterales y diminutos
  const eyeAt = (x, y, r) => { ellipse(g, x, y, r + 1.4, r + 1.4, 'k'); ellipse(g, x, y, r, r, 'e'); ellipse(g, x - r * 0.25, y - r * 0.25, r * 0.55, r * 0.55, 'z'); };
  for (const s of [-1, 1]) {
    eyeAt(cx + s * 14, 100, 8.4); eyeAt(cx + s * 30, 94, 5.6); eyeAt(cx + s * 7, 87, 4.6); eyeAt(cx + s * 22, 83, 4.4); eyeAt(cx + s * 34, 106, 3.6); eyeAt(cx + s * 38, 96, 3);
    eyeAt(cx + s * 3, 109, 2.6); eyeAt(cx + s * 17, 114, 2.8);
  }
  eyeAt(cx, 94, 3.4); eyeAt(cx, 80, 2.4);
  // ceño metálico sobre los ojos
  for (const s of [-1, 1]) { poly(g, [[cx + s * 2, 90], [cx + s * 42, 84], [cx + s * 40, 90], [cx + s * 6, 94]], 'G'); }
  // mandíbulas: quelíceros enormes con colmillos curvos y veneno
  for (const s of [-1, 1]) {
    ellipse(g, cx + s * 17, 124, 12, 10, 'E'); ellipse(g, cx + s * 17, 122, 9, 6.4, 'D'); ellipse(g, cx + s * 16, 120, 4, 2.4, 'C');
    stroke(g, (t) => [cx + s * (19 - 11 * t), 128 + 40 * t - 5 * Math.sin(t * 3.14)], 6.4, 1.2, 'w', 40); stroke(g, (t) => [cx + s * (20 - 11 * t), 128 + 40 * t - 5 * Math.sin(t * 3.14)], 2.6, 0.6, 'B', 40);
    for (const d of [0, 5, 9]) { ellipse(g, cx + s * (10 - d * 0.1), 170 + d * 3, 1.4, 2, 'c'); }
    for (let i = 0; i < 4; i++) poly(g, [[cx + s * (6 + i * 5) - 1.6, 134], [cx + s * (6 + i * 5) + 1.6, 134], [cx + s * (6 + i * 5), 141]], 'w');
  }
  // pedipalpos
  for (const s of [-1, 1]) { seg(g, [cx + s * 34, 120], [cx + s * 46, 142], 5.4, 3.4, 'E', 'C'); ellipse(g, cx + s * 47, 144, 4.4, 4.4, 'G'); poly(g, [[cx + s * 45, 146], [cx + s * 49, 146], [cx + s * 47, 156]], 'w'); }
  // rayitos sobre el cuerpo
  for (let i = 0; i < 40; i++) { const a = rnd() * 6.28, rr = rnd(); const x = cx + Math.cos(a) * 46 * rr, y = 72 + Math.sin(a) * 30 * rr; if (y < 120) bolt(g, x, y, a, 7 + rnd() * 5, 2); }
  outline(g, 'O');
  return trimG(g, MAP);
}

function shrink(raw, f) {
  const col = raw.rows.map((r) => [...r].map((ch) => (ch === '.' || ch === 'O' ? null : raw.map[ch])));
  const { g, map } = toChars(scale(col, f), MAP.O);
  const G = Array.from({ length: g.length + 6 }, (_, y) => Array.from({ length: g[0].length + 6 }, (_, x) => g[y - 3]?.[x - 3] ?? '.'));
  outline(G, 'O');
  return trimG(G, map);
}
shot([
  { label: '1ª forma', sub: 'robot araña pequeña, metal claro, de frente', sprite: shrink(d1(), 0.7) },
  { label: '2ª forma', sub: 'más grande, colmillos y detalles celestes', sprite: shrink(d2(), 0.7) },
  { label: '3ª forma', sub: 'tarántula mecánica, muchos ojos, aspecto aterrador', sprite: shrink(d3(), 0.56) },
], 'dinamo-front', 3, 'Dínamo · línea evolutiva (de frente)', 1500, 800);
