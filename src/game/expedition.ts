// Lógica pura del minijuego "Expedición": arena 2D infinita vista desde arriba. El Gotchi se mueve
// con un joystick y ataca solo al enemigo más cercano; los enemigos sueltan monedas y objetos.
// Sin React ni canvas: `stepRun` avanza la simulación y el componente solo la dibuja.

export const RUN_SECONDS = 60;
export const BOSS_AT = 40;
export const PLAYER_SPEED = 72; // px de juego por segundo
export const PLAYER_R = 8;
const BASE_HP = 100;
const BASE_RANGE = 95;
const BASE_COOLDOWN = 0.7;
const BASE_DAMAGE = 10;
const SHOT_SPEED = 180;
const BASE_MAGNET = 30;
const COLLECT_R = 11;
const MAX_ENEMIES = 38;
const MAX_PICKUPS = 90;

export type EnemyKind = 'slime' | 'bat' | 'brute' | 'boss';
export type PickupKind = 'coin' | 'rupee' | 'heart' | 'magnet';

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
  boss: { hp: 320, speed: 17, damage: 20, radius: 21 },
};

/** Ventajas de cada tipo de Gotchi en la expedición. */
export interface TypeMods {
  color: string;
  label: string;
  dmg: number; // multiplicador de daño
  rate: number; // multiplicador de cadencia (>1 dispara más rápido)
  pierce: number; // enemigos extra que atraviesa cada disparo
  regen: number; // vida por segundo
  multi: number; // disparos por ráfaga
  slow: number; // 0 = nada; 0.5 = deja al enemigo a la mitad de velocidad
  vamp: number; // vida recuperada por impacto
  magnet: number; // multiplicador del imán de monedas
  hp: number; // multiplicador de vida máxima
}
const base: Omit<TypeMods, 'color' | 'label'> = { dmg: 1, rate: 1, pierce: 0, regen: 0, multi: 1, slow: 0, vamp: 0, magnet: 1, hp: 1 };
export const TYPE_MODS: Record<string, TypeMods> = {
  fuego: { ...base, color: '#ff7a2a', label: 'Bolas de fuego: más daño', dmg: 1.35 },
  agua: { ...base, color: '#4aa8ff', label: 'Chorros que atraviesan enemigos', pierce: 1 },
  planta: { ...base, color: '#5fd38d', label: 'Semillas y regenera vida', regen: 2.5 },
  tierra: { ...base, color: '#b08a5a', label: 'Rocas lentas pero potentes', dmg: 1.5, rate: 0.8 },
  aire: { ...base, color: '#cfe8ff', label: 'Ráfagas: dispara más rápido', rate: 1.4 },
  rayo: { ...base, color: '#ffe040', label: 'Descargas dobles', multi: 2 },
  hielo: { ...base, color: '#9adfff', label: 'Carámbanos que ralentizan', slow: 0.5 },
  sombra: { ...base, color: '#a06af0', label: 'Orbes que roban vida', vamp: 1.5 },
  luz: { ...base, color: '#fff2a8', label: 'Destellos y gran imán de monedas', magnet: 2.2 },
  metal: { ...base, color: '#c8d0e0', label: 'Tornillos y más vida', hp: 1.45 },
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
  flash: number;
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
  mods: TypeMods;
  t: number;
  x: number;
  y: number;
  faceLeft: boolean;
  moving: boolean;
  walk: number;
  hp: number;
  maxHp: number;
  hurt: number;
  atkCd: number;
  enemies: Enemy[];
  shots: Shot[];
  pickups: Pickup[];
  coins: number;
  kills: number;
  spawnCd: number;
  bossDone: boolean;
  phase: Phase;
  nextId: number;
}

export function createRun(type: string): Run {
  const mods = modsOf(type);
  const maxHp = Math.round(BASE_HP * mods.hp);
  return {
    mods,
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
    enemies: [],
    shots: [],
    pickups: [],
    coins: 0,
    kills: 0,
    spawnCd: 0.6,
    bossDone: false,
    phase: 'playing',
    nextId: 1,
  };
}

const rnd = Math.random;
const dist = (ax: number, ay: number, bx: number, by: number) => Math.hypot(ax - bx, ay - by);

function pickKind(t: number): EnemyKind {
  const r = rnd();
  const brute = t < 14 ? 0 : Math.min(0.2, 0.05 + (t - 14) * 0.004);
  const bat = t < 5 ? 0 : Math.min(0.38, 0.12 + t * 0.005);
  if (r < brute) return 'brute';
  if (r < brute + bat) return 'bat';
  return 'slime';
}

function spawn(run: Run, kind: EnemyKind, viewR: number) {
  const a = rnd() * Math.PI * 2;
  const r = viewR + 14 + rnd() * 24;
  const def = ENEMIES[kind];
  // Los enemigos se vuelven algo más duros con el tiempo.
  const hp = Math.round(def.hp * (1 + run.t / 70));
  run.enemies.push({
    id: run.nextId++,
    kind,
    x: run.x + Math.cos(a) * r,
    y: run.y + Math.sin(a) * r,
    hp,
    maxHp: hp,
    hitCd: 0,
    slowT: 0,
    flash: 0,
  });
}

