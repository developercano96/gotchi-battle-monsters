import { SPRITE_DATA } from 'file:///D:/Dev/gotchi-battle-monsters/src/sprites/data.js';
const sp = SPRITE_DATA[process.argv[2]];
sp.rows.forEach((r, i) => { if (/[^.]/.test(r)) console.log(String(i).padStart(2), r); });
