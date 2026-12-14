// Catálogo de Gotchis. Cada uno se dibuja con formas sobre una cuadrícula de 64x64.
// Tipos: fuego, agua, planta, tierra, aire, rayo, hielo, sombra.

export const TYPES = {
  fuego: { label: 'Fuego', emoji: '🔥' },
  agua: { label: 'Agua', emoji: '💧' },
  planta: { label: 'Planta', emoji: '🌿' },
  tierra: { label: 'Tierra', emoji: '⛰️' },
  aire: { label: 'Aire', emoji: '🌪️' },
  rayo: { label: 'Rayo', emoji: '⚡' },
  hielo: { label: 'Hielo', emoji: '❄️' },
  sombra: { label: 'Sombra', emoji: '🌑' },
  luz: { label: 'Luz', emoji: '✨' },
  metal: { label: 'Metal', emoji: '⚙️' },
};

// ───────────── FUEGO ─────────────
function brasi(c) {
  const O = '#f08a24', D = '#c8501a', Y = '#fbc531', C = '#f8d89a';
  c.rect(20, 44, 23, 55, D).rect(36, 44, 39, 55, D);
  c.poly([[18, 34], [4, 22], [3, 36], [8, 44], [20, 42]], O);
  c.poly([[8, 26], [4, 22], [3, 36], [8, 40]], Y);
  c.ellipse(30, 38, 16, 9, O);
  c.ellipse(44, 31, 9, 7, O);
  c.poly([[50, 28], [60, 32], [50, 36]], O);
  c.poly([[40, 26], [43, 12], [48, 25]], O);
  c.poly([[46, 25], [53, 13], [54, 27]], O);
  c.poly([[42, 24], [43, 16], [46, 24]], D);
  c.ellipse(41, 41, 6, 5, C);
  c.ellipse(52, 35, 4, 3, C);
  c.px(49, 28, '#111').px(50, 28, '#111').px(59, 32, '#111').px(60, 32, '#111');
}

function magmon(c) {
  const B = '#4a3a38', D = '#2e2424', R = '#f08a24';
  c.rect(24, 40, 27, 52, D).rect(42, 40, 45, 52, D);
  c.poly([[18, 32], [2, 46], [24, 42]], B);
  c.ellipse(34, 36, 18, 7, B);
  c.ellipse(52, 36, 9, 5, B);
  for (const x of [26, 31, 36, 41]) c.poly([[x - 2, 30], [x, 22], [x + 2, 30]], D);
  c.rect(27, 36, 33, 37, R).rect(30, 33, 31, 40, R);
  c.rect(40, 37, 44, 38, R);
  c.rect(55, 33, 56, 34, '#ffd23f');
  c.rect(59, 38, 61, 39, '#e8431a');
}

function cenizo(c) {
  const G = '#5a5f73', DG = '#444a5c', W = '#e8e8ef', Y = '#f2e12e', Or = '#f39a1e';
  c.mirror();
  c.ellipse(12, 56, 6, 3, '#a8a8b0').ellipse(18, 54, 4, 3, '#b8b8c0');
  c.rect(24, 54, 27, 56, Or);
  c.ellipse(19, 40, 6, 13, DG);
  c.mirror(false);
  c.ellipse(32, 38, 15, 17, G);
  c.mirror();
  c.ellipse(32, 43, 9, 11, W);
  c.ellipse(32, 27, 14, 10, G);
  c.poly([[20, 20], [22, 8], [29, 19]], G);
  c.circle(25, 27, 5, Y).circle(25, 27, 1.5, '#111');
  c.poly([[30, 30], [34, 30], [32, 36]], Or);
  c.rect(24, 54, 28, 56, Or);
  c.mirror(false);
}

// ───────────── AGUA ─────────────
function burbi(c) {
  const B = '#3b82e0', L = '#6fb4f5', W = '#dfeeff';
  c.mirror();
  c.rect(18, 36, 22, 57, B).rect(25, 38, 28, 57, B);
  c.ellipse(32, 25, 15, 14, B);
  c.ellipse(29, 15, 8, 3, L);
  c.circle(10, 14, 4, W).circle(5, 26, 3, W).circle(8, 36, 2, W);
  c.ellipse(25, 27, 5, 5, '#fff').circle(26, 28, 2.5, '#1030a8').px(26, 28, '#111');
  c.mirror(false);
  c.rect(31, 34, 32, 35, '#f08aa0');
}

