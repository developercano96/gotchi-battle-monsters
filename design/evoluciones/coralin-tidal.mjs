import { SPRITE_DATA } from 'file:///D:/Dev/gotchi-battle-monsters/src/sprites/data.js';
import { trim } from './render.mjs';
import { grid, put, poly, ellipse, rect, line, outline, trimG, shot } from './lib.mjs';
import { toColors, crop, scale, toChars, hex2rgb, rgb2hex, lum } from './resample.mjs';
import { resize } from './resize.mjs';

const mix = (h, t, k) => rgb2hex(hex2rgb(h).map((v, i) => v + (t[i] - v) * k));
const mul = (h, f) => rgb2hex(hex2rgb(h).map((v, i) => v * f[i]));
const isOrange = (h) => { const [r, g, b] = hex2rgb(h); return r > g + 40 && r > b + 40; };
function padG(g, l, t, r, b) {
  const o = grid(g[0].length + l + r, g.length + t + b);
  g.forEach((row, y) => row.forEach((v, x) => (o[y + t][x + l] = v)));
  return o;
}

// ================= CORALÍN =================
const cBase = crop(toColors(SPRITE_DATA.coralin));
const cF2 = trim(SPRITE_DATA.coralin);

// 3ª: naranjas más oscuros + coraza naranja en el pecho
{
}
function coralin3() {
  const belly = new Set(['#c0fefd', '#a7f0e9']);
  // sin placa en la espalda: el hueco vuelve al azul del cuerpo
  const c = cBase.map((r) => r.map((v) => {
    if (!v) return v;
    if (belly.has(v)) return v === '#c0fefd' ? '#3dafc1' : '#2eb4c9';
    if (isOrange(v)) return mul(v, [0.82, 0.62, 0.55]);
    return v;
  }));
  const { g, map } = toChars(scale(c, 1.6), '#231824', { p: '#a8381f', P: '#d9553a', Q: '#6e1c14', A: '#f2915e', B: '#d4572f', C: '#a8432f', Z: '#7f2e24' });
  const PL = 14, PT = 16;
  const G = padG(g, PL, PT, 12, 6);
  const Hh = G.length, Ww = G[0].length;
  const left = (y) => { for (let x = 0; x < Ww; x++) if (G[y][x] !== '.') return x; return -1; };
  const right = (y) => { for (let x = Ww - 1; x >= 0; x--) if (G[y][x] !== '.') return x; return -1; };
  const topY = (x) => { for (let y = 0; y < Hh; y++) if (G[y][x] !== '.') return y; return -1; };
  const sp = (x, y, dx, dy, len, w) => {
    const nx = -dy, ny = dx;
    poly(G, [[x + nx * w, y + ny * w], [x - nx * w, y - ny * w], [x + dx * len, y + dy * len]], 'p');
    poly(G, [[x, y], [x - nx * w, y - ny * w], [x + dx * len, y + dy * len]], 'Q');
    poly(G, [[x + nx * w, y + ny * w], [x, y], [x + dx * len, y + dy * len]], 'P');
  };
  const yS = PT + Math.round(g.length * 0.42), yE = PT + Math.round(g.length * 0.66);
  // coraza del pecho: placas horizontales siguiendo el frente del torso
  const xC = Math.min(...Array.from({ length: yE - yS }, (_, i) => right(yS + i))) - 7;
  const cy = (yS + yE) / 2, ry = (yE - yS) / 2 + 3, rx = 11;
  for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) for (let x = xC - rx; x <= xC + rx + 6; x++) {
    if (!G[y]?.[x] || G[y][x] === '.') continue;
    const dx = (x - xC) / rx, dy = (y - cy) / ry;
    if (dx * dx + dy * dy > 1) continue;
    const band = (y - Math.floor(cy - ry)) % 5;
    G[y][x] = band === 0 ? 'Z' : dx < -0.35 ? 'A' : dx > 0.55 ? 'C' : 'B';
  }
  // pinchos en el borde de la coraza, hacia delante
  for (let y = yS + 2; y <= yE - 2; y += 6) { const x = right(y) - 1; sp(x, y, 1, 0.15, 9, 2.4); }
  // pinchos en el lomo (borde izquierdo), de la nuca a la cola
  const y0 = PT + Math.round(g.length * 0.2), y1 = PT + Math.round(g.length * 0.92);
  for (let y = y0, i = 0; y < y1; y += 6, i++) { const x = left(y) + 1; sp(x, y, -1, 0.25, 9 + (i % 2) * 3, 2.6); }
  // más pinchos en la cresta y la cabeza
  for (let x = PL + 8; x < PL + Math.round(g[0].length * 0.55); x += 5) { const y = topY(x); if (y >= 0) sp(x, y + 1, 0.1, -1, 7 + (x % 3) * 2, 2.2); }
  // pinchos de la cola (parte baja del torso)
  for (let y = PT + Math.round(g.length * 0.74); y < PT + g.length - 4; y += 7) { const x = right(y) - 1; sp(x, y, 1, 0.3, 7, 2.2); }
  outline(G, 'O');
  return trimG(G, map);
}

