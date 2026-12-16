// Lógica pura del minijuego "Expedición": arena 2D infinita vista desde arriba. El Gotchi se mueve
// con un joystick y ataca solo al enemigo más cercano; los enemigos sueltan monedas y objetos.
// Sin React ni canvas: `stepRun` avanza la simulación y el componente solo la dibuja.
import { MAPS, type EnemyKind, type MapDef, type MapId, type WaveDef } from './maps';
import type { ShotKind } from './shotArt';

export type { WaveDef, EnemyKind };

export const PLAYER_SPEED = 72; // px de juego por segundo
export const PLAYER_R = 8;
const BASE_HP = 100;
const BASE_RANGE = 95;
const BASE_COOLDOWN = 0.7;
const BASE_DAMAGE = 10;
const SHOT_SPEED = 180;
const BASE_MAGNET = 30;
const COLLECT_R = 11;
const MAX_PICKUPS = 90;

// ───────────── Oleadas ─────────────
// Sin tiempo límite: cada oleada suelta `quota` monstruos y, al terminar de salir, aparece su jefe.
// Al derrotar al jefe empieza la siguiente; al caer el de la última, se gana la expedición.
// Las oleadas, la dificultad y el botín de cada mapa viven en `maps.ts`.
export const WAVES = MAPS.normal.waves;
export const TOTAL_WAVES = WAVES.length;
/** Un jefe distinto por oleada (el sprite se elige con `Enemy.variant`). */
export const BOSS_NAMES = MAPS.normal.bossNames;
const WAVE_BREAK = 3.5; // pausa entre oleadas
const ITEM_EVERY = 7; // cada cuántos segundos aparece un objeto de ayuda en el mapa
const POWER_STEP = 0.12; // +12 % de daño por cada objeto de poder
export const MAX_POWER = 8;

export type PickupKind = 'coin' | 'rupee' | 'heart' | 'magnet' | 'energy' | 'power';

interface EnemyDef {
  hp: number;
  speed: number;
  damage: number;
  radius: number;
}
export const ENEMIES: Record<EnemyKind, EnemyDef> = {
  slime: { hp: 20, speed: 28, damage: 5, radius: 9 },
  bat: { hp: 12, speed: 52, damage: 5, radius: 8 },
  brute: { hp: 60, speed: 19, damage: 12, radius: 11 },
  // Cripta Maldita
  wraith: { hp: 22, speed: 24, damage: 6, radius: 9 }, // alterna sólido / intangible (y entonces va el doble de rápido)
  skeleton: { hp: 40, speed: 26, damage: 8, radius: 9 }, // al caer se queda en una pila de huesos y se vuelve a montar una vez
  necro: { hp: 34, speed: 24, damage: 4, radius: 9 }, // mantiene la distancia e invoca calaveras
  skull: { hp: 8, speed: 58, damage: 4, radius: 6 }, // la invoca el nigromante: rápida y frágil
  digger: { hp: 95, speed: 21, damage: 10, radius: 11 }, // lento; si te acercas, aplasta un círculo a su alrededor
  // Volcán Infernal
  lizard: { hp: 26, speed: 42, damage: 5, radius: 8 }, // veloz; deja un rastro de fuego en el suelo
  bomb: { hp: 30, speed: 30, damage: 4, radius: 9 }, // al llegar cerca se enciende y explota
  imp: { hp: 28, speed: 26, damage: 4, radius: 8 }, // lanza bolas de fuego en parábola (mortero) que dejan lava
  berserker: { hp: 85, speed: 23, damage: 12, radius: 11 }, // embiste en línea recta y se enfurece al perder vida
  boss: { hp: 320, speed: 17, damage: 20, radius: 21 },
};

// ───────────── Energía y ataque especial ─────────────

export const ENERGY_MAX = 100;
const ENERGY_START = 60;
const ENERGY_REGEN = 6; // por segundo (no regenera mientras se mantiene un especial)
const ENERGY_PER_KILL = 1.5;
export const HOLD_MIN = 8; // energía mínima para empezar un especial "mantenido"
export const TORRENT_LEN = 115;
export const WHIRL_R = 44;
export const DRAIN_R = 72;
export const RADIANCE_R = 80; // radio del halo de luz
export const RADIANCE_RAMP = 2.5; // segundos hasta el daño máximo manteniendo pulsado

// Zarzas (planta): ramas que giran alrededor del Gotchi durante unos segundos.
export const VINE_COUNT = 3;
export const VINE_LEN = 54;
export const VINE_TIME = 4;
const VINE_SPIN = 5.5; // rad/s
const VINE_HIT = 8; // daño por golpe (× multiplicador)
const VINE_HIT_CD = 0.6; // cada enemigo puede recibir un golpe de rama cada tanto
// Terremoto (tierra): zona fija que tiembla y daña a lo que hay dentro.
export const QUAKE_R = 90;
export const QUAKE_TIME = 2;
const QUAKE_TICK = 0.25;
const FIRE_R = 74;
const FIRE_TIME = 4;
const FIRE_TICK = 0.25;
const FIRE_SPEED = 34; // px/s: el charco avanza despacio hacia el enemigo más cercano
const FIRE_HIT = 5; // 16 golpes en 4 s = 80 en total si el enemigo se queda dentro
const QUAKE_HIT = 12; // daño por golpe (× multiplicador); 8 golpes en 2 s
// Ventisca (hielo): ola ancha que avanza en línea recta, atraviesa a todos los enemigos y los congela.
export const GUST_SPEED = 240;
export const GUST_LIFE = 0.75; // ~180 px de recorrido
export const GUST_HALF_W = 32; // mitad del ancho (la ola mide 64 px)
export const GUST_DEPTH = 14; // mitad del grosor del frente
export interface Gust {
  x: number;
  y: number;
  dx: number;
  dy: number;
  t: number;
  life: number;
  hit: number[];
}

/** Posición (relativa al Gotchi) del punto a distancia `s` del arranque de la rama `k`: se curva hacia atrás como un látigo. */
export function vinePoint(t: number, k: number, s: number) {
  const a = t * VINE_SPIN + (k * Math.PI * 2) / VINE_COUNT - s * 0.006;
  const r = 9 + s;
  return { x: Math.cos(a) * r, y: Math.sin(a) * r };
}

export type SpecialId = 'nova' | 'vines' | 'quake' | 'storm' | 'blizzard' | 'radiance' | 'torrent' | 'whirl' | 'drain' | 'shell';
export interface SpecialDef {
  id: SpecialId;
  name: string;
  icon: string;
  /** 'pulse': un toque gasta `amount` de energía de golpe y es más fuerte. 'hold': se mantiene pulsado y gasta `amount` por segundo. */
  mode: 'pulse' | 'hold';
  amount: number;
  info: string;
}

/** Ventajas de cada tipo de Gotchi en la expedición. */
export interface TypeMods {
  color: string;
  label: string;
  role: string; // tanque, cañón de cristal...
  dmg: number; // multiplicador de daño
  rate: number; // multiplicador de cadencia (>1 dispara más rápido)
  pierce: number; // enemigos extra que atraviesa cada disparo
  regen: number; // vida por segundo
  multi: number; // disparos por ráfaga
  slow: number; // 0 = nada; 0.5 = deja al enemigo a la mitad de velocidad
  vamp: number; // vida recuperada por impacto
  magnet: number; // multiplicador del imán de monedas
  hp: number; // multiplicador de vida máxima
  speed: number; // multiplicador de velocidad de movimiento
  shot: ShotKind; // aspecto y tamaño del disparo básico
  shotSpeed: number; // velocidad del disparo básico
  special: SpecialDef;
}
const base: Omit<TypeMods, 'color' | 'label' | 'role' | 'special'> = { dmg: 1, rate: 1, pierce: 0, regen: 0, multi: 1, slow: 0, vamp: 0, magnet: 1, hp: 1, speed: 1, shot: 'bolt', shotSpeed: SHOT_SPEED };
export const TYPE_MODS: Record<string, TypeMods> = {
  fuego: {
    ...base, color: '#ff7a2a', role: 'Cañón de cristal', label: 'Llamas: mucho daño, poca vida', dmg: 1.5, hp: 0.8, shot: 'flame',
    special: { id: 'nova', name: 'Nova ígnea', icon: '🔥', mode: 'pulse', amount: 50, info: 'charco de llamas que avanza en línea recta hacia el enemigo más cercano al lanzarla y quema con el tiempo' },
  },
  agua: {
    ...base, color: '#4aa8ff', role: 'Equilibrado', label: 'Chorro de agua que atraviesa enemigos', pierce: 1, hp: 1.1, shot: 'jet', shotSpeed: 250,
    special: { id: 'torrent', name: 'Torrente', icon: '💧', mode: 'hold', amount: 26, info: 'chorro continuo' },
  },
  planta: {
    ...base, color: '#5fd38d', role: 'Tanque', label: 'Hojas cortantes, regenera vida y aguanta', regen: 3, hp: 1.2, dmg: 1, shot: 'leaf',
    special: { id: 'vines', name: 'Zarzas', icon: '🌿', mode: 'pulse', amount: 55, info: 'ramas que giran a tu alrededor y golpean' },
  },
  tierra: {
    ...base, color: '#b08a5a', role: 'Tanque', label: 'Piedras rodantes que atraviesan hasta 3 enemigos', dmg: 1.4, rate: 0.85, hp: 1.3, speed: 0.95, pierce: 2, shot: 'rock', shotSpeed: 105,
    special: { id: 'quake', name: 'Terremoto', icon: '⛰️', mode: 'pulse', amount: 60, info: 'zona que tiembla 2 s y daña a todo lo que hay dentro' },
  },
  aire: {
    ...base, color: '#cfe8ff', role: 'Veloz', label: 'Ráfagas rápidas y más velocidad, poca vida', rate: 1.4, hp: 0.8, speed: 1.2, shot: 'wind',
    special: { id: 'whirl', name: 'Torbellino', icon: '🌪️', mode: 'hold', amount: 24, info: 'remolino que daña y empuja' },
  },
  rayo: {
    ...base, color: '#ffe040', role: 'Cañón de cristal', label: 'Rayos dobles muy rápidos, frágil', multi: 2, dmg: 0.85, hp: 0.75, shot: 'zap', shotSpeed: 420,
    special: { id: 'storm', name: 'Tormenta', icon: '⚡', mode: 'pulse', amount: 50, info: 'rayos sobre los 6 enemigos más cercanos' },
  },
  hielo: {
    ...base, color: '#9adfff', role: 'Control', label: 'Carámbanos que ralentizan', slow: 0.5, shot: 'shard',
    special: { id: 'blizzard', name: 'Ventisca', icon: '❄️', mode: 'pulse', amount: 50, info: 'ola de hielo ancha que atraviesa y congela' },
  },
  sombra: {
    ...base, color: '#a06af0', role: 'Asesino', label: 'Orbes que roban vida, algo frágil', vamp: 1.5, dmg: 1.15, hp: 0.85, shot: 'orb',
    special: { id: 'drain', name: 'Drenaje', icon: '🌑', mode: 'hold', amount: 26, info: 'absorbe vida de los enemigos' },
  },
  luz: {
    ...base, color: '#fff2a8', role: 'Apoyo', label: 'Destellos y gran imán de monedas', magnet: 2.2, dmg: 1.15, rate: 1.1, shot: 'glint',
    special: { id: 'radiance', name: 'Resplandor', icon: '✨', mode: 'hold', amount: 24, info: 'un halo que quema cada vez más y atrae el botín' },
  },
  metal: {
    ...base, color: '#c8d0e0', role: 'Tanque', label: 'Tornillos, mucha vida y poco daño', hp: 1.6, dmg: 0.95, shot: 'screw',
    special: { id: 'shell', name: 'Coraza', icon: '🛡️', mode: 'hold', amount: 22, info: 'casi no recibes daño' },
  },
};
export const modsOf = (type: string): TypeMods => TYPE_MODS[type] ?? TYPE_MODS.fuego;

