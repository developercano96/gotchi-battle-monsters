import { createPlayer } from '@/server/auth';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/** Crea un jugador anónimo y devuelve sus credenciales (una sola vez). */
export async function POST() {
  try {
    return Response.json(await createPlayer());
  } catch {
    return Response.json({ error: 'No se pudo crear el jugador' }, { status: 500 });
  }
}