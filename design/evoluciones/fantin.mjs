import { grid, put, ellipse, poly, rect, line, stroke, outline, trimG, shot } from './lib.mjs';

const MAP = {
  O: '#10132b', k: '#0a0820', w: '#ffffff', C: '#c9f6ff', c: '#7fe8ff', b: '#2f8cff', B: '#1d4fd8', N: '#12267a',
  v: '#c9b6ff', x: '#8cc8ff', y: '#b5deff', Q: '#a6cdf6', R: '#cfe6ff', V: '#9a80ee', d: '#3a2a7a', D: '#1c1550', L: '#e6f6ff', l: '#bcdcfa', m: '#8fb4ee', p: '#f0e4ff',
};

function build(form) {
  const k = form === 1 ? 0.72 : form === 2 ? 0.8 : 0.86;
  const g = grid(Math.round(150 * k) + 40, Math.round(170 * k) + 40);
  const ox = 20 + 14 * k, oy = 20 + 30 * k;
  const X = (x) => ox + x * k, Y = (y) => oy + y * k;
  const E = (x, y, rx, ry, c) => ellipse(g, X(x), Y(y), rx * k, ry * k, c);
  const P = (pts, c) => poly(g, pts.map(([x, y]) => [X(x), Y(y)]), c);
  const L = (x0, y0, x1, y1, c, t = 1) => line(g, Math.round(X(x0)), Math.round(Y(y0)), Math.round(X(x1)), Math.round(Y(y1)), c, Math.max(1, Math.round(t * k)));
  const S = (fn, r0, r1, c, st = 40) => stroke(g, (t) => { const [x, y] = fn(t); return [X(x), Y(y)]; }, r0 * k, r1 * k, c, st);
  /** lengua de fuego: base (x,y), altura h, ancho w, inclinación lean; capas exterior / media / núcleo */
  const flame = (x, y, h, w, lean = 0, cols = ['B', 'b', 'c', 'C']) => {
    cols.forEach((c, i) => {
      // llama redondeada: barriga ancha, curva en S y punta suave (no un pincho)
      const f = 1 - i * 0.2, hh = h * 0.8 * (1 - i * 0.14), ww = w * 1.55 * f, l = lean * 0.8;
      P([[x - ww, y], [x - ww * 1.12, y - hh * 0.28], [x - ww * 0.95, y - hh * 0.55], [x - ww * 0.45 + l * 0.4, y - hh * 0.8], [x + l * 0.7 - ww * 0.12, y - hh * 0.95], [x + l, y - hh], [x + l * 0.9 + ww * 0.3, y - hh * 0.86],
        [x + ww * 0.3 + l * 0.35, y - hh * 0.66], [x + ww * 0.85, y - hh * 0.5], [x + ww * 1.1, y - hh * 0.26], [x + ww, y]], c);
      E(x, y, ww, ww * 0.55, c);
    });
  };
  const cx = 60;

  if (form === 1) {
    // ---- bola de fuego espectral ----
    for (const [dx, h, w, lean] of [[-22, 30, 8, -5], [-11, 44, 9, -3], [0, 54, 10, 2], [11, 42, 9, 4], [22, 28, 8, 5], [-30, 18, 6, -6], [30, 16, 6, 6]]) flame(cx + dx, 66, h, w, lean);
    E(cx, 92, 34, 34, 'B'); E(cx, 92, 31.6, 31.6, 'b'); E(cx + 6, 100, 24, 22, 'x'); E(cx, 94, 24, 22, 'c'); E(cx - 8, 84, 14, 12, 'C');
    E(cx + 14, 104, 12, 9, 'y'); E(cx - 12, 80, 5, 4, 'w');
    // ojos: dos óvalos oscuros con brillo
    for (const s of [-1, 1]) { E(cx + s * 11, 92, 5.2, 7.4, 'k'); E(cx + s * 11 - 1.2, 89, 1.8, 2.4, 'C'); }
    // detalle: remolinos de llama dentro de la bola, brillo del borde y burbujas de energía
    for (const s of [-1, 1]) { S((t) => [cx + s * (25 - 3 * Math.sin(t * 3.1)), 82 + 30 * t], 1.8, 1.0, 'b', 40); S((t) => [cx + s * (19 - 2 * Math.sin(t * 3.1)), 88 + 24 * t], 1.4, 0.8, 'C', 40); }
    flame(cx - 16, 122, 16, 3.4, -3, ['b', 'c']); flame(cx + 14, 124, 14, 3, 3, ['b', 'c']); flame(cx + 1, 125, 12, 2.6, 0, ['B', 'b']);
    S((t) => [cx - 27 + 8 * t, 84 - 16 * t], 2.4, 1.4, 'C', 20);
    for (const [x, y, r] of [[cx + 20, 80, 2.6], [cx + 26, 92, 1.8], [cx - 24, 104, 2], [cx + 8, 76, 1.4]]) { E(x, y, r, r, 'y'); E(x - 0.6, y - 0.6, r * 0.4, r * 0.4, 'w'); }
    // llamitas que se desprenden
    flame(cx - 40, 108, 14, 4, -3, ['b', 'c']); flame(cx + 42, 88, 12, 4, 3, ['b', 'c']); flame(cx + 36, 124, 10, 3, 2, ['x', 'y']);
  } else if (form === 2) {
    // ---- fantasma de fuego azul: más claro, con forma de fantasma ----
    // llamas de la cabeza
    for (const [dx, h, w, lean] of [[-14, 30, 7, -4], [0, 40, 8, 1], [14, 28, 7, 4]]) flame(cx + dx, 36, h, w, lean);
    // brazos de humo/llama
    for (const s of [-1, 1]) {
      S((t) => [cx + s * (24 + 20 * t), 78 + 16 * t - 10 * Math.sin(t * 3)], 9, 5, 'Q', 30); S((t) => [cx + s * (24 + 20 * t), 76 + 16 * t - 10 * Math.sin(t * 3)], 4, 2, 'R', 30);
      flame(cx + s * 46, 96, 18, 5, s * 3, ['b', 'c', 'C']);
    }
    // cuerpo: cabeza redonda y falda ondulante
    E(cx, 62, 29, 27, 'Q');
    P([[cx - 29, 62], [cx + 29, 62], [cx + 32, 128], [cx + 22, 120], [cx + 12, 132], [cx, 120], [cx - 12, 132], [cx - 22, 120], [cx - 32, 128]], 'Q');
    E(cx - 12, 56, 12, 20, 'R');
    E(cx - 14, 46, 8, 6, 'R');

    // bordes de llama azul en el dobladillo
    for (const x of [-26, -13, 0, 13, 26]) flame(cx + x, 130, 12 + (x % 2 ? 4 : 0), 4, x * 0.05, ['b', 'c']);
    // ojos con resplandor (sin boca)
    for (const s of [-1, 1]) { E(cx + s * 11, 64, 7, 9, 'b'); E(cx + s * 11, 64, 5.6, 7.6, 'N'); E(cx + s * 11, 65, 3.4, 5, 'k'); E(cx + s * 11 - 1, 61, 1.6, 2.4, 'C'); }
    // detalle: núcleo de energía, remolinos de bruma y llamas interiores
    E(cx, 98, 10, 12, 'b'); E(cx, 98, 7.4, 9.4, 'c'); E(cx, 98, 4, 5.4, 'C'); E(cx - 1, 96, 1.6, 2, 'w');
    for (const [dy, a] of [[84, 1], [108, -1], [118, 1]]) S((t) => [cx - 22 + 44 * t, dy + a * 3 * Math.sin(t * 7)], 1.4, 1.4, 'x', 40);
    for (const s of [-1, 1]) { S((t) => [cx + s * (13 + 8 * t), 84 + 30 * t], 1.8, 1.2, 'R', 30); flame(cx + s * 19, 124, 12, 2.6, s * 2, ['b', 'c']); }
    for (const x of [-24, -8, 8, 24]) { E(cx + x, 122, 2.4, 2.4, 'b'); }
    L(cx - 22, 70, cx - 14, 76, 'x', 2); L(cx + 22, 70, cx + 14, 76, 'x', 2);
    // chispas violetas
    for (const [x, y] of [[8, 60], [112, 70], [20, 120], [100, 118]]) { E(x, y, 2, 2, 'x'); E(x, y, 1, 1, 'y'); }
  } else {
    // ---- espectro: cuerpo semidefinido, tonos oscuros ----
    // llamas azules sobre hombros y corona espectral
    for (const [dx, h, w, lean] of [[-14, 34, 6, -4], [0, 46, 7, 0], [14, 34, 6, 4], [-26, 20, 5, -5], [26, 20, 5, 5]]) flame(cx + dx, 28, h, w, lean);
    for (const s of [-1, 1]) flame(cx + s * 40, 70, 28, 8, s * 5), flame(cx + s * 32, 62, 22, 6, s * 4);
    // capa/cuerpo: hombros anchos, tronco que se deshilacha en jirones
    P([[cx - 26, 52], [cx + 26, 52], [cx + 38, 76], [cx + 22, 150], [cx + 10, 138], [cx + 4, 160], [cx - 4, 140], [cx - 14, 158], [cx - 20, 138], [cx - 30, 148], [cx - 38, 76]], 'N');
    P([[cx - 20, 58], [cx + 4, 58], [cx - 2, 150], [cx - 14, 150], [cx - 28, 78]], 'd');
    for (let y = 70; y <= 128; y += 8) L(cx - 14, y, cx + 14, y + 2, 'B', 1);   // costillas luminosas
    E(cx, 96, 5, 22, 'D');
    // desvanecimiento punteado (cuerpo semidefinido)
    for (let y = 120; y < 160; y += 3) for (let x = -34; x <= 34; x += 3) if ((x + y) % 6 === 0 && Math.abs(x) < 38 - (y - 120) * 0.4) put(g, X(cx + x), Y(y), y > 140 ? 'O' : 'B');
    // brazos largos con garras
    for (const s of [-1, 1]) {
      S((t) => [cx + s * (30 + 8 * t), 62 + 40 * t], 8, 4.6, 'N', 40); S((t) => [cx + s * (36 + 4 * t), 96 + 22 * t], 4.6, 3, 'd', 30);
      E(cx + s * 40, 120, 5, 4.6, 'd');
      for (const d of [-4, -1.4, 1.4, 4]) P([[cx + s * (40 + d) - 1.1, 122], [cx + s * (40 + d) + 1.1, 122], [cx + s * (40 + d * 1.5), 136]], 'v');
    }
    // cabeza con capucha y rostro vacío, sólo ojos
    P([[cx - 24, 56], [cx - 20, 14], [cx, 4], [cx + 20, 14], [cx + 24, 56], [cx, 46]], 'N'); E(cx, 34, 22, 26, 'N'); E(cx - 8, 20, 10, 7, 'd');
    E(cx, 38, 15, 18, 'k'); E(cx, 36, 12.4, 15, 'D');
    for (const s of [-1, 1]) {
      P([[cx + s * 3, 36], [cx + s * 13, 30], [cx + s * 13, 38], [cx + s * 5, 41]], 'c'); P([[cx + s * 5, 36], [cx + s * 12, 32], [cx + s * 12, 37], [cx + s * 6, 39]], 'C');
    }
    // detalle: núcleo espectral en el pecho, grietas y runas luminosas, pliegues de la capa, hombreras con llama
    E(cx, 92, 9, 11, 'B'); E(cx, 92, 6.6, 8.4, 'c'); E(cx, 92, 3.4, 4.6, 'C');
    for (const s of [-1, 1]) {
      L(cx + s * 4, 100, cx + s * 14, 112, 'b', 1); L(cx + s * 14, 112, cx + s * 11, 124, 'b', 1); L(cx + s * 8, 78, cx + s * 18, 70, 'b', 1);
      for (const [x, y0] of [[22, 64], [28, 84], [32, 106]]) L(cx + s * x, y0, cx + s * (x + 2), y0 + 38, 'D', 1);
      E(cx + s * 26, 56, 9, 6, 'd'); E(cx + s * 26, 55, 7.4, 4.4, 'N'); L(cx + s * 21, 54, cx + s * 31, 54, 'b', 1);
      flame(cx + s * 44, 128, 12, 3, s * 2, ['B', 'b', 'c']);
    }
    for (const [x, y] of [[-6, 128], [6, 132], [0, 142]]) L(cx + x, y, cx + x, y + 6, 'b', 1);
    // aura de chispas violeta
    for (const [x, y] of [[8, 40], [112, 50], [10, 120], [110, 130], [60, 0], [30, 150], [90, 152]]) { E(x, y, 2.4, 2.4, 'V'); E(x, y, 1.2, 1.2, 'v'); }
  }
  outline(g, 'O');
  return trimG(g, MAP);
}

shot([
  { label: '1ª forma', sub: 'bola de fuego espectral celeste y azul con violeta, sin boca', sprite: build(1) },
  { label: '2ª forma', sub: 'más forma de fantasma, tonos claros, fuego azul, sin boca', sprite: build(2) },
  { label: '3ª forma', sub: 'espectro de cuerpo semidefinido, tonos oscuros, sin boca', sprite: build(3) },
], 'fantin-formas', 4, 'Fantín · línea evolutiva', 1500, 860);
