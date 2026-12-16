// Arte pixel de objetos (comida, juguetes, medicina, cacas) y efectos pequeños.
// Los objetos se dibujan con el mismo motor de formas que los Gotchi, en cuadrículas de 24x24.
// Los efectos (corazones, burbujas...) son mapas de bits en texto.
import { createCanvas } from './engine.js';

// ───────────── COMIDA ─────────────
function apple(c) {
  c.circle(12, 14, 8, '#e03a3a');
  c.ellipse(8, 11, 2.2, 2.6, '#ff8a8a');
  c.rect(12, 3, 13, 7, '#6a3a1a');
  c.poly([[13, 5], [19, 2], [17, 8]], '#4cae4c');
}
function onigiri(c) {
  c.poly([[12, 3], [21, 19], [3, 19]], '#f8f8f0');
  c.ellipse(12, 17, 9, 3, '#f8f8f0');
  c.rect(7, 15, 17, 20, '#1f3a2f');
  c.rect(10, 8, 11, 9, '#d8d8cc');
}
function fish(c) {
  c.poly([[18, 12], [23, 6], [23, 18]], '#4a8ed8');
  c.ellipse(11, 12, 8, 5.5, '#6aaee8');
  c.ellipse(11, 14.5, 6, 2, '#bfe0ff');
  c.rect(5, 10, 6, 11, '#111');
  c.rect(12, 8, 12, 12, '#4a8ed8');
}
function burger(c) {
  c.ellipse(12, 8, 9, 5, '#e0a050');
  c.px(8, 6, '#f8e0b0').px(12, 5, '#f8e0b0').px(15, 7, '#f8e0b0').px(10, 8, '#f8e0b0');
  c.rect(3, 12, 21, 13, '#5cc050');
  c.rect(3, 14, 21, 16, '#6a3a1a');
  c.rect(4, 17, 20, 17, '#f8d030');
  c.ellipse(12, 19, 9, 2.5, '#e0a050');
}
function pizza(c) {
  c.poly([[3, 5], [21, 5], [12, 22]], '#f8c840');
  c.rect(3, 4, 21, 6, '#d89038');
  c.circle(9, 10, 2.3, '#d8352a').circle(15, 10, 2.3, '#d8352a').circle(12, 15, 2, '#d8352a');
}
function icecream(c) {
  c.poly([[6, 12], [18, 12], [12, 23]], '#e8b070');
  c.circle(12, 9, 6.5, '#f8a8c8');
  c.ellipse(12, 12, 7.5, 2.5, '#f8a8c8');
  c.px(9, 7, '#fff').px(10, 7, '#fff');
  c.circle(12, 2.5, 1.5, '#d8352a');
}
function cupcake(c) {
  c.poly([[5, 13], [19, 13], [17, 22], [7, 22]], '#5a9ae8');
  c.rect(9, 14, 9, 21, '#3a7ad0').rect(14, 14, 14, 21, '#3a7ad0');
  c.ellipse(12, 12, 8.5, 3.5, '#f8a8c8');
  c.circle(12, 7, 4, '#f8a8c8');
  c.circle(12, 3, 1.7, '#d8352a');
}
function candy(c) {
  c.poly([[8, 12], [1, 6], [1, 18]], '#f8a8d0');
  c.poly([[16, 12], [23, 6], [23, 18]], '#f8a8d0');
  c.ellipse(12, 12, 6, 5, '#e8408a');
  c.line(8, 14, 14, 9, '#ffd0e8', 1);
}
function cookie(c) {
  c.circle(12, 12, 9, '#d8a050');
  c.circle(8, 8, 1.4, '#5a3418').circle(15, 9, 1.4, '#5a3418').circle(10, 15, 1.4, '#5a3418').circle(16, 16, 1.2, '#5a3418');
}

function energydrink(c) {
  c.rect(7, 5, 17, 21, '#2a7ad8');
  c.rect(8, 6, 9, 20, '#5aa8f0');
  c.rect(7, 4, 17, 5, '#d4dde6').rect(7, 21, 17, 22, '#d4dde6');
  c.rect(10, 2, 14, 3, '#aab6c2');
  c.poly([[14, 7], [9, 14], [12.5, 14], [10, 20], [17, 12], [13.5, 12], [16, 7]], '#ffe040');
}

