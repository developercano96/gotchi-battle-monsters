import { randomBytes } from 'node:crypto';
import { authPlayer } from '@/server/auth';
import { sql } from '@/server/db';
import { authUrl, googleConfig } from '@/server/google';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/** Empieza el login: guarda un `state` (ligado al jugador anónimo actual, para enlazarlo) y devuelve la URL de Google. */
export async function POST(req: Request) {
  const cfg = googleConfig();
  if (!cfg) return Response.json({ error: 'not_configured' }, { status: 503 });
  const player = await authPlayer(req).catch(() => null);
  const state = randomBytes(24).toString('hex');
  const db = sql();
  await db`DELETE FROM auth_states WHERE created_at < now() - interval '1 hour'`;
  await db`INSERT INTO auth_states (state, player_id) VALUES (${state}, ${player})`;
  const secure = new URL(req.url).protocol === 'https:';
  return new Response(JSON.stringify({ url: authUrl(req, state, cfg.id) }), {
    headers: {
      'Content-Type': 'application/json',
      // Une el state al navegador que inició el login (evita que otro te cuele su sesión)
      'Set-Cookie': `g_state=${state}; Path=/api/auth; HttpOnly; SameSite=Lax; Max-Age=600${secure ? '; Secure' : ''}`,
    },
  });
}