// Forma evolutiva de cada Gotchi según su nivel, ya convertida a píxeles.
import { EVOLUTIONS } from './evolutions.js';
import { CREATURES } from './creatures';

export type Form = 1 | 2 | 3;

/** Nivel a partir del cual se llega a la 2ª y a la 3ª forma. */
export const FORM_LEVELS = [8, 18] as const;

export const formOf = (level: number): Form => (level >= FORM_LEVELS[1] ? 3 : level >= FORM_LEVELS[0] ? 2 : 1);

export interface FormArt {
  w: number;
  h: number;
  pixels: (string | null)[];
}

const cache = new Map<string, FormArt>();

export function formArt(speciesId: number, form: Form): FormArt {
  const key = (CREATURES.find((c) => c.id === speciesId) ?? CREATURES[0]).key;
  const hit = cache.get(`${key}:${form}`);
  if (hit) return hit;
  const { map, rows } = EVOLUTIONS[key][form - 1];
  const art = { w: rows[0].length, h: rows.length, pixels: rows.flatMap((r) => [...r].map((c) => (c === '.' ? null : map[c]))) };
  cache.set(`${key}:${form}`, art);
  return art;
}

const luma = (p: string) => parseInt(p.slice(1, 3), 16) + parseInt(p.slice(3, 5), 16) + parseInt(p.slice(5, 7), 16);

/** Reduce el sprite para que quepa en maxW x maxH sin perder el contorno oscuro. */
export function fitArt(a: FormArt, maxW: number, maxH: number): FormArt {
  const k = Math.max(a.w / maxW, a.h / maxH);
  if (k <= 1) return a;
  const w = Math.max(1, Math.round(a.w / k));
  const h = Math.max(1, Math.round(a.h / k));
  const pixels: (string | null)[] = [];
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const block: string[] = [];
      let total = 0;
      for (let sy = Math.floor((y * a.h) / h); sy < Math.ceil(((y + 1) * a.h) / h); sy++) {
        for (let sx = Math.floor((x * a.w) / w); sx < Math.ceil(((x + 1) * a.w) / w); sx++) {
          total++;
          const p = a.pixels[sy * a.w + sx];
          if (p) block.push(p);
        }
      }
      if (block.length * 2 < total) {
        pixels.push(null);
        continue;
      }
      // Gana el color más repetido, salvo que haya bastante contorno oscuro en el bloque.
      const count = new Map<string, number>();
      for (const p of block) count.set(p, (count.get(p) ?? 0) + 1);
      const dark = block.reduce((m, p) => (luma(p) < luma(m) ? p : m));
      const common = [...count].sort((p, q) => q[1] - p[1])[0][0];
      pixels.push(luma(dark) < 150 && count.get(dark)! * 4 >= block.length ? dark : common);
    }
  }
  return { w, h, pixels };
}
