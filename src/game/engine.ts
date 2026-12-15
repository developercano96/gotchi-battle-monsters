// Motor del Tamagotchi: lógica pura, sin React ni DOM. Todo el tiempo va en milisegundos
// "de juego"; la interfaz decide cuánto avanza el reloj (tiempo real o acelerado para pruebas).
import { CREATURES } from '@/sprites/creatures';
import type { FoodItem, ToyItem } from './items';

export const HOUR = 3_600_000;
export const MINUTE = 60_000;

/** Máximo de tiempo real que se simula al volver a abrir la app (evita muertes injustas). */
export const OFFLINE_CAP_MS = 12 * HOUR;

export type CallKind = 'hungry' | 'sad' | 'sick' | 'poop' | 'tired' | 'mischief';
export type Stage = 'Cría' | 'Joven' | 'Adulto';

export interface Pet {
  v: 1;
  speciesId: number;
  ageMs: number;
  hunger: number; // 100 = saciado, 0 = hambriento
  happiness: number;
  energy: number;
  hygiene: number;
  health: number;
  poop: number;
  digest: number;
  weight: number;
  discipline: number;
  careMistakes: number;
  sick: boolean;
  sleeping: boolean;
  callKind: CallKind | null;
  callSince: number;
  alive: boolean;
  diedOf: string | null;
  xp: number; // experiencia total acumulada (el nivel sale de aquí)
  sleepFrom?: number; // energía que tenía al apagar la luz (para dar XP solo si descansa de verdad)
}

export type GameEvent = 'poop' | 'sick' | 'wake' | 'call' | 'mistake' | 'died';

export interface ActionResult {
  pet: Pet;
  msg: string;
  ok: boolean;
}

const clamp = (n: number, lo = 0, hi = 100) => Math.min(hi, Math.max(lo, n));

export function speciesOf(id: number) {
  return CREATURES.find((c) => c.id === id) ?? CREATURES[0];
}

export function newPet(speciesId?: number): Pet {
  const id = speciesId ?? CREATURES[Math.floor(Math.random() * CREATURES.length)].id;
  return {
    v: 1,
    speciesId: id,
    ageMs: 0,
    hunger: 80,
    happiness: 80,
    energy: 90,
    hygiene: 100,
    health: 100,
    poop: 0,
    digest: 0,
    weight: 8,
    discipline: 0,
    careMistakes: 0,
    sick: false,
    sleeping: false,
    callKind: null,
    callSince: 0,
    alive: true,
    diedOf: null,
    xp: 0,
  };
}

// ───────────── Experiencia y niveles ─────────────
export const MAX_LEVEL = 30;
/** Experiencia que cuesta pasar del nivel lvl al siguiente: 40, 60, 80... */
export const xpToNext = (lvl: number) => 40 + 20 * (lvl - 1);
/** Experiencia total necesaria para llegar al nivel lvl. */
export function xpAt(lvl: number) {
  let n = 0;
  for (let i = 1; i < lvl; i++) n += xpToNext(i);
  return n;
}
export function levelOf(xp: number) {
  let lvl = 1;
  let left = Math.max(0, xp);
  while (lvl < MAX_LEVEL && left >= xpToNext(lvl)) {
    left -= xpToNext(lvl);
    lvl++;
  }
  return lvl;
}
/** Progreso dentro del nivel actual: experiencia ganada y la que hace falta (0/0 en el nivel máximo). */
export function levelProgress(xp: number) {
  const lvl = levelOf(xp);
  if (lvl >= MAX_LEVEL) return { lvl, cur: 0, need: 0, frac: 1 };
  const cur = xp - xpAt(lvl);
  const need = xpToNext(lvl);
  return { lvl, cur, need, frac: cur / need };
}
/** Monedas de premio al alcanzar un nivel. */
export const levelCoins = (lvl: number) => 10 * lvl;
/** Bonus de la expedición por nivel: +3 % de vida y de daño por cada nivel por encima del 1. */
export const levelBonus = (lvl: number) => 1 + 0.03 * (lvl - 1);

/** Suma experiencia a una mascota viva. */
export function gainXp(p: Pet, amount: number): Pet {
  return p.alive && amount > 0 ? { ...p, xp: p.xp + Math.round(amount) } : p;
}
/** Experiencia que da cada acción del tamagotchi (solo cuando sale bien). */
const XP = { meal: 4, snack: 2, play: 5, clean: 3, medicine: 6, scold: 5, wake: 4 };
/** Descansar solo da XP si recupera al menos esta energía entre apagar y encender la luz. */
const MIN_REST_GAIN = 30;
/** Jugar con el ánimo (casi) al máximo no da XP. */
const PLAY_XP_MAX_HAPPINESS = 95;

export function stageOf(ageMs: number): Stage {
  if (ageMs < 12 * HOUR) return 'Cría';
  if (ageMs < 48 * HOUR) return 'Joven';
  return 'Adulto';
}

export function ageLabel(ageMs: number) {
  const days = Math.floor(ageMs / (24 * HOUR));
  const hours = Math.floor((ageMs % (24 * HOUR)) / HOUR);
  return days > 0 ? `${days} d ${hours} h` : `${hours} h`;
}