// ───────────── JUGUETES ─────────────
function ball(c) {
  c.circle(12, 12, 9, '#e8483a');
  c.ellipse(12, 12, 4, 9, '#f8f0e0');
  c.ellipse(12, 12, 1.5, 9, '#3a6ae8');
  c.px(7, 7, '#fff').px(8, 7, '#fff');
}
function duck(c) {
  c.ellipse(11, 16, 9, 5, '#f8d84a');
  c.circle(16, 9, 4.5, '#f8d84a');
  c.poly([[19, 8], [23, 9.5], [19, 11]], '#f08a20');
  c.rect(17, 7, 17, 8, '#111');
  c.ellipse(9, 16, 4, 2.5, '#e8c030');
}
function blocks(c) {
  c.rect(2, 13, 11, 22, '#e8483a');
  c.rect(12, 13, 21, 22, '#3a7ae8');
  c.rect(7, 3, 16, 12, '#f8c830');
  c.rect(5, 16, 8, 19, '#fff').rect(15, 16, 18, 19, '#fff').rect(10, 6, 13, 9, '#fff');
}
function top(c) {
  c.rect(11, 1, 12, 5, '#d8a050');
  c.ellipse(12, 9, 9, 3.5, '#e8483a');
  c.poly([[3, 10], [21, 10], [12, 23]], '#3a7ae8');
  c.rect(8, 13, 16, 14, '#f8c830');
}
function teddy(c) {
  c.circle(6, 5, 3, '#b57a4a').circle(18, 5, 3, '#b57a4a');
  c.ellipse(12, 19, 7, 5, '#b57a4a');
  c.circle(12, 10, 7, '#b57a4a');
  c.ellipse(12, 12, 3.5, 2.5, '#e8c090');
  c.rect(9, 8, 9, 9, '#111').rect(15, 8, 15, 9, '#111').rect(12, 11, 12, 11, '#111');
}
function gameConsole(c) {
  c.rect(2, 4, 21, 19, '#7a5ae8');
  c.rect(5, 7, 18, 13, '#bff0c0');
  c.rect(5, 16, 9, 16, '#2a2a40').rect(7, 14, 7, 18, '#2a2a40');
  c.rect(15, 16, 16, 17, '#e8483a').rect(18, 15, 19, 16, '#f8c830');
  c.rect(9, 9, 10, 10, '#2a6a3a').rect(13, 10, 14, 11, '#2a6a3a');
}

// ───────────── OTROS ─────────────
function pill(c) {
  c.ellipse(12, 12, 10, 4.5, '#f4f4f4');
  c.ellipse(7.5, 12, 5.5, 4.5, '#e8334a');
  c.rect(5, 10, 6, 10, '#ff9aa8');
}
function poop(c) {
  c.ellipse(7, 10, 6, 3, '#8a5a2a');
  c.ellipse(7, 6.5, 4.5, 2.8, '#9a6a34');
  c.ellipse(7, 3.5, 2.6, 2, '#a87a40');
  c.rect(5, 6, 5, 7, '#fff').rect(9, 6, 9, 7, '#fff');
  c.px(5, 7, '#111').px(9, 7, '#111');
}

const SHAPES = {
  apple: [24, apple], onigiri: [24, onigiri], fish: [24, fish], burger: [24, burger], pizza: [24, pizza],
  icecream: [24, icecream], cupcake: [24, cupcake], candy: [24, candy], cookie: [24, cookie], energydrink: [24, energydrink],
  ball: [24, ball], duck: [24, duck], blocks: [24, blocks], top: [24, top], teddy: [24, teddy], console: [24, gameConsole],
  pill: [24, pill], poop: [14, poop],
};

/** Refleja filas dibujadas solo con la mitad izquierda (la última columna es la central). */
const sym = (/** @type {string[]} */ half) => half.map((r) => r + [...r].slice(0, -1).reverse().join(''));

