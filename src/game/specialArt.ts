// Arte de los ataques especiales. Solo dibuja (sin dependencias del juego): recibe un contexto 2D
// y coordenadas de pantalla. Se usa desde Expedition.tsx y desde la página de muestras.
type Ctx = CanvasRenderingContext2D;

/** Aleatorio determinista (0..1) a partir de un número: mismo valor, mismo resultado. */
export const rnd = (n: number) => {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
};

const sq = (c: Ctx, x: number, y: number, w: number, h: number, col: string, a = 1) => {
  c.globalAlpha = a;
  c.fillStyle = col;
  c.fillRect(Math.round(x), Math.round(y), w, h);
};

const disc = (c: Ctx, x: number, y: number, rx: number, ry: number, col: string, a: number) => {
  c.globalAlpha = a;
  c.fillStyle = col;
  c.beginPath();
  c.ellipse(x, y, Math.max(0.5, rx), Math.max(0.5, ry), 0, 0, Math.PI * 2);
  c.fill();
};

/** Resplandor en tres escalones (estilo pixel, sin degradados suaves). */
export function glow(c: Ctx, x: number, y: number, r: number, color: string, a: number) {
  disc(c, x, y, r, r, color, a * 0.35);
  disc(c, x, y, r * 0.68, r * 0.68, color, a * 0.4);
  disc(c, x, y, r * 0.38, r * 0.38, '#ffffff', a * 0.5);
  c.globalAlpha = 1;
}

/** Rombo pequeño (cristales de hielo, destellos). */
export function diamond(c: Ctx, x: number, y: number, s: number, col: string, a = 1) {
  c.globalAlpha = a;
  c.fillStyle = col;
  c.beginPath();
  c.moveTo(x, y - s);
  c.lineTo(x + s * 0.6, y);
  c.lineTo(x, y + s);
  c.lineTo(x - s * 0.6, y);
  c.closePath();
  c.fill();
  c.globalAlpha = 1;
}

/** Brillo de cuatro puntas que parpadea. */
function twinkle(c: Ctx, x: number, y: number, s: number, col: string, a: number) {
  sq(c, x - s, y, s * 2 + 1, 1, col, a);
  sq(c, x, y - s, 1, s * 2 + 1, col, a);
  sq(c, x - 1, y - 1, 3, 3, '#ffffff', a);
  c.globalAlpha = 1;
}

// ───────────── Tormenta: rayo que cae del cielo ─────────────

/** k = progreso 0..1 del rayo; (x, y) = punto de impacto. */
export function drawBolt(c: Ctx, x: number, y: number, k: number, seed: number, color: string) {
  const fade = 1 - k;
  const step = Math.floor(k * 7); // el trazo cambia de forma mientras dura
  // Destello del impacto y suelo chamuscado
  if (k < 0.2) disc(c, x, y - 2, 30, 17, '#ffffff', 0.5 * (1 - k / 0.2));
  disc(c, x, y + 1, 13, 6, '#24160e', 0.3 + 0.2 * fade);
  glow(c, x, y, 8 + k * 14, color, 0.8 * fade);
  // Trazo principal en zigzag
  const top = y - 120;
  const pts: [number, number][] = [[x + (rnd(seed) - 0.5) * 18, top]];
  for (let yy = top + 10; yy < y; yy += 10) pts.push([x + (rnd(seed + yy * 0.37 + step * 3.1) - 0.5) * 18 * (1 - (yy - top) / 140), yy]);
  pts.push([x, y]);
  const stroke = (w: number, col: string, a: number) => {
    c.globalAlpha = a;
    c.strokeStyle = col;
    c.lineWidth = w;
    c.lineJoin = 'miter';
    c.beginPath();
    pts.forEach(([px, py], i) => (i ? c.lineTo(px, py) : c.moveTo(px, py)));
    c.stroke();
  };
  stroke(7, color, 0.35 * fade);
  stroke(4, color, 0.85 * fade);
  stroke(2, '#ffffff', fade);
  // Dos ramas cortas
  for (let b = 0; b < 2; b++) {
    const [bx, by] = pts[3 + b * 4] ?? pts[2];
    const dir = b ? 1 : -1;
    c.globalAlpha = 0.8 * fade;
    c.strokeStyle = '#ffffff';
    c.lineWidth = 1;
    c.beginPath();
    c.moveTo(bx, by);
    c.lineTo(bx + dir * 7, by + 7);
    c.lineTo(bx + dir * 4, by + 13);
    c.lineTo(bx + dir * 11, by + 20);
    c.stroke();
  }
  // Chispas que salen del impacto
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * Math.PI * 2 + rnd(seed + i);
    const d = 5 + k * (16 + rnd(i + seed) * 10);
    sq(c, x + Math.cos(a) * d, y + Math.sin(a) * d * 0.55 - k * 5, 2, 2, i % 2 ? '#ffffff' : color, fade);
  }
  c.globalAlpha = 1;
}

