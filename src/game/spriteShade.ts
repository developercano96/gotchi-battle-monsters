// Da volumen a sprites planos de píxeles (colores hex o null). Sin dependencias: sirve en el juego y en las muestras.
type Px = (string | null)[];

const luma = (p: string) => parseInt(p.slice(1, 3), 16) + parseInt(p.slice(3, 5), 16) + parseInt(p.slice(5, 7), 16);

const OUTLINE_LUMA = 120; // el contorno (#1b1b2f) y los ojos oscuros quedan por debajo
const mixWith = (p: string, k: number) => {
  // k > 0 aclara hacia blanco, k < 0 oscurece hacia un azul muy oscuro
  const to = k > 0 ? [255, 250, 235] : [18, 14, 40];
  const f = Math.abs(k);
  const ch = [1, 3, 5].map((i, n) => Math.round(parseInt(p.slice(i, i + 2), 16) * (1 - f) + to[n] * f));
  return `#${ch.map((v) => v.toString(16).padStart(2, '0')).join('')}`;
};

/** Da volumen a un sprite plano: luz en los bordes de arriba/izquierda, sombra abajo/derecha y un brillo suelto. */
export function shadeSprite(w: number, h: number, pixels: Px): Px {
  const out = pixels.slice();
  const edge = (x: number, y: number) => {
    if (x < 0 || y < 0 || x >= w || y >= h) return true;
    const p = pixels[y * w + x];
    return !p || luma(p) < OUTLINE_LUMA;
  };
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const p = pixels[y * w + x];
      if (!p || luma(p) < OUTLINE_LUMA || luma(p) > 700) continue;
      let k = 0;
      if (edge(x, y - 1)) k += 0.3;
      else if (edge(x, y - 2)) k += 0.12;
      if (edge(x - 1, y)) k += 0.14;
      if (edge(x, y + 1)) k -= 0.3;
      else if (edge(x, y + 2)) k -= 0.12;
      if (edge(x + 1, y)) k -= 0.16;
      if (k) out[y * w + x] = mixWith(p, Math.max(-0.38, Math.min(0.42, k)));
    }
  }
  return out;
}
