import { readFileSync } from 'node:fs';
import { shot } from './lib.mjs';
const lines = readFileSync('collect.jsonl', 'utf8').trim().split(String.fromCharCode(10)).map((l) => JSON.parse(l));
const by = Object.fromEntries(lines.map((o) => [o.name, o]));
const s = (n, i) => by[n].items[i].sprite;
shot([
  { label: '1ª forma', sub: 'cachorro, más grande', sprite: s('brasi-formas', 0) },
  { label: '2ª forma', sub: 'ataque, enfadado, con relieve', sprite: s('brasi3-ataque', 0) },
  { label: '3ª forma', sub: 'marrón con fuego', sprite: s('brasi3-ataque', 1) },
], 'brasi-resumen', 5, 'Brasi · línea evolutiva', 1500, 760);