// ───────────── Torrente: chorro de agua continuo ─────────────

export function drawTorrent(c: Ctx, ox: number, oy: number, ax: number, ay: number, len: number, t: number, color: string) {
  const qx = -ay;
  const qy = ax;
  glow(c, ox, oy, 7, color, 0.6);
  for (let d = 0; d < len; d += 2) {
    const u = d / len;
    const wob = Math.sin(d * 0.22 - t * 22) * 1.5 * (0.3 + u);
    const w = Math.round(6 - 2.4 * u + (Math.sin(d * 0.5 - t * 30) > 0.65 ? 1 : 0));
    const x = ox + ax * d + qx * wob;
    const y = oy + ay * d + qy * wob;
    sq(c, x - w / 2 - 1, y - w / 2 - 1, w + 2, w + 2, '#1f5aa6', 0.9);
    sq(c, x - w / 2, y - w / 2, w, w, color);
    if (d % 8 < 4) sq(c, x - w / 2 + qx * w * 0.2, y - w / 2 + qy * w * 0.2, 2, 2, '#ffffff', 0.9);
  }
  // Espuma y gotas al final del chorro
  const ex = ox + ax * len;
  const ey = oy + ay * len;
  glow(c, ex, ey, 6, '#ffffff', 0.5);
  for (let i = 0; i < 10; i++) {
    const u = (t * 3.2 + i * 0.173) % 1;
    const lat = (rnd(i * 3.3 + Math.floor(t * 3.2)) - 0.5) * 22 * u;
    sq(c, ex + ax * u * 14 + qx * lat, ey + ay * u * 14 + qy * lat - u * 5, 2, 2, i % 3 ? color : '#ffffff', 1 - u);
  }
  c.globalAlpha = 1;
}

// ───────────── Torbellino ─────────────

export function drawWhirl(c: Ctx, cx: number, cy: number, R: number, t: number, color: string) {
  disc(c, cx, cy, R, R * 0.8, color, 0.1);
  disc(c, cx, cy, R * 0.55, R * 0.44, color, 0.08);
  for (let arm = 0; arm < 3; arm++) {
    for (let s = 0; s < 18; s++) {
      const u = s / 18; // 0 = punta delantera, 1 = cola
      const a = t * 9 + arm * ((Math.PI * 2) / 3) - u * 2.4;
      const rr = R * (0.28 + 0.7 * (1 - u * 0.55)) * (0.9 + Math.sin(t * 5 + arm) * 0.05);
      const size = u < 0.35 ? 3 : 2;
      sq(c, cx + Math.cos(a) * rr, cy + Math.sin(a) * rr * 0.8 - u * 2, size, size, u < 0.12 ? '#ffffff' : color, 1 - u * 0.85);
    }
  }
  // Hojas y polvo que arrastra
  for (let i = 0; i < 7; i++) {
    const a = -t * 5 + i * 0.9;
    const rr = R * (0.35 + 0.55 * rnd(i + 2));
    const lift = Math.abs(Math.sin(t * 4 + i)) * 6;
    sq(c, cx + Math.cos(a) * rr, cy + Math.sin(a) * rr * 0.8 - lift, 3, 2, i % 2 ? '#8ccf6a' : '#d8cfa8', 0.9);
  }
  // Borde exterior que se estira y se encoge
  c.globalAlpha = 0.35;
  c.strokeStyle = '#ffffff';
  c.lineWidth = 1;
  c.setLineDash([4, 5]);
  c.lineDashOffset = -t * 40;
  c.beginPath();
  c.ellipse(cx, cy, R, R * 0.8, 0, 0, Math.PI * 2);
  c.stroke();
  c.setLineDash([]);
  c.globalAlpha = 1;
}

// ───────────── Drenaje ─────────────

