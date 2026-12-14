// Renderiza todos los Gotchis a una hoja PNG (sin dependencias) para revisarlos.
// Uso: node scripts/render-sheet.mjs [salida.png] [escala]
import { writeFileSync, mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
import { CREATURES } from '../src/sprites/creatures.js';
import { drawCreature, SIZE } from '../src/sprites/engine.js';
import { encodePng } from './png.mjs';

const out = process.argv[2] ?? 'out/sheet.png';
const scale = Number(process.argv[3] ?? 4);
const cols = 6;
const pad = 8;
const cell = SIZE * scale + pad * 2;
const rows = Math.ceil(CREATURES.length / cols);
const W = cols * cell;
const H = rows * cell;
const BG = [220, 216, 200];

const rgb = new Uint8Array(W * H * 3);
for (let i = 0; i < W * H; i++) rgb.set(BG, i * 3);

const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));

CREATURES.forEach((cr, idx) => {
  const { pixels } = drawCreature(cr.draw);
  const ox = (idx % cols) * cell + pad;
  const oy = Math.floor(idx / cols) * cell + pad;
  for (let y = 0; y < SIZE; y++) {
    for (let x = 0; x < SIZE; x++) {
      const p = pixels[y * SIZE + x];
      if (!p) continue;
      const col = hex(p);
      for (let dy = 0; dy < scale; dy++) {
        for (let dx = 0; dx < scale; dx++) {
          rgb.set(col, ((oy + y * scale + dy) * W + ox + x * scale + dx) * 3);
        }
      }
    }
  }
});

mkdirSync(dirname(out), { recursive: true });
writeFileSync(out, encodePng(W, H, rgb));
console.log(`OK ${out} (${W}x${H})`);
