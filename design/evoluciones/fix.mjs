import { readFileSync, writeFileSync } from 'node:fs';
let s = readFileSync('voltin.mjs', 'utf8');
const a = s.indexOf('function v2() {'), b = s.indexOf('// ---------- 3ª');
s = s.slice(0, a) + readFileSync('v2new.txt', 'utf8') + '\n' + s.slice(b);
writeFileSync('voltin.mjs', s);
