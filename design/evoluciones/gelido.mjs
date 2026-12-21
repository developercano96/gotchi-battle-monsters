import { grid, put, ellipse, poly, rect, line, stroke, outline, trimG, shot } from './lib.mjs';

const MAP = {
  O: '#1b1b27', f: '#c4e8fd', F: '#e4fbff', g: '#9ecef3', G: '#80b0d6', h: '#5f8cb4', H: '#41678e', w: '#fbfefd', W: '#ffffff',
  u: '#1f2dfb', U: '#0a1090', b: '#86b4da', a: '#a9cfec', B: '#5f8cb4', i: '#84dffb', I: '#3fa6dc', J: '#d4f6ff',
  p: '#fdb3d1', P: '#d992ae', c: '#dca869', C: '#a8793f', k: '#10121a', q: '#2a121a', r: '#ff5a4a', e: '#7fe8ff',
};

function yeti(form) {
  const k = form === 1 ? 0.62 : form === 2 ? 0.86 : 1.0;
  const g = grid(Math.round(150 * k) + 44, Math.round(150 * k) + 44);
  const ox = 22 + 20 * k, oy = 22 + 22 * k;
  const X = (x) => ox + x * k, Y = (y) => oy + y * k;
  const E = (x, y, rx, ry, c) => ellipse(g, X(x), Y(y), rx * k, ry * k, c);
  const P = (pts, c) => poly(g, pts.map(([x, y]) => [X(x), Y(y)]), c);
  const R = (x0, y0, x1, y1, c) => rect(g, Math.round(X(x0)), Math.round(Y(y0)), Math.round(X(x1)), Math.round(Y(y1)), c);
  const L = (x0, y0, x1, y1, c, t = 1) => line(g, Math.round(X(x0)), Math.round(Y(y0)), Math.round(X(x1)), Math.round(Y(y1)), c, Math.max(1, Math.round(t * k)));
  const S = (fn, r0, r1, c, st = 40) => stroke(g, (t) => { const [x, y] = fn(t); return [X(x), Y(y)]; }, r0 * k, r1 * k, c, st);
  const cx = 60;
  const body = form === 3 ? 'g' : form === 2 ? 'a' : 'f', bodyHi = form === 3 ? 'f' : form === 2 ? 'f' : 'F';
  const rx = form === 1 ? 19 : form === 2 ? 23 : 25;
  // cristales de hielo en la espalda/hombros (detrás)
  if (form >= 2) for (const s of [-1, 1]) {
    for (const [dx, dy, l] of form === 3 ? [[24, 62, 30], [31, 70, 24], [18, 56, 26]] : [[22, 64, 20], [28, 72, 15]]) {
      P([[cx + s * (dx - 4), dy + 5], [cx + s * (dx + 4), dy + 5], [cx + s * (dx + 5), dy - l]], 'i'); P([[cx + s * dx, dy + 5], [cx + s * (dx + 4), dy + 5], [cx + s * (dx + 5), dy - l]], 'I');
    }
  }
  // piernas y pies
  for (const s of [-1, 1]) {
    S((t) => [cx + s * 12, 98 + 16 * t], form === 1 ? 8 : 9.6, 8.4, body, 30); E(cx + s * 13, 117, 11, 5, 'G'); E(cx + s * 13, 115.5, 9, 2.6, 'g');
    if (form === 3) for (const d of [-5, 0, 5]) P([[cx + s * 13 + d - 1.4, 118], [cx + s * 13 + d + 1.4, 118], [cx + s * 13 + d, 124]], 'W');
  }
  // torso con pelaje, pecho claro y mechones
  E(cx, 82, rx, 29, body); E(cx - 8, 70, rx * 0.4, 14, bodyHi); E(cx, 88, rx * 0.62, 21, bodyHi); E(cx, 92, rx * 0.46, 15, form === 3 ? 'W' : 'F');
  for (let i = 0; i < 6; i++) { const y = 70 + i * 8; P([[cx - rx + 2, y], [cx - rx - 4, y + 5], [cx - rx + 3, y + 8]], body); P([[cx + rx - 2, y], [cx + rx + 4, y + 5], [cx + rx - 3, y + 8]], body); }
  for (let y = 78; y <= 104; y += 6) L(cx - 8, y, cx - 2, y + 2, 'g', 1), L(cx + 2, y + 2, cx + 8, y, 'g', 1);
  // brazos
  for (const s of [-1, 1]) {
    if (form === 3) {
      // guardia de boxeo: codos hacia fuera, antebrazos subiendo y guantes junto a la cara
      S((t) => [cx + s * (rx - 2 + 10 * t), 64 + 24 * t], 8, 7.2, body); S((t) => [cx + s * (rx + 8 - 6 * t), 88 - 26 * t], 7.6, 7, body);
      E(cx + s * (rx + 1), 66, 6, 4, 'W');                                        // puño de la camiseta del guante
      E(cx + s * (rx - 2), 56, 12, 11.4, 'U'); E(cx + s * (rx - 2), 55, 10.6, 10, 'u'); E(cx + s * (rx - 5), 51, 5, 4, 'i');
      E(cx + s * (rx + 4), 60, 4, 6, 'U');
      // pinchos de hielo en los nudillos del guante
      for (const [dx, dy, ex, ey] of [[-2, -10, 0, -24], [4, -8, 9, -21], [-8, -7, -8, -19], [8, -2, 18, -9], [9, 4, 19, 4]]) {
        const bx = cx + s * (rx + dx * 0.9), by = 56 + dy;
        P([[bx - 2.4, by + 2], [bx + 2.4, by + 2], [cx + s * (rx + ex), 56 + ey]], 'i'); P([[bx, by + 2], [bx + 2.4, by + 2], [cx + s * (rx + ex), 56 + ey]], 'I');
      }
    } else {
      S((t) => [cx + s * (rx - 3 + 6 * t), 66 + 30 * t], form === 1 ? 6.4 : 7.6, form === 1 ? 5.8 : 7, body); E(cx + s * (rx + 3), 98, form === 1 ? 6.4 : 7.8, form === 1 ? 5.8 : 7, 'F');
      if (form === 2) for (const d of [-3.4, 0, 3.4]) P([[cx + s * (rx + 3 + d) - 1.2, 102], [cx + s * (rx + 3 + d) + 1.2, 102], [cx + s * (rx + 3 + d), 109]], 'i');
    }
  }
  // pantalón de boxeo (3ª)
  if (form === 3) { P([[cx - rx * 0.8, 99], [cx + rx * 0.8, 99], [cx + rx * 0.95, 114], [cx - rx * 0.95, 114]], 'u'); R(cx - rx * 0.8, 99, cx + rx * 0.8, 102, 'W'); L(cx, 102, cx, 114, 'U', 2); }
  // helado en la mano derecha (formas 1 y 2)
  if (false) {
    const hx = cx + rx + 3, hy = form === 1 ? 98 : 99;
    P([[hx - 5, hy + 2], [hx + 5, hy + 2], [hx + 1, hy + 18]], 'c'); L(hx - 3, hy + 4, hx + 1, hy + 15, 'C', 1);
    E(hx, hy - 3, 7.2, 6.6, 'p'); E(hx - 2, hy - 5, 3.6, 2.6, 'W'); E(hx + 2, hy, 5, 3, 'P');
  }
  // cuernos de hielo y capucha
  const horn = form === 3 ? 34 : form === 2 ? 26 : 22;
  for (const s of [-1, 1]) {
    P([[cx + s * 15, 30], [cx + s * 25, 30 - horn], [cx + s * 6, 25]], 'i'); P([[cx + s * 15, 30], [cx + s * 25, 30 - horn], [cx + s * 19, 29]], 'I');
    if (form === 3) P([[cx + s * 9, 25], [cx + s * 10, 5], [cx + s * 3, 23]], 'i');
  }
  E(cx, 42, 22, 20, 'U'); E(cx, 43, 20, 18, 'u'); E(cx, 45, 17.4, 16, 'w');
  E(cx, 46, 13.6, 12.6, 'b'); E(cx - 4, 40, 8, 4.6, 'a'); E(cx, 53, 9, 4.4, 'a');
  // ojos
  for (const s of [-1, 1]) {
    if (form === 1) { R(cx + s * 6 - 2, 44, cx + s * 6 + 1, 48, 'W'); R(cx + s * 6 - 1 + (s > 0 ? 0 : 0), 45, cx + s * 6, 47, 'k'); }
    else { P([[cx + s * 2, 43], [cx + s * 11, 40], [cx + s * 10, 48], [cx + s * 4, 48]], form === 3 ? 'e' : 'W'); R(cx + s * 7 - 1, 43, cx + s * 7, 47, 'k'); }
    if (form >= 2) L(cx + s * 13, 38, cx + s * 2, 43.4, 'H', 3);
  }
  // nariz y boca
  E(cx, 51, 3, 2.2, 'B');
  if (form === 1) { L(cx - 4, 55, cx + 4, 55, 'H', 1); }
  else if (form === 2) { P([[cx - 7, 55], [cx + 7, 55], [cx + 5, 60], [cx - 5, 60]], 'q'); for (const x of [-4, 4]) P([[cx + x - 1.3, 55], [cx + x + 1.3, 55], [cx + x, 60]], 'W'); }
  else {
    P([[cx - 9, 54], [cx + 9, 54], [cx + 7, 65], [cx - 7, 65]], 'q'); E(cx, 63, 5, 2, 'r');
    for (const x of [-7, -3, 1, 5]) P([[cx + x - 1.5, 54], [cx + x + 1.5, 54], [cx + x + 0.5, 60]], 'W');
    for (const x of [-5, -1, 3]) P([[cx + x - 1.4, 65], [cx + x + 1.4, 65], [cx + x, 60]], 'W');
  }
  // bufanda de hielo/pelaje en el cuello
  E(cx, 62, 15, 5, 'F');
  outline(g, 'O');
  return trimG(g, MAP);
}