// 1ª: más pequeño, sin naranjas y con alitas
function coralin1() {
  const teal = { light: '#5bcbdb', mid: '#3dafc1', dark: '#4ea8b6' };
  const c = cBase.map((r) => r.map((v) => {
    if (!v || !isOrange(v)) return v;
    const l = lum(v);
    return l > 150 ? teal.light : l > 125 ? teal.mid : teal.dark;
  }));
  const s = scale(c, 0.68);
  const { g, map } = toChars(s, '#0c1f2a', { w: '#e6fffd', v: '#a7f0e9', u: '#7fd6dc' });
  const [PL, PT] = [18, 6];
  const G = padG(g, PL, PT, 3, 3);
  const h = g.length, w = g[0].length;
  // alita pequeña en la espalda (lado izquierdo): dos plumas
  const bx = PL + 4, by = PT + Math.round(h * 0.42);
  poly(G, [[bx + 3, by + 3], [bx - 12, by - 12], [bx - 9, by - 5], [bx - 15, by - 4], [bx - 8, by + 1], [bx - 12, by + 4], [bx, by + 6]], 'w');
  poly(G, [[bx + 2, by + 4], [bx - 10, by + 4], [bx - 8, by + 1], [bx, by + 3]], 'v');
  poly(G, [[bx + 3, by + 3], [bx - 3, by - 3], [bx - 1, by + 2]], 'u');
  outline(G, 'O');
  return trimG(G, map);
}

// ================= TIDAL =================
let tBase = crop(toColors(SPRITE_DATA.tidal));
{
  const cnt = tBase.map((r) => r.filter(Boolean).length);
  const top = cnt.findIndex((n) => n >= 30);
  tBase = crop(tBase.map((r, y) => (y < top ? r.map(() => null) : r)));
}
const tF2 = trim(SPRITE_DATA.tidal);