function coralin(c) {
  const T = '#27b5c8', L = '#8fe0e8', R = '#f06a5a';
  c.poly([[22, 26], [16, 34], [22, 44]], R);
  c.poly([[28, 44], [38, 44], [36, 54], [28, 58], [22, 52], [24, 48]], T);
  c.ellipse(31, 32, 8, 14, T);
  c.ellipse(32, 38, 4, 9, L);
  c.ellipse(35, 14, 6, 5, T);
  c.rect(38, 13, 52, 17, T);
  c.poly([[28, 10], [30, 2], [33, 9]], R);
  c.poly([[33, 9], [39, 3], [38, 10]], R);
  c.rect(37, 12, 38, 13, '#111');
}

function tidal(c) {
  const B = '#2f5fbf', L = '#cfe0fa', S = '#8fc7f5';
  c.poly([[16, 36], [3, 24], [6, 38], [3, 50], [16, 44]], B);
  c.ellipse(34, 38, 22, 11, B);
  c.ellipse(39, 43, 14, 5, L);
  c.poly([[30, 47], [24, 58], [40, 50]], '#1f45a0');
  c.rect(33, 22, 35, 29, S);
  c.circle(30, 18, 3.5, S).circle(38, 18, 3.5, S).circle(34, 14, 3.5, S);
  c.rect(49, 35, 50, 36, '#111');
}

// ───────────── PLANTA ─────────────
function hojin(c) {
  const G = '#5fc24a', P = '#c7f0a0', F = '#d4f5b0';
  c.mirror();
  c.ellipse(25, 12, 4, 11, G).ellipse(25, 13, 2, 8, '#a6e07c');
  c.ellipse(20, 56, 6, 2.5, F);
  c.mirror(false);
  c.ellipse(32, 43, 13, 14, G).ellipse(33, 47, 8, 8, P);
  c.ellipse(32, 29, 12, 10, G);
  c.mirror();
  c.rect(26, 28, 27, 29, '#111');
  c.mirror(false);
  c.rect(31, 32, 32, 32, '#f08aa0');
}

function espinoso(c) {
  const G = '#3c9a34', LG = '#b6e07c', Y = '#e6f2a8', K = '#2a7a28';
  c.rect(18, 50, 24, 56, K).rect(38, 50, 44, 56, K);
  c.ellipse(30, 42, 20, 12, G);
  c.poly([[12, 40], [14, 30], [19, 35], [22, 26], [27, 34], [31, 27], [35, 34], [39, 27], [43, 34], [47, 31], [49, 40]], Y);
  c.ellipse(46, 44, 8, 6, LG);
  c.rect(54, 43, 58, 46, '#222');
  c.rect(47, 40, 48, 41, '#111');
  c.rect(29, 17, 33, 30, '#3a9a3a').rect(24, 21, 26, 26, '#3a9a3a').rect(24, 26, 29, 27, '#3a9a3a');
  c.rect(34, 21, 36, 25, '#3a9a3a').rect(31, 25, 36, 26, '#3a9a3a');
  c.circle(31, 14, 2.5, '#f06aa8');
}

function musgol(c) {
  const S = '#5b8f3f', Dk = '#3f6a2c', T = '#d8c280';
  c.poly([[12, 50], [3, 52], [12, 56]], T);
  c.rect(14, 52, 20, 58, T).rect(38, 52, 44, 58, T);
  c.ellipse(54, 44, 6, 5, T);
  c.ellipse(30, 40, 20, 15, S);
  c.line(30, 26, 30, 54, Dk, 1).line(12, 40, 48, 40, Dk, 1);
  c.rect(21, 24, 23, 30, '#f0e8d0').rect(37, 29, 39, 33, '#f0e8d0');
  c.ellipse(22, 20, 6, 3.5, '#d8352a').rect(20, 19, 21, 20, '#fff');
  c.ellipse(38, 27, 4, 3, '#d8352a').px(37, 26, '#fff');
  c.rect(56, 42, 57, 43, '#111');
}

