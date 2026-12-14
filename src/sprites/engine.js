// Motor de sprites: dibuja pixel art 64x64 a base de formas y añade el contorno solo.
// Una criatura es una función (c) => { ... } que pinta sobre un lienzo.

export const SIZE = 64;
export const OUTLINE = '#1b1b2f';

export function createCanvas(size = SIZE) {
  const pixels = new Array(size * size).fill(null);
  let mirror = false;

  const set = (x, y, color) => {
    color = normalizeColor(color);
    x = Math.round(x);
    y = Math.round(y);
    if (x < 0 || y < 0 || x >= size || y >= size) return;
    pixels[y * size + x] = color;
    if (mirror) {
      const mx = size - 1 - x;
      pixels[y * size + mx] = color;
    }
  };

  const api = {
    size,
    pixels,
    /** Activa/desactiva el espejo horizontal para las formas siguientes. */
    mirror(on = true) { mirror = on; return api; },
    px(x, y, color) { set(x, y, color); return api; },
    /** Rectángulo con esquinas inclusivas. */
    rect(x0, y0, x1, y1, color) {
      for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) set(x, y, color);
      return api;
    },
    ellipse(cx, cy, rx, ry, color) {
      for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
        for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
          const dx = (x + 0.5 - cx) / rx;
          const dy = (y + 0.5 - cy) / ry;
          if (dx * dx + dy * dy <= 1) set(x, y, color);
        }
      }
      return api;
    },
    circle(cx, cy, r, color) { return api.ellipse(cx, cy, r, r, color); },
    /** Polígono relleno (regla par-impar). Puntos [[x,y],...]. */
    poly(points, color) {
      const ys = points.map((p) => p[1]);
      const xs = points.map((p) => p[0]);
      const y0 = Math.floor(Math.min(...ys));
      const y1 = Math.ceil(Math.max(...ys));
      const x0 = Math.floor(Math.min(...xs));
      const x1 = Math.ceil(Math.max(...xs));
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          if (inside(points, x + 0.5, y + 0.5)) set(x, y, color);
        }
      }
      return api;
    },
    /** Línea con grosor (cuadrado de `t` píxeles). */
    line(x0, y0, x1, y1, color, t = 1) {
      const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
      const off = Math.floor((t - 1) / 2);
      for (let i = 0; i <= steps; i++) {
        const x = x0 + ((x1 - x0) * i) / steps;
        const y = y0 + ((y1 - y0) * i) / steps;
        for (let a = 0; a < t; a++) for (let b = 0; b < t; b++) set(x - off + a, y - off + b, color);
      }
      return api;
    },
    /** Añade el contorno oscuro a todo píxel vacío vecino (4 direcciones) de uno pintado. */
    finish(outline = OUTLINE) {
      const filled = pixels.map((p) => p !== null);
      for (let y = 0; y < size; y++) {
        for (let x = 0; x < size; x++) {
          if (filled[y * size + x]) continue;
          const n =
            (x > 0 && filled[y * size + x - 1]) ||
            (x < size - 1 && filled[y * size + x + 1]) ||
            (y > 0 && filled[(y - 1) * size + x]) ||
            (y < size - 1 && filled[(y + 1) * size + x]);
          if (n) pixels[y * size + x] = outline;
        }
      }
      return api;
    },
  };
  return api;
}

/** Expande #rgb a #rrggbb para que todo el catálogo use un único formato. */
function normalizeColor(c) {
  return /^#[0-9a-f]{3}$/i.test(c) ? '#' + [...c.slice(1)].map((h) => h + h).join('') : c;
}

function inside(pts, x, y) {
  let c = false;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    const [xi, yi] = pts[i];
    const [xj, yj] = pts[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c;
  }
  return c;
}

/**
 * Pinta una criatura del catálogo y devuelve el lienzo. El contorno automático solo se añade si
 * la criatura no trae el suyo (`outline: false` = el sprite ya lleva el contorno dibujado).
 */
export function drawCreature(creature) {
  const c = createCanvas();
  creature.draw(c);
  return creature.outline === false ? c : c.finish();
}
