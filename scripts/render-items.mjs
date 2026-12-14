// Hoja PNG con todo el arte de objetos y efectos. Uso: node scripts/render-items.mjs [salida.png] [escala]
import { writeFileSync, mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
import { getArt, ART_IDS } from '../src/sprites/items.js';
import { encodePng } from './png.mjs';

const out = process.argv[2] ?? 'out/items.png';
const scale = Number(process.argv[3] ?? 6);
const cols = 6;
const cell = 24 * scale + 16;
const rows = Math.ceil(ART_IDS.length / cols);
const W = cols * cell;
const H = rows * cell;
const rgb = new Uint8Array(W * H * 3);
for (let i = 0; i < W * H; i++) rgb.set([220, 216, 200], i * 3);
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));

ART_IDS.forEach((id, idx) => {
  const art = getArt(id);
  const ox = (idx % cols) * cell + 8;
  const oy = Math.floor(idx / cols) * cell + 8;
  for (let y = 0; y < art.h; y++) {
    for (let x = 0; x < art.w; x++) {
      const p = art.pixels[y * art.w + x];
      if (!p) continue;
      for (let dy = 0; dy < scale; dy++)
        for (let dx = 0; dx < scale; dx++) rgb.set(hex(p), ((oy + y * scale + dy) * W + ox + x * scale + dx) * 3);
    }
  }
});

mkdirSync(dirname(out), { recursive: true });
writeFileSync(out, encodePng(W, H, rgb));
console.log(`OK ${out} (${W}x${H}) · ${ART_IDS.length} elementos`);
