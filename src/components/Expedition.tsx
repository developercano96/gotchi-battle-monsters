'use client';

// Minijuego "Expedición": arena infinita vista desde arriba. Joystick flotante con el pulgar
// izquierdo (o WASD/flechas en escritorio); el Gotchi ataca solo. La lógica vive en game/expedition.ts.
import { useEffect, useRef, useState } from 'react';
import { drawCreature, SIZE } from '@/sprites/engine';
import { getArt } from '@/sprites/items';
import { speciesOf } from '@/game/engine';
import {
  initAudio,
  isMuted,
  play,
  resumeAudio,
  setBossMusic,
  setMuted,
  startChannel,
  startMusic,
  stopChannel,
  stopMusic,
  suspendAudio,
  type SfxName,
} from '@/game/sound';
import {
  createRun,
  damageMul,
  DRAIN_R,
  ENEMIES,
  ENERGY_MAX,
  HOLD_MIN,
  modsOf,
  PLAYER_R,
  BOSS_NAMES,
  AURA_R,
  GUST_HALF_W,
  RADIANCE_R,
  RADIANCE_RAMP,
  rewardOf,
  xpOf,
  SLAM_R,
  STOMP_R,
  stepRun,
  TORRENT_LEN,
  TOTAL_WAVES,
  VINE_COUNT,
  VINE_LEN,
  vinePoint,
  WAVES,
  WHIRL_R,
  type EnemyKind,
  type Run,
} from '@/game/expedition';

type Px = (string | null)[];
interface Img {
  c: HTMLCanvasElement;
  flash: HTMLCanvasElement;
  w: number;
  h: number;
}

const TILE = 16;
const JOY_RADIUS = 46; // px de pantalla que hay que arrastrar para ir a tope
const ENEMY_SCALE: Record<EnemyKind, number> = { slime: 2, bat: 2, brute: 2, boss: 3 };

// ───────────── Preparación de imágenes ─────────────

function toCanvas(w: number, h: number, pixels: Px): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;
  const img = ctx.createImageData(w, h);
  pixels.forEach((p, i) => {
    if (!p) return;
    img.data[i * 4] = parseInt(p.slice(1, 3), 16);
    img.data[i * 4 + 1] = parseInt(p.slice(3, 5), 16);
    img.data[i * 4 + 2] = parseInt(p.slice(5, 7), 16);
    img.data[i * 4 + 3] = 255;
  });
  ctx.putImageData(img, 0, 0);
  return c;
}

/** Silueta blanca del sprite: se usa como destello cuando recibe un golpe. */
function silhouette(src: HTMLCanvasElement): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = src.width;
  c.height = src.height;
  const ctx = c.getContext('2d')!;
  ctx.drawImage(src, 0, 0);
  ctx.globalCompositeOperation = 'source-atop';
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, c.width, c.height);
  return c;
}

const luma = (p: string) => parseInt(p.slice(1, 3), 16) + parseInt(p.slice(3, 5), 16) + parseInt(p.slice(5, 7), 16);

/** Reduce a la mitad: de cada bloque de 2x2 conserva el color más oscuro (mantiene el contorno). */
function halve(w: number, h: number, pixels: Px) {
  const nw = Math.floor(w / 2);
  const nh = Math.floor(h / 2);
  const out: Px = new Array(nw * nh).fill(null);
  for (let y = 0; y < nh; y++) {
    for (let x = 0; x < nw; x++) {
      const block = [pixels[y * 2 * w + x * 2], pixels[y * 2 * w + x * 2 + 1], pixels[(y * 2 + 1) * w + x * 2], pixels[(y * 2 + 1) * w + x * 2 + 1]].filter(Boolean) as string[];
      if (block.length >= 2) out[y * nw + x] = block.sort((a, b) => luma(a) - luma(b))[0];
    }
  }
  return { w: nw, h: nh, pixels: out };
}

function trim(w: number, h: number, pixels: Px) {
  let x0 = w, y0 = h, x1 = -1, y1 = -1;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (!pixels[y * w + x]) continue;
      x0 = Math.min(x0, x);
      x1 = Math.max(x1, x);
      y0 = Math.min(y0, y);
      y1 = Math.max(y1, y);
    }
  }
  const nw = x1 - x0 + 1;
  const nh = y1 - y0 + 1;
  const out: Px = [];
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) out.push(pixels[y * w + x]);
  return { w: nw, h: nh, pixels: out };
}

function makeImg(w: number, h: number, pixels: Px): Img {
  const c = toCanvas(w, h, pixels);
  return { c, flash: silhouette(c), w, h };
}

const artImg = (id: string): Img => {
  const a = getArt(id) as { w: number; h: number; pixels: Px };
  return makeImg(a.w, a.h, a.pixels);
};

// Suelo de hierba: baldosas de 16x16 con detalles repartidos por una función hash (mapa infinito).
const GRASS = ['#6dbb5c', '#68b458', '#72c161'];
function makeTiles(): HTMLCanvasElement[] {
  const tiles: HTMLCanvasElement[] = [];
  const make = (shade: number, decor: (g: CanvasRenderingContext2D) => void) => {
    const c = document.createElement('canvas');
    c.width = c.height = TILE;
    const g = c.getContext('2d')!;
    g.fillStyle = GRASS[shade];
    g.fillRect(0, 0, TILE, TILE);
    decor(g);
    tiles.push(c);
  };
  const dot = (g: CanvasRenderingContext2D, x: number, y: number, col: string, w = 1, h = 1) => {
    g.fillStyle = col;
    g.fillRect(x, y, w, h);
  };
  for (let s = 0; s < 3; s++) make(s, (g) => dot(g, 3 + s * 4, 5 + s * 3, '#5aa84c'));
  for (let s = 0; s < 3; s++) make(s, () => {});
  make(0, (g) => { dot(g, 4, 10, '#4a9a40', 1, 3); dot(g, 6, 9, '#4a9a40', 1, 4); dot(g, 8, 10, '#4a9a40', 1, 3); });
  make(1, (g) => { dot(g, 9, 4, '#4a9a40', 1, 3); dot(g, 11, 3, '#4a9a40', 1, 4); dot(g, 13, 4, '#4a9a40', 1, 3); });
  make(2, (g) => { dot(g, 7, 8, '#3f8a38', 1, 2); dot(g, 7, 7, '#ffffff', 1, 1); dot(g, 6, 8, '#ffffff'); dot(g, 8, 8, '#ffffff'); dot(g, 7, 9, '#ffffff'); dot(g, 7, 8, '#ffd23f'); });
  make(0, (g) => { dot(g, 5, 5, '#ff8ab8'); dot(g, 4, 6, '#ff8ab8'); dot(g, 6, 6, '#ff8ab8'); dot(g, 5, 7, '#ff8ab8'); dot(g, 5, 6, '#ffe070'); });
  make(1, (g) => { dot(g, 4, 9, '#8e8ea0', 4, 3); dot(g, 5, 8, '#8e8ea0', 2, 1); dot(g, 5, 9, '#bcbccd', 2, 1); dot(g, 4, 12, '#5a5a6c', 4, 1); });
  make(2, (g) => { dot(g, 3, 4, '#a8a8b8', 2, 1); dot(g, 10, 11, '#a8a8b8', 2, 1); dot(g, 12, 5, '#a8a8b8', 1, 1); });
  return tiles;
}