export interface Enemy {
  id: number;
  kind: EnemyKind;
  x: number;
  y: number;
  hp: number;
  maxHp: number;
  hitCd: number;
  slowT: number;
  freeze: number; // congelado o aturdido: no se mueve ni ataca
  flash: number;
  variant: number; // jefes: 1..3 según la oleada (0 en el resto)
  vineCd: number; // espera hasta poder recibir otro golpe de rama
  // Inteligencia: máquina de estados sencilla (ver `enemyMove`)
  // perseguir, preparar ataque, embestir, saltar, recuperarse; y de los mapas nuevos: intangible, encenderse, desaparecer
  ai: 'chase' | 'wind' | 'dash' | 'leap' | 'rest' | 'phase' | 'arm' | 'blink';
  n: number; // contador libre de cada tipo (ataques seguidos, fase del jefe, rastro...)
  revived: boolean; // el esqueleto ya se volvió a montar una vez
  hpLock: number; // vida congelada mientras es intangible (los golpes recibidos se anulan)
  aiT: number; // tiempo que queda en el estado actual
  aiMax: number; // duración total del estado (para dibujar el aviso)
  cd: number; // espera hasta el próximo ataque
  auraCd: number; // el Golem: espera entre golpes de su aura
  locked: boolean; // la dirección/objetivo del ataque ya está fijada (el jugador puede reaccionar)
  dx: number;
  dy: number;
  tx: number;
  ty: number;
  side: number; // 1 o -1: hacia dónde da vueltas el Conde Vampiro
}
/** Proyectil enemigo (esquivable). */
export interface EShot {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  dmg: number;
  color?: string;
}
/** Zona fija en el suelo que daña a lo que hay dentro mientras dura (terremoto). */
export interface Zone {
  x: number;
  y: number;
  r: number;
  t: number;
  life: number;
  tick: number; // cuenta atrás hasta el siguiente golpe
  seed: number; // para dibujar las grietas siempre igual
  kind: 'quake' | 'fire';
  dx?: number; // dirección fija de avance (solo fuego), decidida al lanzarla
  dy?: number;
}
/** Charco que sigue haciendo daño un rato (ácido de la Cripta, lava del Volcán). */
export interface Pool {
  x: number;
  y: number;
  r: number;
  t: number;
  life: number;
  dmg: number;
  tick: number; // cuenta atrás hasta el siguiente golpe al jugador
  kind: 'acid' | 'lava';
}
/** Pila de huesos de un esqueleto caído: cuando `t` llega a 0 se vuelve a montar. */
export interface Grave {
  x: number;
  y: number;
  t: number;
  max: number;
  hp: number;
  maxHp: number;
}
/** Impacto marcado en el suelo: estalla cuando `t` llega a `max` y, si lleva `pool`, deja un charco. */
export interface Hazard {
  x: number;
  y: number;
  r: number;
  t: number;
  max: number;
  dmg: number;
  kind: 'curse' | 'meteor' | 'shell' | 'acid' | 'bone';
  pool?: { kind: Pool['kind']; life: number; r: number };
}
/** Efecto visual temporal de un especial (anillo expansivo o rayo). */
export interface Fx {
  kind: 'ring' | 'bolt' | 'beam';
  x: number;
  y: number;
  x2?: number; // extremo del haz (solo 'beam')
  y2?: number;
  r: number;
  t: number;
  life: number;
  color: string;
}
export interface Shot {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  dmg: number;
  pierce: number;
  hit: number[];
  kind: ShotKind; // proyectil normal o piedra rodante (tierra)
  r: number; // radio de impacto
  rot: number; // ángulo de giro (las piedras ruedan)
}
export interface Pickup {
  x: number;
  y: number;
  kind: PickupKind;
  value: number;
  age: number;
  fly: boolean;
}
export type Phase = 'playing' | 'won' | 'lost';

export interface Run {
  map: MapDef;
  hazards: Hazard[];
  hazCd: number;
  pools: Pool[];
  graves: Grave[];
  mods: TypeMods;
  t: number;
  x: number;
  y: number;
  faceLeft: boolean;
  moving: boolean;
  walk: number;
  hp: number;
  maxHp: number;
  lvlMul: number; // multiplicador de daño por nivel del Gotchi
  hurt: number;
  atkCd: number;
  wave: number; // 1..número de oleadas del mapa
  spawned: number; // monstruos normales ya sacados en esta oleada
  bossOut: boolean; // el jefe de esta oleada ya apareció
  breakT: number; // pausa entre oleadas
  power: number; // objetos de poder recogidos
  itemCd: number;
  energy: number;
  vineT: number; // segundos que le quedan a las ramas de las zarzas
  gusts: Gust[]; // olas de la ventisca en vuelo
  zones: Zone[]; // terremotos activos
  channel: boolean; // especial "mantenido" activo
  chT: number; // segundos que lleva activo el especial mantenido (el Resplandor crece con él)
  prevHeld: boolean;
  aim: { x: number; y: number }; // hacia dónde apunta el chorro
  fx: Fx[];
  ev: string[]; // eventos de sonido de este fotograma (el componente los reproduce y vacía)
  enemies: Enemy[];
  shots: Shot[];
  eshots: EShot[];
  pickups: Pickup[];
  coins: number;
  kills: number;
  spawnCd: number;
  phase: Phase;
  nextId: number;
}

export function createRun(type: string, level = 1, mapId: MapId = 'normal'): Run {
  const mods = modsOf(type);
  const bonus = 1 + 0.03 * (level - 1); // +3 % de vida y de daño por nivel
  const maxHp = Math.round(BASE_HP * mods.hp * bonus);
  const map = MAPS[mapId] ?? MAPS.normal;
  return {
    map,
    hazards: [],
    hazCd: 5,
    pools: [],
    graves: [],
    mods,
    lvlMul: bonus,
    t: 0,
    x: 0,
    y: 0,
    faceLeft: false,
    moving: false,
    walk: 0,
    hp: maxHp,
    maxHp,
    hurt: 0,
    atkCd: 0.3,
    wave: 1,
    spawned: 0,
    bossOut: false,
    breakT: 2,
    power: 0,
    itemCd: 4,
    energy: ENERGY_START,
    vineT: 0,
    gusts: [],
    zones: [],
    channel: false,
    chT: 0,
    prevHeld: false,
    aim: { x: 1, y: 0 },
    fx: [],
    ev: [],
    enemies: [],
    shots: [],
    eshots: [],
    pickups: [],
    coins: 0,
    kills: 0,
    spawnCd: 0.6,
    phase: 'playing',
    nextId: 1,
  };
}

const rnd = Math.random;
const dist = (ax: number, ay: number, bx: number, by: number) => Math.hypot(ax - bx, ay - by);

export const totalWaves = (run: Run) => run.map.waves.length;
const waveOf = (run: Run) => run.map.waves[Math.min(run.wave, totalWaves(run)) - 1];
/** Daño total del Gotchi: tipo × objetos de poder recogidos. */
export const damageMul = (run: Run) => run.mods.dmg * run.lvlMul * (1 + run.power * POWER_STEP);

function pickKind(run: Run): EnemyKind {
  const r = rnd();
  // Avance global (oleada + progreso dentro de ella): los tipos más duros van saliendo según avanza.
  const prog = run.wave - 1 + run.spawned / waveOf(run).quota;
  const roster = run.map.roster;
  if (roster) {
    // Plantel del mapa: cada tipo sube de 40 % a 100 % de su probabilidad durante la unidad de avance siguiente a `from`.
    let acc = 0;
    for (const s of roster) {
      if (prog < s.from) continue;
      acc += s.p * Math.min(1, 0.4 + (prog - s.from) * 0.6);
      if (r < acc) return s.kind;
    }
    return run.map.filler;
  }
  const brute = prog < 0.35 ? 0 : Math.min(0.28, 0.05 + (prog - 0.35) * 0.09);
  const bat = prog < 0.1 ? 0 : Math.min(0.4, 0.12 + prog * 0.1);
  if (r < brute) return 'brute';
  if (r < brute + bat) return 'bat';
  return 'slime';
}

