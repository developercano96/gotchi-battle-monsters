import type { Pet } from './engine';
import { BASIC_TOY, newWallet, type Wallet } from './wallet';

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
    if (data?.pet?.v !== 1) return null;
    if (!Number.isFinite(data.pet.xp)) data.pet.xp = 0; // partidas anteriores a la experiencia
    return data;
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

const WALLET_KEY = 'gotchi:wallet:v1';

export function loadWallet(): Wallet {
  try {
    const raw = localStorage.getItem(WALLET_KEY);
    const w = raw ? (JSON.parse(raw) as Wallet) : null;
    if (w?.v === 1 && Array.isArray(w.toys) && Number.isFinite(w.coins)) {
      return w.toys.includes(BASIC_TOY) ? w : { ...w, toys: [BASIC_TOY, ...w.toys] };
    }
  } catch {
    // guardado ilegible: se empieza con una cartera nueva
  }
  return newWallet();
}

export function saveWallet(wallet: Wallet) {
  try {
    localStorage.setItem(WALLET_KEY, JSON.stringify(wallet));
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