/** Qué necesita ahora mismo (por prioridad), sin contar las travesuras. */
function needOf(p: Pet): CallKind | null {
  if (p.sleeping) return null;
  if (p.sick) return 'sick';
  if (p.hunger < 25) return 'hungry';
  if (p.poop >= 1) return 'poop';
  if (p.energy < 20) return 'tired';
  if (p.happiness < 25) return 'sad';
  return null;
}

/** Hace avanzar al Gotchi `dtMs` de tiempo de juego, en pasos de 6 minutos. */
export function advance(
  prev: Pet,
  dtMs: number,
  rand: () => number = Math.random,
): { pet: Pet; events: GameEvent[] } {
  const events: GameEvent[] = [];
  if (!prev.alive || dtMs <= 0) return { pet: prev, events };
  const p: Pet = { ...prev };
  let remaining = Math.min(dtMs, 72 * HOUR);
  const STEP = HOUR / 10;

  while (remaining > 0 && p.alive) {
    const dt = Math.min(STEP, remaining);
    remaining -= dt;
    const h = dt / HOUR;
    p.ageMs += dt;

    if (p.sleeping) {
      p.energy = clamp(p.energy + 14 * h);
      p.hunger = clamp(p.hunger - 3 * h);
      p.hygiene = clamp(p.hygiene - 1 * h);
      if (p.energy >= 100) {
        p.sleeping = false;
        events.push('wake');
      }
    } else {
      p.energy = clamp(p.energy - 4 * h);
      p.hunger = clamp(p.hunger - 7 * h);
      p.hygiene = clamp(p.hygiene - 2 * h);
      p.happiness = clamp(p.happiness - 5 * h - p.poop * 2 * h - (p.energy < 15 ? 4 * h : 0));
      p.digest += 0.5 * h;
      if (p.digest >= 1) {
        p.digest -= 1;
        if (p.poop < 4) {
          p.poop += 1;
          events.push('poop');
        }
      }
    }
    p.hygiene = clamp(p.hygiene - p.poop * 3 * h);

    if (!p.sick) {
      let risk = 0;
      if (p.poop >= 2) risk += 0.12;
      if (p.hygiene < 20) risk += 0.2;
      if (p.hunger <= 0) risk += 0.2;
      if (p.weight >= 18) risk += 0.1;
      if (risk > 0 && rand() < risk * h) {
        p.sick = true;
        events.push('sick');
      }
    } else {
      p.happiness = clamp(p.happiness - 3 * h);
    }

    let dHealth = 0;
    if (p.sick) dHealth -= 6;
    if (p.hunger <= 0) dHealth -= 4;
    if (!p.sick && p.hunger > 30 && p.hygiene > 30) dHealth += 2;
    p.health = clamp(p.health + dHealth * h);
    if (p.health <= 0) {
      p.alive = false;
      p.diedOf = p.sick ? 'enfermedad' : 'hambre';
      p.callKind = null;
      events.push('died');
      break;
    }

    // Llamadas de atención y errores de cuidado
    let want = needOf(p);
    if (!want && !p.sleeping) {
      if (p.callKind === 'mischief' || rand() < 0.15 * h) want = 'mischief';
    }
    if (want !== p.callKind) {
      p.callKind = want;
      p.callSince = p.ageMs;
      if (want) events.push('call');
    } else if (want && p.ageMs - p.callSince > 30 * MINUTE) {
      p.careMistakes += 1;
      p.callSince = p.ageMs;
      events.push('mistake');
    }
  }
  return { pet: p, events };
}

// ───────────── Acciones ─────────────

const refuse = (pet: Pet, msg: string): ActionResult => ({ pet, msg, ok: false });

function blocked(p: Pet): string | null {
  if (!p.alive) return 'Tu Gotchi ya no está...';
  if (p.sleeping) return 'Está durmiendo. Despiértalo primero.';
  if (p.sick) return 'Está enfermo y no quiere. Dale medicina.';
  return null;
}

/** Da de comer un objeto del catálogo (comida o golosina). */
export function feed(p: Pet, food: FoodItem): ActionResult {
  const b = blocked(p);
  if (b) return refuse(p, b);
  if (food.kind === 'meal' && p.hunger >= 90) return refuse(p, 'No tiene hambre.');
  if (food.kind === 'snack' && p.happiness >= 95) return refuse(p, 'Ya está más que contento.');
  if (food.kind === 'drink' && p.energy >= 85) return refuse(p, 'No necesita más energía ahora.');
  const fat = p.weight >= 16 && food.weight > 0;
  return {
    pet: {
      ...gainXp(p, food.kind === 'meal' ? XP.meal : food.kind === 'snack' ? XP.snack : 0),
      energy: clamp(p.energy + (food.energy ?? 0)),
      hunger: clamp(p.hunger + food.hunger),
      happiness: clamp(p.happiness + food.happiness),
      weight: p.weight + food.weight,
      health: clamp(p.health - (fat && food.kind === 'snack' ? 4 : 0)),
    },
    msg: food.kind === 'drink' ? `¡Glup, glup! ${food.name}. ¡Con las pilas cargadas!` : fat ? `¡Ñam! ${food.name}. Cuidado, está engordando...` : `¡Ñam! ${food.name}.`,
    ok: true,
  };
}

