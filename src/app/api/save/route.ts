import { authPlayer } from '@/server/auth';
import { sql } from '@/server/db';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const MAX_BYTES = 100_000;

interface Row {
  rev: number;
  data: unknown;
  updated_at: string;
}

const isObj = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null;

/** Comprueba la forma mínima del guardado para no almacenar basura. */
function validData(d: unknown): boolean {
  if (!isObj(d) || !isObj(d.roster) || !isObj(d.wallet)) return false;
  const slots = d.roster.slots;
  return d.roster.v === 2 && Array.isArray(slots) && slots.length >= 1 && slots.length <= 3 && d.wallet.v === 1 && Number.isFinite(d.wallet.coins);
}

const out = (r: Row) => ({ rev: r.rev, data: r.data, updatedAt: new Date(r.updated_at).getTime() });

export async function GET(req: Request) {
  const id = await authPlayer(req).catch(() => null);
  if (!id) return Response.json({ error: 'No autorizado' }, { status: 401 });
  const rows = (await sql()`SELECT rev, data, updated_at FROM saves WHERE player_id = ${id}`) as Row[];
  return Response.json(rows.length ? out(rows[0]) : { rev: 0, data: null, updatedAt: 0 });
}

export async function PUT(req: Request) {
  const id = await authPlayer(req).catch(() => null);
  if (!id) return Response.json({ error: 'No autorizado' }, { status: 401 });
  const text = await req.text();
  if (text.length > MAX_BYTES) return Response.json({ error: 'Guardado demasiado grande' }, { status: 413 });
  let body: { baseRev?: unknown; data?: unknown };
  try {
    body = JSON.parse(text);
  } catch {
    return Response.json({ error: 'JSON no válido' }, { status: 400 });
  }
  const base = body.baseRev;
  if (typeof base !== 'number' || !Number.isInteger(base) || base < 0 || !validData(body.data)) {
    return Response.json({ error: 'Datos no válidos' }, { status: 400 });
  }
  const json = JSON.stringify(body.data);
  const db = sql();
  let rows: Row[];
  if (base === 0) {
    // Primer guardado: solo si todavía no existe
    rows = (await db`INSERT INTO saves (player_id, rev, data) VALUES (${id}, 1, ${json}::jsonb) ON CONFLICT DO NOTHING RETURNING rev, data, updated_at`) as Row[];
  } else {
    // Guarda solo si nadie más lo ha cambiado desde la revisión que conocía el cliente
    rows = (await db`UPDATE saves SET data = ${json}::jsonb, rev = rev + 1, updated_at = now() WHERE player_id = ${id} AND rev = ${base} RETURNING rev, data, updated_at`) as Row[];
  }
  if (rows.length) return Response.json(out(rows[0]));
  const cur = (await db`SELECT rev, data, updated_at FROM saves WHERE player_id = ${id}`) as Row[];
  return Response.json({ conflict: true, ...(cur.length ? out(cur[0]) : { rev: 0, data: null, updatedAt: 0 }) }, { status: 409 });
}