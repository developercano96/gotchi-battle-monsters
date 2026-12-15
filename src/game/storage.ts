import type { Pet } from './engine';
import { newRoster, type Roster } from './roster';
import { BASIC_TOY, newWallet, type Wallet } from './wallet';

const KEY = 'gotchi:v1'; // formato antiguo: un solo Gotchi (se migra a la plantilla)
const ROSTER_KEY = 'gotchi:roster:v1';

interface SavedRoster {
  roster: Roster;
  savedAt: number;
}

/** Carga la plantilla; si solo existe el guardado antiguo (un Gotchi) lo convierte. */
export function loadRoster(): SavedRoster | null {
  try {
    const raw = localStorage.getItem(ROSTER_KEY);
    if (raw) {
      const data = JSON.parse(raw) as SavedRoster;
      if (data?.roster?.v === 2 && Array.isArray(data.roster.slots) && data.roster.slots.length > 0) {
        for (const s of data.roster.slots) if (s.kind === 'pet' && !Number.isFinite(s.pet.xp)) s.pet.xp = 0;
        return data;
      }
    }
    const old = localStorage.getItem(KEY);
    if (old) {
      const data = JSON.parse(old) as { pet: Pet; savedAt: number };
      if (data?.pet?.v === 1) {
        if (!Number.isFinite(data.pet.xp)) data.pet.xp = 0; // partidas anteriores a la experiencia
        return { roster: newRoster(data.pet), savedAt: data.savedAt };
      }
    }
    return null;
  } catch {
    return null;
  }
}

export function saveRoster(roster: Roster) {
  try {
    localStorage.setItem(ROSTER_KEY, JSON.stringify({ roster, savedAt: Date.now() } satisfies SavedRoster));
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