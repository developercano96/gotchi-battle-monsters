// Animador del escenario. Dibuja al Gotchi y los objetos en un lienzo de 96x80 "píxeles de juego".
// Los sprites son estáticos: la animación sale de transformarlos fotograma a fotograma
// (salto, aplastamiento, balanceo, giro) con muestreo de vecino más cercano, que conserva el
// aspecto pixel art, y de dibujar encima objetos y efectos (comida, juguetes, burbujas...).
import { formArt, type Form } from './forms';
import { getArt } from './items.js';

export const STAGE_W = 96;
export const STAGE_H = 80;
/** Píxeles reales por cada unidad del escenario (las formas evolucionadas tienen más detalle). */
export const RES = 2;
const BUF_W = STAGE_W * RES;
const BUF_H = STAGE_H * RES;
/** Alto y ancho máximos de cada forma, en unidades del escenario. */
const FORM_H: Record<Form, number> = { 1: 42, 2: 56, 3: 70 };
const FORM_W: Record<Form, number> = { 1: 62, 2: 76, 3: 90 };
/** Fila del escenario donde apoya los pies el Gotchi. */
const GROUND = 76;
const CX = 48;

export type ActionKind = 'eat' | 'play' | 'clean' | 'medicine' | 'scold' | 'refuse' | 'happy' | 'wake';

export interface StageAction {
  id: number;
  kind: ActionKind;
  t0: number;
  itemId?: string;
  poopBefore?: number;
}

export const ACTION_MS: Record<ActionKind, number> = {
  eat: 3000,
  play: 3200,
  clean: 2400,
  medicine: 2200,
  scold: 1500,
  refuse: 800,
  happy: 1600,
  wake: 1200,
};

export interface StageState {
  speciesId: number;
  /** Forma evolutiva (depende del nivel). */
  form: Form;
  sleeping: boolean;
  sick: boolean;
  alive: boolean;
  poop: number;
  action: StageAction | null;
}

interface Art {
  w: number;
  h: number;
  pixels: (string | null)[];
}
interface PackedArt {
  w: number;
  h: number;
  data: Uint32Array;
}
interface PackedSprite extends PackedArt {
  top: number;
  bottom: number;
  cx: number;
  /** Ancho real del dibujo (sin el margen transparente). */
  width: number;
}

const pack = (hex: string) => {
  const h = hex.length === 4 ? '#' + [...hex.slice(1)].map((x) => x + x).join('') : hex;
  const r = parseInt(h.slice(1, 3), 16);
  const g = parseInt(h.slice(3, 5), 16);
  const b = parseInt(h.slice(5, 7), 16);
  return ((255 << 24) | (b << 16) | (g << 8) | r) >>> 0;
};

const packArt = (a: Art): PackedArt => ({
  w: a.w,
  h: a.h,
  data: Uint32Array.from(a.pixels, (p) => (p ? pack(p) : 0)),
});

const spriteCache = new Map<string, PackedSprite>();
function spriteOf(id: number, form: Form): PackedSprite {
  const key = `${id}:${form}`;
  const hit = spriteCache.get(key);
  if (hit) return hit;
  const a = formArt(id, form); // ya viene recortado, sin margen transparente
  const sp = { ...packArt(a), top: 0, bottom: a.h - 1, cx: a.w / 2, width: a.w };
  spriteCache.set(key, sp);
  return sp;
}

const artCache = new Map<string, PackedArt>();
function art(id: string): PackedArt {
  let a = artCache.get(id);
  if (!a) {
    a = packArt(getArt(id) as Art);
    artCache.set(id, a);
  }
  return a;
}

// ───────────── Primitivas de dibujo ─────────────

type Buf = Uint32Array;
const put = (buf: Buf, x: number, y: number, c: number) => {
  x = Math.round(x);
  y = Math.round(y);
  if (x < 0 || y < 0 || x >= STAGE_W || y >= STAGE_H) return;
  for (let j = 0; j < RES; j++) for (let i = 0; i < RES; i++) buf[(y * RES + j) * BUF_W + x * RES + i] = c;
};

