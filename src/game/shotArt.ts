// Arte pixel de los disparos básicos de cada tipo.
// Lo usan el juego (Expedition.tsx) y la página de muestras, así que no depende de nada del juego:
// solo recibe un contexto 2D y la posición/dirección del disparo en pantalla.
type Ctx = CanvasRenderingContext2D;

export type ShotKind = 'bolt' | 'rock' | 'jet' | 'zap' | 'flame' | 'leaf' | 'wind' | 'shard' | 'orb' | 'glint' | 'screw';

const dot = (c: Ctx, x: number, y: number, col: string, w = 1, h = w) => {
  c.fillStyle = col;
  c.fillRect(Math.round(x), Math.round(y), w, h);
};

/** Sombra en el suelo, la misma que llevan los objetos que se recogen por el mapa. */
export function groundShadow(c: Ctx, x: number, y: number, rx: number) {
  c.fillStyle = 'rgba(20, 50, 20, 0.3)';
  c.fillRect(Math.round(x - rx), Math.round(y), Math.round(rx * 2), 3);
  c.fillRect(Math.round(x - rx + 1), Math.round(y - 1), Math.round(rx * 2 - 2), 5);
}

/** Elipse rellena y orientada: (ux,uy) es el eje largo, a el semieje largo y b el corto. */
function ell(c: Ctx, cx: number, cy: number, ux: number, uy: number, a: number, b: number, col: string) {
  c.fillStyle = col;
  const R = Math.ceil(Math.max(a, b));
  const ox = Math.round(cx);
  const oy = Math.round(cy);
  for (let iy = -R; iy <= R; iy++) {
    for (let ix = -R; ix <= R; ix++) {
      const u = ix * ux + iy * uy;
      const v = -ix * uy + iy * ux;
      if ((u / a) ** 2 + (v / b) ** 2 <= 1) c.fillRect(ox + ix, oy + iy, 1, 1);
    }
  }
}

/** Cristal puntiagudo: punta larga delante (front), cola corta detrás (back) y ancho máximo w. */
function gem(c: Ctx, cx: number, cy: number, ux: number, uy: number, front: number, back: number, w: number, col: string) {
  c.fillStyle = col;
  const R = Math.ceil(Math.max(front, back, w));
  const ox = Math.round(cx);
  const oy = Math.round(cy);
  for (let iy = -R; iy <= R; iy++) {
    for (let ix = -R; ix <= R; ix++) {
      const u = ix * ux + iy * uy;
      const v = Math.abs(-ix * uy + iy * ux);
      const lim = u >= 0 ? w * (1 - u / front) : w * (1 + u / back);
      if (u >= -back && u <= front && v <= lim) c.fillRect(ox + ix, oy + iy, 1, 1);
    }
  }
}

/**
 * Dibuja un disparo básico.
 * x,y: posición en pantalla · vx,vy: velocidad (da la dirección) · rot: giro acumulado ·
 * t: tiempo en segundos (animación) · seed: número que varía por disparo · color: color del tipo.
 */
