// Genera src/sprites/evolutions.js a partir de los bocetos de design/evoluciones.
// Para cambiar una forma: editar su script allí, ejecutar `node regen.mjs` en esa carpeta y después este.
import { readFileSync, writeFileSync } from 'node:fs';

const lines = readFileSync(new URL('../design/evoluciones/collect.jsonl', import.meta.url), 'utf8').trim().split('\n').map((l) => JSON.parse(l));
const byName = Object.fromEntries(lines.map((o) => [o.name, o]));
// clave del catálogo (creatures.js) -> nombre del boceto, cuando no coinciden
const ALIAS = { hojin: 'ojin', zefi: 'cephii' };
const PLAN = {
  brasi: [['brasi-formas', 0], ['brasi-formas', 1], ['brasi3-ataque', 1]],
  voltin: [['voltin-lemur', 0], ['voltin-lemur', 1], ['voltin-lemur', 2]],
  dinamo: [['dinamo-front', 0], ['dinamo-front', 1], ['dinamo-front', 2]],
};
// El juego da por hecho que miran a la derecha (en la expedición se voltean al ir a la izquierda).
const MIRROR = new Set(['nimbo']);
const KEYS ='brasi magmon cenizo burbi coralin tidal hojin espinoso musgol penasco cuarzi barrito plumeo nimbo zefi voltin truenito dinamo copo gelido cervato umbra fantin eclipso lumi solario aurora tuerquin yunque cobrix'.split(' ');
const CHARS = '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ';

/** Recorta el margen transparente y normaliza a { map: {carácter: color}, rows }. */
function pack(sp) {
  const width = Math.max(...sp.rows.map((r) => r.length));
  let x0 = width, x1 = -1, y0 = sp.rows.length, y1 = -1;
  sp.rows.forEach((r, y) => [...r].forEach((c, x) => {
    if (c === '.') return;
    x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
  }));
  const rows = sp.rows.slice(y0, y1 + 1).map((r) => r.padEnd(width, '.').slice(x0, x1 + 1));
  const map = {};
  for (const ch of new Set(rows.join(''))) {
    if (ch === '.') continue;
    const color = sp.map ? sp.map[ch] : sp.palette[CHARS.indexOf(ch)];
    if (!color) throw new Error(`color sin definir: ${ch}`);
    map[ch] = color;
  }
  return { map, rows };
}

const out = KEYS.map((key) => {
  const name = ALIAS[key] ?? key;
  const src = PLAN[key] ?? [0, 1, 2].map((i) => [`${name}-formas`, i]);
  const forms = src.map(([n, i]) => {
    const sp = byName[n]?.items[i]?.sprite;
    if (!sp) throw new Error(`falta ${n}[${i}]`);
    const art = pack(sp);
    if (MIRROR.has(key)) art.rows = art.rows.map((r) => [...r].reverse().join(''));
    return art;
  });
  return `  ${key}: ${JSON.stringify(forms)},`;
});

writeFileSync(new URL('../src/sprites/evolutions.js', import.meta.url), `// GENERADO por scripts/make-evolutions.mjs — no editar a mano.
// Las 3 formas evolutivas de cada Gotchi: { map: {carácter: color}, rows }.
/** @type {Record<string, { map: Record<string, string>, rows: string[] }[]>} */
export const EVOLUTIONS = {
${out.join('\n')}
};
`);
console.log(out.length, 'criaturas');