function blitArt(buf: Buf, a: PackedArt, x: number, y: number, mask?: (ax: number, ay: number) => boolean) {
  x = Math.round(x);
  y = Math.round(y);
  for (let ay = 0; ay < a.h; ay++) {
    for (let ax = 0; ax < a.w; ax++) {
      const c = a.data[ay * a.w + ax];
      if (c && (!mask || mask(ax, ay))) put(buf, x + ax, y + ay, c);
    }
  }
}

type Tint = 'sleep' | 'sick' | 'dead' | null;
function tintPx(c: number, mode: Tint): number {
  const r = c & 255, g = (c >> 8) & 255, b = (c >> 16) & 255;
  let nr = r, ng = g, nb = b;
  if (mode === 'sleep') { nr = r * 0.55; ng = g * 0.55; nb = Math.min(255, b * 0.7 + 10); }
  else if (mode === 'sick') { nr = r * 0.75; ng = Math.min(255, g * 0.9 + 30); nb = b * 0.6; }
  else if (mode === 'dead') { const v = ((r + g + b) / 3) * 0.75; nr = ng = nb = v; }
  return ((255 << 24) | (nb << 16) | (ng << 8) | nr) >>> 0;
}

interface Pose {
  dx: number;
  dy: number;
  sx: number;
  sy: number;
  shear: number;
  flip: 1 | -1;
}

/** Dibuja el sprite con la pose dada, anclado por los pies al centro del escenario. */
function blitSprite(buf: Buf, sp: PackedSprite, base: number, pose: Pose, tint: Tint) {
  const ax = sp.cx;
  const ay = sp.bottom + 1;
  const px = (CX + pose.dx) * RES;
  const py = (GROUND + pose.dy) * RES;
  const sx = base * RES * pose.sx * pose.flip;
  const sy = base * RES * pose.sy;
  for (let y = 0; y < BUF_H; y++) {
    const srcY = ay + (y + 0.5 - py) / sy;
    const yi = Math.floor(srcY);
    if (yi < 0 || yi >= sp.h) continue;
    const shearOff = pose.shear * (ay - srcY) * base * RES;
    for (let x = 0; x < BUF_W; x++) {
      const xi = Math.floor(ax + (x + 0.5 - px - shearOff) / sx);
      if (xi < 0 || xi >= sp.w) continue;
      const c = sp.data[yi * sp.w + xi];
      if (c) buf[y * BUF_W + x] = tint ? tintPx(c, tint) : c;
    }
  }
}

/** X donde colocar un objeto de `w` píxeles delante del Gotchi, sin taparle la cara. */
function frontX(sp: PackedSprite, base: number, w: number) {
  const half = (sp.width * base) / 2;
  return Math.min(STAGE_W - w - 2, CX + half - w * 0.1);
}

const easeOut = (t: number) => 1 - (1 - Math.min(1, Math.max(0, t))) ** 2;
const hop = (t: number, period: number, h: number) => -Math.round(h * Math.abs(Math.sin((Math.PI * t) / period)));

const IDLE: Pose = { dx: 0, dy: 0, sx: 1, sy: 1, shear: 0, flip: 1 };

// ───────────── Efectos reutilizables ─────────────

function hearts(buf: Buf, now: number, t0: number, cx: number, topY: number) {
  const e = now - t0;
  for (let i = 0; i < 3; i++) {
    const t = e - i * 220;
    if (t < 0 || t > 1100) continue;
    const x = cx - 16 + i * 14 + Math.round(2 * Math.sin(t / 180 + i));
    blitArt(buf, art('heart'), x, topY - 6 - t / 40);
  }
}

function sparkles(buf: Buf, now: number, t0: number, cx: number, topY: number, id = 'sparkle') {
  const e = now - t0;
  const spots = [[-20, 14], [18, 8], [-8, -4], [24, 26], [-26, 30]];
  spots.forEach(([ox, oy], i) => {
    const t = e - i * 120;
    if (t < 0 || t > 700) return;
    if (Math.floor(t / 120) % 2 === 0) blitArt(buf, art(id), cx + ox, topY + oy - t / 80);
  });
}

// ───────────── Render ─────────────