export function drawShot(c: Ctx, kind: ShotKind, x: number, y: number, vx: number, vy: number, rot: number, t: number, seed: number, color: string) {
  const sp = Math.hypot(vx, vy) || 1;
  const ux = vx / sp;
  const uy = vy / sp;
  const px = -uy;
  const py = ux;

  switch (kind) {
    case 'jet': {
      // Chorro de agua: hilera de gotas que se estrecha hacia atrás, con cabeza clara y burbuja brillante
      groundShadow(c, x, y + 9, 4);
      for (let d = 0; d < 34; d += 2) {
        const w = d < 6 ? 3 : d < 20 ? 2 : 1;
        const wob = Math.sin(d * 0.6 + t * 30) * 1.2;
        c.globalAlpha = 1 - d / 40;
        dot(c, x - ux * d + px * wob - w / 2, y - uy * d + py * wob - w / 2, d < 6 ? '#e8f6ff' : d % 4 ? '#4aa8ff' : '#8fd0ff', w);
      }
      c.globalAlpha = 1;
      // La cabeza se estira y se achata rápido, como una gota de agua que tiembla al avanzar
      const vib = Math.sin(t * 32 + seed);
      const vib2 = Math.sin(t * 22 + seed * 1.7);
      const hx = x + px * vib2 * 0.9;
      const hy = y + py * vib2 * 0.9;
      ell(c, hx, hy, ux, uy, 4.2 + vib * 1.1, 3.1 - vib * 0.9, '#4aa8ff');
      ell(c, hx + ux, hy + uy, ux, uy, 3.1 + vib * 0.8, 2.1 - vib * 0.6, '#bfe6ff');
      dot(c, hx - 1 + vib * 0.8, hy - 2 + vib2 * 0.6, '#ffffff', 2, 1);
      for (let i = 0; i < 3; i++) {
        // gotitas sueltas a los lados
        const d = 8 + ((t * 50 + i * 11 + seed) % 18);
        dot(c, x - ux * d + px * (i - 1) * 4, y - uy * d + py * (i - 1) * 4, '#bfe6ff', 1);
      }
      return;
    }
    case 'zap': {
      // Rayo: línea quebrada amarilla con núcleo blanco que parpadea y un resplandor suave
      groundShadow(c, x, y + 9, 3);
      c.globalAlpha = 0.25;
      ell(c, x, y, 1, 0, 6, 6, '#ffe040');
      c.globalAlpha = 1;
      const seg = 6;
      const pts: [number, number][] = [[x, y]];
      for (let i = 1; i <= seg; i++) {
        const d = i * 6;
        const j = (Math.sin(i * 12.9 + seed * 0.31 + t * 40) * 4.6) | 0;
        pts.push([x - ux * d + px * j, y - uy * d + py * j]);
      }
      for (const [col, size] of [['#ffe040', 3], ['#ffffff', 1]] as [string, number][]) {
        for (let i = 1; i < pts.length; i++) {
          const [ax, ay] = pts[i - 1];
          const [bx, by] = pts[i];
          const n = Math.max(Math.abs(bx - ax), Math.abs(by - ay), 1);
          for (let k = 0; k <= n; k++) {
            const qx = Math.round(ax + ((bx - ax) * k) / n);
            const qy = Math.round(ay + ((by - ay) * k) / n);
            dot(c, size === 3 ? qx - 1 : qx, size === 3 ? qy - 1 : qy, col, size);
          }
        }
      }
      return;
    }
    case 'rock': {
      // Piedra gris que rueda hacia delante: las motas recorren su cara visible en la dirección del avance,
      // desaparecen por detrás y vuelven a salir por el otro lado, como en una bola que rueda
      c.globalAlpha = 0.3;
      dot(c, x - 6, y + 6, '#000', 12, 3);
      c.globalAlpha = 1;
      const R = 8;
      for (let yy = -R + 1; yy <= R - 1; yy++) {
        const w = Math.floor(Math.sqrt(R * R - yy * yy) * (1 + 0.08 * Math.sin(yy * 1.3 + 1.7)));
        dot(c, x - w, y + yy, yy < -2 ? '#b9bcc4' : yy > 3 ? '#6c6f78' : '#8f929b', w * 2, 1);
      }
      dot(c, x - 4, y - 5, '#d6d8de', 3, 2);
      const spots: [number, number][] = [[-3.5, 0], [2.5, 1.3], [-0.5, 2.6], [4.5, 3.9], [-5, 5.1], [0.5, 6.0]];
      for (const [v, ph] of spots) {
        const ang = rot + ph;
        const face = Math.cos(ang);
        if (face <= 0.05) continue; // está en la cara de atrás
        const along = Math.sin(ang) * Math.sqrt(R * R - v * v) * 0.85;
        const sz = face > 0.5 ? 2 : 1;
        dot(c, x + ux * along + px * v - sz / 2, y + uy * along + py * v - sz / 2, '#43464e', sz);
      }
      for (let i = 0; i < 3; i++) {
        const d = 10 + ((t * 30 + i * 7) % 10);
        c.globalAlpha = 0.6 - d * 0.03;
        dot(c, x - ux * d + px * (i - 1) * 4, y - uy * d + 4 + py * (i - 1) * 4, '#c9ccd4', 2);
      }
      c.globalAlpha = 1;
      return;
    }    case 'flame': {
      // Llama: cabeza redonda, tres capas de color, cola que ondula y chispas; flota sobre su sombra
      groundShadow(c, x, y + 8, 3);
      const fy0 = y - 3;
      // Vibra igual que la gota de agua: el cuerpo se hincha y se aplasta y se mueve un poco de lado
      const vib = Math.sin(t * 32 + seed);
      const vib2 = Math.sin(t * 22 + seed * 1.7);
      const layers: [string, number, number][] = [['#c9260f', 1, 1], ['#ff7a1f', 0.74, 0.8], ['#ffd34d', 0.46, 0.55]];
      for (const [col, k, len] of layers) {
        c.fillStyle = col;
        const tail = 10.5 * len;
        for (let d = 0; d <= tail; d += 1.5) {
          const f = d / tail;
          const r = Math.max(0.6, 4.3 * k * Math.sqrt(1 - f * f * 0.92) * (1 - f * 0.3) * (1 + vib * 0.14 * (1 - f)));
          const wob = Math.sin(d * 0.7 - t * 30 + seed * 0.1) * f * 2.2;
          const qx = x - ux * d + px * (wob + vib2 * 0.9 * (1 - f));
          const qy = fy0 - uy * d + py * (wob + vib2 * 0.9 * (1 - f)) - f * 3;
          c.fillRect(Math.round(qx - r), Math.round(qy - r), Math.max(1, Math.round(r * 2)), Math.max(1, Math.round(r * 2)));
        }
      }
      dot(c, x - 1, fy0 - 1, '#fff6c8', 2);
      for (let i = 0; i < 2; i++) {
        const dd = 9 + ((t * 40 + i * 9 + seed) % 11);
        dot(c, x - ux * dd + px * (i ? 2 : -2), fy0 - uy * dd - dd * 0.25, '#ff9a3c', 1);
      }
      return;
    }
    case 'leaf': {
      // Hoja afilada que gira sobre sí misma, con hojitas que se sueltan por detrás
      groundShadow(c, x, y + 8, 3);
      const spin = Math.abs(Math.cos(rot * 0.7));
      const w = 2.4 + spin * 1.8;
      for (let i = 1; i <= 3; i++) {
        const d = i * 6;
        const sw = Math.sin(t * 9 + i * 2) * 2.2;
        c.globalAlpha = 0.85 - i * 0.2;
        dot(c, x - ux * d + px * sw - 1, y - 2 - uy * d + py * sw - 1, i % 2 ? '#7be0a0' : '#2f9e5a', 2);
      }
      c.globalAlpha = 1;
      gem(c, x, y - 2, ux, uy, 9, 6, w + 1, '#1f7a43');
      gem(c, x, y - 2, ux, uy, 8, 5, w, '#4fd07f');
      for (let d = -4; d <= 7; d++) dot(c, x + ux * d, y - 2 + uy * d, '#d6ffe0', 1);
      return;
    }
    case 'wind': {
      // Ráfaga: tres estelas curvas casi transparentes con un remolino pequeño en la cabeza
      groundShadow(c, x, y + 9, 3);
      for (let k = -1; k <= 1; k++) {
        for (let d = 0; d <= 18; d++) {
          const f = d / 18;
          const curve = k * (3 - f * 1.5) + Math.sin(d * 0.45 - t * 25 + k * 2) * 1.5 * f;
          c.globalAlpha = (1 - f) * (k === 0 ? 0.95 : 0.7);
          dot(c, x - ux * d + px * curve, y - 2 - uy * d + py * curve, k === 0 ? '#ffffff' : '#bfe0ff', d < 6 ? 2 : 1);
        }
      }
      c.globalAlpha = 1;
      ell(c, x, y - 2, ux, uy, 4, 3, '#cfe8ff');
      ell(c, x + ux, y - 2 + uy, ux, uy, 2.5, 1.8, '#ffffff');
      const a = t * 18;
      dot(c, x + Math.cos(a) * 3.5 - 1, y - 2 + Math.sin(a) * 3.5 - 1, '#9ccdf5', 2);
      return;
    }
    case 'shard': {
      // Carámbano: cristal alargado en tres tonos con brillos que titilan por detrás
      groundShadow(c, x, y + 8, 3);
      gem(c, x, y - 2, ux, uy, 10, 4, 3.6, '#2f8ad0');
      gem(c, x, y - 2, ux, uy, 9, 3.2, 2.7, '#7fd0f5');
      gem(c, x + ux, y - 2 + uy, ux, uy, 7, 2, 1.5, '#e4f8ff');
      for (let i = 0; i < 3; i++) {
        if (Math.floor(t * 18 + i * 2) % 2) continue;
        const d = 7 + i * 4;
        dot(c, x - ux * d + px * (i - 1) * 3, y - 2 - uy * d + py * (i - 1) * 3, '#d8f4ff', 1);
      }
      return;
    }
    case 'orb': {
      // Orbe sombrío: núcleo oscuro con halo violeta que late, humo que se arrastra y dos chispas que orbitan
      groundShadow(c, x, y + 9, 4);
      const pulse = 1 + 0.12 * Math.sin(t * 14);
      for (let d = 5; d <= 18; d += 3) {
        const r = 3.4 * (1 - d / 22);
        c.globalAlpha = 0.4 * (1 - d / 22);
        ell(c, x - ux * d + Math.sin(t * 8 + d) * 1.5 * px, y - 2 - uy * d + Math.sin(t * 8 + d) * 1.5 * py, 1, 0, r, r, '#6a2fc0');
      }
      c.globalAlpha = 0.35;
      ell(c, x, y - 2, 1, 0, 7 * pulse, 7 * pulse, '#a06af0');
      c.globalAlpha = 1;
      ell(c, x, y - 2, 1, 0, 4.6, 4.6, '#2a1048');
      ell(c, x, y - 2, 1, 0, 3.6, 3.6, '#5b2aa8');
      ell(c, x + 0.5, y - 2.5, 1, 0, 1.8, 1.8, '#7a3fd0');
      dot(c, x - 2, y - 4, '#e0c8ff', 2, 1);
      for (let i = 0; i < 2; i++) {
        const a = t * 9 + i * Math.PI;
        dot(c, x + Math.cos(a) * 7, y - 2 + Math.sin(a) * 7, '#c9a0ff', 1);
      }
      return;
    }
    case 'glint': {
      // Destello: estrella de seis puntas que gira, con halo suave y chispas que titilan por detrás
      groundShadow(c, x, y + 9, 3);
      c.globalAlpha = 0.2 + 0.08 * Math.sin(t * 16);
      ell(c, x, y - 2, 1, 0, 8, 8, '#ffffff');
      c.globalAlpha = 1;
      const a0 = rot * 0.5;
      for (let dir = 0; dir < 6; dir++) {
        const ang = a0 + (dir * Math.PI) / 3;
        for (let k = 0; k <= 7; k++) {
          dot(c, x + Math.cos(ang) * k - (k < 3 ? 1 : 0), y - 2 + Math.sin(ang) * k - (k < 3 ? 1 : 0), k < 3 ? '#ffffff' : k < 6 ? '#ffe680' : '#ffd23f', k < 3 ? 2 : 1);
        }
      }
      ell(c, x, y - 2, 1, 0, 2.4, 2.4, '#ffffff');
      for (let i = 0; i < 3; i++) {
        if (Math.floor(t * 14 + i) % 2) continue;
        const d = 8 + i * 4;
        dot(c, x - ux * d + px * (i - 1) * 3, y - 2 - uy * d + py * (i - 1) * 3, '#fff6c8', 1);
      }
      return;
    }
    case 'screw': {
      // Tornillo: vástago roscado que gira, punta clara y cabeza hexagonal con ranura
      groundShadow(c, x, y + 8, 3);
      const spin = Math.floor(rot * 3);
      for (let d = -6; d <= 6; d++) {
        const col = (((d + spin) % 4) + 4) % 4 < 2 ? '#8d97ad' : '#d0d8e8';
        c.fillStyle = col;
        c.fillRect(Math.round(x + ux * d), Math.round(y - 2 + uy * d), 3, 3);
      }
      dot(c, x + ux * 7, y - 2 + uy * 7, '#f4f7fc', 3);
      ell(c, x - ux * 7, y - 2 - uy * 7, ux, uy, 2.2, 4.4, '#aab4c8');
      ell(c, x - ux * 7, y - 2 - uy * 7, ux, uy, 1.5, 3.5, '#e6ecf6');
      dot(c, x - ux * 7 - 1, y - 2 - uy * 7, '#6a7488', 2, 1);
      return;
    }
    default: {
      groundShadow(c, x, y + 8, 3);
      c.fillStyle = color;
      c.fillRect(x - 1, y - 2, 3, 5);
      c.fillRect(x - 2, y - 1, 5, 3);
      c.fillStyle = '#ffffff';
      c.fillRect(x, y - 1, 1, 3);
    }
  }
}