// ───────────── EFECTOS (mapas de bits) ─────────────
const BITMAPS = {
  heart: { rows: ['.##.##.', '#o#####', '#######', '.#####.', '..###..', '...#...'], pal: { '#': '#e8334a', o: '#ff9aa8' } },
  note: { rows: ['...#..', '...##.', '...#.#', '...#..', '.###..', '####..', '.##...'], pal: { '#': '#7a5ae8' } },
  sparkle: { rows: ['..#..', '..#..', '##o##', '..#..', '..#..'], pal: { '#': '#ffd23f', o: '#ffffff' } },
  plus: { rows: ['..#..', '..#..', '#####', '..#..', '..#..'], pal: { '#': '#5fd38d' } },
  z: { rows: ['#####', '...#.', '..#..', '.#...', '#####'], pal: { '#': '#e8e4ff' } },
  bang: { rows: ['##', '##', '##', '##', '..', '##'], pal: { '#': '#e8334a' } },
  cross: { rows: ['#...#', '.#.#.', '..#..', '.#.#.', '#...#'], pal: { '#': '#e8334a' } },
  drop: { rows: ['.#.', '###', '###', '.#.'], pal: { '#': '#6ad84a' } },
  bubble: { rows: ['..###..', '.#...#.', '#..o..#', '#.....#', '#.....#', '.#...#.', '..###..'], pal: { '#': '#7fb8e8', o: '#ffffff' }, outline: false },
  bubbleSmall: { rows: ['.##.', '#o.#', '#..#', '.##.'], pal: { '#': '#7fb8e8', o: '#ffffff' }, outline: false },

  // ───────────── EXPEDICIÓN: enemigos y botín ─────────────
  slime: {
    rows: ['....dddd....', '..dd####dd..', '.d########d.', '.#wk####wk#.', '.#wk####wk#.', '############', '############', '.dddddddddd.'],
    pal: { '#': '#5fcf5f', d: '#37963f', w: '#ffffff', k: '#1b1b2f' },
  },
  bat: {
    rows: ['#..#.....#..#', '##.##...##.##', '#####.#.#####', '.####rdr####.', '..###ddd###..', '...#.....#...'],
    pal: { '#': '#8a52c8', d: '#52307f', r: '#ff5a5a' },
  },
  brute: {
    rows: ['...########...', '..##llll####..', '.############.', '.##yy####yy##.', '.############.', '##############', '##d########d##', '##############', '.############.', '.####....####.', '.####....####.', '.dddd....dddd.'],
    pal: { '#': '#8e8ea0', d: '#5a5a6c', l: '#bcbccd', y: '#ffd23f' },
  },
  // Jefes (uno por oleada). Las filas se escriben solo con la mitad izquierda + columna central: `sym` las refleja.
  // Oleada 1: Rey Slime
  boss1: {
    rows: ['..y..yy..y..', '..yyyyyyyy..', '....dddd....', '..dd####dd..', '.d########d.', '.#wk####wk#.', '.#wk####wk#.', '############', '############', '.dddddddddd.'],
    pal: { '#': '#e04a4a', d: '#8f2a2a', w: '#ffffff', k: '#1b1b2f', y: '#ffd23f' },
  },
  // Oleada 2: Conde Vampiro (murciélago gigante)
  boss2: {
    rows: sym([
      '.......#..',
      '......###.',
      'p....#####',
      'pp...##r##',
      'ppp..#####',
      'pdpp.##w##',
      'pdppp#####',
      '.pdppd####',
      '..pp.dd###',
      '...p..dd##',
      '......d.d.',
    ]),
    pal: { '#': '#7a3fc0', d: '#3d1f66', p: '#a06af0', r: '#ff4a4a', w: '#ffffff' },
  },
  // Oleada 3: Golem de Obsidiana
  boss3: {
    rows: sym([
      '.#......#.',
      '.##....##.',
      '..########',
      '..#ll#####',
      '..#oo#oo##',
      '..########',
      '.dd##yy###',
      'ddd#######',
      'dd##l#####',
      '.d########',
      '..###..###',
      '..ddd..ddd',
    ]),
    pal: { '#': '#4a4a62', d: '#2a2a3c', l: '#7a7a96', o: '#ff6a1a', y: '#ffd23f' },
  },
  coin: {
    rows: ['..###..', '.#yly#.', '#ylyyy#', '#yyyyy#', '#yyyyy#', '.#yyy#.', '..###..'],
    pal: { '#': '#b8780a', y: '#ffd23f', l: '#fff2a8' },
  },
  rupee: {
    rows: ['...#...', '..#o#..', '.#ooo#.', '#ooloo#', '#ooloo#', '.#ooo#.', '..#o#..', '...#...'],
    pal: { '#': '#2a9a4a', o: '#5fe08a', l: '#d8ffe4' },
  },
  magnet: {
    rows: ['ww...ww', 'rr...rr', 'rr...rr', 'rrr.rrr', '.rrrrr.', '..rrr..'],
    pal: { r: '#e8334a', w: '#e8e8f0' },
  },
  energy: {
    rows: ['...##', '..###', '.###.', '#####', '..##.', '.##..', '##...'],
    pal: { '#': '#4aa8ff' },
  },
  power: {
    rows: ['..#..', '.#o#.', '#ooo#', '.#o#.', '.#o#.', '.###.'],
    pal: { '#': '#e8601a', o: '#ffb24a' },
  },
};

