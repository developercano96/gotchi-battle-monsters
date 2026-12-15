// Plantilla del jugador: hasta 3 huecos con un Gotchi o un huevo incubándose.
// Es el documento que se guarda (y más adelante se sincroniza con el servidor).

import { CREATURES } from '@/sprites/creatures';
import { advance, newPet, type Pet } from './engine';

export const MAX_GOTCHIS = 3;
/** Tiempo de incubación (cortito). */
export const HATCH_MS = 3 * 60_000;
export const EGG_RANDOM_PRICE = 500;
export const EGG_CHOOSE_PRICE = 1000;

export interface Egg {
  kind: 'egg';
  speciesId: number; // lo que saldrá (oculto si el huevo es aleatorio)
  knownType: string | null; // tipo visible si se compró eligiéndolo
  progressMs: number;
  needMs: number;
}
export type Slot = { kind: 'pet'; pet: Pet } | Egg;

export interface Roster {
  v: 2;
  slots: Slot[];
  active: number; // índice del Gotchi con el que se está jugando (siempre un hueco con Gotchi)
}

export function newRoster(pet: Pet): Roster {
  return { v: 2, slots: [{ kind: 'pet', pet }], active: 0 };
}

export function newEgg(type?: string): Egg {
  const pool = type ? CREATURES.filter((c) => c.type === type) : CREATURES;
  const sp = pool[Math.floor(Math.random() * pool.length)];
  return { kind: 'egg', speciesId: sp.id, knownType: type ?? null, progressMs: 0, needMs: HATCH_MS };
}

export const canAddEgg = (r: Roster) => r.slots.length < MAX_GOTCHIS;

export interface Tick {
  roster: Roster;
  hatched: number[]; // índices de huecos cuyo huevo ha eclosionado
  changed: boolean;
}

/** Hace avanzar el tiempo en todos los huecos menos el activo (de ese ya se encarga el reloj del juego). */
export function advanceOthers(r: Roster, ms: number): Tick {
  const hatched: number[] = [];
  let changed = false;
  const slots = r.slots.map((s, i) => {
    if (i === r.active) return s;
    if (s.kind === 'egg') {
      const progressMs = s.progressMs + ms;
      changed = true;
      if (progressMs >= s.needMs) {
        hatched.push(i);
        return { kind: 'pet', pet: { ...newPet(s.speciesId) } } as Slot;
      }
      return { ...s, progressMs };
    }
    if (!s.pet.alive) return s;
    const next = advance(s.pet, ms).pet;
    if (next !== s.pet) changed = true;
    return next === s.pet ? s : ({ kind: 'pet', pet: next } as Slot);
  });
  return { roster: changed ? { ...r, slots } : r, hatched, changed };
}