export function canPlay(p: Pet): string | null {
  const b = blocked(p);
  if (b) return b;
  if (p.energy < 15) return 'Está muy cansado para jugar.';
  return null;
}

/** Jugar con un juguete: sube el ánimo y gasta energía. */
export function finishPlay(p: Pet, toy: ToyItem): ActionResult {
  return {
    pet: {
      ...gainXp(p, p.happiness < PLAY_XP_MAX_HAPPINESS ? XP.play : 0),
      happiness: clamp(p.happiness + 30 + toy.happiness),
      energy: clamp(p.energy - 12 - toy.energy),
      hunger: clamp(p.hunger - 6),
      weight: Math.max(1, p.weight - 1),
    },
    msg: `¡Ha jugado con ${toy.name} y está feliz!`,
    ok: true,
  };
}

/** Energía que cuesta salir de expedición (se cobra al empezar, aunque se abandone). */
export const EXPEDITION_ENERGY = 20;

export function canExplore(p: Pet): string | null {
  const b = blocked(p);
  if (b) return b;
  if (p.energy < EXPEDITION_ENERGY) return 'Está muy cansado para salir de expedición.';
  return null;
}

export function startExpedition(p: Pet): ActionResult {
  const why = canExplore(p);
  if (why) return refuse(p, why);
  return { pet: { ...p, energy: clamp(p.energy - EXPEDITION_ENERGY) }, msg: '¡A la expedición!', ok: true };
}

export function clean(p: Pet): ActionResult {
  if (!p.alive) return refuse(p, 'Tu Gotchi ya no está...');
  if (p.poop === 0 && p.hygiene >= 95) return refuse(p, 'Ya está limpio.');
  return {
    pet: { ...gainXp(p, XP.clean), poop: 0, hygiene: 100, happiness: clamp(p.happiness + (p.poop > 0 ? 4 : 1)) },
    msg: '¡Todo limpio!',
    ok: true,
  };
}

export function toggleSleep(p: Pet): ActionResult {
  if (!p.alive) return refuse(p, 'Tu Gotchi ya no está...');
  if (p.sleeping) {
    // Solo hay experiencia si de verdad ha descansado (estaba cansado al apagar y ha recuperado energía)
    const rested = p.energy - (p.sleepFrom ?? p.energy) >= MIN_REST_GAIN;
    return {
      pet: { ...gainXp(p, rested ? XP.wake : 0), sleeping: false, sleepFrom: undefined },
      msg: rested ? 'Se ha despertado descansado.' : 'Lo has despertado.',
      ok: true,
    };
  }
  if (p.energy > 85) return refuse(p, 'No tiene sueño todavía.');
  return { pet: { ...p, sleeping: true, callKind: null, sleepFrom: p.energy }, msg: 'Luz apagada. A dormir...', ok: true };
}

export function medicine(p: Pet): ActionResult {
  if (!p.alive) return refuse(p, 'Tu Gotchi ya no está...');
  if (!p.sick) {
    return { pet: { ...p, happiness: clamp(p.happiness - 3) }, msg: 'No está enfermo. ¡Puaj!', ok: false };
  }
  return {
    pet: { ...gainXp(p, XP.medicine), sick: false, health: clamp(p.health + 20), happiness: clamp(p.happiness - 5) },
    msg: 'Medicina tomada. Ya se encuentra mejor.',
    ok: true,
  };
}

export function scold(p: Pet): ActionResult {
  if (!p.alive) return refuse(p, 'Tu Gotchi ya no está...');
  if (p.callKind === 'mischief') {
    return {
      pet: { ...gainXp(p, XP.scold), discipline: clamp(p.discipline + 20), callKind: null, callSince: p.ageMs },
      msg: 'Le has regañado. Ha aprendido la lección.',
      ok: true,
    };
  }
  return {
    pet: { ...p, happiness: clamp(p.happiness - 8) },
    msg: 'No había hecho nada malo... se ha puesto triste.',
    ok: false,
  };
}

export const CALL_TEXT: Record<CallKind, { icon: string; text: string }> = {
  hungry: { icon: '🍖', text: 'Tiene hambre' },
  sad: { icon: '😢', text: 'Está triste' },
  sick: { icon: '🤒', text: 'Está enfermo' },
  poop: { icon: '💩', text: 'Hay que limpiar' },
  tired: { icon: '🥱', text: 'Tiene sueño' },
  mischief: { icon: '😈', text: 'Está de travesuras' },
};

export const EVENT_TEXT: Record<GameEvent, string> = {
  poop: '¡Ha hecho caca! 💩',
  sick: '¡Se ha puesto enfermo! 🤒',
  wake: 'Se ha despertado descansado ☀️',
  call: '¡Tu Gotchi te llama!',
  mistake: 'Error de cuidado: no le atendiste a tiempo.',
  died: 'Tu Gotchi ya no está...',
};
