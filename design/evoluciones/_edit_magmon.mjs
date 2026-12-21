import fs from 'node:fs';
let s = fs.readFileSync('magmon.mjs', 'utf8');
const rep = (a, b) => { if (!s.includes(a)) throw new Error('falta: ' + a.slice(0, 50)); s = s.replace(a, b); };
rep("function magmon({ garnet, orange, big, drips }) {", "function magmon({ garnet, orange, big, drips, guard }) {");
rep("ST((t) => [37 + 3 * t, 30 + 12 * t], 4.4, 4, 'S'); E(41, 45, big ? 4.4 : 3.8, big ? 4.4 : 3.8, 'S');",
 "if (guard) { ST((t) => [37 + 6 * t, 30 + 13 * t], 4.6, 4.2, 'S'); ST((t) => [43 + 4 * t, 43 - 17 * t], 4.2, 4, 'S'); E(47, 25, 6.4, 6.4, 'S'); E(46, 24, 4, 4, 'D'); }\n  else { ST((t) => [37 + 3 * t, 30 + 12 * t], 4.4, 4, 'S'); E(41, 45, big ? 4.4 : 3.8, big ? 4.4 : 3.8, 'S'); }");
rep("const ax = [[36, 28], [41, 40], [48, 49]];", "");
rep("ST((t) => [36 + 12 * t, 28 + 22 * t], big ? 6.2 : 5.2, big ? 5.8 : 4.8, 'B');\n  ST((t) => [35 + 12 * t, 27 + 22 * t], 2.2, 1.8, 'H');",
 "if (guard) { ST((t) => [36 + 8 * t, 28 + 17 * t], 6.2, 5.8, 'B'); ST((t) => [44 + 8 * t, 45 - 17 * t], 5.6, 5.4, 'B'); ST((t) => [35 + 8 * t, 27 + 17 * t], 2.2, 1.8, 'H'); }\n  else { ST((t) => [36 + 12 * t, 28 + 22 * t], big ? 6.2 : 5.2, big ? 5.8 : 4.8, 'B');\n  ST((t) => [35 + 12 * t, 27 + 22 * t], 2.2, 1.8, 'H'); }");
rep("const fx = 48, fy = 52,", "const fx = guard ? 53 : 48, fy = guard ? 27 : 52,");
rep("  if (drips) {", "  if (drips && guard) {\n    const ex = X(44), ey = Yv(46) + 4;\n    drip(g, ex - 1, ey, 20, 2.8); drip(g, ex + 3, ey + 2, 30, 3.2);\n    drip(g, X(40), Yv(46) + 3, 14, 2.4);\n    ellipse(g, ex + 1, ey + 36, 8, 2.4, 'R'); ellipse(g, ex, ey + 35, 4, 1.1, 'Y');\n    drip(g, X(fx) + 2, Yv(fy) + Math.round(fr * sc) + 1, 8, 2.2);\n  } else if (drips) {");
rep("const m3 = magmon({ garnet: true, orange: true, big: true, drips: true });", "const m3 = magmon({ garnet: true, orange: true, big: true, drips: true, guard: true });");
rep("sub: 'granate oscuro, magma goteando de los puños'", "sub: 'granate oscuro, en guardia de boxeo, magma goteando'");
fs.writeFileSync('magmon.mjs', s);
