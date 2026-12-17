// Genera public/muestras/evoluciones.html: todos los Gotchi para elegir sus dos evoluciones.
// Uso: node scripts/make-evoluciones.mjs
import { readFileSync, writeFileSync } from 'node:fs';
import { CREATURES, TYPES } from '../src/sprites/creatures.js';
import { drawCreature, SIZE } from '../src/sprites/engine.js';

const CH = '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ';
const data = CREATURES.map((cr) => {
  const { pixels } = drawCreature(cr);
  let x0 = SIZE, y0 = SIZE, x1 = -1, y1 = -1;
  for (let y = 0; y < SIZE; y++) for (let x = 0; x < SIZE; x++) if (pixels[y * SIZE + x]) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  const pal = {};
  const idx = new Map();
  const rows = [];
  for (let y = y0; y <= y1; y++) {
    let r = '';
    for (let x = x0; x <= x1; x++) {
      const p = pixels[y * SIZE + x];
      if (!p) { r += '.'; continue; }
      if (!idx.has(p)) { const c = CH[idx.size]; idx.set(p, c); pal[c] = p; }
      r += idx.get(p);
    }
    rows.push(r);
  }
  return { id: cr.id, name: cr.name, type: cr.type, w: x1 - x0 + 1, h: y1 - y0 + 1, pal, rows };
});

const tpl = readFileSync('scripts/evoluciones.template.html', 'utf8');
const html = tpl.replace('/*DATA*/', () => JSON.stringify(data)).replace('/*TYPES*/', () => JSON.stringify(TYPES));
writeFileSync('public/muestras/evoluciones.html', html);
console.log('OK public/muestras/evoluciones.html', Math.round(html.length / 1024) + ' KB');
