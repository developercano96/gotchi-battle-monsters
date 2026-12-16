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

const CLOUD_KEY = 'gotchi:cloud:v1';
const EPOCH_KEY = 'gotchi:epoch';
const EPOCH = '2026-12-16-cuentas'; // sube este valor para vaciar a la vez el almacenamiento local de todos los dispositivos

/** Borra la partida guardada en este dispositivo (el servidor es la fuente de verdad). */
export function clearLocalGame() {
  try {
    localStorage.removeItem(KEY);
    localStorage.removeItem(ROSTER_KEY);
    localStorage.removeItem(WALLET_KEY);
  } catch {
    // almacenamiento bloqueado: nada que borrar
  }
}

/** Reinicio único: la primera vez que un dispositivo abre esta versión se vacía todo lo local (también las credenciales antiguas). */
export function resetLocalOnce() {
  try {
    if (localStorage.getItem(EPOCH_KEY) === EPOCH) return;
    clearLocalGame();
    localStorage.removeItem(CLOUD_KEY);
    localStorage.setItem(EPOCH_KEY, EPOCH);
  } catch {
    // almacenamiento bloqueado: nada que borrar
  }
}

export function saveWallet(wallet: Wallet) {
  try {
    localStorage.setItem(WALLET_KEY, JSON.stringify(wallet));
  } catch {
    // almacenamiento lleno o bloqueado: seguimos sin guardar
  }
}