export function drawDrain(c: Ctx, cx: number, cy: number, R: number, t: number, color: string) {
  const pulse = R * (0.95 + Math.sin(t * 10) * 0.035);
  disc(c, cx, cy, pulse, pulse * 0.92, '#2a0f45', 0.2);
  disc(c, cx, cy, pulse * 0.6, pulse * 0.55, '#12051f', 0.2);
  c.globalAlpha = 0.85;
  c.strokeStyle = color;
  c.lineWidth = 2;
  c.setLineDash([5, 4]);
  c.lineDashOffset = t * 22;
  c.beginPath();
  c.ellipse(cx, cy, pulse, pulse * 0.92, 0, 0, Math.PI * 2);
  c.stroke();
  c.setLineDash([]);
  // Orbes oscuros que se hunden hacia el centro
  for (let i = 0; i < 7; i++) {
    const u = (t * 0.7 + i / 7) % 1;
    const rr = pulse * (1 - u);
    const a = t * 3.4 + i * 0.9 + u * 3;
    sq(c, cx + Math.cos(a) * rr - 2, cy + Math.sin(a) * rr * 0.92 - 2, 4, 4, '#12051f', 0.9 * (1 - u * 0.4));
    sq(c, cx + Math.cos(a) * rr - 1, cy + Math.sin(a) * rr * 0.92 - 1, 2, 2, color, 0.9 * (1 - u * 0.4));
  }
  c.globalAlpha = 1;
}

/** Hebra ondulada que va del enemigo (ex, ey) al Gotchi (px, py) con orbes de vida que viajan hacia él. */
export function drawDrainLink(c: Ctx, ex: number, ey: number, px: number, py: number, t: number, color: string, seed: number) {
  const dx = px - ex;
  const dy = py - ey;
  const L = Math.hypot(dx, dy) || 1;
  const qx = -dy / L;
  const qy = dx / L;
  const at = (u: number, amp: number) => {
    const w = Math.sin(u * Math.PI) * Math.sin(u * 9 - t * 14 + seed) * amp;
    return [ex + dx * u + qx * w, ey + dy * u + qy * w] as const;
  };
  for (let i = 1; i < 14; i++) {
    const [x, y] = at(i / 14, 4);
    sq(c, x, y, 2, 2, color, 0.55);
  }
  for (let i = 0; i < 3; i++) {
    const u = (t * 1.5 + i / 3 + seed * 0.37) % 1;
    const [x, y] = at(u, 4);
    sq(c, x - 2, y - 2, 4, 4, '#12051f', 0.9);
    sq(c, x - 1, y - 1, 2, 2, u > 0.6 ? '#ffffff' : color, 1);
  }
  c.globalAlpha = 1;
}

// ───────────── Resplandor ─────────────

export function drawRadiance(c: Ctx, cx: number, cy: number, R: number, ramp: number, t: number) {
  disc(c, cx, cy, R, R, '#fff2a8', 0.08 + 0.12 * ramp);
  disc(c, cx, cy, R * 0.62, R * 0.62, '#fff2a8', 0.08 + 0.12 * ramp);
  disc(c, cx, cy, R * 0.3, R * 0.3, '#ffffff', 0.15 + 0.2 * ramp);
  // Rayos: cuñas de luz que giran
  const rays = 8 + Math.round(ramp * 8);
  for (let i = 0; i < rays; i++) {
    const a = t * 1.6 + (i / rays) * Math.PI * 2;
    const len = R * (0.62 + 0.36 * rnd(i + 1));
    const half = 0.06 + 0.03 * rnd(i + 9);
    c.globalAlpha = 0.18 + 0.22 * ramp;
    c.fillStyle = i % 2 ? '#ffe27a' : '#fff6c8';
    c.beginPath();
    c.moveTo(cx, cy);
    c.lineTo(cx + Math.cos(a - half) * len, cy + Math.sin(a - half) * len);
    c.lineTo(cx + Math.cos(a + half) * len, cy + Math.sin(a + half) * len);
    c.closePath();
    c.fill();
  }
  // Borde del halo
  c.globalAlpha = 0.6 + 0.4 * ramp;
  c.strokeStyle = '#fff2a8';
  c.lineWidth = ramp > 0.5 ? 2 : 1;
  c.beginPath();
  c.arc(cx, cy, R * (0.97 + Math.sin(t * 9) * 0.02), 0, Math.PI * 2);
  c.stroke();
  c.globalAlpha = 1;
  // Destellos que titilan dentro del halo
  for (let i = 0; i < 6; i++) {
    const ph = (t * 1.8 + i * 0.37) % 1;
    const a = rnd(i * 7 + Math.floor(t * 1.8 + i * 0.37)) * Math.PI * 2;
    const rr = R * 0.85 * Math.sqrt(rnd(i * 5 + Math.floor(t * 1.8 + i * 0.37) + 3));
    twinkle(c, cx + Math.cos(a) * rr, cy + Math.sin(a) * rr, 1 + (ph < 0.5 ? 1 : 0), '#ffe27a', Math.sin(ph * Math.PI));
  }
  glow(c, cx, cy, 9 + ramp * 4, '#fff2a8', 0.6);
}

