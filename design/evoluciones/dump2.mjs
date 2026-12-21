import { SPRITE_DATA } from 'file:///D:/Dev/gotchi-battle-monsters/src/sprites/data.js';
import { trim } from './render.mjs';
const t = trim(SPRITE_DATA.aurora);
console.log(t.rows.length, t.rows[0].length, t.palette.join(' '));
t.rows.slice(0, 24).forEach((r, y) => console.log(String(y).padStart(2), r));
