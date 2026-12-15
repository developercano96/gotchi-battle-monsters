import { createHash, randomBytes, timingSafeEqual } from 'node:crypto';
import { sql } from './db';

const sha = (s: string) => createHash('sha256').update(s).digest('hex');
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

/** Credenciales nuevas de un jugador anónimo. El secreto solo se devuelve esta vez; en la base queda su hash. */
export async function createPlayer() {
  const playerId = crypto.randomUUID();
  const secret = randomBytes(24).toString('hex');
  await sql()`INSERT INTO players (id, secret_hash) VALUES (${playerId}, ${sha(secret)})`;
  return { playerId, secret };
}

/**
 * Valida la cabecera `Authorization: Bearer <playerId>.<secreto>` y devuelve el id del jugador (o null).
 * Cuando exista login con cuenta, bastará con enlazar `players.user_id` a la cuenta.
 */
export async function authPlayer(req: Request): Promise<string | null> {
  const m = /^Bearer ([0-9a-f-]{36})\.([0-9a-f]{48})$/.exec(req.headers.get('authorization') ?? '');
  if (!m || !UUID.test(m[1])) return null;
  const rows = (await sql()`SELECT secret_hash FROM players WHERE id = ${m[1]}`) as { secret_hash: string }[];
  if (!rows.length) return null;
  const a = Buffer.from(rows[0].secret_hash, 'hex');
  const b = Buffer.from(sha(m[2]), 'hex');
  return a.length === b.length && timingSafeEqual(a, b) ? m[1] : null;
}