/** Elige el tipo de baldosa de la posición (tx, ty); la mayoría son lisas. */
function tileIndex(tx: number, ty: number) {
  let h = (Math.imul(tx, 374761393) + Math.imul(ty, 668265263)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  h ^= h >>> 16;
  const r = (h >>> 0) % 100;
  if (r < 50) return 3 + (r % 3); // lisas
  if (r < 62) return r % 3; // con una brizna
  if (r < 72) return 6; // hierba alta
  if (r < 80) return 7;
  if (r < 85) return 8; // flor
  if (r < 89) return 9;
  if (r < 94) return 10; // piedra
  return 11;
}

// ───────────── Componente ─────────────

interface Result {
  phase: 'won' | 'lost';
  coins: number;
  kills: number;
  reward: number;
  xp: number;
}

export function Expedition({ speciesId, level, onFinish }: { speciesId: number; level: number; onFinish: (coins: number, xp: number) => void }) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const hpRef = useRef<HTMLDivElement>(null);
  const hpTextRef = useRef<HTMLSpanElement>(null);
  const enRef = useRef<HTMLDivElement>(null);
  const spBtnRef = useRef<HTMLButtonElement>(null);
  const specialRef = useRef(false); // botón de especial pulsado
  const timeRef = useRef<HTMLSpanElement>(null);
  const powRef = useRef<HTMLSpanElement>(null);
  const coinRef = useRef<HTMLSpanElement>(null);
  const baseRef = useRef<HTMLDivElement>(null);
  const knobRef = useRef<HTMLDivElement>(null);
  const bannerRef = useRef<HTMLDivElement>(null);
  const hintRef = useRef<HTMLDivElement>(null);
  const runRef = useRef<Run | null>(null);
  const pausedRef = useRef(false);
  const [result, setResult] = useState<Result | null>(null);
  const [confirmQuit, setConfirmQuit] = useState(false);
  const [muted, setMutedState] = useState(() => isMuted());

  const species = speciesOf(speciesId);
  const mods = modsOf(species.type);

  useEffect(() => {
    const wrap = wrapRef.current!;
    const canvas = canvasRef.current!;
    const ctx = canvas.getContext('2d')!;
    const run = createRun(species.type, level);
    runRef.current = run;
    // Audio: se crea desde el gesto del usuario que abrió la expedición; el toque en pantalla lo reanuda si el navegador lo paró.
    if (initAudio()) startMusic();
    const wake = () => initAudio();
    wrap.addEventListener('pointerdown', wake);
    // Atajo de pruebas: ?oleada=2 empieza directamente con el jefe de esa oleada.
    const jump = Number(new URLSearchParams(window.location.search).get('oleada'));
    if (jump >= 1 && jump <= TOTAL_WAVES) {
      run.wave = jump;
      run.spawned = WAVES[jump - 1].quota;
      run.breakT = 0;
    }

    // Imágenes
    const raw = drawCreature(speciesOf(speciesId)) as { pixels: Px };
    const t = trim(SIZE, SIZE, raw.pixels);
    const half = halve(t.w, t.h, t.pixels);
    const player = makeImg(half.w, half.h, half.pixels);
    const bossImgs = [artImg('boss1'), artImg('boss2'), artImg('boss3')];
    const enemyImg: Record<EnemyKind, Img> = { slime: artImg('slime'), bat: artImg('bat'), brute: artImg('brute'), boss: bossImgs[0] };
    const pickImg = { coin: artImg('coin'), rupee: artImg('rupee'), heart: artImg('heart'), magnet: artImg('magnet'), energy: artImg('energy'), power: artImg('power') };
    const HALO: Partial<Record<string, string>> = { heart: '#ff6b7d', energy: '#4aa8ff', power: '#ff8a2a' };
    const tiles = makeTiles();

    // Tamaño: 1 píxel de juego = PIXEL píxeles de pantalla
    let vw = 200;
    let vh = 360;
    let pixel = 2;
    const resize = () => {
      const r = wrap.getBoundingClientRect();
      pixel = Math.max(2, Math.round(r.width / 200));
      vw = Math.ceil(r.width / pixel);
      vh = Math.ceil(r.height / pixel);
      canvas.width = vw;
      canvas.height = vh;
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(wrap);

    // Entrada: joystick flotante (mitad izquierda) + teclado
    const joy = { id: -1, ox: 0, oy: 0, x: 0, y: 0 };
    const keys = new Set<string>();
    const place = (el: HTMLElement | null, x: number, y: number, show: boolean) => {
      if (!el) return;
      el.style.transform = `translate(${x}px, ${y}px) translate(-50%, -50%)`;
      el.style.opacity = show ? '1' : '0';
    };
    const onDown = (e: PointerEvent) => {
      if (pausedRef.current || joy.id !== -1) return;
      if ((e.target as HTMLElement).closest('.exp-modal, .exp-quit, .exp-special')) return; // botones y ventanas: no mueven
      const r = wrap.getBoundingClientRect();
      if (e.clientX - r.left > r.width * 0.5) return;
      joy.id = e.pointerId;
      joy.ox = e.clientX - r.left;
      joy.oy = e.clientY - r.top;
      joy.x = joy.y = 0;
      wrap.setPointerCapture(e.pointerId);
      place(baseRef.current, joy.ox, joy.oy, true);
      place(knobRef.current, joy.ox, joy.oy, true);
      if (hintRef.current) hintRef.current.style.opacity = '0';
    };
    const onMove = (e: PointerEvent) => {
      if (e.pointerId !== joy.id) return;
      const r = wrap.getBoundingClientRect();
      let dx = e.clientX - r.left - joy.ox;
      let dy = e.clientY - r.top - joy.oy;
      const d = Math.hypot(dx, dy);
      if (d > JOY_RADIUS) {
        dx = (dx / d) * JOY_RADIUS;
        dy = (dy / d) * JOY_RADIUS;
      }
      joy.x = dx / JOY_RADIUS;
      joy.y = dy / JOY_RADIUS;
      place(knobRef.current, joy.ox + dx, joy.oy + dy, true);
    };
    const onUp = (e: PointerEvent) => {
      if (e.pointerId !== joy.id) return;
      joy.id = -1;
      joy.x = joy.y = 0;
      place(baseRef.current, 0, 0, false);
      place(knobRef.current, 0, 0, false);
    };
    const onKey = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase();
      if (k === ' ' || k === 'e') {
        e.preventDefault();
        specialRef.current = e.type === 'keydown';
        return;
      }
      if (!['arrowup', 'arrowdown', 'arrowleft', 'arrowright', 'w', 'a', 's', 'd'].includes(k)) return;
      e.preventDefault();
      if (hintRef.current) hintRef.current.style.opacity = '0';
      if (e.type === 'keydown') keys.add(k);
      else keys.delete(k);
    };
    wrap.addEventListener('pointerdown', onDown);
    wrap.addEventListener('pointermove', onMove);
    wrap.addEventListener('pointerup', onUp);
    wrap.addEventListener('pointercancel', onUp);
    window.addEventListener('keydown', onKey);
    window.addEventListener('keyup', onKey);

    const banner = (text: string) => {
      const el = bannerRef.current;
      if (!el) return;
      el.textContent = text;
      el.classList.remove('show');
      void el.offsetWidth; // reinicia la animación
      el.classList.add('show');
    };
    banner(`${species.name} · ${mods.role}`);

    const direction = () => {
      if (joy.id !== -1) return { x: joy.x, y: joy.y };
      let x = 0, y = 0;
      if (keys.has('arrowleft') || keys.has('a')) x -= 1;
      if (keys.has('arrowright') || keys.has('d')) x += 1;
      if (keys.has('arrowup') || keys.has('w')) y -= 1;
      if (keys.has('arrowdown') || keys.has('s')) y += 1;
      const l = Math.hypot(x, y) || 1;
      return { x: x / l, y: y / l };
    };

    // Dibujo
    const shadow = (x: number, y: number, rx: number) => {
      ctx.fillStyle = 'rgba(20, 50, 20, 0.3)';
      ctx.fillRect(Math.round(x - rx), Math.round(y), Math.round(rx * 2), 3);
      ctx.fillRect(Math.round(x - rx + 1), Math.round(y - 1), Math.round(rx * 2 - 2), 5);
    };
    const render = (camX: number, camY: number) => {
      ctx.imageSmoothingEnabled = false;
      const sx = (x: number) => Math.round(x - camX);
      const sy = (y: number) => Math.round(y - camY);

      const tx0 = Math.floor(camX / TILE);
      const ty0 = Math.floor(camY / TILE);
      for (let ty = ty0; ty <= ty0 + Math.ceil(vh / TILE) + 1; ty++) {
        for (let tx = tx0; tx <= tx0 + Math.ceil(vw / TILE) + 1; tx++) {
          ctx.drawImage(tiles[tileIndex(tx, ty)], tx * TILE - Math.round(camX), ty * TILE - Math.round(camY));
        }
      }

      for (const p of run.pickups) {
        const im = pickImg[p.kind];
        const bob = Math.sin(p.age * 6) * 1.2;
        const halo = HALO[p.kind];
        if (halo) {
          // Los objetos de ayuda brillan para distinguirlos del botín normal.
          ctx.globalAlpha = 0.22 + Math.sin(p.age * 5) * 0.08;
          ctx.fillStyle = halo;
          ctx.beginPath();
          ctx.arc(sx(p.x), sy(p.y), 9 + Math.sin(p.age * 5) * 1.2, 0, Math.PI * 2);
          ctx.fill();
          ctx.globalAlpha = 1;
        }
        shadow(sx(p.x), sy(p.y) + im.h / 2, 3);
        ctx.drawImage(im.c, sx(p.x - im.w / 2), sy(p.y - im.h / 2 + bob));
      }

      // Avisos en el suelo: lo que va a pasar y dónde (para poder esquivarlo)
      const zone = (cx: number, cy: number, r: number, prog: number, color: string) => {
        ctx.globalAlpha = 0.12 + 0.25 * prog;
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.arc(sx(cx), sy(cy), r, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 0.5 + 0.5 * prog;
        ctx.strokeStyle = color;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(sx(cx), sy(cy), r, 0, Math.PI * 2);
        ctx.stroke();
        ctx.globalAlpha = 1;
      };
      for (const e of run.enemies) {
        const prog = e.ai === 'wind' ? 1 - Math.max(0, e.aiT) / e.aiMax : 0;
        if (e.kind === 'bat' && e.ai === 'wind' && e.locked) {
          // Línea de embestida: dónde va a pasar el murciélago
          ctx.fillStyle = '#ff4a4a';
          for (let d = 10; d < 80; d += 6) ctx.fillRect(sx(e.x + e.dx * d) - 1, sy(e.y + e.dy * d) - 1, 2, 2);
        } else if (e.kind === 'boss' && e.variant === 1 && e.ai === 'wind' && e.locked) zone(e.tx, e.ty, SLAM_R, prog, '#ff4a4a');
        else if (e.kind === 'boss' && e.variant === 3) {
          if (e.ai === 'wind') zone(e.x, e.y, STOMP_R, prog, '#ff6a1a');
          // Aura permanente: se ve el radio en el que quema
          ctx.globalAlpha = 0.16 + Math.sin(run.t * 6) * 0.05;
          ctx.fillStyle = '#ff6a1a';
          ctx.beginPath();
          ctx.arc(sx(e.x), sy(e.y), AURA_R, 0, Math.PI * 2);
          ctx.fill();
          ctx.globalAlpha = 1;
        }
      }

      // Gotchi y enemigos ordenados por profundidad (los de más abajo, delante)
      const drawables: { y: number; draw: () => void }[] = [];
      for (const e of run.enemies) {
        drawables.push({
          y: e.y,
          draw: () => {
            const boss = e.kind === 'boss' ? e.variant : 0;
            const im = boss ? bossImgs[boss - 1] : enemyImg[e.kind];
            const k = ENEMY_SCALE[e.kind];
            const w = im.w * k;
            let h = im.h * k;
            const wob = Math.sin(run.t * (e.kind === 'bat' || boss === 2 ? 14 : 7) + e.id);
            // Murciélagos y el Conde Vampiro vuelan; el Rey Slime se aplasta al botar; el Golem pisa fuerte.
            let lift = e.kind === 'bat' ? 6 + wob * 3 : boss === 2 ? 8 + wob * 3 : boss === 3 ? Math.abs(wob) * 1.5 : 0;
            if (e.kind === 'slime' || (boss === 1 && e.ai === 'chase')) h = Math.round(h * (1 + wob * 0.07));
            // Avisos del propio sprite: el murciélago tiembla antes de embestir, el Rey Slime se agacha y salta.
            const shake = e.ai === 'wind' && e.kind === 'bat' ? Math.round(Math.sin(run.t * 70) * 1.5) : 0;
            if (boss === 1 && e.ai === 'wind') h = Math.round(h * (1 - 0.22 * (1 - e.aiT / e.aiMax)));
            if (boss === 1 && e.ai === 'leap') lift += Math.sin((1 - e.aiT / e.aiMax) * Math.PI) * 24;
            if (e.kind === 'bat' && e.ai === 'dash') lift = 3;
            const r = ENEMIES[e.kind].radius;
            shadow(sx(e.x), sy(e.y + r * 0.6), r * 0.8);
            ctx.drawImage(e.flash > 0 ? im.flash : im.c, sx(e.x - w / 2) + shake, sy(e.y + r * 0.6 - h - lift), w, h);
            if (e.kind === 'boss') {
              const bw = 40;
              ctx.fillStyle = '#1b1b2f';
              ctx.fillRect(sx(e.x - bw / 2) - 1, sy(e.y - r - 10) - 1, bw + 2, 5);
              ctx.fillStyle = '#e8334a';
              ctx.fillRect(sx(e.x - bw / 2), sy(e.y - r - 10), Math.max(0, Math.round((bw * e.hp) / e.maxHp)), 3);
            }
          },
        });
      }
      drawables.sort((a, b) => a.y - b.y).forEach((d) => d.draw());

      // El Gotchi va siempre encima de los enemigos para no perderlo de vista entre la multitud.
      if (!(run.hurt > 0 && Math.floor(run.t * 24) % 2 === 0)) {
        const bounce = run.moving ? Math.abs(Math.sin(run.walk)) * 2 : Math.sin(run.t * 3) * 0.6;
        const fx = sx(run.x);
        const fy = sy(run.y + PLAYER_R * 0.8);
        shadow(fx, fy, 9);
        ctx.fillStyle = run.mods.color;
        ctx.fillRect(fx - 11, fy + 1, 22, 1); // aro del color de su tipo
        ctx.fillRect(fx - 9, fy + 3, 18, 1);
        const x = sx(run.x - player.w / 2);
        const y = sy(run.y + PLAYER_R * 0.9 - player.h - bounce);
        if (run.faceLeft) {
          ctx.save();
          ctx.translate(x + player.w, y);
          ctx.scale(-1, 1);
          ctx.drawImage(player.c, 0, 0);
          ctx.restore();
        } else ctx.drawImage(player.c, x, y);
      }

      for (const s of run.shots) {
        const x = sx(s.x);
        const y = sy(s.y);
        if (s.kind === 'jet' || s.kind === 'zap') {
          const sp = Math.hypot(s.vx, s.vy) || 1;
          const ux = s.vx / sp;
          const uy = s.vy / sp;
          const px = -uy;
          const py = ux;
          if (s.kind === 'jet') {
            // Chorro: hilera de gotas que se estrecha hacia atrás, con cabeza clara
            for (let d = 0; d < 34; d += 2) {
              const w = d < 6 ? 3 : d < 20 ? 2 : 1;
              const wob = Math.sin(d * 0.6 + run.t * 30) * 1.2;
              ctx.globalAlpha = 1 - d / 40;
              ctx.fillStyle = d < 6 ? '#e8f6ff' : d % 4 ? '#4aa8ff' : '#8fd0ff';
              ctx.fillRect(Math.round(x - ux * d + px * wob - w / 2), Math.round(y - uy * d + py * wob - w / 2), w, w);
            }
            ctx.globalAlpha = 1;
          } else {
            // Rayo: línea quebrada amarilla con núcleo blanco que parpadea
            const seg = 6;
            let ax = x;
            let ay = y;
            for (let i = 1; i <= seg; i++) {
              const d = i * 6;
              const j = (Math.sin(i * 12.9 + s.x * 0.31 + run.t * 40) * 4.6) | 0;
              const bx = x - ux * d + px * j;
              const by = y - uy * d + py * j;
              const n = Math.max(Math.abs(bx - ax), Math.abs(by - ay), 1);
              for (let k = 0; k <= n; k += 1) {
                const qx = Math.round(ax + ((bx - ax) * k) / n);
                const qy = Math.round(ay + ((by - ay) * k) / n);
                ctx.fillStyle = '#ffe040';
                ctx.fillRect(qx - 1, qy - 1, 3, 3);
              }
              ax = bx;
              ay = by;
            }
            ax = x;
            ay = y;
            for (let i = 1; i <= seg; i++) {
              const d = i * 6;
              const j = (Math.sin(i * 12.9 + s.x * 0.31 + run.t * 40) * 4.6) | 0;
              const bx = x - ux * d + px * j;
              const by = y - uy * d + py * j;
              const n = Math.max(Math.abs(bx - ax), Math.abs(by - ay), 1);
              for (let k = 0; k <= n; k += 1) {
                ctx.fillStyle = '#ffffff';
                ctx.fillRect(Math.round(ax + ((bx - ax) * k) / n), Math.round(ay + ((by - ay) * k) / n), 1, 1);
              }
              ax = bx;
              ay = by;
            }
          }
          continue;
        }
        if (s.kind === 'rock') {
          // Piedra grande que rueda: cuerpo irregular, sombra en el suelo y motas que giran con ella
          ctx.globalAlpha = 0.3;
          ctx.fillStyle = '#000';
          ctx.fillRect(x - 6, y + 6, 12, 3);
          ctx.globalAlpha = 1;
          for (let yy = -7; yy <= 7; yy++) {
            const w = Math.floor(Math.sqrt(64 - yy * yy) * (1 + 0.1 * Math.sin(yy * 1.3 + s.rot)));
            ctx.fillStyle = yy < -2 ? '#c9a878' : yy > 3 ? '#7a5c38' : '#a98456';
            ctx.fillRect(x - w, y + yy, w * 2, 1);
          }
          ctx.fillStyle = '#5e4527';
          for (let i = 0; i < 3; i++) {
            const a = s.rot + i * 2.1;
            ctx.fillRect(Math.round(x + Math.cos(a) * 4) - 1, Math.round(y + Math.sin(a) * 4) - 1, 2, 2);
          }
          continue;
        }
        if (s.kind === 'flame') {
          // Llama: gota de fuego con la cola hacia atrás que ondula, flotando sobre su sombra en el suelo
          const sp = Math.hypot(s.vx, s.vy) || 1;
          const ux = s.vx / sp;
          const uy = s.vy / sp;
          const px = -uy;
          const py = ux;
          shadow(x, y + 8, 4);
          const fy0 = y - 3;
          // Tres capas (rojo, naranja, amarillo): la cabeza es redonda y la cola se afina como la punta de una llama
          const layers: [string, number, number][] = [['#c9260f', 1, 1], ['#ff7a1f', 0.74, 0.8], ['#ffd34d', 0.46, 0.55]];
          for (const [col, k, len] of layers) {
            ctx.fillStyle = col;
            const tail = 17 * len;
            for (let d = 0; d <= tail; d += 1.5) {
              const f = d / tail;
              const r = Math.max(0.6, 5.5 * k * (1 - f * f) * (1 - f * 0.35));
              const wob = Math.sin(d * 0.7 - run.t * 30 + s.x * 0.1) * f * 2.2;
              const qx = x - ux * d + px * wob;
              const qy = fy0 - uy * d + py * wob - f * 3; // el fuego sube un poco al alejarse
              ctx.fillRect(Math.round(qx - r), Math.round(qy - r), Math.max(1, Math.round(r * 2)), Math.max(1, Math.round(r * 2)));
            }
          }
          ctx.fillStyle = '#fff6c8';
          ctx.fillRect(Math.round(x - 1), Math.round(fy0 - 1), 2, 2);
          ctx.fillStyle = '#ff9a3c';
          for (let i = 0; i < 2; i++) {
            // chispas que se sueltan por detrás
            const dd = 12 + ((run.t * 40 + i * 9 + s.x) % 14);
            ctx.fillRect(Math.round(x - ux * dd + px * (i ? 3 : -3)), Math.round(fy0 - uy * dd - dd * 0.25), 1, 1);
          }          continue;
        }
        ctx.fillStyle = run.mods.color;
        ctx.fillRect(x - 1, y - 2, 3, 5);
        ctx.fillRect(x - 2, y - 1, 5, 3);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(x, y - 1, 1, 3);
      }

      // Proyectiles enemigos (esquivables)
      for (const s of run.eshots) {
        const x = sx(s.x);
        const y = sy(s.y);
        ctx.fillStyle = '#2a0f45';
        ctx.fillRect(x - 4, y - 4, 8, 8);
        ctx.fillStyle = '#c15bff';
        ctx.fillRect(x - 3, y - 3, 6, 6);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(x - 1, y - 1, 2, 2);
      }

      // Efectos de los ataques especiales
      const col = run.mods.color;
      const circle = (cx: number, cy: number, r: number, color: string, alpha: number, thick = 1) => {
        ctx.globalAlpha = alpha;
        ctx.fillStyle = color;
        const n = Math.max(12, Math.round(r * 2.4));
        for (let i = 0; i < n; i++) {
          const a = (i / n) * Math.PI * 2;
          ctx.fillRect(Math.round(cx + Math.cos(a) * r), Math.round(cy + Math.sin(a) * r), thick, thick);
        }
        ctx.globalAlpha = 1;
      };
      const pcx = sx(run.x);
      const pcy = sy(run.y);
      for (const f of run.fx) {
        const k = f.t / f.life;
        if (f.kind === 'ring') {
          const r = f.r * (1 - Math.pow(1 - k, 3));
          ctx.globalAlpha = 0.18 * (1 - k);
          ctx.fillStyle = f.color;
          ctx.beginPath();
          ctx.arc(sx(f.x), sy(f.y), r, 0, Math.PI * 2);
          ctx.fill();
          ctx.globalAlpha = 1;
          circle(sx(f.x), sy(f.y), r, f.color, 1 - k * 0.7, 2);
        } else {
          // Rayo en zigzag desde arriba
          const bx = sx(f.x);
          const by = sy(f.y);
          ctx.globalAlpha = 1 - k;
          let px = bx + 8;
          for (let yy = by - 90; yy < by; yy += 6) {
            const nx = yy + 6 >= by ? bx : bx + (Math.round(Math.sin(yy * 0.9 + f.x) * 7));
            ctx.fillStyle = f.color;
            ctx.fillRect(Math.min(px, nx) - 1, yy, Math.abs(nx - px) + 3, 6);
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(Math.min(px, nx), yy, Math.abs(nx - px) + 1, 6);
            px = nx;
          }
          ctx.globalAlpha = 1;
        }
      }
      for (const z of run.zones) {
        if (z.kind === 'fire') {
          // Charco de llamas: suelo quemado con lenguas de fuego que parpadean y se apagan al final
          const k = z.t / z.life;
          const zx = sx(z.x);
          const zy = sy(z.y);
          const fade = k > 0.75 ? (1 - k) / 0.25 : 1;
          ctx.globalAlpha = 0.32 * fade;
          ctx.fillStyle = '#7a1f0a';
          ctx.beginPath();
          ctx.arc(zx, zy, z.r, 0, Math.PI * 2);
          ctx.fill();
          circle(zx, zy, z.r, '#ff9a3c', 0.85 * fade, 2);
          for (let i = 0; i < 22; i++) {
            const u = (i * 0.618 + z.seed * 0.013) % 1;
            const a = u * Math.PI * 2 * 3;
            const rr = z.r * 0.92 * Math.sqrt((i * 0.37 + 0.08) % 1);
            const h = 5 + Math.abs(Math.sin(z.t * 8 + i * 1.7)) * 9;
            const fx = Math.round(zx + Math.cos(a) * rr);
            const fy = Math.round(zy + Math.sin(a) * rr);
            ctx.globalAlpha = 0.9 * fade;
            ctx.fillStyle = '#e8481c';
            ctx.fillRect(fx - 2, fy - h, 4, h);
            ctx.fillStyle = '#ffb236';
            ctx.fillRect(fx - 1, fy - h * 0.7, 2, h * 0.7);
            ctx.fillStyle = '#fff3a0';
            ctx.fillRect(fx, fy - h * 0.35, 1, h * 0.35);
          }
          ctx.globalAlpha = 1;
          continue;
        }
        // Terremoto: círculo de tierra que tiembla (el suelo vibra, salen grietas y polvo)
        const k = z.t / z.life;
        const zx = sx(z.x);
        const zy = sy(z.y);
        const jx = Math.round(Math.sin(z.t * 70) * 1.5);
        const jy = Math.round(Math.cos(z.t * 83) * 1.5);
        ctx.globalAlpha = 0.28 * (1 - k * 0.5);
        ctx.fillStyle = '#6b4a28';
        ctx.beginPath();
        ctx.arc(zx + jx, zy + jy, z.r, 0, Math.PI * 2);
        ctx.fill();
        circle(zx + jx, zy + jy, z.r, '#c9a878', 0.9 * (1 - k * 0.4), 2);
        ctx.globalAlpha = 1;
        ctx.fillStyle = '#3a2814';
        for (let i = 0; i < 7; i++) {
          // grietas: segmentos que salen del centro, siempre las mismas por zona
          const a = ((z.seed + i * 137) % 360) * (Math.PI / 180);
          const len = z.r * (0.5 + (((z.seed + i * 53) % 40) / 100));
          for (let d = 6; d < len; d += 3) {
            const wob = Math.sin(d * 0.5 + i) * 2;
            ctx.fillRect(Math.round(zx + jx + Math.cos(a) * d - Math.sin(a) * wob), Math.round(zy + jy + Math.sin(a) * d + Math.cos(a) * wob), 2, 2);
          }
        }
        ctx.fillStyle = '#d9bf93';
        for (let i = 0; i < 14; i++) {
          // polvo que salta
          const u = (i * 0.618 + z.seed * 0.01) % 1;
          const a = u * Math.PI * 2 * 3;
          const rr = z.r * ((i * 0.37 + 0.1) % 0.95);
          const up = Math.abs(Math.sin(z.t * 9 + i)) * 7;
          ctx.fillRect(Math.round(zx + Math.cos(a) * rr), Math.round(zy + Math.sin(a) * rr - up), 2, 2);
        }
      }
      for (const g of run.gusts) {
        // Ventisca: cuña de hielo que se ensancha hacia el frente, con copos y un borde brillante
        const k = g.t / g.life;
        const qx = -g.dy;
        const qy = g.dx;
        const fx = sx(g.x);
        const fy = sy(g.y);
        const back = 78;
        ctx.globalAlpha = 0.45 * (1 - k * 0.6);
        ctx.fillStyle = '#9adfff';
        ctx.beginPath();
        ctx.moveTo(fx + qx * GUST_HALF_W, fy + qy * GUST_HALF_W);
        ctx.lineTo(fx - qx * GUST_HALF_W, fy - qy * GUST_HALF_W);
        ctx.lineTo(fx - g.dx * back - qx * GUST_HALF_W * 0.3, fy - g.dy * back - qy * GUST_HALF_W * 0.3);
        ctx.lineTo(fx - g.dx * back + qx * GUST_HALF_W * 0.3, fy - g.dy * back + qy * GUST_HALF_W * 0.3);
        ctx.closePath();
        ctx.fill();
        ctx.globalAlpha = 1 - k * 0.5;
        for (let i = 0; i < 34; i++) {
          const u = (i * 0.618 + 0.13) % 1; // posición lateral fija de cada copo
          const bk = ((i * 0.137 + g.t * 2.6) % 1) * back; // cuánto se ha quedado atrás
          const lat = (u * 2 - 1) * GUST_HALF_W * (1 - 0.65 * (bk / back));
          const s = i % 3 === 0 ? 4 : 3;
          ctx.fillStyle = i % 2 ? '#ffffff' : '#bfeaff';
          ctx.fillRect(Math.round(fx - g.dx * bk + qx * lat - s / 2), Math.round(fy - g.dy * bk + qy * lat - s / 2), s, s);
        }
        for (let s = -GUST_HALF_W; s <= GUST_HALF_W; s += 4) {
          ctx.fillStyle = Math.abs(s) % 8 === 0 ? '#ffffff' : '#7fcfff';
          ctx.fillRect(Math.round(fx + qx * s - 1.5), Math.round(fy + qy * s - 1.5), 3, 3);
        }
        ctx.globalAlpha = 1;
      }
      if (run.vineT > 0 && (run.vineT > 0.9 || Math.floor(run.t * 14) % 2 === 0)) {
        // Zarzas: ramas que giran alrededor del Gotchi, con hojas a medio camino y en la punta
        for (let k = 0; k < VINE_COUNT; k++) {
          const width = (s: number) => (s < VINE_LEN * 0.35 ? 5 : s < VINE_LEN * 0.7 ? 4 : 3);
          const at = (s: number, w: number, color: string) => {
            const p = vinePoint(run.t, k, s);
            ctx.fillStyle = color;
            ctx.fillRect(Math.round(pcx + p.x - w / 2), Math.round(pcy - 2 + p.y - w / 2), w, w);
          };
          for (let s = 0; s <= VINE_LEN; s += 2) at(s, width(s) + 2, '#1b4d2a'); // borde oscuro
          for (let s = 0; s <= VINE_LEN; s += 2) at(s, width(s), Math.floor(s / 6) % 2 ? '#7be08f' : '#3fae5a');
          for (const s of [VINE_LEN * 0.5, VINE_LEN]) {
            at(s, 8, '#1b4d2a'); // hoja
            at(s, 6, '#9bf0a8');
            at(s, 2, '#3fae5a');
          }
        }
      }
      if (run.channel) {
        const id = run.mods.special.id;
        const flick = Math.floor(run.t * 30) % 2;
        if (id === 'torrent') {
          const ox = pcx + run.aim.x * 6;
          const oy = pcy - 4 + run.aim.y * 6;
          for (let d = 0; d < TORRENT_LEN; d += 3) {
            const w = 2 + ((d + flick * 3) % 6 === 0 ? 1 : 0);
            ctx.fillStyle = d % 6 === 0 ? '#ffffff' : col;
            ctx.fillRect(Math.round(ox + run.aim.x * d - w / 2), Math.round(oy + run.aim.y * d - w / 2), w, w);
          }
        } else if (id === 'whirl') {
          for (let i = 0; i < 10; i++) {
            const a = run.t * 9 + (i / 10) * Math.PI * 2;
            const rr = WHIRL_R * (0.55 + 0.45 * ((i % 3) / 2));
            ctx.fillStyle = i % 2 ? '#ffffff' : col;
            ctx.fillRect(Math.round(pcx + Math.cos(a) * rr), Math.round(pcy - 2 + Math.sin(a) * rr * 0.8), 3, 2);
          }
          circle(pcx, pcy - 2, WHIRL_R, col, 0.35);
        } else if (id === 'drain') {
          const pulse = DRAIN_R * (0.94 + Math.sin(run.t * 10) * 0.04);
          circle(pcx, pcy - 2, pulse, col, 0.75, 2);
          for (const e of run.enemies) {
            if (Math.hypot(e.x - run.x, e.y - run.y) > DRAIN_R + 10) continue;
            for (let i = 1; i < 6; i++) {
              const k = (i / 6 + run.t * 2) % 1; // puntos que viajan del enemigo hacia el Gotchi
              ctx.fillStyle = k > 0.5 ? '#ffffff' : col;
              ctx.fillRect(Math.round(sx(e.x) + (pcx - sx(e.x)) * k), Math.round(sy(e.y) + (pcy - sy(e.y)) * k), 2, 2);
            }
          }
        } else if (id === 'radiance') {
          // Halo de luz: el radio de daño es fijo; el brillo y los rayos crecen con el tiempo pulsado (= más daño)
          const ramp = Math.min(1, run.chT / RADIANCE_RAMP);
          const cy = pcy - 2;
          ctx.globalAlpha = 0.1 + 0.2 * ramp;
          ctx.fillStyle = '#fff2a8';
          ctx.beginPath();
          ctx.arc(pcx, cy, RADIANCE_R, 0, Math.PI * 2);
          ctx.fill();
          ctx.globalAlpha = 1;
          circle(pcx, cy, RADIANCE_R * (0.97 + Math.sin(run.t * 9) * 0.02), '#fff2a8', 0.6 + 0.4 * ramp, ramp > 0.5 ? 2 : 1);
          const rays = 8 + Math.round(ramp * 8);
          for (let i = 0; i < rays; i++) {
            const a = run.t * 1.6 + (i / rays) * Math.PI * 2;
            const len = RADIANCE_R * (0.55 + 0.4 * ((i * 7) % 5) / 4);
            for (let d = 12; d < len; d += 5) {
              ctx.fillStyle = d % 10 === 2 ? '#ffffff' : '#ffe27a';
              ctx.fillRect(Math.round(pcx + Math.cos(a) * d), Math.round(cy + Math.sin(a) * d), 2, 2);
            }
          }
        } else if (id === 'shell') {
          circle(pcx, pcy - 2, 15 + flick, '#ffffff', 0.9, 2);
          circle(pcx, pcy - 2, 13 + flick, col, 0.8, 1);
        }
      }
    };

    // HUD (se escribe solo cuando cambia, sin pasar por React)
    const hud = { hp: -1, time: '', pow: -1, coins: -1, en: -1, ready: false, on: false };
    const updateHud = () => {
      const en = Math.round(run.energy);
      if (en !== hud.en) {
        hud.en = en;
        if (enRef.current) enRef.current.style.width = `${(run.energy / ENERGY_MAX) * 100}%`;
      }
      const sp = run.mods.special;
      const ready = sp.mode === 'pulse' ? run.energy >= sp.amount : run.energy >= HOLD_MIN;
      if (ready !== hud.ready || run.channel !== hud.on) {
        hud.ready = ready;
        hud.on = run.channel;
        spBtnRef.current?.classList.toggle('ready', ready);
        spBtnRef.current?.classList.toggle('on', run.channel);
      }
      const hp = Math.ceil(run.hp);
      if (hp !== hud.hp) {
        hud.hp = hp;
        if (hpRef.current) hpRef.current.style.width = `${(run.hp / run.maxHp) * 100}%`;
        if (hpTextRef.current) hpTextRef.current.textContent = String(hp);
      }
      const wv = Math.min(run.wave, TOTAL_WAVES);
      const label = run.bossOut
        ? `Oleada ${wv}/${TOTAL_WAVES} · ${BOSS_NAMES[wv - 1]}`
        : run.breakT > 0 && run.t > 3
          ? `Oleada ${wv}/${TOTAL_WAVES} · ¡Prepárate!`
          : `Oleada ${wv}/${TOTAL_WAVES} · ${WAVES[wv - 1].quota - run.spawned + run.enemies.filter((e) => e.kind !== 'boss').length} quedan`;
      if (label !== hud.time) {
        hud.time = label;
        if (timeRef.current) timeRef.current.textContent = label;
      }
      if (run.power !== hud.pow) {
        hud.pow = run.power;
        if (powRef.current) {
          powRef.current.textContent = run.power ? `⚔ +${Math.round((damageMul(run) / run.mods.dmg - 1) * 100)}%` : '';
        }
      }
      if (run.coins !== hud.coins) {
        hud.coins = run.coins;
        if (coinRef.current) coinRef.current.textContent = String(run.coins);
      }
    };

    let raf = 0;
    let last = performance.now();
    let shownWave = 1;
    let shownBoss = 0;
    let finished = false;
    let chanOn = false;
    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (!pausedRef.current) {
        stepRun(run, dt, direction(), Math.hypot(vw, vh) / 2, specialRef.current);
        // Sonido: efectos que emitió el motor + el especial mantenido (sonido continuo mientras se pulsa)
        for (const n of run.ev) play(n as SfxName);
        run.ev.length = 0;
        if (run.channel !== chanOn) {
          chanOn = run.channel;
          if (chanOn) startChannel(run.mods.special.id);
          else stopChannel();
        }
        if (run.phase === 'playing') {
          if (run.wave !== shownWave && run.wave <= TOTAL_WAVES) {
            shownWave = run.wave;
            banner(`Oleada ${run.wave} de ${TOTAL_WAVES}: ¡cada vez más monstruos!`);
            play('wave');
            setBossMusic(false);
          }
          if (run.bossOut && shownBoss !== run.wave) {
            shownBoss = run.wave;
            banner(`¡Jefe de la oleada ${run.wave}: ${BOSS_NAMES[run.wave - 1]}!`);
            play('boss');
            setBossMusic(true);
          }
        }
      }
      render(run.x - vw / 2, run.y - vh / 2);
      updateHud();
      if (run.phase !== 'playing' && !finished) {
        finished = true;
        stopMusic();
        play(run.phase === 'won' ? 'win' : 'lose');
        setResult({ phase: run.phase, coins: run.coins, kills: run.kills, reward: rewardOf(run), xp: xpOf(run) });
      }
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      stopMusic();
      wrap.removeEventListener('pointerdown', wake);
      ro.disconnect();
      wrap.removeEventListener('pointerdown', onDown);
      wrap.removeEventListener('pointermove', onMove);
      wrap.removeEventListener('pointerup', onUp);
      wrap.removeEventListener('pointercancel', onUp);
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('keyup', onKey);
    };
    // La partida se crea una sola vez por montaje.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const askQuit = () => {
    pausedRef.current = true;
    suspendAudio();
    setConfirmQuit(true);
  };
  const resume = () => {
    pausedRef.current = false;
    resumeAudio();
    setConfirmQuit(false);
  };
  const quit = () => {
    const run = runRef.current;
    if (run) run.phase = 'lost';
    pausedRef.current = false;
    resumeAudio();
    setConfirmQuit(false);
  };
  const toggleMute = () => {
    initAudio();
    setMuted(!muted);
    setMutedState(!muted);
  };

  return (
    <div className="exp" ref={wrapRef} role="application" aria-label="Expedición">
      <canvas ref={canvasRef} className="exp-canvas" />

      <div className="exp-hud">
        <div className="exp-bars">
          <div className="exp-hp" aria-label="Vida">
            <i ref={hpRef} />
            <span ref={hpTextRef}>{Math.round(100 * mods.hp)}</span>
          </div>
          <div className="exp-en" aria-label="Energía">
            <i ref={enRef} />
          </div>
        </div>
        <span className="exp-time">
          <span ref={timeRef}>Oleada 1/{TOTAL_WAVES}</span>
          <span className="exp-pow" ref={powRef} />
        </span>
        <span className="exp-coins">
          <i className="coin" aria-hidden /> <span ref={coinRef}>0</span>
        </span>
        <button className="exp-quit exp-mute" aria-label={muted ? 'Activar sonido' : 'Silenciar'} onPointerDown={(e) => e.stopPropagation()} onClick={toggleMute}>
          {muted ? '🔇' : '🔊'}
        </button>
        <button className="exp-quit" aria-label="Abandonar expedición" onPointerDown={(e) => e.stopPropagation()} onClick={askQuit}>
          ✕
        </button>
      </div>

      <div className="exp-banner" ref={bannerRef} aria-live="polite" />
      <div className="exp-hint" ref={hintRef}>
        👆 Arrastra con el pulgar izquierdo para moverte.
        <br />
        {species.name} ataca solo. Sobrevive a {TOTAL_WAVES} oleadas: cada una acaba con un jefe.
        <br />
        Recoge ❤ vida, ⚡ energía y ⬆ poder (más daño).
        <br />
        {mods.special.mode === 'hold' ? 'Mantén' : 'Toca'} el botón de la derecha: {mods.special.info}.
      </div>
      <button
        ref={spBtnRef}
        className={`exp-special ${mods.special.mode}`}
        style={{ borderColor: mods.color }}
        aria-label={`Ataque especial: ${mods.special.name}`}
        onContextMenu={(e) => e.preventDefault()}
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          specialRef.current = true;
          if (hintRef.current) hintRef.current.style.opacity = '0';
        }}
        onPointerUp={() => (specialRef.current = false)}
        onPointerCancel={() => (specialRef.current = false)}
        onLostPointerCapture={() => (specialRef.current = false)}
      >
        <span className="ico">{mods.special.icon}</span>
        <span className="nm">{mods.special.name}</span>
      </button>
      <div className="joy-base" ref={baseRef} />
      <div className="joy-knob" ref={knobRef} />

      {confirmQuit && !result && (
        <div className="exp-modal" role="alertdialog" aria-label="Abandonar expedición" onPointerDown={(e) => e.stopPropagation()}>
          <div className="exp-card">
            <p className="big">¿Abandonar la expedición?</p>
            <p className="muted">Te llevarás solo la mitad de las monedas recogidas.</p>
            <div className="row2">
              <button className="btn ghost" onClick={resume}>
                Seguir
              </button>
              <button className="btn danger" onClick={quit}>
                Abandonar
              </button>
            </div>
          </div>
        </div>
      )}

      {result && (
        <div className="exp-modal" onPointerDown={(e) => e.stopPropagation()}>
          <div className="exp-card">
            <p className="big">{result.phase === 'won' ? '¡Expedición completada!' : '¡Te han derrotado!'}</p>
            <p>
              Enemigos derrotados: <b>{result.kills}</b>
            </p>
            <p>
              Monedas recogidas: <b>{result.coins}</b>
            </p>
            <p className="reward">
              <i className="coin" aria-hidden /> +{result.reward}
            </p>
            <p className="muted">Experiencia: <b>+{result.xp} XP</b></p>
            {result.phase === 'lost' && <p className="muted">Te llevas la mitad por no completar las oleadas.</p>}
            <button className="btn primary wide" onClick={() => onFinish(result.reward, result.xp)}>
              Recoger y volver
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
