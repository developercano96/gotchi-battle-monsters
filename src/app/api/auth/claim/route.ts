import { createSession } from '@/server/auth';
import { sql } from '@/server/db';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/** Canjea el ticket de un solo uso por las credenciales de este dispositivo. */
export async function POST(req: Request) {
  const { ticket } = (await req.json().catch(() => ({}))) as { ticket?: unknown };
  if (typeof ticket !== 'string' || !/^[0-9a-f]{48}$/.test(ticket)) return Response.json({ error: 'Ticket no válido' }, { status: 400 });
  const db = sql();
  const rows = (await db`DELETE FROM auth_tickets WHERE ticket = ${ticket} AND created_at > now() - interval '5 minutes' RETURNING player_id`) as { player_id: string }[];
  if (!rows.length) return Response.json({ error: 'Ticket caducado' }, { status: 400 });
  const playerId = rows[0].player_id;
  const secret = await createSession(playerId);
  const me = (await db`SELECT email, name FROM players WHERE id = ${playerId}`) as { email: string | null; name: string | null }[];
  return Response.json({ playerId, secret, email: me[0]?.email ?? null, name: me[0]?.name ?? null });
}