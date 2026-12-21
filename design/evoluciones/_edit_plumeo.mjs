import fs from 'node:fs';
let s = fs.readFileSync('plumeo.mjs', 'utf8');
const rep = (a, b) => { if (!s.includes(a)) throw new Error('falta: ' + a); s = s.replace(a, b); };
rep("function p2() {", "function p2(noOut = false) {");
rep("function p3() {", "function p3(noOut = false) {");
rep("  outline(g, 'O');\n  return trimG(g, MAP2);", "  if (!noOut) outline(g, 'O');\n  return trimG(g, MAP2);");
rep("  outline(g, 'O');\n  return trimG(g, MAP3);", "  if (!noOut) outline(g, 'O');\n  return trimG(g, MAP3);");
// cabeza simétrica: fuera el sombreado abultado de la derecha
rep(" ellipse(g, cx + 6, 37, 10, 5.4, 'c');", "");
// cola más corta y más oscura; patas doradas con contorno propio y más separadas
rep("feather(g, cx + dx * 0.4, 92, Math.PI / 2 + a, l, 9, 'c', 'G', 0.3);", "feather(g, cx + dx * 0.4, 90, Math.PI / 2 + a * 1.5, l * 0.78, 9, 'd', 'g', 0.3);");
rep(`  for (const s of [-1, 1]) {
    stroke(g, (t) => [cx + s * 8, 96 + 14 * t], 3.2, 2.8, 'g');
    for (const d of [-6, -2, 3, 7]) line(g, cx + s * 8, 110, cx + s * 8 + d, 116, 'G', 2);
  }`, `  for (const s of [-1, 1]) {
    stroke(g, (t) => [cx + s * 11, 94 + 18 * t], 5.2, 4.6, 'O');
    for (const d of [-7, -2, 3, 8]) line(g, cx + s * 11 + d * 0.3, 111, cx + s * 11 + d, 118, 'O', 4);
  }
  for (const s of [-1, 1]) {
    stroke(g, (t) => [cx + s * 11, 94 + 18 * t], 3.6, 3, 'G');
    stroke(g, (t) => [cx + s * 11 + 1, 94 + 18 * t], 1.2, 1, 'g');
    for (const d of [-7, -2, 3, 8]) line(g, cx + s * 11 + d * 0.3, 111, cx + s * 11 + d, 118, 'G', 2);
  }`);
rep("shot([", `function shrink(raw, f, outlineHex) {
  const col = raw.rows.map((r) => [...r].map((ch) => (ch === '.' ? null : raw.map[ch])));
  const { g, map } = toChars(scale(col, f), outlineHex);
  const G = Array.from({ length: g.length + 6 }, (_, y) => Array.from({ length: g[0].length + 6 }, (_, x) => g[y - 3]?.[x - 3] ?? '.'));
  outline(G, 'O');
  return trimG(G, map);
}
shot([`);
rep("sprite: p2() }", "sprite: shrink(p2(true), 0.82, '#122038') }");
rep("sprite: p3() }", "sprite: shrink(p3(true), 0.8, '#0b1226') }");
rep("import { grid,", "import { scale, toChars } from './resample.mjs';\nimport { grid,");
fs.writeFileSync('plumeo.mjs', s);