/** Crea un enemigo en (x, y). Los jefes y los enemigos normales escalan con la oleada. */
function makeEnemy(run: Run, kind: EnemyKind, x: number, y: number): Enemy {
  const def = ENEMIES[kind];
  const w = waveOf(run);
  const hp = Math.round(kind === 'boss' ? w.bossHp : def.hp * w.hpMul);
  const e: Enemy = {
    id: run.nextId++,
    kind,
    x,
    y,
    hp,
    maxHp: hp,
    hitCd: 0,
    slowT: 0,
    freeze: 0,
    flash: 0,
    variant: kind === 'boss' ? Math.min(run.wave, totalWaves(run), 3) : 0,
    vineCd: 0,
    ai: 'chase',
    n: 0,
    revived: false,
    hpLock: 0,
    aiT: kind === 'bat' ? 1 + rnd() * 1.5 : kind === 'wraith' ? 1.5 + rnd() * 1.8 : 0,
    aiMax: 1,
    cd: kind === 'boss' ? 2 + rnd() : kind === 'necro' || kind === 'imp' ? 1.5 + rnd() * 2 : kind === 'berserker' || kind === 'digger' ? 1 + rnd() * 1.5 : 0,
    auraCd: 0,
    locked: false,
    dx: 0,
    dy: 0,
    tx: 0,
    ty: 0,
    side: rnd() < 0.5 ? 1 : -1,
  };
  run.enemies.push(e);
  return e;
}

function spawn(run: Run, kind: EnemyKind, viewR: number) {
  const a = rnd() * Math.PI * 2;
  const r = viewR + 14 + rnd() * 24;
  return makeEnemy(run, kind, run.x + Math.cos(a) * r, run.y + Math.sin(a) * r);
}

/** Solo para la sala de pruebas: coloca `n` enemigos del tipo dado a unos 100 px del Gotchi. */
export function debugSpawn(run: Run, kind: EnemyKind, n: number) {
  for (let i = 0; i < n; i++) {
    const a = rnd() * Math.PI * 2;
    makeEnemy(run, kind, run.x + Math.cos(a) * (95 + rnd() * 30), run.y + Math.sin(a) * (95 + rnd() * 30));
  }
}

/** Invoca refuerzos junto a (x, y) sin pasarse del tope de enemigos de la oleada. */
function summon(run: Run, kind: EnemyKind, n: number, x: number, y: number, spread = 16) {
  const room = waveOf(run).maxEnemies + 10 - run.enemies.length;
  for (let i = 0; i < Math.min(n, room); i++) {
    const a = rnd() * Math.PI * 2;
    makeEnemy(run, kind, x + Math.cos(a) * spread, y + Math.sin(a) * spread);
  }
}

/** Marca un impacto en el suelo (se ve en el mapa y estalla tras `delay` segundos). */
function mark(run: Run, kind: Hazard['kind'], x: number, y: number, r: number, delay: number, dmg: number, pool?: Hazard['pool']) {
  run.hazards.push({ x, y, r, t: 0, max: delay, dmg, kind, pool });
  if (run.hazards.length > 24) run.hazards.splice(0, run.hazards.length - 24);
}
/** Charco que sigue dañando un rato. */
function pool(run: Run, kind: Pool['kind'], x: number, y: number, r: number, life: number, dmg: number) {
  run.pools.push({ x, y, r, t: 0, life, dmg, tick: 0.2, kind });
  if (run.pools.length > 40) run.pools.splice(0, run.pools.length - 40);
}
/** Enemigos que ahora mismo no se pueden dañar (intangibles). */
const ghost = (e: Enemy) => (e.kind === 'wraith' && e.ai === 'phase') || (e.kind === 'boss' && e.ai === 'blink');

// ───────────── Inteligencia de enemigos y jefes ─────────────

const BAT_DASH = 190; // velocidad de la embestida del murciélago
const BAT_WIND = 0.65; // tiempo que se queda quieto antes de embestir
const BAT_LOCK = 0.28; // desde aquí (segundos antes de salir) la dirección ya está fijada
export const SLAM_R = 38; // aplastón del Rey Slime
export const STOMP_R = 74; // pisotón del Golem
export const AURA_R = 48; // aura que quema al Golem cerca
export const DIG_R = 38; // aplastón del Sepulturero
export const BOMB_R = 36; // explosión de la bomba de magma
export const IMP_R = 24; // impacto del mortero del diablillo
const BERS_DASH = 215; // carga del berserker
const BEH_DASH = 190; // carga del Behemot de Lava
const ESHOT_SPEED = 88;

const emit = (run: Run, name: string) => {
  if (run.ev.length < 40) run.ev.push(name);
};

/** Daño al jugador respetando la invulnerabilidad breve y la coraza. */
function damagePlayer(run: Run, dmg: number, shield: boolean, iframes = 0.5): boolean {
  if (run.hurt > 0) return false;
  run.hp -= dmg * (shield ? 0.15 : 1);
  run.hurt = shield ? 0.25 : iframes;
  emit(run, 'hurt');
  return true;
}
function slam(run: Run, x: number, y: number, r: number, dmg: number, color: string, shield: boolean) {
  run.fx.push({ kind: 'ring', x, y, r, t: 0, life: 0.5, color });
  emit(run, 'slam');
  if (dist(x, y, run.x, run.y) <= r + PLAYER_R * 0.5) damagePlayer(run, dmg, shield, 0.6);
}
function shootAt(run: Run, e: Enemy, dmg: number, spread: number, n: number, color?: string) {
  emit(run, 'eshot');
  const base = Math.atan2(run.y - e.y, run.x - e.x);
  for (let i = 0; i < n; i++) {
    const a = base + (n === 1 ? 0 : (i - (n - 1) / 2) * spread);
    run.eshots.push({ x: e.x, y: e.y - 4, vx: Math.cos(a) * ESHOT_SPEED, vy: Math.sin(a) * ESHOT_SPEED, life: 3.6, dmg, color });
  }
}

function shoot(run: Run, x: number, y: number, ang: number, dmg: number, color: string, speed = ESHOT_SPEED) {
  run.eshots.push({ x, y: y - 4, vx: Math.cos(ang) * speed, vy: Math.sin(ang) * speed, life: 3.8, dmg, color });
  if (run.eshots.length > 160) run.eshots.splice(0, run.eshots.length - 160);
}
/** Anillo de `n` proyectiles repartidos alrededor del enemigo. */
function ringShots(run: Run, e: Enemy, n: number, dmg: number, color: string, off = 0, speed = ESHOT_SPEED) {
  emit(run, 'eshot');
  for (let i = 0; i < n; i++) shoot(run, e.x, e.y, off + (i * Math.PI * 2) / n, dmg, color, speed);
}

interface MoveCtx {
  ux: number;
  uy: number;
  still: { vx: number; vy: number };
  chase: { vx: number; vy: number };
  slow: number;
}

/**
 * Jefes de la Cripta y del Volcán (uno por oleada, `e.variant` 1..3):
 * - Cripta 1, Abominación Podrida: escupe charcos de ácido que se quedan en el suelo; a media vida deja ácido al andar.
 * - Cripta 2, Lich Nocturno: se desvanece (intangible), reaparece cerca y lanza un anillo de proyectiles; enfurecido, invoca calaveras.
 * - Cripta 3, Coloso de Huesos: lluvia de huesos marcada en el suelo; al 66 % y al 33 % ruge: anillo de proyectiles y esqueletos.
 * - Volcán 1, Behemot de Lava: carga en línea recta y al parar golpea el suelo con una onda de proyectiles; enfurecido encadena dos cargas.
 * - Volcán 2, Archidemonio: alterna una espiral de proyectiles con una hilera de meteoritos hacia ti.
 * - Volcán 3, Titán de Magma: aura que quema, charcos de lava en anillo a su alrededor y, a media vida, estalla e invoca bombas.
 */