// ───────────── Coraza ─────────────

export function drawShell(c: Ctx, cx: number, cy: number, t: number, color: string) {
  const R = 16 + Math.sin(t * 12) * 0.6;
  disc(c, cx, cy, R, R, color, 0.16);
  disc(c, cx - 4, cy - 5, R * 0.55, R * 0.4, '#ffffff', 0.14);
  // Celdas hexagonales recortadas al círculo
  c.save();
  c.beginPath();
  c.arc(cx, cy, R, 0, Math.PI * 2);
  c.clip();
  c.globalAlpha = 0.38;
  c.strokeStyle = '#ffffff';
  c.lineWidth = 1;
  const s = 6.5;
  for (let col = -3; col <= 3; col++) {
    for (let row = -3; row <= 3; row++) {
      const hx = cx + col * s * 1.5;
      const hy = cy + row * s * 1.732 + (col & 1 ? s * 0.866 : 0);
      c.beginPath();
      for (let k = 0; k < 6; k++) {
        const a = (k / 6) * Math.PI * 2;
        const px = hx + Math.cos(a) * s;
        const py = hy + Math.sin(a) * s;
        k ? c.lineTo(px, py) : c.moveTo(px, py);
      }
      c.closePath();
      c.stroke();
    }
  }
  c.restore();
  // Borde doble y reflejo
  c.globalAlpha = 0.95;
  c.strokeStyle = '#ffffff';
  c.lineWidth = 2;
  c.beginPath();
  c.arc(cx, cy, R, 0, Math.PI * 2);
  c.stroke();
  c.globalAlpha = 0.8;
  c.strokeStyle = color;
  c.lineWidth = 1;
  c.beginPath();
  c.arc(cx, cy, R - 2, 0, Math.PI * 2);
  c.stroke();
  c.globalAlpha = 0.9;
  c.strokeStyle = '#ffffff';
  c.lineWidth = 2;
  c.beginPath();
  c.arc(cx, cy, R - 4, -2.7, -1.8);
  c.stroke();
  const a = t * 4;
  sq(c, cx + Math.cos(a) * R - 1, cy + Math.sin(a) * R - 1, 3, 3, '#ffffff');
  c.globalAlpha = 1;
}

// ───────────── Terremoto y llamas: detalles extra ─────────────

/** Rocas que saltan del suelo y onda de choque inicial. k = progreso 0..1 de la zona. */
export function drawQuakeExtras(c: Ctx, zx: number, zy: number, R: number, k: number, t: number, seed: number) {
  if (k < 0.22) {
    const u = k / 0.22;
    c.globalAlpha = 1 - u;
    c.strokeStyle = '#f3e3c3';
    c.lineWidth = 3;
    c.beginPath();
    c.ellipse(zx, zy, R * (0.3 + 0.75 * u), R * (0.3 + 0.75 * u) * 0.9, 0, 0, Math.PI * 2);
    c.stroke();
    c.globalAlpha = 1;
  }
  for (let i = 0; i < 9; i++) {
    const a = rnd(seed + i * 2.1) * Math.PI * 2;
    const rr = R * (0.25 + 0.7 * rnd(seed + i * 5.3));
    const up = Math.abs(Math.sin(t * 6 + i * 1.9)) * 11;
    const x = zx + Math.cos(a) * rr;
    const y = zy + Math.sin(a) * rr * 0.9;
    sq(c, x - 1, y + 1, 5, 2, '#24160e', 0.35); // sombra de la roca
    sq(c, x - 1, y - up - 1, 4, 4, '#4a3a2a');
    sq(c, x - 1, y - up - 1, 3, 3, '#8a7a68');
    sq(c, x - 1, y - up - 1, 2, 1, '#cdbfa9');
  }
  c.globalAlpha = 1;
}

/** Chispas de brasa que suben del charco de fuego. */
export function drawEmbers(c: Ctx, zx: number, zy: number, R: number, t: number, seed: number, fade: number) {
  for (let i = 0; i < 14; i++) {
    const u = (t * 0.9 + i * 0.173) % 1;
    const x = zx + (rnd(i + seed) * 2 - 1) * R * 0.85 + Math.sin(t * 4 + i) * 2;
    const y = zy + (rnd(i * 3 + seed) - 0.5) * R * 0.7 - u * 30;
    sq(c, x, y, u < 0.5 ? 2 : 1, u < 0.5 ? 2 : 1, u < 0.35 ? '#fff3a0' : u < 0.7 ? '#ffb236' : '#e8481c', (1 - u) * fade);
  }
  c.globalAlpha = 1;
}