function drop(run: Run, e: Enemy) {
  const at = (kind: PickupKind, value: number, spread = 6) =>
    run.pickups.push({ x: e.x + (rnd() - 0.5) * spread * 2, y: e.y + (rnd() - 0.5) * spread * 2, kind, value, age: 0, fly: false });
  if (e.kind === 'boss') {
    for (let i = 0; i < 5; i++) at('rupee', 5, 16);
    at('heart', 30, 10);
    at('magnet', 0, 10);
    return;
  }
  if (e.kind === 'brute') at('rupee', 5);
  else if (rnd() < 0.55) at('coin', 1);
  if (rnd() < 0.04) at('heart', 25);
  if (rnd() < 0.025) at('magnet', 0);
  if (run.pickups.length > MAX_PICKUPS) run.pickups.splice(0, run.pickups.length - MAX_PICKUPS);
}

/** Avanza la partida `dt` segundos. `dir` es el vector del joystick (módulo 0..1). `viewR` = radio visible. */
export function stepRun(run: Run, dt: number, dir: { x: number; y: number }, viewR: number) {
  if (run.phase !== 'playing') return;
  const m = run.mods;
  run.t += dt;

  // Movimiento del jugador
  const len = Math.hypot(dir.x, dir.y);
  run.moving = len > 0.08;
  if (run.moving) {
    const k = Math.min(1, len) / len;
    run.x += dir.x * k * PLAYER_SPEED * dt;
    run.y += dir.y * k * PLAYER_SPEED * dt;
    run.walk += dt * 10;
    if (Math.abs(dir.x) > 0.15) run.faceLeft = dir.x < 0;
  }
  run.hurt = Math.max(0, run.hurt - dt);
  if (m.regen > 0) run.hp = Math.min(run.maxHp, run.hp + m.regen * dt);

  // Aparición de enemigos (más rápido cuanto más avanza la partida)
  run.spawnCd -= dt;
  if (run.spawnCd <= 0 && run.enemies.length < MAX_ENEMIES) {
    spawn(run, pickKind(run.t), viewR);
    run.spawnCd = Math.max(0.3, 1.05 - run.t * 0.0125);
  }
  if (!run.bossDone && run.t >= BOSS_AT) {
    run.bossDone = true;
    spawn(run, 'boss', viewR);
  }

  // Ataque automático al enemigo más cercano
  run.atkCd -= dt;
  if (run.atkCd <= 0 && run.enemies.length) {
    const targets = run.enemies
      .map((e) => ({ e, d: dist(e.x, e.y, run.x, run.y) }))
      .filter((o) => o.d <= BASE_RANGE)
      .sort((a, b) => a.d - b.d)
      .slice(0, m.multi);
    if (targets.length) {
      for (const { e } of targets) {
        const d = dist(e.x, e.y, run.x, run.y) || 1;
        run.shots.push({
          x: run.x,
          y: run.y - 6,
          vx: ((e.x - run.x) / d) * SHOT_SPEED,
          vy: ((e.y - run.y) / d) * SHOT_SPEED,
          life: BASE_RANGE / SHOT_SPEED + 0.25,
          dmg: BASE_DAMAGE * m.dmg,
          pierce: m.pierce,
          hit: [],
        });
      }
      run.atkCd = BASE_COOLDOWN / m.rate;
    } else {
      run.atkCd = 0.1;
    }
  }

  // Disparos
  for (const s of run.shots) {
    s.x += s.vx * dt;
    s.y += s.vy * dt;
    s.life -= dt;
    for (const e of run.enemies) {
      if (s.life <= 0) break;
      if (e.hp <= 0 || s.hit.includes(e.id)) continue;
      if (dist(e.x, e.y - 4, s.x, s.y) > ENEMIES[e.kind].radius + 3) continue;
      s.hit.push(e.id);
      e.hp -= s.dmg;
      e.flash = 0.12;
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
    const d = dist(e.x, e.y, run.x, run.y) || 1;
    const sp = def.speed * (e.slowT > 0 ? 1 - m.slow : 1);
    if (d > def.radius * 0.6) {
      e.x += ((run.x - e.x) / d) * sp * dt;
      e.y += ((run.y - e.y) / d) * sp * dt;
    }
    if (d < def.radius + PLAYER_R && e.hitCd <= 0 && run.hurt <= 0) {
      run.hp -= def.damage;
      run.hurt = 0.55;
      e.hitCd = 0.9;
      // pequeño empujón hacia fuera
      e.x -= ((run.x - e.x) / d) * 7;
      e.y -= ((run.y - e.y) / d) * 7;
    }
  }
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
    run.kills++;
    drop(run, e);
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
    if (p.kind === 'coin' || p.kind === 'rupee') run.coins += p.value;
    else if (p.kind === 'heart') run.hp = Math.min(run.maxHp, run.hp + (run.maxHp * p.value) / 100);
    else for (const q of run.pickups) q.fly = true; // imán: atrae todo lo que hay en el suelo
  }
  run.pickups = keep;

  if (run.hp <= 0) {
    run.hp = 0;
    run.phase = 'lost';
  } else if (run.t >= RUN_SECONDS) {
    run.t = RUN_SECONDS;
    run.phase = 'won';
  }
}

/** Monedas que se lleva el jugador: todas si aguanta el minuto, la mitad si cae. */
export function rewardOf(run: Run): number {
  return run.phase === 'won' ? run.coins : Math.floor(run.coins / 2);
}