function newBossMove(run: Run, e: Enemy, dt: number, d: number, sp: number, W: WaveDef, shield: boolean, c: MoveCtx) {
  const { ux, uy, still, chase, slow } = c;
  const rage = e.hp < e.maxHp * 0.5;
  const TAU = Math.PI * 2;
  const crypt = run.map.id === 'dificil';
  const kite = (near: number, far: number, speed: number) => {
    if (rnd() < dt * 0.3) e.side = -e.side;
    if (d < near) return { vx: -ux * speed * 1.2, vy: -uy * speed * 1.2 };
    if (d > far) return { vx: ux * speed, vy: uy * speed };
    return { vx: -uy * e.side * speed * 0.8, vy: ux * e.side * speed * 0.8 };
  };

  if (crypt && e.variant === 1) {
    if (rage) {
      e.n -= dt;
      if (e.n <= 0) {
        pool(run, 'acid', e.x, e.y, 13, 4, 5 * W.dmgMul);
        e.n = 0.55;
      }
    }
    if (e.ai === 'wind') {
      e.flash = 0.06;
      if (e.aiT <= 0) {
        const n = rage ? 5 : 3;
        for (let i = 0; i < n; i++) {
          const a = rnd() * TAU;
          const r = i === 0 ? 0 : 30 + rnd() * 55;
          mark(run, 'acid', run.x + Math.cos(a) * r, run.y + Math.sin(a) * r, 24, 1, 10 * W.dmgMul, { kind: 'acid', life: 5, r: 22 });
        }
        emit(run, 'eshot');
        e.ai = 'chase';
        e.cd = rage ? 2.4 : 3.4;
      }
      return still;
    }
    if (e.cd <= 0 && d < 300) {
      e.ai = 'wind';
      e.aiT = e.aiMax = 0.8;
      emit(run, 'windup');
      return still;
    }
    return chase;
  }

  if (crypt && e.variant === 2) {
    switch (e.ai) {
      case 'blink': // desvanecido: intangible hasta reaparecer cerca del jugador
        e.flash = 0;
        if (e.aiT <= 0) {
          const a = rnd() * TAU;
          const r = 85 + rnd() * 35;
          e.x = run.x + Math.cos(a) * r;
          e.y = run.y + Math.sin(a) * r;
          e.ai = 'wind';
          e.aiT = e.aiMax = 0.65;
          emit(run, 'windup');
        }
        return still;
      case 'wind':
        e.flash = e.aiT < 0.3 ? 0.06 : 0;
        if (e.aiT <= 0) {
          ringShots(run, e, rage ? 16 : 11, 8 * W.dmgMul, '#7dff9a', rnd() * TAU);
          if (rage) summon(run, 'skull', 2, e.x, e.y, 12);
          e.ai = 'chase';
          e.cd = rage ? 2.2 : 3.2;
        }
        return still;
      default:
        if (e.cd <= 0) {
          e.ai = 'blink';
          e.aiT = 0.7;
          e.hpLock = e.hp;
          emit(run, 'dash');
          return still;
        }
        return kite(100, 150, 34 * slow);
    }
  }

  if (crypt && e.variant === 3) {
    const stage = e.hp < e.maxHp * 0.33 ? 2 : e.hp < e.maxHp * 0.66 ? 1 : 0;
    switch (e.ai) {
      case 'arm': // rugido: anillo de proyectiles y esqueletos nuevos
        e.flash = 0.06;
        if (e.aiT <= 0) {
          ringShots(run, e, 14, 8 * W.dmgMul, '#c8ffd8', rnd() * TAU, 80);
          summon(run, 'skeleton', 3, e.x, e.y, 28);
          run.fx.push({ kind: 'ring', x: e.x, y: e.y, r: 70, t: 0, life: 0.5, color: '#c8ffd8' });
          emit(run, 'slam');
          e.ai = 'chase';
          e.cd = 2;
        }
        return still;
      case 'wind': // lluvia de huesos marcada en el suelo alrededor del jugador
        if (e.aiT <= 0) {
          const n = 4 + e.n * 2;
          const off = rnd() * TAU;
          mark(run, 'bone', run.x, run.y, 22, 1.25, 11 * W.dmgMul);
          for (let i = 0; i < n; i++) {
            const a = off + (i * TAU) / n;
            const r = 45 + rnd() * 35;
            mark(run, 'bone', run.x + Math.cos(a) * r, run.y + Math.sin(a) * r, 22, 1.25 + (i % 2) * 0.2, 11 * W.dmgMul);
          }
          e.ai = 'chase';
          e.cd = 4.2 - e.n * 0.6;
        }
        return still;
      default:
        if (stage > e.n) {
          e.n = stage;
          e.ai = 'arm';
          e.aiT = e.aiMax = 1;
          emit(run, 'windup');
          return still;
        }
        if (e.cd <= 0) {
          e.ai = 'wind';
          e.aiT = e.aiMax = 0.6;
          emit(run, 'windup');
          return still;
        }
        return { vx: chase.vx * 0.9, vy: chase.vy * 0.9 };
    }
  }

  if (!crypt && e.variant === 1) {
    switch (e.ai) {
      case 'wind': // se prepara y fija la dirección de la carga
        e.flash = e.aiT < 0.3 ? 0.05 : 0;
        if (!e.locked && e.aiT <= 0.4) {
          e.locked = true;
          e.dx = ux;
          e.dy = uy;
        }
        if (e.aiT <= 0) {
          e.ai = 'dash';
          e.aiT = 0.65;
          emit(run, 'dash');
        }
        return still;
      case 'dash':
        if (e.aiT <= 0) {
          slam(run, e.x, e.y, 44, 16 * W.dmgMul, '#ff6a1a', shield);
          ringShots(run, e, 10, 7 * W.dmgMul, '#ff8a2a', rnd() * TAU, 95);
          if (e.n > 0) {
            e.n--;
            e.ai = 'wind';
            e.aiT = e.aiMax = 0.55;
            e.locked = false;
          } else {
            e.ai = 'rest';
            e.aiT = 1.1;
          }
        }
        return { vx: e.dx * BEH_DASH * slow, vy: e.dy * BEH_DASH * slow };
      case 'rest':
        if (e.aiT <= 0) {
          e.ai = 'chase';
          e.cd = 2.8;
        }
        return still;
      default:
        if (e.cd <= 0 && d < 270) {
          e.ai = 'wind';
          e.aiT = e.aiMax = 0.9;
          e.locked = false;
          e.n = rage ? 1 : 0; // enfurecido: encadena una segunda carga
          emit(run, 'windup');
          return still;
        }
        return chase;
    }
  }

  if (!crypt && e.variant === 2) {
    switch (e.ai) {
      case 'arm': // espiral de proyectiles mientras gira
        if (e.auraCd <= 0) {
          const ang = e.n * 0.55;
          const arms = rage ? 2 : 1;
          for (let k = 0; k < arms; k++) shoot(run, e.x, e.y, ang + k * Math.PI, 7 * W.dmgMul, '#ff8a2a', 92);
          e.n++;
          e.auraCd = 0.11;
          if (e.n % 3 === 0) emit(run, 'eshot');
        }
        if (e.aiT <= 0) {
          e.ai = 'chase';
          e.cd = 2.4;
        }
        return still;
      case 'wind': // hilera de meteoritos desde él hacia ti
        e.flash = e.aiT < 0.3 ? 0.06 : 0;
        if (e.aiT <= 0) {
          const base = Math.atan2(run.y - e.y, run.x - e.x);
          const lines = rage ? [-0.4, 0, 0.4] : [0];
          for (const off of lines) {
            for (let i = 0; i < 6; i++) {
              const dd = 30 + i * 30;
              const a = base + off;
              mark(run, 'shell', e.x + Math.cos(a) * dd, e.y + Math.sin(a) * dd, 28, 0.9 + i * 0.12, 13 * W.dmgMul, { kind: 'lava', life: 2.5, r: 18 });
            }
          }
          emit(run, 'slam');
          e.ai = 'chase';
          e.cd = 2.4;
        }
        return still;
      default:
        if (e.cd <= 0) {
          e.tx = 1 - e.tx; // alterna espiral y meteoritos
          if (e.tx) {
            e.ai = 'arm';
            e.aiT = e.aiMax = 2.6;
            e.auraCd = 0;
            e.n = 0;
          } else {
            e.ai = 'wind';
            e.aiT = e.aiMax = 0.8;
          }
          emit(run, 'windup');
          return still;
        }
        return kite(105, 155, 36 * slow);
    }
  }

  // Volcán 3, Titán de Magma
  if (d < AURA_R + PLAYER_R && e.auraCd <= 0 && damagePlayer(run, 7 * W.dmgMul, shield, 0.35)) e.auraCd = 0.5;
  switch (e.ai) {
    case 'wind': // erupción: charcos de lava en anillo a su alrededor (y uno donde estás)
      if (e.aiT <= 0) {
        const n = rage ? 8 : 6;
        const off = rnd() * TAU;
        for (let i = 0; i < n; i++) {
          const a = off + (i * TAU) / n;
          mark(run, 'shell', e.x + Math.cos(a) * 70, e.y + Math.sin(a) * 70, 24, 0.9, 12 * W.dmgMul, { kind: 'lava', life: 6, r: 26 });
        }
        mark(run, 'shell', run.x, run.y, 24, 0.9, 12 * W.dmgMul, { kind: 'lava', life: 6, r: 26 });
        emit(run, 'slam');
        e.ai = 'rest';
        e.aiT = 0.9;
      }
      return still;
    case 'arm': // a media vida estalla: onda de choque e invoca bombas de magma
      e.flash = Math.floor(run.t * 12) % 2 ? 0.05 : 0;
      if (e.aiT <= 0) {
        slam(run, e.x, e.y, 64, 16 * W.dmgMul, '#ff6a1a', shield);
        summon(run, 'bomb', 3, e.x, e.y, 34);
        e.ai = 'rest';
        e.aiT = 0.9;
      }
      return still;
    case 'rest':
      if (e.aiT <= 0) {
        e.ai = 'chase';
        e.cd = 4.2;
      }
      return still;
    default:
      if (!e.revived && rage) {
        e.revived = true;
        e.ai = 'arm';
        e.aiT = e.aiMax = 1.1;
        emit(run, 'windup');
        return still;
      }
      if (e.cd <= 0 && d < 230) {
        e.ai = 'wind';
        e.aiT = e.aiMax = 0.9;
        emit(run, 'windup');
        return still;
      }
      return chase;
  }
}

/**
 * Velocidad del enemigo este fotograma. Cada tipo tiene su comportamiento:
 * - Slime: avanza a saltitos.
 * - Murciélago: se acerca, se queda quieto un momento (aviso), fija la dirección y embiste rápido; luego descansa.
 * - Rey Slime (jefe 1): agacha, fija un punto y salta encima aplastando (zona marcada en el suelo).
 * - Conde Vampiro (jefe 2): mantiene la distancia, da vueltas y dispara abanicos de proyectiles esquivables.
 * - Golem (jefe 3): lento; quema si pasas cerca (aura) y de vez en cuando da un pisotón avisado.
 */
