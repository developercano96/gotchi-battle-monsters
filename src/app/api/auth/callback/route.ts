import { randomBytes } from 'node:crypto';
import { sql } from '@/server/db';
import { exchangeCode } from '@/server/google';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const back = (req: Request, result: string, clear: boolean) =>
  new Response(null, {
    status: 302,
    headers: {
      Location: `${new URL(req.url).origin}/?login=${result}`,
      ...(clear ? { 'Set-Cookie': 'g_state=; Path=/api/auth; HttpOnly; SameSite=Lax; Max-Age=0' } : {}),
    },
  });

/** Vuelta desde Google: crea o enlaza el jugador con cuenta y deja un ticket de un solo uso para el navegador. */
export async function GET(req: Request) {
  const url = new URL(req.url);
  const code = url.searchParams.get('code');
  const state = url.searchParams.get('state');
  const cookie = /(?:^|; )g_state=([0-9a-f]+)/.exec(req.headers.get('cookie') ?? '')?.[1];
  if (!code || !state || cookie !== state) return back(req, 'error', true);
  const db = sql();
  try {
    const st = (await db`DELETE FROM auth_states WHERE state = ${state} AND created_at > now() - interval '10 minutes' RETURNING player_id`) as { player_id: string | null }[];
    if (!st.length) return back(req, 'error', true);
    const profile = await exchangeCode(req, code);
    if (!profile) return back(req, 'error', true);

    let playerId: string | null = null;
    const existing = (await db`SELECT id FROM players WHERE user_id = ${profile.sub}`) as { id: string }[];
    if (existing.length) {
      // La cuenta ya tenía partida: se usa esa (la sincronización se queda con lo más reciente)
      playerId = existing[0].id;
      await db`UPDATE players SET email = ${profile.email}, name = ${profile.name} WHERE id = ${playerId}`;
    } else if (st[0].player_id) {
      // Primera vez con esta cuenta: se enlaza la partida anónima que ya tenía el jugador
      const upd = (await db`UPDATE players SET user_id = ${profile.sub}, email = ${profile.email}, name = ${profile.name} WHERE id = ${st[0].player_id} AND user_id IS NULL RETURNING id`) as { id: string }[];
      playerId = upd[0]?.id ?? null;
    }
    if (!playerId) {
      playerId = crypto.randomUUID();
      await db`INSERT INTO players (id, secret_hash, user_id, email, name) VALUES (${playerId}, ${'0'.repeat(64)}, ${profile.sub}, ${profile.email}, ${profile.name})`;
    }
    const ticket = randomBytes(24).toString('hex');
    await db`DELETE FROM auth_tickets WHERE created_at < now() - interval '1 hour'`;
    await db`INSERT INTO auth_tickets (ticket, player_id) VALUES (${ticket}, ${playerId})`;
    return back(req, ticket, true);
  } catch {
    return back(req, 'error', true);
  }
}