// ───────────── Enemigos propios de cada mapa (formas nuevas, no pieles de los de la Pradera) ─────────────
Object.assign(BITMAPS, {
  // ── Cripta Maldita ──
  // Espectro: capucha con ojos verdes y jirones; se vuelve intangible
  wraith: {
    rows: sym(['...###', '..####', '.#####', '.#kkk#', '.#kgk#', '.#kkk#', '######', '######', '#d####', '######', '##.##.', '#..#..']),
    pal: { '#': '#b4c4ee', d: '#8091cc', k: '#161a33', g: '#7dffb0' },
  },
  // Esqueleto: calavera, costillas y piernas; se vuelve a montar una vez
  skeleton: {
    rows: ['..#####..', '.#######.', '.#k###k#.', '.#kg#gk#.', '.#######.', '..#.#.#..', '...###...', '.#######.', '#.#d#d#.#', '#.#####.#', '..#d#d#..', '..#####..', '.##...##.', '.#.....#.'],
    pal: { '#': '#e8e4cc', d: '#a39f84', k: '#1b1b2f', g: '#5aff9a' },
  },
  // Pila de huesos: lo que deja el esqueleto mientras se recompone
  bonepile: {
    rows: ['...###....', '..#k#k#...', '..#####.#.', '#.#.#.#.##', '##########', '#d######d#'],
    pal: { '#': '#e8e4cc', d: '#a39f84', k: '#1b1b2f' },
  },
  // Nigromante: túnica morada con cuernos; invoca calaveras
  necromancer: {
    rows: sym(['.#...#', '.##.##', '.#####', '.#kkk#', '.#kgk#', '.#kkk#', '######', '#d####', '######', '#d#d##', '######', '#.#.#.']),
    pal: { '#': '#5b2f9a', d: '#35186a', k: '#0f0818', g: '#7dff7d' },
  },
  // Calavera voladora: la invoca el nigromante
  skull: {
    rows: ['.#####.', '#######', '#k###k#', '#kg#gk#', '#######', '.#.#.#.'],
    pal: { '#': '#e8e4cc', k: '#1b1b2f', g: '#5aff9a' },
  },
  // Sepulturero: sombrero, abrigo pardo; aplasta con la pala
  digger: {
    rows: sym(['...dddd', '..ddddd', '.dddddd', '.##yk##', '.######', '#######', 'ddd####', '#d#####', '#######', '.######', '.##..##', '.##..##']),
    pal: { '#': '#6b5a46', d: '#3f3326', y: '#ffd23f', k: '#1b1b2f' },
  },
  // Jefes de la Cripta
  boss1c: {
    rows: sym(['.......###', '.....#####', '....######', '...####www', '..#####wwk', '..#####www', '.#########', '.#dd#kkkkk', '##d##ykyky', '###d######', '##########', '#d.##.##.#', '..g...g..g']),
    pal: { '#': '#7fa35a', d: '#44602f', w: '#f4f0d8', k: '#1b1b2f', y: '#d8c860', g: '#b8ff6a' },
  },
  boss2c: {
    rows: sym(['...y...y.y', '...yyyyyyy', '...#######', '...#kgk###', '...#######', '....#k#k#k', '..pppp####', '.pdpp#k#k#', '.pdppp####', 'pdpppp###g', 'pdppppp###', 'pdpppppppp', '.d.pp.pp.p', '..d.p.p.p.']),
    pal: { '#': '#e8e4d0', p: '#4a3a8a', d: '#2a1f5a', g: '#7dff9a', k: '#14101f', y: '#ffd23f' },
  },
  boss3c: {
    rows: sym(['.#.......#', '.##.....##', '..########', '..#kkg####', '..########', '..#k#k#k#k', 'ddd#######', 'dd##k#k#k#', '.d####oogg', '.d########', '..###..###', '..ddd..ddd']),
    pal: { '#': '#e2dcc2', d: '#9a9478', k: '#1b1b2f', g: '#5aff9a', o: '#c8ffd8' },
  },
  // ── Volcán Infernal ──
  // Salamandra: deja un rastro de fuego al correr
  lizard: {
    rows: sym(['..y..y', '.#####', '#wk###', '######', '#d#d##', '######', '.#####', '##.##.', '#..#..']),
    pal: { '#': '#e8541a', d: '#8a2208', w: '#ffe070', k: '#2a0a05', y: '#ffd23f' },
  },
  // Bomba de magma: roca agrietada con mecha; explota al llegar a ti
  bomb: {
    rows: sym(['.....y', '.....d', '..####', '.#####', '#r#r##', '######', '#r####', '######', '.#####', '..####']),
    pal: { '#': '#4a3c38', d: '#1f1816', r: '#ff6a1a', y: '#ffd23f' },
  },
  // Diablillo: alas y cuernos; lanza bolas de fuego en parábola (mortero)
  imp: {
    rows: sym(['#.....', '##..##', '.#####', '.#y###', '.#####', 'w.####', 'ww.###', 'wd.###', '.w####', '..#.#.']),
    pal: { '#': '#c0361e', d: '#7a1c0c', w: '#6a1208', y: '#ffe070', k: '#2a0a05' },
  },
  // Berserker: demonio corpulento con cuernos; embiste y se enfurece
  berserker: {
    rows: sym(['#.....#', '##...##', '.######', '.#y####', '.######', '.###kkk', '.######', 'ddd####', 'd######', '#####oo', '#######', '.##..##', '.##..##']),
    pal: { '#': '#8a2a1a', d: '#4a120a', y: '#ffe070', k: '#12080a', o: '#ff8a2a' },
  },
  // Jefes del Volcán
  boss1l: {
    rows: sym(['##........', '.##.....##', '.#########', '.#kyyk####', '.#########', '.#kkkkoooo', '##########', 'ddd#o##o#o', 'dd########', 'd##o####o#', 'dd########', '.####..###', '.ddd...ddd']),
    pal: { '#': '#52302a', d: '#2a1612', k: '#12080a', y: '#ffe070', o: '#ff7a1a' },
  },
  boss2l: {
    rows: sym(['h.......hh', 'hh.....hhh', '.hh#######', '..h#kyy###', '...#######', '...##kkk##', 'ww.#######', 'www.######', 'wwwd######', 'wwwwd##ooo', '.wwwwd#ooo', '..wwwdd###', '...ww.d###', '....w..d##']),
    pal: { '#': '#9a1f2a', d: '#4a0a12', h: '#2a1018', w: '#5a1f3a', y: '#ffe070', k: '#14060a', o: '#ffb02a' },
  },
  boss3l: {
    rows: sym(['...y..y.yy', '...yoyyoyo', '..########', '..#kyyk###', '..########', '.ddd######', 'dddd##oooo', 'ddd###oyyo', 'dd####oooo', '.d########', '..###..###', '..ddd..ddd']),
    pal: { '#': '#e8541a', d: '#3a1a12', k: '#12080a', y: '#ffd23f', o: '#fff0a0' },
  },
});