function enemyMove(run: Run, e: Enemy, dt: number, d: number, sp: number, W: WaveDef, shield: boolean) {
  const ux = (run.x - e.x) / d;
  const uy = (run.y - e.y) / d;
  const still = { vx: 0, vy: 0 };
  const slow = e.slowT > 0 ? 1 - run.mods.slow : 1;
  const chase = d > ENEMIES[e.kind].radius * 0.6 ? { vx: ux * sp, vy: uy * sp } : still;
  e.aiT -= dt;
  e.cd -= dt;
  e.auraCd -= dt;

  if (e.kind === 'slime') {
    const hop = Math.max(0, Math.sin(run.t * 3 + e.id)) * 3;
    return { vx: chase.vx * hop, vy: chase.vy * hop };
  }

  if (e.kind === 'bat') {
    switch (e.ai) {
      case 'wind':
        if (!e.locked && e.aiT <= BAT_LOCK) {
          e.locked = true;
          e.dx = ux;
          e.dy = uy;
        }
        if (e.aiT <= 0) {
          e.ai = 'dash';
          e.aiT = 0.4;
          emit(run, 'dash');
        }
        return still;
      case 'dash':
        if (e.aiT <= 0) {
          e.ai = 'rest';
          e.aiT = 0.7;
        }
        return { vx: e.dx * BAT_DASH * slow, vy: e.dy * BAT_DASH * slow };
      case 'rest':
        if (e.aiT <= 0) {
          e.ai = 'chase';
          e.aiT = 1.6 + rnd() * 1.4;
        }
        return still;
      default:
        if (e.aiT <= 0 && d < 115) {
          e.ai = 'wind';
          emit(run, 'windup');
          e.aiT = e.aiMax = BAT_WIND;
          e.locked = false;
          return still;
        }
        return chase;
    }
  }

  // ───── Cripta Maldita ─────
  if (e.kind === 'wraith') {
    // Espectro: sólido y lento un rato; después se vuelve intangible (no se le puede dañar) y se lanza al doble de velocidad.
    if (e.ai === 'phase') {
      if (e.aiT <= 0) {
        e.ai = 'chase';
        e.aiT = 2.4 + rnd() * 1.6;
      }
      return { vx: chase.vx * 2.1, vy: chase.vy * 2.1 };
    }
    if (e.aiT <= 0) {
      e.ai = 'phase';
      e.aiT = 1.5;
      e.hpLock = e.hp;
      emit(run, 'windup');
    }
    return { vx: chase.vx * 0.85, vy: chase.vy * 0.85 };
  }

  if (e.kind === 'skeleton') return chase; // el truco del esqueleto está en `reviveOrKill`

  if (e.kind === 'skull') {
    // Calavera: vuela en zigzag hacia ti
    const w = Math.sin(run.t * 6 + e.id) * 0.8;
    return { vx: (ux - uy * w) * sp, vy: (uy + ux * w) * sp };
  }

  if (e.kind === 'necro') {
    // Nigromante: mantiene la distancia y, de vez en cuando, se concentra (parpadea) e invoca calaveras.
    if (e.ai === 'wind') {
      e.flash = e.aiT < 0.35 ? 0.05 : 0;
      if (e.aiT <= 0) {
        summon(run, 'skull', run.wave >= 3 ? 3 : 2, e.x, e.y, 14);
        emit(run, 'dash');
        e.ai = 'chase';
        e.cd = 6 + rnd() * 2.5;
      }
      return still;
    }
    if (e.cd <= 0 && d < 240 && run.enemies.filter((o) => o.kind === 'skull').length < 9) {
      e.ai = 'wind';
      e.aiT = e.aiMax = 0.9;
      emit(run, 'windup');
      return still;
    }
    if (rnd() < dt * 0.3) e.side = -e.side;
    if (d < 95) return { vx: -ux * sp * 1.4, vy: -uy * sp * 1.4 };
    if (d > 150) return chase;
    return { vx: -uy * e.side * sp * 0.7, vy: ux * e.side * sp * 0.7 };
  }

  if (e.kind === 'digger') {
    // Sepulturero: lento y resistente; si te pegas a él alza la pala y aplasta un círculo a su alrededor.
    if (e.ai === 'wind') {
      if (e.aiT <= 0) {
        e.ai = 'rest';
        e.aiT = 0.7;
        slam(run, e.x, e.y, DIG_R, 13 * W.dmgMul, '#b8a070', shield);
      }
      return still;
    }
    if (e.ai === 'rest') {
      if (e.aiT <= 0) {
        e.ai = 'chase';
        e.cd = 3 + rnd() * 1.5;
      }
      return still;
    }
    if (e.cd <= 0 && d < DIG_R + 26) {
      e.ai = 'wind';
      e.aiT = e.aiMax = 0.8;
      emit(run, 'windup');
      return still;
    }
    return chase;
  }

  // ───── Volcán Infernal ─────
  if (e.kind === 'lizard') {
    // Salamandra: corre en zigzag y deja un rastro de lava que sigue quemando.
    if (e.cd <= 0 && d < 280) {
      pool(run, 'lava', e.x, e.y, 8, 2.6, 3 * W.dmgMul);
      e.cd = 0.3;
    }
    const w = Math.sin(run.t * 4 + e.id) * 0.45;
    return { vx: (ux - uy * w) * sp, vy: (uy + ux * w) * sp };
  }

  if (e.kind === 'bomb') {
    // Bomba de magma: al llegar cerca se enciende (parpadea) y estalla. Si la matas encendida, también estalla.
    if (e.ai === 'arm') {
      e.flash = Math.floor(run.t * 14) % 2 ? 0.05 : 0;
      if (e.aiT <= 0) {
        slam(run, e.x, e.y, BOMB_R, 15 * W.dmgMul, '#ff7a1a', shield);
        pool(run, 'lava', e.x, e.y, 16, 2.2, 3 * W.dmgMul);
        e.hp = 0;
      }
      return { vx: chase.vx * 0.4, vy: chase.vy * 0.4 };
    }
    if (d < 64) {
      e.ai = 'arm';
      e.aiT = e.aiMax = 0.95;
      emit(run, 'windup');
    }
    return chase;
  }

  if (e.kind === 'imp') {
    // Diablillo: flota a distancia y lanza bolas de fuego en parábola al lugar donde estás; cada una deja lava.
    if (e.ai === 'wind') {
      e.flash = e.aiT < 0.25 ? 0.05 : 0;
      if (e.aiT <= 0) {
        const n = run.wave >= 2 ? 2 : 1;
        for (let i = 0; i < n; i++) {
          const jx = i === 0 ? 0 : (rnd() - 0.5) * 90;
          const jy = i === 0 ? 0 : (rnd() - 0.5) * 90;
          mark(run, 'shell', run.x + jx, run.y + jy, IMP_R, 1.1, 9 * W.dmgMul, { kind: 'lava', life: 3.2, r: 20 });
        }
        emit(run, 'eshot');
        e.ai = 'chase';
        e.cd = 3.4 + rnd() * 1.4;
      }
      return still;
    }
    if (e.cd <= 0 && d < 250) {
      e.ai = 'wind';
      e.aiT = e.aiMax = 0.6;
      emit(run, 'windup');
      return still;
    }
    if (rnd() < dt * 0.3) e.side = -e.side;
    if (d < 90) return { vx: -ux * sp * 1.4, vy: -uy * sp * 1.4 };
    if (d > 155) return chase;
    return { vx: -uy * e.side * sp * 0.7, vy: ux * e.side * sp * 0.7 };
  }

  if (e.kind === 'berserker') {
    // Berserker: carga con aviso (línea roja) en línea recta, queda aturdido al terminar y se enfurece a media vida.
    const rage = e.hp < e.maxHp * 0.5;
    switch (e.ai) {
      case 'wind':
        e.flash = e.aiT < 0.3 ? 0.04 : 0;
        if (!e.locked && e.aiT <= 0.32) {
          e.locked = true;
          e.dx = ux;
          e.dy = uy;
        }
        if (e.aiT <= 0) {
          e.ai = 'dash';
          e.aiT = 0.55;
          emit(run, 'dash');
        }
        return still;
      case 'dash':
        if (e.aiT <= 0) {
          e.ai = 'rest';
          e.aiT = rage ? 0.8 : 1.3;
        }
        return { vx: e.dx * BERS_DASH * slow, vy: e.dy * BERS_DASH * slow };
      case 'rest':
        if (e.aiT <= 0) {
          e.ai = 'chase';
          e.cd = rage ? 1.6 : 2.8;
        }
        return still;
      default:
        if (e.cd <= 0 && d < 175) {
          e.ai = 'wind';
          e.aiT = e.aiMax = rage ? 0.7 : 0.95;
          e.locked = false;
          emit(run, 'windup');
          return still;
        }
        return rage ? { vx: chase.vx * 1.4, vy: chase.vy * 1.4 } : chase;
    }
  }

  // Jefes de la Cripta y del Volcán: cada uno con su propia mecánica (los de la Pradera siguen abajo)
  if (e.kind === 'boss' && run.map.id !== 'normal') return newBossMove(run, e, dt, d, sp, W, shield, { ux, uy, still, chase, slow });

  if (e.kind === 'boss' && e.variant === 1) {
    switch (e.ai) {
      case 'wind': // se agacha; a mitad fija el punto de aterrizaje
        if (!e.locked && e.aiT <= e.aiMax * 0.55) {
          e.locked = true;
          e.tx = run.x;
          e.ty = run.y;
        }
        if (e.aiT <= 0) {
          e.ai = 'leap';
          e.aiT = e.aiMax = 0.45;
          e.dx = (e.tx - e.x) / 0.45;
          e.dy = (e.ty - e.y) / 0.45;
        }
        return still;
      case 'leap':
        if (e.aiT <= 0) {
          e.ai = 'rest';
          e.aiT = 0.8;
          slam(run, e.x, e.y, SLAM_R, 16 * W.dmgMul, '#e04a4a', shield);
        }
        return { vx: e.dx, vy: e.dy };
      case 'rest':
        if (e.aiT <= 0) {
          e.ai = 'chase';
          e.cd = 2.6 + rnd() * 1.2;
        }
        return still;
      default:
        if (e.cd <= 0 && d < 190) {
          e.ai = 'wind';
          emit(run, 'windup');
          e.aiT = e.aiMax = 0.95;
          e.locked = false;
          return still;
        }
        return chase;
    }
  }

  if (e.kind === 'boss' && e.variant === 2) {
    if (e.ai === 'wind') {
      e.flash = 0.06; // parpadea antes de disparar
      if (e.aiT <= 0) {
        const rage = e.hp < e.maxHp * 0.5;
        shootAt(run, e, 8 * W.dmgMul, 0.3, rage ? 5 : 3);
        e.ai = 'chase';
        e.cd = rage ? 1.5 : 2.2;
      }
      return still;
    }
    if (e.cd <= 0) {
      e.ai = 'wind';
      e.aiT = e.aiMax = 0.45;
      return still;
    }
    // Mantiene la distancia (≈ 100-150 px) y da vueltas alrededor del jugador
    if (rnd() < dt * 0.3) e.side = -e.side;
    const sv = 40 * slow;
    if (d < 100) return { vx: -ux * sv * 1.2, vy: -uy * sv * 1.2 };
    if (d > 150) return { vx: ux * sv, vy: uy * sv };
    return { vx: -uy * e.side * sv * 0.8, vy: ux * e.side * sv * 0.8 };
  }

  if (e.kind === 'boss' && e.variant === 3) {
    // Aura: quema si te quedas pegado a él
    if (d < AURA_R + PLAYER_R && e.auraCd <= 0 && damagePlayer(run, 6 * W.dmgMul, shield, 0.35)) e.auraCd = 0.5;
    switch (e.ai) {
      case 'wind': // pisotón: zona marcada alrededor del Golem
        if (e.aiT <= 0) {
          e.ai = 'rest';
          e.aiT = 0.8;
          slam(run, e.x, e.y, STOMP_R, 14 * W.dmgMul, '#ff6a1a', shield);
        }
        return still;
      case 'rest':
        if (e.aiT <= 0) {
          e.ai = 'chase';
          e.cd = 5.5 + rnd() * 2;
        }
        return still;
      default:
        if (e.cd <= 0 && d < 130) {
          e.ai = 'wind';
          emit(run, 'windup');
          e.aiT = e.aiMax = 0.95;
          return still;
        }
        return chase;
    }
  }

  return chase; // bruto y cualquier otro: perseguir
}