// ───────────── TIERRA ─────────────
function penasco(c) {
  const G = '#9a9ca3', Dk = '#7a7c84', L = '#b8bac2';
  c.poly([[10, 46], [1, 56], [14, 52]], G);
  c.rect(18, 50, 22, 56, L).rect(36, 50, 40, 56, L);
  c.ellipse(28, 38, 22, 14, G);
  for (let x = 14; x <= 42; x += 5) c.line(x, 28, x, 46, Dk, 1);
  c.line(10, 38, 48, 38, Dk, 1);
  c.ellipse(52, 46, 8, 6, L);
  c.poly([[56, 44], [63, 48], [56, 51]], L);
  c.poly([[46, 40], [49, 32], [52, 41]], G);
  c.rect(54, 44, 55, 45, '#111');
}

function cuarzi(c) {
  const Br = '#8a5d4b', Sk = '#d9b090', Cr = '#b5e6fb', Cd = '#7cc8ee';
  c.poly([[18, 30], [14, 14], [29, 25]], Cd);
  c.poly([[46, 30], [50, 14], [35, 25]], Cd);
  c.poly([[27, 26], [32, 6], [37, 26]], Cr);
  c.ellipse(32, 47, 14, 10, Br);
  c.ellipse(32, 37, 13, 10, Br);
  c.ellipse(32, 41, 8, 5, Sk);
  c.ellipse(32, 40, 5, 3.5, '#f08090');
  c.mirror();
  c.ellipse(19, 52, 5, 4, Sk).rect(15, 55, 15, 57, '#fff').rect(18, 56, 18, 57, '#fff');
  c.rect(26, 34, 27, 35, '#111');
  c.mirror(false);
}

function barrito(c) {
  const B = '#7a4a28', T = '#c8935a', P = '#d6a56a', Dk = '#5a3418';
  c.mirror();
  c.circle(22, 15, 4.5, B).circle(22, 15, 2, T);
  c.mirror(false);
  c.ellipse(32, 45, 16, 13, B);
  c.ellipse(32, 26, 12, 11, B);
  c.ellipse(32, 32, 6, 4.5, T);
  c.rect(30, 29, 34, 30, '#2a1608');
  c.mirror();
  c.rect(26, 24, 27, 25, '#111');
  c.ellipse(22, 55, 7, 3, P);
  c.ellipse(21, 44, 3, 3, Dk);
  c.mirror(false);
}

// ───────────── AIRE ─────────────
function plumeo(c) {
  const B = '#4aa8ec', Wg = '#3a8ee0', Or = '#f39a1e';
  c.mirror();
  c.rect(27, 52, 28, 56, Or).rect(24, 56, 29, 57, Or);
  c.ellipse(14, 38, 5, 9, Wg);
  c.mirror(false);
  c.ellipse(32, 35, 17, 17, B);
  c.mirror();
  c.poly([[27, 19], [24, 8], [30, 17]], B);
  c.mirror(false);
  c.poly([[30, 5], [34, 5], [32, 18]], B);
  c.ellipse(32, 42, 9, 10, '#fff');
  c.poly([[26, 48], [39, 34], [40, 40], [30, 50]], '#1b4fd8');
  c.mirror();
  c.circle(20, 35, 3.5, '#f9a8c0');
  c.rect(26, 29, 27, 30, '#111');
  c.mirror(false);
  c.poly([[30, 32], [34, 32], [32, 38]], Or);
}

function nimbo(c) {
  const W = '#f0f4ff', Sh = '#c4d4f4', Bl = '#6fa8ff';
  c.ellipse(54, 38, 6, 9, W);
  c.mirror();
  c.rect(24, 54, 26, 57, Bl);
  c.mirror(false);
  c.ellipse(32, 46, 20, 10, W);
  c.ellipse(32, 51, 16, 4, Sh);
  c.ellipse(32, 29, 10, 9, W);
  c.poly([[23, 24], [23, 11], [31, 21]], W);
  c.poly([[41, 24], [41, 11], [33, 21]], W);
  c.line(13, 31, 51, 31, '#a8c8f8', 1);
  c.poly([[25, 37], [40, 37], [38, 41], [30, 43]], '#1f48d8');
  c.rect(27, 28, 28, 29, '#111').rect(36, 28, 37, 29, '#111');
  c.rect(31, 33, 33, 33, '#f08aa0');
}