function tidal1() {
  const c = tBase.map((r) => r.map((v) => (v ? mix(lum(v) < 70 ? '#3a64b6' : v, [255, 255, 255], 0.38) : v)));
  const s = scale(c, 0.85);
  const { g, map } = toChars(s, '#243a66', { X: '#0d111b', Y: '#ffffff' });
  const G = padG(g, 3, 3, 3, 3);
  const ex = 3 + Math.round(g[0].length * 0.76), ey = 3 + Math.round(g.length * 0.2);
  rect(G, ex, ey, ex + 1, ey + 1, 'X'); put(G, ex, ey, 'Y');
  outline(G, 'O');
  return trimG(G, map);
}
function tidal3() {
  const c0 = scale(tBase, 1.4);
  const c = c0.map((r) => r.map((v) => (v ? mul(v, [0.6, 0.66, 0.84]) : v)));
  const { g, map } = toChars(c, '#070b16', { s: '#cdd9ea', t: '#8fa4c2', r: '#5d708f', q: '#3a0a14', W: '#ffffff', R: '#ff3b3b', u: '#c0394f', V: '#1a2744' });
  const W = g[0].length;
  const G = padG(g, 3, 14, 3, 26);
  // ---- boca enorme con dientes ----
  {
    const Hg = G.length;
    let tipX = 0, tipY = 0; G.forEach((r, y) => r.forEach((v, x) => { if (v !== '.' && x > tipX) { tipX = x; tipY = y; } }));
    const bx = tipX - Math.round(W * 0.46), top = tipY - 6, open = Math.round(Hg * 0.3);
    const hx = bx, hy = top + 7, ux = tipX + 1, uy = top, lx = tipX - 4, ly = top + open;
    const P = (t) => [hx + (ux - hx) * t, hy + (uy - hy) * t], Lw = (t) => [hx + (lx - hx) * t, hy + (ly - hy) * t];
    // mandíbula inferior: cuña oscura bajo la cavidad
    poly(G, [[hx - 2, hy], [lx + 2, ly], [lx + 4, ly + 9], [hx + 10, hy + 16], [hx - 4, hy + 8]], 'V');
    poly(G, [[hx + 4, hy + 6], [lx + 2, ly + 2], [lx + 3, ly + 7], [hx + 12, hy + 14]], 'r');
    // cavidad (cuña roja oscura) y lengua
    poly(G, [[hx, hy - 1], [ux, uy], [lx, ly]], 'q');
    poly(G, [[hx + 6, hy + 3], [lx - 8, ly - 4], [lx - 16, ly - 5], [hx + 16, hy + 1]], 'u');
    line(G, hx - 1, hy - 1, ux, uy - 1, 'O', 1);
    const nT = 9;
    for (let i = 0; i < nT; i++) {
      const t = 0.14 + (0.86 * i) / (nT - 1), [px, py] = P(t), [qx, qy] = Lw(t), gap = qy - py, len = Math.max(4, Math.round(gap * 0.46));
      poly(G, [[px - 2.2, py - 1], [px + 2.2, py - 1], [px + 0.3, py + len]], 'W');
      if (i < nT - 1) { const t2 = t + 0.043, [rx, ry] = Lw(t2); poly(G, [[rx - 2.2, ry + 1], [rx + 2.2, ry + 1], [rx - 0.3, ry - Math.max(4, Math.round(gap * 0.42))]], 'W'); }
    }
    // ceño y ojo furioso
    line(G, bx - 4, top - 18, bx + 24, top - 9, 'O', 3);
    ellipse(G, bx + 10, top - 6, 4.2, 3.6, 'R'); rect(G, bx + 10, top - 9, bx + 11, top - 3, 'O');
  }
  // perfil del lomo
  const topY = (x) => { for (let y = 0; y < G.length; y++) if (G[y][x] !== '.') return y; return -1; };
  const xs = [];
  for (let x = Math.round(W * 0.3); x < W * 0.86; x += 7) xs.push(x + 3);
  xs.forEach((x, i) => {
    const y = topY(x); if (y < 0) return;
    const h = 8 + (i % 2) * 3;
    poly(G, [[x - 3, y + 2], [x + 3, y + 2], [x + 1, y - h]], 's');
    poly(G, [[x, y + 2], [x + 3, y + 2], [x + 1, y - h]], 't');
  });
  outline(G, 'O');
  return trimG(G, map);
}

const f = { c1: coralin1(), c3: coralin3(), t1: tidal1(), t3: tidal3() };
shot([
  { label: '1ª forma', sub: 'más pequeño, sin naranjas, alitas', sprite: f.c1 },
  { label: '2ª forma — actual', sub: 'sin cambios', sprite: cF2 },
  { label: '3ª forma', sub: 'naranjas oscuros + coraza naranja', sprite: f.c3 },
], 'coralin-formas', 6, 'Coralín · línea evolutiva', 1100, 960);
shot([
  { label: '1ª forma', sub: 'pescadito claro, sin chorro', sprite: f.t1 },
  { label: '2ª forma — actual', sub: 'un poco más grande', sprite: resize(tF2, 1.25) },
  { label: '3ª forma', sub: 'más grande, más oscura, púas en el lomo', sprite: resize(f.t3, 1.25) },
], 'tidal-formas', 4, 'Tidal · línea evolutiva', 1300, 600);