// ───────────── Ataques especiales ─────────────

const enemiesIn = (run: Run, r: number) => run.enemies.filter((e) => e.hp > 0 && dist(e.x, e.y, run.x, run.y) <= r + ENEMIES[e.kind].radius);
const hurtEnemy = (e: Enemy, dmg: number) => {
  e.hp -= dmg;
  e.flash = 0.12;
};
const freezeFor = (e: Enemy, s: number) => (e.kind === 'boss' ? s * 0.35 : s); // el jefe aguanta mejor
const knock = (run: Run, e: Enemy, k: number) => {
  const d = dist(e.x, e.y, run.x, run.y) || 1;
  e.x += ((e.x - run.x) / d) * k;
  e.y += ((e.y - run.y) / d) * k;
};
const ring = (run: Run, r: number, color: string, life = 0.45) => run.fx.push({ kind: 'ring', x: run.x, y: run.y, r, t: 0, life, color });

/** Especiales de "pulso": un golpe fuerte que gasta de golpe la energía. */
function firePulse(run: Run, id: SpecialId) {
  emit(run, 'pulse');
  const m = run.mods;
  const S = (v: number) => v * damageMul(run);
  switch (id) {
    case 'nova':
      // Deja un charco de llamas en el suelo que quema con el tiempo (sin daño instantáneo)
      // La dirección se decide ahora, hacia el enemigo más cercano, y ya no cambia aunque ese enemigo muera
      const near = enemiesIn(run, 9999).sort((a, b) => dist(a.x, a.y, run.x, run.y) - dist(b.x, b.y, run.x, run.y))[0];
      let fdx = 0;
      let fdy = 0;
      if (near) {
        const d = dist(near.x, near.y, run.x, run.y) || 1;
        fdx = (near.x - run.x) / d;
        fdy = (near.y - run.y) / d;
      }
      run.zones.push({ x: run.x, y: run.y, r: FIRE_R, t: 0, life: FIRE_TIME, tick: 0.1, seed: Math.floor(rnd() * 1000), kind: 'fire', dx: fdx, dy: fdy });
      ring(run, FIRE_R, m.color, 0.5);
      break;
    case 'vines':
      run.vineT = VINE_TIME;
      ring(run, 26, m.color, 0.35);
      break;
    case 'quake':
      // La zona se queda en el suelo donde se lanzó (no sigue al Gotchi) y tiembla 2 s
      run.zones.push({ x: run.x, y: run.y, r: QUAKE_R, t: 0, life: QUAKE_TIME, tick: 0.1, seed: Math.floor(rnd() * 1000), kind: 'quake' });
      emit(run, 'slam');
      emit(run, 'rumble');
      break;
    case 'storm': {
      const targets = enemiesIn(run, 140)
        .sort((a, b) => dist(a.x, a.y, run.x, run.y) - dist(b.x, b.y, run.x, run.y))
        .slice(0, 6);
      for (const e of targets) {
        hurtEnemy(e, S(40));
        run.fx.push({ kind: 'bolt', x: e.x, y: e.y, r: 0, t: 0, life: 0.3, color: m.color });
      }
      ring(run, 20, m.color, 0.25);
      break;
    }
    case 'blizzard': {
      // Sale hacia el enemigo más cercano (o hacia donde mira el Gotchi si no hay ninguno)
      let best: Enemy | null = null;
      let bd = 180;
      for (const e of run.enemies) {
        const d = dist(e.x, e.y, run.x, run.y);
        if (e.hp > 0 && d < bd) {
          bd = d;
          best = e;
        }
      }
      const dir = best ? { x: (best.x - run.x) / (bd || 1), y: (best.y - run.y) / (bd || 1) } : { x: run.faceLeft ? -1 : 1, y: 0 };
      run.gusts.push({ x: run.x, y: run.y - 2, dx: dir.x, dy: dir.y, t: 0, life: GUST_LIFE, hit: [] });
      ring(run, 16, m.color, 0.3);
      break;
    }
    default:
      break;
  }
}

/** Terremoto: cada 0,25 s golpea a todos los enemigos que estén dentro de la zona. */
function zoneStep(run: Run, dt: number) {
  for (const z of run.zones) {
    z.t += dt;
    z.tick -= dt;
    if (z.kind === 'fire' && z.dx !== undefined && z.dy !== undefined) {
      // Avanza en línea recta, siempre en la dirección fijada al lanzarla
      z.x += z.dx * FIRE_SPEED * dt;
      z.y += z.dy * FIRE_SPEED * dt;
    }
    if (z.tick > 0) continue;
    const fire = z.kind === 'fire';
    z.tick += fire ? FIRE_TICK : QUAKE_TICK;
    for (const e of run.enemies) {
      if (e.hp > 0 && dist(e.x, e.y, z.x, z.y) <= z.r + ENEMIES[e.kind].radius * 0.5) {
        hurtEnemy(e, (fire ? FIRE_HIT : QUAKE_HIT) * damageMul(run));
        e.flash = 0.08;
      }
    }
  }
  run.zones = run.zones.filter((z) => z.t < z.life);
}

/** Ola de la ventisca: avanza, y cada enemigo que toca recibe daño y se congela (una sola vez); la atraviesa entera. */
function gustStep(run: Run, dt: number) {
  for (const g of run.gusts) {
    g.t += dt;
    g.x += g.dx * GUST_SPEED * dt;
    g.y += g.dy * GUST_SPEED * dt;
    for (const e of run.enemies) {
      if (e.hp <= 0 || g.hit.includes(e.id)) continue;
      const rx = e.x - g.x;
      const ry = e.y - g.y;
      const r = ENEMIES[e.kind].radius;
      const along = rx * g.dx + ry * g.dy;
      const across = Math.abs(rx * g.dy - ry * g.dx);
      if (Math.abs(along) <= GUST_DEPTH + r && across <= GUST_HALF_W + r) {
        g.hit.push(e.id);
        hurtEnemy(e, 24 * damageMul(run));
        e.freeze = Math.max(e.freeze, freezeFor(e, 2.5));
        emit(run, 'hit');
      }
    }
  }
  run.gusts = run.gusts.filter((g) => g.t < g.life);
}

/** Ramas de las zarzas: golpean a los enemigos que tocan mientras giran. */
function vineStep(run: Run, dt: number) {
  if (run.vineT <= 0) return;
  run.vineT = Math.max(0, run.vineT - dt);
  const hit = VINE_HIT * damageMul(run);
  for (const e of run.enemies) {
    e.vineCd = Math.max(0, e.vineCd - dt);
    if (e.hp <= 0 || e.vineCd > 0) continue;
    const reach = ENEMIES[e.kind].radius + 4;
    const rx = e.x - run.x;
    const ry = e.y - run.y;
    if (Math.hypot(rx, ry) > VINE_LEN + 9 + reach) continue; // lejos: ni se comprueba
    let touched = false;
    for (let k = 0; k < VINE_COUNT && !touched; k++) {
      for (let s = 0; s <= VINE_LEN; s += 7) {
        const p = vinePoint(run.t, k, s);
        if (Math.hypot(rx - p.x, ry - p.y) <= reach) {
          touched = true;
          break;
        }
      }
    }
    if (touched) {
      hurtEnemy(e, hit);
      e.vineCd = VINE_HIT_CD;
      knock(run, e, 5);
    }
  }
}

/** Especiales "mantenidos": efecto continuo mientras haya energía y el botón siga pulsado. */
function channelStep(run: Run, dt: number) {
  const m = run.mods;
  const dps = (v: number) => v * damageMul(run) * dt;
  switch (m.special.id) {
    case 'torrent': {
      let best: Enemy | null = null;
      let bd = 140;
      for (const e of run.enemies) {
        const d = dist(e.x, e.y, run.x, run.y);
        if (e.hp > 0 && d < bd) {
          bd = d;
          best = e;
        }
      }
      if (best) {
        const d = bd || 1;
        run.aim = { x: (best.x - run.x) / d, y: (best.y - run.y) / d };
      } else run.aim = { x: run.faceLeft ? -1 : 1, y: 0 };
      for (const e of run.enemies) {
        if (e.hp <= 0) continue;
        const rx = e.x - run.x;
        const ry = e.y - run.y;
        const along = rx * run.aim.x + ry * run.aim.y;
        const across = Math.abs(rx * run.aim.y - ry * run.aim.x);
        if (along > -4 && along < TORRENT_LEN + ENEMIES[e.kind].radius && across < ENEMIES[e.kind].radius + 6) {
          e.hp -= dps(58);
          e.flash = 0.08;
          if (m.slow) e.slowT = 0.5;
        }
      }
      break;
    }
    case 'whirl':
      for (const e of enemiesIn(run, WHIRL_R)) {
        e.hp -= dps(45);
        e.flash = 0.08;
        knock(run, e, 70 * dt);
      }
      break;
    case 'drain':
      for (const e of enemiesIn(run, DRAIN_R)) {
        const dmg = dps(32);
        e.hp -= dmg;
        e.flash = 0.08;
        run.hp = Math.min(run.maxHp, run.hp + dmg * 0.5);
      }
      break;
    case 'radiance': {
      // Daño progresivo: empieza flojo y llega al máximo tras RADIANCE_RAMP segundos pulsado
      const ramp = Math.min(1, run.chT / RADIANCE_RAMP);
      for (const e of enemiesIn(run, RADIANCE_R)) {
        e.hp -= dps(12 + 44 * ramp);
        e.flash = 0.08;
      }
      for (const p of run.pickups) if (dist(p.x, p.y, run.x, run.y) < RADIANCE_R) p.fly = true; // atrae el botín cercano
      break;
    }
    case 'shell':
      // Espinas: quien te toca mientras la coraza está activa sale herido.
      for (const e of enemiesIn(run, PLAYER_R + 6)) {
        e.hp -= dps(45);
        e.flash = 0.08;
      }
      break;
    default:
      break;
  }
}