/**
 * Rayo que va desde el Gotchi hasta el objetivo (no es un proyectil: golpea al instante).
 * k: 0 al nacer, 1 al apagarse (se desvanece). El destello del impacto se dibuja en el extremo.
 */
export function drawBeam(c: Ctx, x1: number, y1: number, x2: number, y2: number, t: number, seed: number, k: number) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy) || 1;
  const ux = dx / len;
  const uy = dy / len;
  const px = -uy;
  const py = ux;
  const n = Math.max(2, Math.round(len / 6));
  const pts: [number, number][] = [[x1, y1]];
  for (let i = 1; i < n; i++) {
    const d = (len * i) / n;
    const j = (Math.sin(i * 12.9 + seed * 0.31 + t * 40) * 4.6) | 0;
    pts.push([x1 + ux * d + px * j, y1 + uy * d + py * j]);
  }
  pts.push([x2, y2]);
  c.globalAlpha = 0.22 * (1 - k);
  for (const [qx, qy] of pts) ell(c, qx, qy, 1, 0, 5, 5, '#ffe040');
  c.globalAlpha = 1 - k * 0.7;
  for (const [col, size] of [['#ffe040', 3], ['#ffffff', 1]] as [string, number][]) {
    for (let i = 1; i < pts.length; i++) {
      const [ax, ay] = pts[i - 1];
      const [bx, by] = pts[i];
      const m = Math.max(Math.abs(bx - ax), Math.abs(by - ay), 1);
      for (let q = 0; q <= m; q++) {
        const qx = Math.round(ax + ((bx - ax) * q) / m);
        const qy = Math.round(ay + ((by - ay) * q) / m);
        dot(c, size === 3 ? qx - 1 : qx, size === 3 ? qy - 1 : qy, col, size);
      }
    }
  }
  // chispazo en el punto de impacto
  c.globalAlpha = 1 - k;
  ell(c, x2, y2, 1, 0, 4, 4, '#fff6a0');
  ell(c, x2, y2, 1, 0, 2, 2, '#ffffff');
  for (let i = 0; i < 4; i++) {
    const a = seed + i * 1.7 + t * 20;
    dot(c, x2 + Math.cos(a) * (5 + k * 5), y2 + Math.sin(a) * (5 + k * 5), '#ffe040', 1);
  }
  c.globalAlpha = 1;
}