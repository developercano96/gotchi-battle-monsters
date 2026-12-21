import fs from 'node:fs';
let s = fs.readFileSync('zefi.mjs', 'utf8');
const rep = (a, b) => { if (!s.includes(a)) throw new Error('falta: ' + a); s = s.replace(a, b); };
rep("import { grid,", "import { toColors, crop, scale, toChars } from './resample.mjs';\nimport { grid,");
rep("function z3() {", "function z3(noOut = false) {");
rep("  outline(g, 'O');\n  return trimG(g, MAP3);", "  if (!noOut) outline(g, 'O');\n  return trimG(g, MAP3);");
rep("shot([", `function pad3(g) { return Array.from({ length: g.length + 6 }, (_, y) => Array.from({ length: g[0].length + 6 }, (_, x) => g[y - 3]?.[x - 3] ?? '.')); }
// 2ª: la actual, un poco más grande (x1.3)
function z2big() {
  const { g, map } = toChars(scale(crop(toColors(SPRITE_DATA.zefi, 60)), 1.3), '#191b2d');
  const G = pad3(g); outline(G, 'O');
  return trimG(G, map);
}
// 3ª: un poco más pequeña (x0.82)
function z3small() {
  const raw = z3(true);
  const col = raw.rows.map((r) => [...r].map((ch) => (ch === '.' ? null : raw.map[ch])));
  const { g, map } = toChars(scale(col, 0.82), '#120e20');
  const G = pad3(g); outline(G, 'O');
  return trimG(G, map);
}
shot([`);
rep("sub: 'el actual', sprite: trim(SPRITE_DATA.zefi) }", "sub: 'la actual, algo más grande', sprite: z2big() }");
rep("sprite: z3() }", "sprite: z3small() }");
fs.writeFileSync('zefi.mjs', s);