const shield0 = (run: Run) => run.channel && run.mods.special.id === 'shell';

/** Peligro del mapa: marca círculos cerca del Gotchi (esquivables) y los hace estallar. */
function hazardStep(run: Run, dt: number, shield: boolean) {
  // Charcos (ácido, lava): dañan a quien se queda dentro
  for (const p of run.pools) {
    p.t += dt;
    p.tick -= dt;
    if (p.tick <= 0) {
      p.tick = 0.4;
      if (dist(p.x, p.y, run.x, run.y) <= p.r + PLAYER_R * 0.4) damagePlayer(run, p.dmg, shield, 0.35);
    }
  }
  run.pools = run.pools.filter((p) => p.t < p.life);
  // Pilas de huesos: el esqueleto se vuelve a montar
  for (const g of run.graves) g.t += dt;
  const risen = run.graves.filter((g) => g.t >= g.max);
  if (risen.length) {
    run.graves = run.graves.filter((g) => g.t < g.max);
    for (const g of risen) {
      const sk = makeEnemy(run, 'skeleton', g.x, g.y);
      sk.revived = true;
      sk.maxHp = g.maxHp;
      sk.hp = g.hp;
      emit(run, 'windup');
    }
  }

  // Impactos marcados (de enemigos y jefes): estallan al cumplirse su tiempo
  const live: Hazard[] = [];
  for (const h of run.hazards) {
    if (h.kind === 'curse' || h.kind === 'meteor') {
      live.push(h);
      continue;
    }
    h.t += dt;
    if (h.t < h.max) {
      live.push(h);
      continue;
    }
    run.fx.push({ kind: 'ring', x: h.x, y: h.y, r: h.r, t: 0, life: 0.45, color: h.kind === 'acid' ? '#9aff6a' : h.kind === 'bone' ? '#e8e4d0' : '#ff8a2a' });
    emit(run, 'slam');
    if (dist(h.x, h.y, run.x, run.y) <= h.r + PLAYER_R * 0.5) damagePlayer(run, h.dmg, shield, 0.6);
    if (h.pool) pool(run, h.pool.kind, h.x, h.y, h.pool.r, h.pool.life, h.dmg * 0.3);
  }
  run.hazards = live;

  const hz = run.map.hazard;
  if (!hz) return;
  run.hazCd -= dt;
  if (run.hazCd <= 0 && run.breakT <= 0) {
    const prog = Math.min(1, (run.wave - 1) / 2);
    run.hazCd = hz.every * (1 - 0.3 * prog) * (0.8 + rnd() * 0.4);
    const n = hz.count + (run.wave >= 3 ? 1 : 0);
    for (let i = 0; i < n; i++) {
      const a = rnd() * Math.PI * 2;
      const r = i === 0 ? rnd() * 36 : 30 + rnd() * 90; // el primero cae casi encima: obliga a moverse
      run.hazards.push({ x: run.x + Math.cos(a) * r, y: run.y + Math.sin(a) * r, r: hz.r, t: 0, max: hz.delay, dmg: hz.dmg * waveOf(run).dmgMul, kind: hz.kind });
    }
    if (run.hazards.length > 12) run.hazards.splice(0, run.hazards.length - 12);
  }
  for (const h of run.hazards) {
    if (h.kind !== 'curse' && h.kind !== 'meteor') continue; // los demás ya se han avanzado arriba
    h.t += dt;
    if (h.t >= h.max) {
      run.fx.push({ kind: 'ring', x: h.x, y: h.y, r: h.r, t: 0, life: 0.45, color: h.kind === 'meteor' ? '#ff8a2a' : '#8a6af0' });
      emit(run, 'slam');
      if (dist(h.x, h.y, run.x, run.y) <= h.r + PLAYER_R * 0.5) damagePlayer(run, h.dmg, shield, 0.6);
    }
  }
  run.hazards = run.hazards.filter((h) => h.t < h.max);
}

function drop(run: Run, e: Enemy) {
  const at = (kind: PickupKind, value: number, spread = 6) =>
    run.pickups.push({ x: e.x + (rnd() - 0.5) * spread * 2, y: e.y + (rnd() - 0.5) * spread * 2, kind, value, age: 0, fly: false });
  if (e.kind === 'boss') {
    for (let i = 0; i < 2 + run.wave; i++) at('rupee', 4, 18);
    at('heart', 40, 12);
    at('energy', 60, 12);
    if (run.power < MAX_POWER) at('power', 1, 12);
    at('magnet', 0, 12);
    return;
  }
  if (e.kind === 'skull') return; // la invocación no suelta nada
  if (e.kind === 'brute' || e.kind === 'digger' || e.kind === 'berserker' || e.kind === 'necro' || e.kind === 'imp') {
    if (rnd() < 0.6) at('rupee', 2);
  } else if (rnd() < 0.2) at('coin', 1);
  if (rnd() < 0.03) at('heart', 20);
  if (rnd() < 0.03) at('energy', 35);
  if (rnd() < 0.02) at('magnet', 0);
  if (run.pickups.length > MAX_PICKUPS) run.pickups.splice(0, run.pickups.length - MAX_PICKUPS);
}

/** Objeto de ayuda que aparece solo por el mapa, dentro de la zona visible: vida, energía o poder. */
function spawnItem(run: Run, viewR: number) {
  const a = rnd() * Math.PI * 2;
  const r = 40 + rnd() * Math.max(20, viewR * 0.75 - 40);
  const roll = rnd();
  let kind: PickupKind = roll < 0.3 ? 'heart' : roll < 0.7 ? 'energy' : 'power';
  if (kind === 'power' && run.power >= MAX_POWER) kind = 'energy';
  const value = kind === 'heart' ? 30 : kind === 'energy' ? 50 : 1;
  run.pickups.push({ x: run.x + Math.cos(a) * r, y: run.y + Math.sin(a) * r, kind, value, age: 0, fly: false });
  if (run.pickups.length > MAX_PICKUPS) run.pickups.splice(0, run.pickups.length - MAX_PICKUPS);
}

