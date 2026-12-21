// Imprime los jefes en ASCII (letra = color) para revisar la silueta
import fs from 'node:fs';
const src = fs.readFileSync('D:/Dev/gotchi-battle-monsters/src/sprites/items.js', 'utf8');
const sym = (half) => half.map((r) => r + [...r].slice(0, -1).reverse().join(''));
for (const name of ['boss2', 'boss3']) {
  const i = src.indexOf(`${name}: {`);
  const j = src.indexOf('pal:', i);
  const block = src.slice(src.indexOf('sym([', i), src.indexOf('])', i) + 2);
  const rows = eval(block);
  console.log(name, rows[0].length + 'x' + rows.length);
  console.log(rows.join('\n'));
  console.log();
}