function fromBitmap({ rows, pal, outline = true }) {
  const pad = outline ? 1 : 0;
  const w = rows[0].length + pad * 2;
  const h = rows.length + pad * 2;
  const pixels = new Array(w * h).fill(null);
  rows.forEach((row, y) => {
    [...row].forEach((ch, x) => {
      if (pal[ch]) pixels[(y + pad) * w + x + pad] = pal[ch];
    });
  });
  if (outline) {
    const filled = pixels.map((p) => p !== null);
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        if (filled[y * w + x]) continue;
        const n =
          (x > 0 && filled[y * w + x - 1]) || (x < w - 1 && filled[y * w + x + 1]) ||
          (y > 0 && filled[(y - 1) * w + x]) || (y < h - 1 && filled[(y + 1) * w + x]);
        if (n) pixels[y * w + x] = '#1b1b2f';
      }
    }
  }
  return { w, h, pixels };
}

const cache = new Map();

/** Devuelve { w, h, pixels } (colores hex o null) del objeto o efecto `id`. */
export function getArt(id) {
  if (cache.has(id)) return cache.get(id);
  let art;
  if (SHAPES[id]) {
    const [size, draw] = SHAPES[id];
    const c = createCanvas(size);
    draw(c);
    c.finish();
    art = { w: size, h: size, pixels: c.pixels };
  } else if (BITMAPS[id]) {
    art = fromBitmap(BITMAPS[id]);
  } else {
    throw new Error(`Arte desconocido: ${id}`);
  }
  cache.set(id, art);
  return art;
}

export const ART_IDS = [...Object.keys(SHAPES), ...Object.keys(BITMAPS)];
