import { createHash, randomBytes, timingSafeEqual } from 'node:crypto';
import { sql } from './db';

export const sha = (s: string) => createHash('sha256').update(s).digest('hex');
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
export const newSecret = () => randomBytes(24).toString('hex');

/** Credenciales nuevas de un jugador anónimo. El secreto solo se devuelve esta vez; en la base queda su hash. */
export async function createPlayer() {
  const playerId = crypto.randomUUID();
  const secret = newSecret();
  await sql()`INSERT INTO players (id, secret_hash) VALUES (${playerId}, ${sha(secret)})`;
  return { playerId, secret };
}

/** Sesión nueva (un dispositivo) para un jugador con cuenta. Cada dispositivo tiene su propio secreto. */
export async function createSession(playerId: string) {
  const secret = newSecret();
  await sql()`INSERT INTO sessions (player_id, secret_hash) VALUES (${playerId}, ${sha(secret)})`;
  return secret;
}

/**
 * Valida la cabecera `Authorization: Bearer <playerId>.<secreto>` y devuelve el id del jugador (o null).
 * El secreto vale si es el del jugador anónimo original o el de alguna de sus sesiones de cuenta.
 */
export async function authPlayer(req: Request): Promise<string | null> {
  return (await authSecret(req))?.playerId ?? null;
}

export async function authSecret(req: Request): Promise<{ playerId: string; hash: string } | null> {
  const m = /^Bearer ([0-9a-f-]{36})\.([0-9a-f]{48})$/.exec(req.headers.get('authorization') ?? '');
  if (!m || !UUID.test(m[1])) return null;
  const rows = (await sql()`SELECT secret_hash FROM players WHERE id = ${m[1]} UNION ALL SELECT secret_hash FROM sessions WHERE player_id = ${m[1]}`) as { secret_hash: string }[];
  const mine = sha(m[2]);
  const b = Buffer.from(mine, 'hex');
  for (const r of rows) {
    const a = Buffer.from(r.secret_hash, 'hex');
    if (a.length === b.length && timingSafeEqual(a, b)) return { playerId: m[1], hash: mine };
  }
  return null;
}