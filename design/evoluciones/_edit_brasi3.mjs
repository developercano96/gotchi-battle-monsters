import fs from 'node:fs';
let s = fs.readFileSync('brasi3.mjs', 'utf8');
const rep = (a, b) => { if (!s.includes(a)) throw new Error('falta: ' + a.slice(0, 60)); s = s.replace(a, b); };
rep("function b3() {", "function brasiAttack({ fireK = 1, step = 2 } = {}) {");
// orejas: las dos pegadas al cráneo, hacia atrás
rep(`  poly(g, [[156, 54], [146, 28], [168, 56]], 'B'); poly(g, [[156, 52], [150, 36], [163, 54]], 'D');`,
    `  poly(g, [[158, 62], [128, 40], [150, 68]], 'B'); poly(g, [[154, 62], [134, 46], [148, 66]], 'D');`);
rep("for (let x = 40; x <= 150; x += 2) {", "for (let x = 40; x <= 150; x += step) {");
rep("const hh = 15 + Math.round(8 * Math.abs(Math.sin(x * 0.37)) + 5 * Math.abs(Math.sin(x * 0.91)));", "const hh = Math.round((15 + 8 * Math.abs(Math.sin(x * 0.37)) + 5 * Math.abs(Math.sin(x * 0.91))) * fireK);");
rep("flame(fl, x, ty + 2, Math.round(hh * big), 3.4, 3 + (x % 6) * 0.35);", "flame(fl, x, ty + 2, Math.round(hh * big), Math.max(2.6, 3.4 * fireK), 3 + (x % 6) * 0.35);");
rep("flame(fl, tt[0], tt[1] + 4, 30, 6.4, 4); flame(fl, tt[0] + 6, tt[1] + 6, 22, 5, 3.4); flame(fl, tt[0] - 6, tt[1] + 6, 20, 4.4, 4.4);",
    "flame(fl, tt[0], tt[1] + 4, Math.round(30 * fireK), 6.4 * Math.max(0.8, fireK), 4); flame(fl, tt[0] + 6, tt[1] + 6, Math.round(22 * fireK), 5 * Math.max(0.8, fireK), 3.4); flame(fl, tt[0] - 6, tt[1] + 6, Math.round(20 * fireK), 4.4 * Math.max(0.8, fireK), 4.4);");
rep("flame(fl, x - 1, y - 2, 14 + Math.round(8 * Math.sin(t * 9)), 3, 3.4); }", "if (fireK >= 1 || t > 0.5) flame(fl, x - 1, y - 2, Math.round((14 + 8 * Math.sin(t * 9)) * fireK), 3, 3.4); }");
// el final: dos versiones reducidas (2ª naranja y 3ª marrón)
const i = s.indexOf("const lines = readFileSync");
s = s.slice(0, i) + `
import { toColors, scale, toChars } from './resample.mjs';
const MAP_BROWN = MAP;
const MAP_ORANGE = { ...MAP, B: '#ee8a2c', H: '#f7a54c', J: '#ffc274', S: '#c4601a', D: '#9a4410', X: '#5e2408', c: '#f8dca0', d: '#fff0cc', e: '#d9b87a', g: '#d9d2c2' };
function shrink(raw, f, map) {
  const m = { ...raw.map, ...map };
  const col = raw.rows.map((r) => [...r].map((ch) => (ch === '.' || ch === 'O' ? null : m[ch])));
  const { g, map: mm } = toChars(scale(col, f), '#1a0e0b');
  const G = Array.from({ length: g.length + 6 }, (_, y) => Array.from({ length: g[0].length + 6 }, (_, x) => g[y - 3]?.[x - 3] ?? '.'));
  outline(G, 'O');
  return trimG(G, mm);
}
const f2 = shrink(brasiAttack({ fireK: 0.5, step: 4 }), 0.34, MAP_ORANGE);
const f3 = shrink(brasiAttack({ fireK: 1, step: 2 }), 0.52, MAP_BROWN);
shot([
  { label: '2ª forma', sub: 'posición de ataque, enfadado', sprite: f2 },
  { label: '3ª forma', sub: 'más pequeña, orejas pegadas', sprite: f3 },
], 'brasi3-ataque', 5, 'Brasi · 2ª y 3ª forma', 1400, 760);
`;
fs.writeFileSync('brasi3.mjs', s);