function zefi(c) {
  const P = '#7a52b8', L = '#c9b6ec', Wg = '#9fd8f5';
  c.mirror();
  c.ellipse(12, 34, 11, 2.5, Wg).ellipse(12, 40, 11, 2.5, Wg);
  c.rect(28, 52, 30, 56, P);
  c.mirror(false);
  c.ellipse(32, 43, 8, 11, P).ellipse(32, 46, 5, 7, L);
  c.ellipse(32, 29, 7, 6, P);
  c.mirror();
  c.poly([[26, 27], [25, 14], [31, 24]], P);
  c.rect(28, 28, 29, 29, '#ff9ad0');
  c.rect(30, 32, 30, 33, '#fff');
  c.mirror(false);
}

// ───────────── RAYO ─────────────
function voltin(c) {
  const Y = '#f0c030', P = '#f8e4a0', Bk = '#d9a020', Bolt = '#f8e030';
  c.poly([[38, 4], [57, 4], [49, 22], [58, 22], [34, 54], [44, 30], [37, 30]], Bolt);
  c.ellipse(24, 56, 7, 2.5, Bk);
  c.ellipse(28, 42, 9, 13, Y);
  c.ellipse(30, 47, 5, 8, P);
  c.ellipse(30, 27, 8, 7, Y);
  c.poly([[22, 26], [22, 13], [30, 22]], Y);
  c.poly([[28, 22], [34, 12], [36, 24]], Y);
  c.rect(33, 25, 34, 26, '#111').rect(37, 27, 38, 28, '#333');
}

function truenito(c) {
  const D = '#4a4f6e', M = '#6a6e94', F = '#c4c8ee';
  c.mirror();
  c.circle(17, 25, 8, D).circle(20, 37, 8, D);
  c.line(18, 47, 6, 42, M, 2);
  c.ellipse(26, 56, 4.5, 2.5, F);
  c.mirror(false);
  c.circle(32, 18, 9, D);
  c.ellipse(32, 46, 11, 9, M);
  c.ellipse(32, 30, 12, 11, D);
  c.ellipse(32, 32, 9, 8, F);
  c.poly([[28, 5], [36, 5], [32, 13]], '#f0c820');
  c.rect(27, 29, 28, 30, '#111').rect(36, 29, 37, 30, '#111').rect(31, 33, 33, 34, '#111');
  c.rect(31, 35, 32, 37, '#f08aa0');
}

function dinamo(c) {
  const B = '#4a5868', L = '#8aa0b8', C = '#3ee0ff';
  c.mirror();
  c.line(19, 34, 5, 26, '#2c3a4c', 3).line(18, 42, 3, 42, '#2c3a4c', 3).line(19, 48, 7, 58, '#2c3a4c', 3);
  c.mirror(false);
  c.ellipse(32, 40, 15, 16, B);
  c.mirror();
  c.ellipse(26, 38, 5, 10, L);
  c.circle(25, 47, 2.5, C);
  c.line(30, 18, 25, 9, '#2c3a4c', 2).circle(25, 8, 2.5, C);
  c.mirror(false);
  c.line(32, 26, 32, 55, '#2c3a4c', 1);
  c.ellipse(32, 23, 7, 6, '#7a8898');
  c.mirror();
  c.rect(28, 22, 30, 23, '#f2e12e');
  c.mirror(false);
}

// ───────────── HIELO ─────────────
function copo(c) {
  const D = '#1e2a44', Ic = '#8fd8f8', Or = '#f39a1e';
  c.mirror();
  c.ellipse(24, 56, 5.5, 2.5, Or);
  c.ellipse(15, 40, 4, 10, '#18223a');
  c.mirror(false);
  c.ellipse(32, 38, 15, 17, D);
  c.ellipse(32, 43, 10, 11, '#fff');
  c.poly([[24, 52], [37, 38], [41, 44], [30, 54]], '#2050e0');
  c.rect(23, 33, 41, 38, Ic).rect(23, 33, 26, 38, '#fff');
  c.poly([[24, 25], [31, 24], [31, 29], [24, 30]], '#fff');
  c.poly([[33, 24], [40, 25], [40, 30], [33, 29]], '#fff');
  c.rect(26, 27, 27, 28, '#111').rect(37, 27, 38, 28, '#111');
  c.poly([[29, 30], [35, 30], [32, 34]], Or);
}

