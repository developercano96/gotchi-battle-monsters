import { authPlayer } from '@/server/auth';
import { sql } from '@/server/db';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/** Perfil del jugador: si está ligado a una cuenta de Google devuelve su nombre y correo. */
export async function GET(req: Request) {
  const id = await authPlayer(req).catch(() => null);
  if (!id) return Response.json({ error: 'No autorizado' }, { status: 401 });
  const rows = (await sql()`SELECT user_id, email, name FROM players WHERE id = ${id}`) as { user_id: string | null; email: string | null; name: string | null }[];
  const r = rows[0];
  return Response.json({ loggedIn: !!r?.user_id, email: r?.email ?? null, name: r?.name ?? null });
}