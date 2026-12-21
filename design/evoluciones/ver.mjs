import { SPRITE_DATA as o } from 'file:///D:/Dev/gotchi-battle-monsters/src/sprites/data.js';
import { trim } from './render.mjs';
import { shot } from './lib.mjs';
const names = process.argv.slice(2);
names.forEach((n) => console.log(n, JSON.stringify(o[n].palette)));
shot(names.map((n) => ({ label: n, sprite: trim(o[n]) })), 'ver', 8, 'actuales', 1200, 700);
