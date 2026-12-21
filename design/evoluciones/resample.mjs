// Convierte un sprite de data.js a rejilla de caracteres+mapa de color, y permite re-escalarlo.
import { grid, put, outline } from './lib.mjs';

const idx = (c) => (c >= '0' && c <= '9' ? +c : c.charCodeAt(0) - 87);
const hex2rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
export const rgb2hex = (r) => '#' + r.map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
export const lum = (h) => { const [r, g, b] = hex2rgb(h); return 0.3 * r + 0.59 * g + 0.11 * b; };

/** sprite de data.js -> { g (rejilla de colores hex o null), w, h } sin contorno y recortada. */
export function toColors(sp, dark = 70) {
  const rows = sp.rows;
  const H = rows.length, W = rows[0].length;
  const c = Array.from({ length: H }, (_, y) => [...rows[y]].map((ch) => (ch === '.' ? null : sp.palette[idx(ch)])));
  // pela el contorno: píxeles oscuros que tocan el vacío
  const kill = [];
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    if (!c[y][x] || lum(c[y][x]) > dark) continue;
    const edge = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => !c[y + dy]?.[x + dx]);
    if (edge) kill.push([x, y]);
  }
  kill.forEach(([x, y]) => (c[y][x] = null));
  return c;
}
export function bbox(c) {
  let x0 = 1e9, x1 = -1, y0 = 1e9, y1 = -1;
  c.forEach((r, y) => r.forEach((v, x) => { if (v) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); } }));
  return [x0, y0, x1, y1];
}
export function crop(c) { const [x0, y0, x1, y1] = bbox(c); return c.slice(y0, y1 + 1).map((r) => r.slice(x0, x1 + 1)); }
/** Re-escala (f<1 reduce con mayoría de color, f>1 amplía por vecino más cercano). */
export function scale(c, fx, fy = fx) {
  const H = c.length, W = c[0].length, nw = Math.round(W * fx), nh = Math.round(H * fy);
  const out = Array.from({ length: nh }, () => Array(nw).fill(null));
  for (let y = 0; y < nh; y++) for (let x = 0; x < nw; x++) {
    const sx0 = x / fx, sx1 = (x + 1) / fx, sy0 = y / fy, sy1 = (y + 1) / fy;
    const cnt = new Map(); let tot = 0, filled = 0;
    for (let sy = Math.floor(sy0); sy < Math.max(Math.ceil(sy1), Math.floor(sy0) + 1); sy++)
      for (let sx = Math.floor(sx0); sx < Math.max(Math.ceil(sx1), Math.floor(sx0) + 1); sx++) {
        tot++;
        const v = c[Math.min(H - 1, sy)]?.[Math.min(W - 1, sx)];
        if (v) { filled++; cnt.set(v, (cnt.get(v) || 0) + 1); }
      }
    if (filled / tot < 0.5) continue;
    out[y][x] = [...cnt.entries()].sort((a, b) => b[1] - a[1])[0][0];
  }
  return out;
}
/** Rejilla de colores -> rejilla de caracteres + mapa, con contorno nuevo. */
export function toChars(c, outlineHex, extraMap = {}) {
  const map = { O: outlineHex, ...extraMap };
  const keys = new Map(Object.entries(map).map(([k, v]) => [v, k]));
  const CH = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNPQRSTUVWXYZ0123456789';
  let n = 0;
  const g = c.map((r) => r.map((v) => {
    if (!v) return '.';
    if (!keys.has(v)) { const k = CH[n++]; keys.set(v, k); map[k] = v; }
    return keys.get(v);
  }));
  return { g, map };
}
export function withOutline(g, ch = 'O', pad = 3) {
  const W = g[0].length + pad * 2, H = g.length + pad * 2;
  const o = grid(W, H);
  g.forEach((r, y) => r.forEach((v, x) => { o[y + pad][x + pad] = v; }));
  outline(o, ch);
  return o;
}
export { hex2rgb };