/** Avanza la partida `dt` segundos. `dir` es el vector del joystick (módulo 0..1). `viewR` = radio visible. */
export function stepRun(run: Run, dt: number, dir: { x: number; y: number }, viewR: number, special = false) {
  if (run.phase !== 'playing') return;
  const m = run.mods;
  const spc = m.special;
  run.t += dt;

  // Energía y ataque especial: de pulso (un toque, más fuerte) o mantenido (gasta mientras se pulsa)
  const pressed = special && !run.prevHeld;
  run.prevHeld = special;
  if (spc.mode === 'pulse') {
    if (pressed && run.energy >= spc.amount) {
      run.energy -= spc.amount;
      firePulse(run, spc.id);
    }
  } else {
    if (!run.channel && special && run.energy >= HOLD_MIN) {
      run.channel = true;
      run.chT = 0;
    }
    if (run.channel && (!special || run.energy <= 0)) run.channel = false;
    if (run.channel) {
      run.energy = Math.max(0, run.energy - spc.amount * dt);
      run.chT += dt;
      channelStep(run, dt);
    }
  }
  vineStep(run, dt);
  gustStep(run, dt);
  zoneStep(run, dt);
  hazardStep(run, dt, shield0(run));
  // Ni los especiales mantenidos ni las zarzas activas dejan regenerar energía mientras duran
  if (!run.channel && run.vineT <= 0) run.energy = Math.min(ENERGY_MAX, run.energy + ENERGY_REGEN * dt);
  for (const f of run.fx) f.t += dt;
  run.fx = run.fx.filter((f) => f.t < f.life);
  const shield = run.channel && spc.id === 'shell';

  // Movimiento del jugador
  const len = Math.hypot(dir.x, dir.y);
  run.moving = len > 0.08;
  if (run.moving) {
    const k = Math.min(1, len) / len;
    const speed = PLAYER_SPEED * m.speed * (run.channel && spc.id === 'whirl' ? 1.4 : shield ? 0.85 : 1);
    run.x += dir.x * k * speed * dt;
    run.y += dir.y * k * speed * dt;
    run.walk += dt * 10;
    if (Math.abs(dir.x) > 0.15) run.faceLeft = dir.x < 0;
  }
  run.hurt = Math.max(0, run.hurt - dt);
  if (m.regen > 0) run.hp = Math.min(run.maxHp, run.hp + m.regen * dt);

  // Oleadas: salen `quota` monstruos (cada vez más rápido) y después el jefe. Entre oleadas hay una pausa.
  const W = waveOf(run);
  if (run.breakT > 0) run.breakT -= dt;
  else if (run.spawned < W.quota) {
    run.spawnCd -= dt;
    if (run.spawnCd <= 0 && run.enemies.length < W.maxEnemies) {
      spawn(run, pickKind(run), viewR);
      run.spawned++;
      run.spawnCd = Math.max(0.28, W.interval * (1 - (0.45 * run.spawned) / W.quota));
    }
  } else if (!run.bossOut) {
    run.bossOut = true;
    spawn(run, 'boss', viewR);
  }

  // Objetos de ayuda por el mapa (vida, energía, poder)
  run.itemCd -= dt;
  if (run.itemCd <= 0) {
    spawnItem(run, viewR);
    run.itemCd = ITEM_EVERY * (0.7 + rnd() * 0.6);
  }

  // Ataque automático al enemigo más cercano
  run.atkCd -= dt;
  if (run.atkCd <= 0 && run.enemies.length) {
    const targets = run.enemies
      .map((e) => ({ e, d: dist(e.x, e.y, run.x, run.y) }))
      .filter((o) => o.d <= BASE_RANGE && !ghost(o.e))
      .sort((a, b) => a.d - b.d)
      .slice(0, m.multi);
    if (targets.length) {
      for (const { e } of targets) {
        if (m.shot === 'zap') {
          // El rayo no viaja: golpea al instante al objetivo y deja un haz visible un momento
          e.hp -= BASE_DAMAGE * damageMul(run);
          e.flash = 0.12;
          emit(run, 'hit');
          if (m.slow) e.slowT = 1.6;
          if (m.vamp) run.hp = Math.min(run.maxHp, run.hp + m.vamp);
          run.fx.push({ kind: 'beam', x: run.x, y: run.y - 6, x2: e.x, y2: e.y - 4, r: 0, t: 0, life: 0.16, color: m.color });
          continue;
        }
        const d = dist(e.x, e.y, run.x, run.y) || 1;
        run.shots.push({
          x: run.x,
          y: run.y - 6,
          vx: ((e.x - run.x) / d) * m.shotSpeed,
          vy: ((e.y - run.y) / d) * m.shotSpeed,
          life: BASE_RANGE / m.shotSpeed + (m.shot === 'rock' ? 0.45 : 0.25),
          dmg: BASE_DAMAGE * damageMul(run),
          pierce: m.pierce,
          hit: [],
          kind: m.shot,
          r: m.shot === 'rock' ? 8 : m.shot === 'jet' ? 4 : m.shot === 'flame' ? 4 : m.shot === 'orb' ? 4 : 3,
          rot: 0,
        });
      }
      run.atkCd = BASE_COOLDOWN / m.rate;
      emit(run, 'shot');
    } else {
      run.atkCd = 0.1;
    }
  }

  // Disparos
  for (const s of run.shots) {
    s.x += s.vx * dt;
    s.y += s.vy * dt;
    s.life -= dt;
    s.rot += (Math.hypot(s.vx, s.vy) * dt) / s.r;
    for (const e of run.enemies) {
      if (s.life <= 0) break;
      if (e.hp <= 0 || s.hit.includes(e.id) || ghost(e)) continue;
      if (dist(e.x, e.y - 4, s.x, s.y) > ENEMIES[e.kind].radius + s.r) continue;
      s.hit.push(e.id);
      e.hp -= s.dmg;
      e.flash = 0.12;
      emit(run, 'hit');
      if (m.slow) e.slowT = 1.6;
      if (m.vamp) run.hp = Math.min(run.maxHp, run.hp + m.vamp);
      if (s.pierce > 0) s.pierce--;
      else s.life = 0;
    }
  }
  run.shots = run.shots.filter((s) => s.life > 0);

  // Enemigos: perseguir, empujarse entre sí y hacer daño al tocar
  for (const e of run.enemies) {
    const def = ENEMIES[e.kind];
    e.flash = Math.max(0, e.flash - dt);
    e.hitCd = Math.max(0, e.hitCd - dt);
    e.slowT = Math.max(0, e.slowT - dt);
    e.freeze = Math.max(0, e.freeze - dt);
    if (ghost(e)) {
      e.hp = e.hpLock; // intangible: cualquier daño recibido este fotograma se anula
      e.flash = 0;
    }
    const d = dist(e.x, e.y, run.x, run.y) || 1;
    const sp = def.speed * run.map.speedMul * (e.slowT > 0 ? 1 - m.slow : 1);
    if (e.freeze <= 0) {
      const mv = enemyMove(run, e, dt, d, sp, W, shield);
      e.x += mv.vx * dt;
      e.y += mv.vy * dt;
    }
    if (e.freeze <= 0 && d < def.radius + PLAYER_R && e.hitCd <= 0 && run.hurt <= 0) {
      run.hp -= def.damage * W.dmgMul * (e.ai === 'dash' || e.ai === 'phase' ? 1.4 : 1) * (shield ? 0.15 : 1);
      emit(run, 'hurt');
      run.hurt = shield ? 0.25 : 0.55;
      e.hitCd = 0.9;
      // pequeño empujón hacia fuera
      e.x -= ((run.x - e.x) / d) * 7;
      e.y -= ((run.y - e.y) / d) * 7;
    }
  }
  // Proyectiles enemigos: avanzan en línea recta y se pueden esquivar
  for (const s of run.eshots) {
    s.x += s.vx * dt;
    s.y += s.vy * dt;
    s.life -= dt;
    if (s.life > 0 && dist(s.x, s.y, run.x, run.y) < PLAYER_R + 4 && damagePlayer(run, s.dmg, shield, 0.5)) s.life = 0;
  }
  run.eshots = run.eshots.filter((s) => s.life > 0);
  for (let i = 0; i < run.enemies.length; i++) {
    for (let j = i + 1; j < run.enemies.length; j++) {
      const a = run.enemies[i];
      const b = run.enemies[j];
      const min = (ENEMIES[a.kind].radius + ENEMIES[b.kind].radius) * 0.7;
      const d = dist(a.x, a.y, b.x, b.y);
      if (d > 0 && d < min) {
        const push = ((min - d) / d) * 0.5;
        a.x += (a.x - b.x) * push;
        a.y += (a.y - b.y) * push;
        b.x -= (a.x - b.x) * push;
        b.y -= (a.y - b.y) * push;
      }
    }
  }
  const dead = run.enemies.filter((e) => e.hp <= 0);
  for (const e of dead) {
    if (e.kind === 'skeleton' && !e.revived) {
      // Se queda en una pila de huesos y se vuelve a montar con parte de la vida (no cuenta como baja todavía)
      const hp = Math.max(1, Math.round(e.maxHp * 0.45));
      run.graves.push({ x: e.x, y: e.y, t: 0, max: 2.6, hp, maxHp: e.maxHp });
      continue;
    }
    if (e.kind === 'bomb' && e.ai === 'arm' && e.aiT > 0) {
      // Matarla encendida no la desactiva: estalla igualmente
      slam(run, e.x, e.y, BOMB_R, 15 * W.dmgMul, '#ff7a1a', shield);
      pool(run, 'lava', e.x, e.y, 16, 2.2, 3 * W.dmgMul);
    }
    if (e.kind === 'skull') continue; // las invocaciones no cuentan como bajas ni dan energía
    run.kills++;
    emit(run, 'kill');
    // Las zarzas matan en masa: mientras están activas, cada muerte devuelve solo un tercio de energía
    run.energy = Math.min(ENERGY_MAX, run.energy + (run.vineT > 0 ? ENERGY_PER_KILL / 3 : ENERGY_PER_KILL));
    drop(run, e);
    if (e.kind === 'boss') {
      // Jefe caído: siguiente oleada (o victoria si era la última)
      run.wave++;
      run.spawned = 0;
      run.bossOut = false;
      run.breakT = WAVE_BREAK;
      run.spawnCd = 0.6;
    }
  }
  if (dead.length) run.enemies = run.enemies.filter((e) => e.hp > 0);

  // Botín: el imán atrae lo cercano y se recoge al tocarlo
  const magnetR = BASE_MAGNET * m.magnet;
  for (const p of run.pickups) {
    p.age += dt;
    const d = dist(p.x, p.y, run.x, run.y) || 1;
    if (d < magnetR || p.fly) {
      p.fly = true;
      const sp = 170 * dt;
      p.x += ((run.x - p.x) / d) * Math.min(sp, d);
      p.y += ((run.y - p.y) / d) * Math.min(sp, d);
    }
  }
  const keep: Pickup[] = [];
  for (const p of run.pickups) {
    if (dist(p.x, p.y, run.x, run.y) > COLLECT_R) {
      keep.push(p);
      continue;
    }
    emit(run, p.kind === 'coin' || p.kind === 'rupee' ? 'coin' : 'item');
    if (p.kind === 'coin' || p.kind === 'rupee') run.coins += Math.max(1, Math.round(p.value * run.map.coinMul));
    else if (p.kind === 'heart') {
      run.hp = Math.min(run.maxHp, run.hp + (run.maxHp * p.value) / 100);
      ring(run, 18, '#ff6b7d', 0.4);
    } else if (p.kind === 'energy') {
      run.energy = Math.min(ENERGY_MAX, run.energy + p.value);
      ring(run, 18, '#4aa8ff', 0.4);
    } else if (p.kind === 'power') {
      run.power = Math.min(MAX_POWER, run.power + p.value);
      ring(run, 20, '#ff8a2a', 0.5);
    } else for (const q of run.pickups) q.fly = true; // imán: atrae todo lo que hay en el suelo
  }
  run.pickups = keep;

  if (run.hp <= 0) {
    run.hp = 0;
    run.phase = 'lost';
  } else if (run.wave > totalWaves(run)) {
    run.phase = 'won';
  }
}

/** Monedas que se lleva el jugador: todas si completa las 3 oleadas, la mitad si cae. */
/** Experiencia de la expedición: 1 por enemigo, 30 por oleada superada y 50 extra si se completa. */
export function xpOf(run: Run): number {
  const waves = run.phase === 'won' ? totalWaves(run) : Math.max(0, run.wave - 1);
  return Math.round((run.kills + waves * 30 + (run.phase === 'won' ? 50 : 0)) * run.map.xpMul);
}

export function rewardOf(run: Run): number {
  return run.phase === 'won' ? run.coins : Math.floor(run.coins / 2);
}
