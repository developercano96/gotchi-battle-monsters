// Genera los iconos de la PWA a partir del sprite de un Gotchi. Uso: npm run icons
import { writeFileSync, mkdirSync } from 'node:fs';
import { CREATURES } from '../src/sprites/creatures.js';
import { drawCreature, SIZE } from '../src/sprites/engine.js';
import { encodePng } from './png.mjs';

const BG = [20, 18, 43]; // #14122b
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const mascot = CREATURES.find((c) => c.name === 'Solario') ?? CREATURES[0];
const { pixels } = drawCreature(mascot.draw);

/** `fill` = fracción del lado que ocupa el sprite (el maskable necesita margen de seguridad). */
function icon(size, fill) {
  const rgb = new Uint8Array(size * size * 3);
  for (let i = 0; i < size * size; i++) rgb.set(BG, i * 3);
  const s = (size * fill) / SIZE;
  const off = (size - SIZE * s) / 2;
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const sx = Math.floor((x - off) / s);
      const sy = Math.floor((y - off) / s);
      if (sx < 0 || sy < 0 || sx >= SIZE || sy >= SIZE) continue;
      const p = pixels[sy * SIZE + sx];
      if (p) rgb.set(hex(p), (y * size + x) * 3);
    }
  }
  return encodePng(size, size, rgb);
}

mkdirSync('public/icons', { recursive: true });
writeFileSync('public/icons/icon-192.png', icon(192, 0.86));
writeFileSync('public/icons/icon-512.png', icon(512, 0.86));
writeFileSync('public/icons/maskable-512.png', icon(512, 0.62));
writeFileSync('public/icons/apple-touch-icon.png', icon(180, 0.8));
console.log('Iconos generados en public/icons');
