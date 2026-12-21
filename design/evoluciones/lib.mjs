// Utilidades de dibujo por caracteres. Cada sprite = { map: {char: '#hex'}, rows: [...] }.
import { execFileSync } from "node:child_process";
import { appendFileSync } from "node:fs";
import { page } from './render.mjs';

export const grid = (w, h) => Array.from({ length: h }, () => Array(w).fill('.'));
export function put(g, x, y, c) { x = Math.round(x); y = Math.round(y); if (y >= 0 && y < g.length && x >= 0 && x < g[0].length) g[y][x] = c; }
export function ellipse(g, cx, cy, rx, ry, c) {
  for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++)
    for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
      const dx = (x + 0.5 - cx) / rx, dy = (y + 0.5 - cy) / ry;
      if (dx * dx + dy * dy <= 1) put(g, x, y, c);
    }
}
export const rect = (g, x0, y0, x1, y1, c) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) put(g, x, y, c); };
function inside(pts, x, y) {
  let c = false;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    const [xi, yi] = pts[i], [xj, yj] = pts[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c;
  }
  return c;
}
export function poly(g, pts, c) {
  const ys = pts.map((p) => p[1]), xs = pts.map((p) => p[0]);
  for (let y = Math.floor(Math.min(...ys)); y <= Math.ceil(Math.max(...ys)); y++)
    for (let x = Math.floor(Math.min(...xs)); x <= Math.ceil(Math.max(...xs)); x++)
      if (inside(pts, x + 0.5, y + 0.5)) put(g, x, y, c);
}
export function line(g, x0, y0, x1, y1, c, t = 1) {
  const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1), off = Math.floor((t - 1) / 2);
  for (let i = 0; i <= n; i++) {
    const x = x0 + ((x1 - x0) * i) / n, y = y0 + ((y1 - y0) * i) / n;
    for (let a = 0; a < t; a++) for (let b = 0; b < t; b++) put(g, x - off + a, y - off + b, c);
  }
}
/** Trazo grueso redondeado: círculos a lo largo de una curva paramétrica. */
export function stroke(g, fn, r0, r1, c, steps = 80) {
  for (let i = 0; i <= steps; i++) {
    const t = i / steps, [x, y] = fn(t), r = r0 + (r1 - r0) * t;
    ellipse(g, x, y, r, r, c);
  }
}
export function outline(g, ch, only) {
  const h = g.length, w = g[0].length, add = [];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    if (g[y][x] !== '.') continue;
    const n = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => { const v = g[y + dy]?.[x + dx]; return v && v !== '.' && (!only || only.has(v)); });
    if (n) add.push([x, y]);
  }
  add.forEach(([x, y]) => (g[y][x] = ch));
}
export function trimG(g, map) {
  let x0 = 1e9, x1 = -1, y0 = 1e9, y1 = -1;
  g.forEach((r, y) => r.forEach((c, x) => { if (c !== '.') { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); } }));
  return { map, rows: g.slice(y0, y1 + 1).map((r) => r.slice(x0, x1 + 1).join('')) };
}
/** Genera el HTML y la captura PNG con Chrome headless. */
export function shot(items, name, zoom, title, w, h) {
  if (process.env.COLLECT) { appendFileSync(process.env.COLLECT, JSON.stringify({ name, items: items.map((i) => ({ label: i.label, sub: i.sub, sprite: i.sprite })) }) + String.fromCharCode(10)); return; }
  const dir = process.cwd();
  page(items, `${dir}/${name}.html`, zoom, title);
  execFileSync('C:/Program Files (x86)/Google/Chrome/Application/chrome.exe', ['--headless', '--disable-gpu', `--screenshot=${dir}/${name}.png`, `--window-size=${w},${h}`, `file:///${dir.replace(/\\/g, '/')}/${name}.html`], { stdio: 'ignore' });
}
