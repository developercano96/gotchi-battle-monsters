import { grid, outline, trimG } from './lib.mjs';
import { scale, toChars } from './resample.mjs';

/** Reescala un sprite (generado con .map o de juego con .palette) por el factor f y le rehace el contorno. */
export function resize(sp, f) {
  const fromPal = !sp.map;
  const map = sp.map || Object.fromEntries(sp.palette.map((c, i) => [i < 10 ? String(i) : String.fromCharCode(87 + i), c]));
  const oc = fromPal ? '0' : 'O';
  const ocol = map[oc] || '#1a1a2e';
  const col = sp.rows.map((r) => [...r].map((ch) => (ch === '.' || ch === oc ? null : map[ch])));
  const { g, map: m2 } = toChars(scale(col, f), ocol);
  const G = Array.from({ length: g.length + 6 }, (_, y) => Array.from({ length: g[0].length + 6 }, (_, x) => g[y - 3]?.[x - 3] ?? '.'));
  outline(G, 'O');
  return trimG(G, m2);
}