function gelido(c) {
  const Ic = '#bfe0f8', Sh = '#8fb4dc', W = '#f4faff';
  c.ellipse(24, 56, 6, 2.5, Sh).ellipse(40, 56, 6, 2.5, Sh);
  c.ellipse(32, 42, 22, 13, Ic);
  c.ellipse(32, 50, 16, 4, '#a8cdec');
  c.ellipse(32, 28, 11, 10, W);
  c.mirror();
  c.poly([[23, 22], [21, 9], [29, 19]], '#8fd8f8');
  c.mirror(false);
  c.ellipse(32, 30, 7, 6, Sh);
  c.poly([[24, 20], [40, 20], [38, 26], [26, 26]], '#1030c0');
  c.poly([[24, 28], [28, 34], [30, 40], [26, 36]], '#1030c0');
  c.rect(28, 30, 29, 31, '#4a6a9a').rect(35, 30, 36, 31, '#4a6a9a');
  c.poly([[50, 46], [57, 46], [53, 57]], '#e8b070');
  c.circle(53, 43, 4.5, '#f8b0c8');
}

function cervato(c) {
  const B = '#a8d4f0', L = '#d8ecfa', Lg = '#6aa8e8', An = '#cde8fa';
  c.poly([[18, 34], [4, 34], [14, 42]], '#eaf6ff');
  for (const x of [20, 26, 34, 40]) c.rect(x, 44, x + 2, 57, Lg);
  c.ellipse(30, 38, 14, 8, B);
  c.poly([[36, 34], [44, 18], [51, 22], [46, 38]], B);
  c.ellipse(50, 20, 6, 4, B);
  c.poly([[52, 20], [60, 24], [52, 26]], B);
  c.line(46, 15, 48, 3, An, 2).line(48, 8, 53, 5, An, 1).line(47, 11, 41, 6, An, 1);
  c.rect(23, 35, 24, 36, '#fff');
  c.rect(52, 19, 53, 20, '#111');
}

// ───────────── SOMBRA ─────────────
function umbra(c) {
  const B = '#3a2a5a', H = '#3d2c60', Pu = '#c060e8';
  c.line(42, 52, 56, 51, B, 3).line(56, 51, 58, 38, B, 3).circle(58, 36, 3, Pu);
  c.rect(24, 54, 28, 57, '#5a4380').rect(36, 54, 40, 57, '#5a4380');
  c.ellipse(30, 44, 13, 11, B);
  c.line(44, 42, 50, 28, B, 4).circle(50, 25, 3.5, Pu);
  c.ellipse(32, 29, 11, 9, H);
  c.poly([[22, 25], [21, 11], [30, 22]], H);
  c.poly([[42, 25], [43, 11], [34, 22]], H);
  c.circle(27, 29, 3.8, Pu).circle(37, 29, 3.8, Pu);
  c.rect(27, 27, 27, 31, '#1a1030').rect(37, 27, 37, 31, '#1a1030');
  c.rect(32, 33, 33, 33, '#f08aa0');
}

function fantin(c) {
  const W = '#f8f8ff', Sh = '#dcdcf0';
  c.ellipse(32, 28, 15, 17, W);
  c.rect(17, 28, 47, 50, W);
  c.poly([[17, 50], [22, 59], [27, 50], [32, 59], [37, 50], [42, 59], [47, 50]], W);
  c.rect(17, 40, 19, 50, Sh).rect(45, 40, 47, 50, Sh);
  c.ellipse(13, 37, 4, 4, W).ellipse(51, 37, 4, 4, W);
  c.ellipse(26, 26, 3, 5, '#111').ellipse(38, 26, 3, 5, '#111');
  c.ellipse(32, 38, 3, 5, '#111');
  c.circle(21, 33, 2.5, '#f8b0c8').circle(43, 33, 2.5, '#f8b0c8');
}

