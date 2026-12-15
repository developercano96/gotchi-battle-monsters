import { neon } from '@neondatabase/serverless';

/** Cliente SQL de Neon (HTTP, sin conexiones persistentes: encaja con las funciones de Vercel). */
export function sql() {
  const url = process.env.DATABASE_URL?.trim(); // por si el valor trae un salto de línea al final
  if (!url) throw new Error('Falta DATABASE_URL');
  return neon(url);
}