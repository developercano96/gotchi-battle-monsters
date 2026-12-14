import type { Pet } from './engine';

const KEY = 'gotchi:v1';

interface Saved {
  pet: Pet;
  savedAt: number;
}

export function loadPet(): Saved | null {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return null;
    const data = JSON.parse(raw) as Saved;
    return data?.pet?.v === 1 ? data : null;
  } catch {
    return null;
  }
}

export function savePet(pet: Pet) {
  try {
    localStorage.setItem(KEY, JSON.stringify({ pet, savedAt: Date.now() } satisfies Saved));
  } catch {
    // almacenamiento lleno o bloqueado: seguimos sin guardar
  }
}

export function clearPet() {
  try {
    localStorage.removeItem(KEY);
  } catch {
    // nada que hacer
  }
}