// ───────────── SOMBRA (cont.) · LUZ · METAL ─────────────
function eclipso(c) {
  const B = '#555a78', Dk = '#3a3f5c', L = '#8a90b8';
  c.rect(21, 48, 25, 58, Dk).rect(37, 48, 41, 58, Dk);
  c.ellipse(9, 40, 7, 10, Dk);
  c.ellipse(29, 42, 18, 9, B);
  c.circle(44, 19, 5.5, '#f0e0a0');
  c.poly([[40, 30], [42, 17], [49, 30]], Dk);
  c.ellipse(45, 36, 8, 6.5, B);
  c.poly([[48, 32], [60, 37], [48, 41]], L);
  c.poly([[38, 44], [44, 38], [46, 52], [40, 52]], L);
  c.rect(58, 36, 61, 37, '#111');
  c.rect(46, 33, 47, 34, '#ffd23f');
}

function lumi(c) {
  const Dk = '#3a3a30', Y = '#f0d830', Yd = '#d8b020', W = '#dcebfc';
  c.mirror();
  c.line(24, 36, 14, 52, Dk, 1).line(25, 46, 14, 58, Dk, 1);
  c.ellipse(18, 32, 6, 11, W);
  c.mirror(false);
  c.ellipse(32, 14, 6.5, 5.5, Dk);
  c.mirror();
  c.line(28, 10, 23, 3, Dk, 1);
  c.rect(28, 13, 30, 15, '#fff');
  c.mirror(false);
  c.ellipse(32, 24, 5, 5, Dk);
  c.ellipse(32, 41, 13, 16, Y);
  c.rect(20, 34, 44, 35, Yd).rect(20, 48, 44, 49, Yd);
  c.ellipse(32, 41, 6, 6, '#fff6b0');
  c.rect(8, 17, 8, 21, '#f0c820').rect(6, 19, 10, 19, '#f0c820');
  c.rect(54, 38, 54, 42, '#f0c820').rect(52, 40, 56, 40, '#f0c820');
}

function solario(c) {
  const M = '#f08a20', Md = '#e66a10', F = '#f0b030', Mz = '#f8d8a0';
  c.line(44, 52, 54, 50, F, 3).line(54, 50, 56, 44, F, 3).circle(57, 43, 3.5, M);
  c.ellipse(32, 50, 14, 8, F);
  c.ellipse(24, 57, 5, 2, F).ellipse(40, 57, 5, 2, F);
  const star = [];
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * Math.PI * 2;
    const r = i % 2 === 0 ? 27 : 18;
    star.push([32 + Math.cos(a) * r, 26 + Math.sin(a) * r * 0.95]);
  }
  c.poly(star, M);
  c.ellipse(32, 26, 15, 14, Md);
  c.ellipse(32, 28, 10, 9, F);
  c.ellipse(32, 33, 5.5, 3.5, Mz);
  c.rect(30, 30, 33, 31, '#6a3410');
  c.rect(27, 26, 28, 27, '#4a2808').rect(36, 26, 37, 27, '#4a2808');
}

function aurora(c) {
  const Pk = '#f8a8d8', Pu = '#9060e0', Bd = '#5a2ea0';
  c.mirror();
  c.ellipse(20, 22, 13, 11, Pk);
  c.ellipse(20, 22, 6, 5.5, '#fff').circle(21, 22, 3, '#5ad0f0');
  c.ellipse(22, 44, 10, 9, Pu);
  c.circle(22, 44, 5, '#f4eaff');
  c.line(29, 14, 24, 4, Bd, 1);
  c.mirror(false);
  c.line(32, 14, 32, 54, Bd, 4);
  c.ellipse(32, 14, 3, 3, Bd);
}

function tuerquin(c) {
  const G = '#9aa6b8', Dk = '#4a5262';
  c.line(43, 46, 52, 46, Dk, 2).line(52, 46, 48, 40, Dk, 2).line(48, 40, 58, 36, Dk, 2).line(58, 36, 56, 31, Dk, 2);
  c.rect(22, 50, 28, 58, Dk).rect(35, 50, 41, 58, Dk);
  c.rect(22, 32, 41, 50, G);
  c.rect(20, 16, 43, 32, G);
  c.poly([[20, 16], [20, 5], [29, 16]], G);
  c.poly([[43, 16], [43, 5], [34, 16]], G);
  c.rect(20, 17, 43, 18, '#d0d8e4');
  c.rect(24, 21, 29, 25, '#ff5a2a').rect(34, 21, 39, 25, '#ff5a2a');
  c.rect(28, 28, 35, 28, Dk);
  c.circle(31, 42, 4.5, '#f0c820').circle(31, 42, 1.5, G);
}

