import { authSecret } from '@/server/auth';
import { sql } from '@/server/db';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/** Cierra la sesión de este dispositivo (borra su secreto; el resto de dispositivos siguen conectados). */
export async function POST(req: Request) {
  const a = await authSecret(req).catch(() => null);
  if (!a) return Response.json({ ok: true });
  await sql()`DELETE FROM sessions WHERE player_id = ${a.playerId} AND secret_hash = ${a.hash}`;
  return Response.json({ ok: true });
}