/** Pinta un fotograma. Devuelve true cuando la animación de la acción actual ha terminado. */
export function renderStage(ctx: CanvasRenderingContext2D, img: ImageData, st: StageState, now: number): boolean {
  const buf = new Uint32Array(img.data.buffer);
  buf.fill(0);
  const sp = spriteOf(st.speciesId, st.form);
  /** Unidades del escenario por cada píxel del sprite. */
  const base = Math.min(FORM_H[st.form] / sp.h, FORM_W[st.form] / sp.w);
  const a = st.alive ? st.action : null;
  const e = a ? now - a.t0 : 0;
  const spriteH = sp.bottom - sp.top + 1;

  let pose: Pose = { ...IDLE };
  let tint: Tint = null;
  const front: (() => void)[] = [];
  const behind: (() => void)[] = [];

  // Altura del cuerpo y de la cabeza en el escenario, con la pose actual.
  const bodyY = () => GROUND + pose.dy - spriteH * base * pose.sy * 0.5;
  const topY = () => GROUND + pose.dy - spriteH * base * pose.sy;

  // ── Estado continuo ──
  if (!st.alive) {
    tint = 'dead';
    pose = { ...IDLE, sy: 0.55, sx: 1.1 };
  } else if (st.sleeping) {
    tint = 'sleep';
    pose = { ...IDLE, sy: 1 + 0.035 * Math.sin(now / 700), sx: 1 - 0.015 * Math.sin(now / 700) };
    front.push(() => {
      for (let i = 0; i < 3; i++) {
        const ph = (now / 1400 + i / 3) % 1;
        if (ph > 0.92) continue;
        const z = art('z');
        blitArt(buf, z, CX + 14 + ph * 16 + i * 3, topY() + 4 - ph * 26);
      }
    });
  } else if (st.sick) {
    tint = 'sick';
    pose = { ...IDLE, shear: 0.05 * Math.sin(now / 80), sy: 0.97 + 0.02 * Math.sin(now / 300) };
    front.push(() => {
      const ph = (now / 900) % 1;
      blitArt(buf, art('drop'), CX + 8, topY() + 6 + ph * 14);
      blitArt(buf, art('drop'), CX - 14, topY() + 12 + ((ph + 0.5) % 1) * 12);
    });
  } else {
    // Reposo: balanceo de dos fotogramas, saltito ocasional y se da la vuelta de vez en cuando.
    const cyc = now % 5200;
    pose.dy = Math.floor(now / 500) % 2 === 0 ? 0 : -1;
    if (cyc < 500) pose.dy = hop(cyc, 500, 6);
    if (cyc >= 500 && cyc < 650) pose.sy = 0.92;
    pose.flip = Math.floor(now / 6500) % 2 === 0 ? 1 : -1;
  }

  // ── Acciones ──
  let done = false;
  if (a) {
    done = e >= ACTION_MS[a.kind];
    const cx = CX + pose.dx;
    switch (a.kind) {
      case 'eat': {
        const food = art(a.itemId ?? 'apple');
        const targetY = GROUND - food.h + 3; // la comida queda en el suelo, delante del Gotchi
        const fx = frontX(sp, base, food.w);
        const bitesAt = [1100, 1750, 2400];
        const bites = bitesAt.filter((t) => e > t).length;
        const chew = bitesAt.some((t) => e > t - 350 && e < t + 250);
        pose.sy = chew ? 0.9 + 0.06 * Math.sin(e / 45) : 1;
        pose.sx = chew ? 1.05 : 1;
        pose.dy = chew ? 0 : pose.dy;
        const fy = e < 800 ? -food.h + easeOut(e / 800) * (targetY + food.h) : targetY;
        const circles = [
          [food.w - 3, food.h * 0.3, 7],
          [food.w - 2, food.h * 0.7, 8],
          [food.w * 0.4, food.h * 0.5, 14],
        ];
        front.push(() => {
          if (bites < 3) {
            blitArt(buf, food, fx, fy, (ax, ay) =>
              !circles.slice(0, bites).some(([bx, by, r]) => (ax - bx) ** 2 + (ay - by) ** 2 < r * r),
            );
          }
          bitesAt.forEach((bt, k) => {
            const t = e - bt;
            if (t < 0 || t > 600) return;
            for (let i = 0; i < 4; i++) {
              put(buf, fx + food.w / 2 + (i - 1.5) * 5 + k * 2, targetY + 4 + (t / 600) * 10 + (i % 2) * 2, pack('#e8c890'));
            }
          });
          if (e > 2500) hearts(buf, now, a.t0 + 2500, cx, topY());
        });
        break;
      }
      case 'play': {
        const toy = art(a.itemId ?? 'ball');
        const period = 800;
        const p = (e % period) / period;
        const toyY = GROUND - toy.h - Math.round(30 * Math.sin(Math.PI * p));
        pose.dy = hop(e + period / 2, period, 8);
        pose.sy = p < 0.08 ? 0.93 : 1;
        pose.flip = 1;
        front.push(() => {
          blitArt(buf, toy, 66, toyY);
          const n = Math.floor(e / 500);
          for (let i = 0; i < 2; i++) {
            const t = (e + i * 250) % 1000;
            blitArt(buf, art('note'), 18 + i * 52 + Math.round(2 * Math.sin(t / 150)), topY() + 6 - t / 60 + (n % 2));
          }
          if (e > 2800) hearts(buf, now, a.t0 + 2800, cx, topY());
        });
        break;
      }
      case 'clean': {
        const before = a.poopBefore ?? 0;
        pose.shear = 0.12 * Math.sin(e / 70);
        pose.dy = 0;
        front.push(() => {
          for (let i = 0; i < 11; i++) {
            const t = (e * 0.045 + i * 13) % 70;
            const bx = 10 + ((i * 37) % 78) + Math.round(2 * Math.sin(e / 200 + i));
            const by = GROUND + 2 - t;
            blitArt(buf, art(i % 3 === 0 ? 'bubble' : 'bubbleSmall'), bx, by);
          }
          if (e > 1600) sparkles(buf, now, a.t0 + 1600, cx, topY());
        });
        if (before > 0 && e < 1100) behind.push(() => drawPoops(buf, before));
        break;
      }
      case 'medicine': {
        const pill = art('pill');
        const targetY = GROUND - pill.h + 3;
        const py = e < 700 ? -pill.h + easeOut(e / 700) * (targetY + pill.h) : targetY;
        if (e > 700 && e < 1000) {
          pose.sy = 0.86;
          pose.sx = 1.06;
        }
        front.push(() => {
          if (e < 800) blitArt(buf, pill, frontX(sp, base, pill.w), py);
          if (e > 900) sparkles(buf, now, a.t0 + 900, cx, topY(), 'plus');
        });
        break;
      }
      case 'scold': {
        pose.sy = 0.88;
        pose.sx = 1.03;
        pose.shear = 0.1 * Math.sin(e / 60) * Math.max(0, 1 - e / 1100);
        front.push(() => {
          if (e < 1000) blitArt(buf, art('bang'), cx - 2, topY() - 12 + (Math.floor(e / 150) % 2));
        });
        break;
      }
      case 'refuse': {
        pose.shear = 0.18 * Math.sin(e / 45) * (1 - e / ACTION_MS.refuse);
        front.push(() => blitArt(buf, art('cross'), cx - 2, topY() - 10));
        break;
      }
      case 'happy': {
        pose.dy = hop(e, 400, 10);
        front.push(() => hearts(buf, now, a.t0, cx, topY()));
        break;
      }
      case 'wake': {
        pose.sy = 1 + 0.1 * Math.sin((Math.PI * e) / 600);
        pose.sx = 1 - 0.04 * Math.sin((Math.PI * e) / 600);
        front.push(() => sparkles(buf, now, a.t0 + 200, cx, topY()));
        break;
      }
    }
  }

  // Cacas en el suelo (si no las está lavando la animación de limpiar)
  if (st.poop > 0 && !(a?.kind === 'clean')) behind.push(() => drawPoops(buf, st.poop));

  behind.forEach((f) => f());
  blitSprite(buf, sp, base, pose, tint);
  front.forEach((f) => f());
  ctx.putImageData(img, 0, 0);
  return done;
}

const POOP_X = [3, 79, 17, 66];
function drawPoops(buf: Buf, n: number) {
  const p = art('poop');
  for (let i = 0; i < Math.min(n, POOP_X.length); i++) blitArt(buf, p, POOP_X[i], GROUND - p.h + 2);
}