function yunque(c) {
  const B = '#5a6070', Dk = '#3a3f4c', H = '#8a90a0';
  c.rect(16, 48, 22, 58, Dk).rect(36, 48, 42, 58, Dk);
  c.ellipse(30, 40, 20, 11, B);
  c.rect(16, 31, 19, 42, Dk).rect(23, 30, 26, 43, Dk).rect(30, 30, 33, 43, Dk);
  c.poly([[46, 31], [50, 25], [52, 33]], H);
  c.ellipse(50, 39, 9, 7, H);
  c.poly([[54, 33], [61, 18], [59, 35]], '#e8e8f0');
  c.rect(54, 36, 55, 37, '#111');
}

function cobrix(c) {
  const Bd = '#c88030', Hd = '#d88a30', Lt = '#f0b860';
  c.ellipse(32, 54, 23, 5, '#d08840');
  c.ellipse(32, 51, 15, 4.5, '#7a3a10');
  c.rect(28, 36, 36, 50, Bd);
  c.rect(29, 40, 35, 41, Lt).rect(29, 44, 35, 45, Lt).rect(29, 48, 35, 49, Lt);
  c.ellipse(32, 28, 11, 14, Hd);
  c.ellipse(32, 19, 7, 6, '#e8a040');
  c.rect(28, 18, 29, 19, '#2a8a4a').rect(35, 18, 36, 19, '#2a8a4a');
  c.circle(32, 31, 5, '#50d8a8');
  c.rect(32, 23, 32, 26, '#d02020');
}

// ───────────── CATÁLOGO ─────────────
export const CREATURES = [
  { id: 1, name: 'Brasi', type: 'fuego', draw: brasi },
  { id: 2, name: 'Magmón', type: 'fuego', draw: magmon },
  { id: 3, name: 'Cenizo', type: 'fuego', draw: cenizo },
  { id: 4, name: 'Burbi', type: 'agua', draw: burbi },
  { id: 5, name: 'Coralín', type: 'agua', draw: coralin },
  { id: 6, name: 'Tidal', type: 'agua', draw: tidal },
  { id: 7, name: 'Hojín', type: 'planta', draw: hojin },
  { id: 8, name: 'Espinoso', type: 'planta', draw: espinoso },
  { id: 9, name: 'Musgol', type: 'planta', draw: musgol },
  { id: 10, name: 'Peñasco', type: 'tierra', draw: penasco },
  { id: 11, name: 'Cuarzi', type: 'tierra', draw: cuarzi },
  { id: 12, name: 'Barrito', type: 'tierra', draw: barrito },
  { id: 13, name: 'Plumeo', type: 'aire', draw: plumeo },
  { id: 14, name: 'Nimbo', type: 'aire', draw: nimbo },
  { id: 15, name: 'Zefí', type: 'aire', draw: zefi },
  { id: 16, name: 'Voltín', type: 'rayo', draw: voltin },
  { id: 17, name: 'Truenito', type: 'rayo', draw: truenito },
  { id: 18, name: 'Dínamo', type: 'rayo', draw: dinamo },
  { id: 19, name: 'Copo', type: 'hielo', draw: copo },
  { id: 20, name: 'Gélido', type: 'hielo', draw: gelido },
  { id: 21, name: 'Cervato', type: 'hielo', draw: cervato },
  { id: 22, name: 'Umbra', type: 'sombra', draw: umbra },
  { id: 23, name: 'Fantín', type: 'sombra', draw: fantin },
  { id: 24, name: 'Eclipso', type: 'sombra', draw: eclipso },
  { id: 25, name: 'Lumi', type: 'luz', draw: lumi },
  { id: 26, name: 'Solario', type: 'luz', draw: solario },
  { id: 27, name: 'Aurora', type: 'luz', draw: aurora },
  { id: 28, name: 'Tuerquín', type: 'metal', draw: tuerquin },
  { id: 29, name: 'Yunque', type: 'metal', draw: yunque },
  { id: 30, name: 'Cobrix', type: 'metal', draw: cobrix },
];

