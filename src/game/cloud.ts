// Cliente de la sincronización en la nube. El jugador es anónimo (id + secreto guardados en el navegador);
// cuando haya login con cuenta se enlazará ese jugador a la cuenta en el servidor.

import type { Roster } from './roster';
import type { Wallet } from './wallet';

const KEY = 'gotchi:cloud:v1';

export interface Snapshot {
  roster: Roster;
  wallet: Wallet;
}
interface Creds {
  playerId: string;
  secret: string;
  rev: number; // última revisión del servidor que conocemos
}
export interface Remote {
  rev: number;
  data: Snapshot | null;
  updatedAt: number;
}
export type PushResult = { status: 'ok' } | { status: 'conflict'; remote: Remote } | { status: 'error' };

function readCreds(): Creds | null {
  try {
    const c = JSON.parse(localStorage.getItem(KEY) ?? 'null') as Creds | null;
    return c?.playerId && c?.secret && Number.isInteger(c.rev) ? c : null;
  } catch {
    return null;
  }
}
const writeCreds = (c: Creds) => {
  try {
    localStorage.setItem(KEY, JSON.stringify(c));
  } catch {
    // sin almacenamiento: se reintentará en la próxima sesión
  }
};

// Ya no hay jugadores anónimos: sin sesión de Google no hay credenciales ni sincronización.
async function creds(): Promise<Creds | null> {
  return readCreds();
}

const auth = (c: Creds) => ({ Authorization: `Bearer ${c.playerId}.${c.secret}`, 'Content-Type': 'application/json' });

/** Lee el guardado del servidor (null si no hay conexión o no hay servidor). */
export async function pull(): Promise<Remote | null> {
  const c = await creds();
  if (!c) return null;
  try {
    const res = await fetch('/api/save', { headers: auth(c), cache: 'no-store' });
    if (!res.ok) return null;
    const r = (await res.json()) as Remote;
    writeCreds({ ...c, rev: r.rev });
    return r;
  } catch {
    return null;
  }
}

/** Sube el guardado. Si el servidor tiene una revisión más nueva, devuelve esos datos para adoptarlos. */
export async function push(snap: Snapshot, keepalive = false): Promise<PushResult> {
  const c = await creds();
  if (!c) return { status: 'error' };
  try {
    const res = await fetch('/api/save', { method: 'PUT', headers: auth(c), body: JSON.stringify({ baseRev: c.rev, data: snap }), keepalive });
    if (res.status === 409) {
      const remote = (await res.json()) as Remote;
      writeCreds({ ...c, rev: remote.rev });
      return { status: 'conflict', remote };
    }
    if (!res.ok) return { status: 'error' };
    const r = (await res.json()) as Remote;
    writeCreds({ ...c, rev: r.rev });
    return { status: 'ok' };
  } catch {
    return { status: 'error' };
  }
}
// ───────────── Cuenta de Google ─────────────

export interface Profile {
  loggedIn: boolean;
  email: string | null;
  name: string | null;
}

/** Perfil de la sesión actual (null si no hay conexión). */
export async function me(): Promise<Profile | null> {
  const c = readCreds();
  if (!c) return { loggedIn: false, email: null, name: null };
  try {
    const res = await fetch('/api/me', { headers: auth(c), cache: 'no-store' });
    if (res.status === 401) {
      // credenciales que el servidor ya no reconoce: se olvidan
      try {
        localStorage.removeItem(KEY);
      } catch {
        // nada que hacer
      }
      return { loggedIn: false, email: null, name: null };
    }
    return res.ok ? ((await res.json()) as Profile) : { loggedIn: true, email: null, name: null };
  } catch {
    return { loggedIn: true, email: null, name: null }; // sin conexión: se juega con lo guardado
  }
}

/** Devuelve la URL de Google a la que hay que ir (enlaza la partida anónima actual a la cuenta). */
export async function startLogin(): Promise<{ url: string } | { error: string }> {
  const c = await creds();
  try {
    const res = await fetch('/api/auth/start', { method: 'POST', headers: c ? auth(c) : {} });
    const j = (await res.json()) as { url?: string; error?: string };
    return j.url ? { url: j.url } : { error: j.error ?? 'error' };
  } catch {
    return { error: 'offline' };
  }
}

/** Canjea el ticket que trae la vuelta de Google por las credenciales de este dispositivo. */
export async function claimLogin(ticket: string): Promise<Profile | null> {
  try {
    const res = await fetch('/api/auth/claim', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ticket }) });
    if (!res.ok) return null;
    const j = (await res.json()) as { playerId: string; secret: string; email: string | null; name: string | null };
    writeCreds({ playerId: j.playerId, secret: j.secret, rev: 0 });
    return { loggedIn: true, email: j.email, name: j.name };
  } catch {
    return null;
  }
}

/** Cierra la sesión de este dispositivo: olvida las credenciales (la partida local se conserva). */
export async function logout(): Promise<void> {
  const c = readCreds();
  if (c) await fetch('/api/auth/logout', { method: 'POST', headers: auth(c) }).catch(() => undefined);
  try {
    localStorage.removeItem(KEY);
  } catch {
    // nada que hacer
  }
}