/** 3ª de perfil: yeti boxeador en guardia mirando a la derecha, con los guantes con pinchos bien a la vista */
function boxerSide() {
  const k = 0.72;
  const g = grid(Math.round(180 * k) + 40, Math.round(170 * k) + 40);
  const ox = 22, oy = 22 + 14 * k;
  const X = (x) => ox + x * k, Y = (y) => oy + y * k;
  const E = (x, y, rx, ry, c) => ellipse(g, X(x), Y(y), rx * k, ry * k, c);
  const P = (pts, c) => poly(g, pts.map(([x, y]) => [X(x), Y(y)]), c);
  const L = (x0, y0, x1, y1, c, t = 1) => line(g, Math.round(X(x0)), Math.round(Y(y0)), Math.round(X(x1)), Math.round(Y(y1)), c, Math.max(1, Math.round(t * k)));
  const S = (fn, r0, r1, c, st = 40) => stroke(g, (t) => { const [x, y] = fn(t); return [X(x), Y(y)]; }, r0 * k, r1 * k, c, st);
  const spikes = (cx, cy, list, base = 3) => { for (const [ex, ey] of list) { const a = Math.atan2(ey - cy, ex - cx), nx = -Math.sin(a) * base, ny = Math.cos(a) * base; P([[cx + nx, cy + ny], [cx - nx, cy - ny], [ex, ey]], 'i'); P([[cx, cy], [cx - nx, cy - ny], [ex, ey]], 'I'); } };
  // cristales de hielo en la espalda
  for (const [x, y, l] of [[56, 50, 22], [52, 60, 26], [50, 70, 22], [49, 80, 18]]) { P([[x - 2, y + 9], [x + 12, y + 3], [x - 8, y - l]], 'i'); P([[x + 4, y + 6], [x + 12, y + 3], [x - 8, y - l]], 'I'); }
  // piernas largas y estilizadas, ambas apoyadas en el mismo suelo
  S((t) => [58 - 12 * t, 112 + 32 * t], 7, 5, 'g'); E(48, 148, 11, 3.8, 'G'); E(52, 147, 6, 2.4, 'b');
  S((t) => [82 + 14 * t, 112 + 32 * t], 7.4, 5.2, 'f'); E(104, 148, 11, 3.8, 'G'); E(108, 147, 6, 2.4, 'b');
  for (const d of [8, 12]) P([[104 + d - 1, 150], [104 + d + 1, 150], [104 + d + 1.4, 154]], 'W');
  // torso inclinado con pelaje
  E(68, 78, 22, 32, 'g'); E(76, 82, 14, 24, 'f'); E(80, 86, 9, 15, 'F');
  for (let i = 0; i < 5; i++) { const y = 58 + i * 9; P([[48, y], [40, y + 4], [50, y + 8]], 'g'); }
  for (let y = 78; y <= 100; y += 6) L(74, y, 82, y + 1, 'G', 1);
  // pantalón de boxeo
  P([[48, 100], [92, 100], [96, 122], [50, 122]], 'u'); P([[48, 100], [92, 100], [92, 104], [48, 104]], 'W'); L(70, 104, 72, 122, 'U', 2);
  // cabeza con capucha, cara bien visible
  P([[80, 28], [72, 2], [92, 26]], 'i'); P([[80, 28], [72, 2], [84, 27]], 'I'); P([[90, 22], [96, 0], [102, 22]], 'i'); P([[96, 22], [96, 0], [102, 22]], 'I');
  E(92, 44, 23, 21, 'U'); E(93, 44, 21, 19, 'u'); E(96, 46, 17, 16, 'w'); E(100, 48, 14, 14, 'b'); E(98, 41, 8, 4, 'a');
  E(112, 53, 4.4, 3.6, 'B');
  P([[100, 60], [113, 60], [111, 67], [101, 67]], 'q'); for (const x of [102, 106, 110]) P([[x - 1.2, 60], [x + 1.2, 60], [x, 64.4]], 'W');
  P([[102, 42], [111, 40], [111, 49], [103, 49]], 'e'); L(108, 41, 108, 48, 'k', 1); L(98, 36, 113, 43, 'H', 3);
  // brazo trasero: guante pegado al pecho, bajo la barbilla
  S((t) => [64 + 6 * t, 70 + 14 * t], 7, 6.4, 'f'); E(80, 86, 10, 9, 'U'); E(80, 85, 8.6, 7.6, 'u'); E(77, 82, 4, 3, 'i');
  spikes(86, 82, [[96, 74], [98, 84], [94, 92]], 2.4);
  // brazo delantero: guante adelantado a la altura del pecho, sin tapar la cara
  S((t) => [72 + 20 * t, 66 + 12 * t], 7.4, 6.8, 'f'); S((t) => [92 + 22 * t, 78 - 6 * t], 6.8, 6.4, 'f');
  E(122, 70, 12.4, 10.6, 'U'); E(122, 69, 11, 9.2, 'u'); E(118, 65, 5, 3.6, 'i'); E(128, 74, 5, 4.4, 'U');
  spikes(130, 70, [[152, 60], [154, 72], [150, 82], [142, 54]], 3.4);
  outline(g, 'O');
  return trimG(g, MAP);
}
function boxerSideOld() {
  const k = 0.95;
  const g = grid(Math.round(190 * k) + 40, Math.round(160 * k) + 40);
  const ox = 24, oy = 24 + 26 * k;
  const X = (x) => ox + x * k, Y = (y) => oy + y * k;
  const E = (x, y, rx, ry, c) => ellipse(g, X(x), Y(y), rx * k, ry * k, c);
  const P = (pts, c) => poly(g, pts.map(([x, y]) => [X(x), Y(y)]), c);
  const R = (x0, y0, x1, y1, c) => rect(g, Math.round(X(x0)), Math.round(Y(y0)), Math.round(X(x1)), Math.round(Y(y1)), c);
  const L = (x0, y0, x1, y1, c, t = 1) => line(g, Math.round(X(x0)), Math.round(Y(y0)), Math.round(X(x1)), Math.round(Y(y1)), c, Math.max(1, Math.round(t * k)));
  const S = (fn, r0, r1, c, st = 40) => stroke(g, (t) => { const [x, y] = fn(t); return [X(x), Y(y)]; }, r0 * k, r1 * k, c, st);
  const spikes = (cx, cy, list, base = 3) => { for (const [ex, ey] of list) { const a = Math.atan2(ey - cy, ex - cx), nx = -Math.sin(a) * base, ny = Math.cos(a) * base; P([[cx + nx, cy + ny], [cx - nx, cy - ny], [ex, ey]], 'i'); P([[cx, cy], [cx - nx, cy - ny], [ex, ey]], 'I'); } };
  // cristales de hielo en la espalda
  for (const [x, y, l] of [[44, 58, 26], [56, 52, 30], [68, 50, 26], [34, 68, 22]]) { P([[x - 4, y + 6], [x + 4, y + 6], [x - 8, y - l]], 'i'); P([[x, y + 6], [x + 4, y + 6], [x - 8, y - l]], 'I'); }
  // pierna lejana
  S((t) => [66 - 6 * t, 106 + 26 * t], 10, 9, 'g'); E(58, 136, 13, 5, 'G');
  // brazo lejano con guante (detrás)
  S((t) => [76 + 6 * t, 64 + 22 * t], 8, 7, 'g'); S((t) => [82 + 24 * t, 86 - 30 * t], 7.4, 6.8, 'g');
  E(110, 52, 10, 9.4, 'U'); E(110, 51.4, 8.6, 8, 'u'); E(107, 48, 4, 3, 'i');
  spikes(118, 50, [[134, 42], [136, 52], [132, 60]], 2.6);
  // torso inclinado hacia delante, con mechones de pelo
  E(66, 80, 27, 36, 'g'); E(76, 86, 17, 26, 'f'); E(80, 90, 12, 18, 'F');
  for (let i = 0; i < 6; i++) { const y = 56 + i * 9; P([[40, y], [32, y + 5], [42, y + 9]], 'g'); }
  for (let y = 80; y <= 108; y += 7) L(74, y, 84, y + 1, 'G', 1);
  // pantalón de boxeo
  P([[42, 106], [92, 106], [96, 124], [44, 124]], 'u'); R(42, 105, 92, 109, 'W'); L(70, 109, 72, 124, 'U', 2); E(94, 118, 3, 8, 'u');
  // pierna cercana adelantada
  S((t) => [82 + 16 * t, 118 + 14 * t], 11, 10, 'f'); E(110, 138, 15, 5.4, 'G'); for (const d of [4, 9, 14]) P([[110 + d - 1.4, 140], [110 + d + 1.4, 140], [110 + d + 2, 146]], 'W');
  E(102, 138, 8, 2.6, 'g');
  // cabeza con capucha vista de lado
  P([[80, 32], [70, 4], [94, 28]], 'i'); P([[80, 32], [70, 4], [84, 31]], 'I'); P([[92, 24], [96, 0], [104, 24]], 'i'); P([[96, 24], [96, 0], [104, 24]], 'I');
  E(94, 46, 24, 22, 'U'); E(95, 46, 22, 20, 'u'); E(98, 48, 18, 17, 'w');
  E(106, 51, 13, 13, 'b'); E(103, 44, 7, 4, 'a');                                  // cara en perfil
  E(119, 55, 4.4, 3.8, 'B');                                                        // nariz
  P([[107, 62], [120, 62], [118, 69], [108, 69]], 'q'); for (const x of [109, 113, 117]) P([[x - 1.2, 62], [x + 1.2, 62], [x, 66.5]], 'W');
  P([[110, 44], [118, 42], [118, 50], [111, 50]], 'e'); R(115, 43, 116, 48, 'k'); L(106, 38, 120, 45, 'H', 3);
  // antebrazo y guante cercano (gigante, al frente de la cara)
  S((t) => [72 + 14 * t, 68 + 22 * t], 10, 9, 'f'); S((t) => [86 + 20 * t, 90 - 30 * t], 9.4, 8.6, 'f');
  E(100, 74, 7, 6, 'W');
  E(122, 56, 17, 15, 'U'); E(122, 55, 15.4, 13.4, 'u'); E(116, 49, 7, 5, 'i'); E(130, 60, 7, 6, 'U');
  spikes(136, 50, [[162, 38], [166, 54], [160, 68], [150, 28]], 4);
  outline(g, 'O');
  return trimG(g, MAP);
}

shot([
  { label: '1ª forma', sub: 'yeti más esbelto, de tono muy claro', sprite: yeti(1) },
  { label: '2ª forma', sub: 'más grande, cristales en los hombros y garras de hielo', sprite: yeti(2) },
  { label: '3ª forma', sub: 'yeti boxeador en guardia, guantes con pinchos de hielo', sprite: boxerSide() },
], 'gelido-formas', 4, 'Gélido · línea evolutiva', 1500, 800);
