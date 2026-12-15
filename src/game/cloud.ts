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

async function creds(): Promise<Creds | null> {
  const have = readCreds();
  if (have) return have;
  try {
    const res = await fetch('/api/player', { method: 'POST' });
    if (!res.ok) return null;
    const j = (await res.json()) as { playerId: string; secret: string };
    const c = { playerId: j.playerId, secret: j.secret, rev: 0 };
    writeCreds(c);
    return c;
  } catch {
    return null;
  }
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