// OAuth 2.0 de Google (flujo de código con servidor). Variables: GOOGLE_CLIENT_ID y GOOGLE_CLIENT_SECRET.

const AUTH = 'https://accounts.google.com/o/oauth2/v2/auth';
const TOKEN = 'https://oauth2.googleapis.com/token';

export const googleConfig = () => {
  const id = process.env.GOOGLE_CLIENT_ID?.trim();
  const secret = process.env.GOOGLE_CLIENT_SECRET?.trim();
  return id && secret ? { id, secret } : null;
};

export const redirectUri = (req: Request) => `${new URL(req.url).origin}/api/auth/callback`;

export function authUrl(req: Request, state: string, clientId: string) {
  const q = new URLSearchParams({
    client_id: clientId,
    redirect_uri: redirectUri(req),
    response_type: 'code',
    scope: 'openid email profile',
    state,
    prompt: 'select_account',
  });
  return `${AUTH}?${q}`;
}

export interface GoogleProfile {
  sub: string;
  email: string | null;
  name: string | null;
}

/**
 * Canjea el código por el id_token. Llega directamente de Google por TLS en esta llamada del servidor,
 * así que basta con comprobar emisor, audiencia y caducidad (no hace falta verificar la firma).
 */
export async function exchangeCode(req: Request, code: string): Promise<GoogleProfile | null> {
  const cfg = googleConfig();
  if (!cfg) return null;
  const res = await fetch(TOKEN, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ code, client_id: cfg.id, client_secret: cfg.secret, redirect_uri: redirectUri(req), grant_type: 'authorization_code' }),
  });
  if (!res.ok) return null;
  const { id_token } = (await res.json()) as { id_token?: string };
  const part = id_token?.split('.')[1];
  if (!part) return null;
  const p = JSON.parse(Buffer.from(part, 'base64url').toString('utf8')) as { iss?: string; aud?: string; exp?: number; sub?: string; email?: string; email_verified?: boolean; name?: string };
  const okIss = p.iss === 'https://accounts.google.com' || p.iss === 'accounts.google.com';
  if (!okIss || p.aud !== cfg.id || !p.sub || !p.exp || p.exp * 1000 < Date.now()) return null;
  return { sub: p.sub, email: p.email_verified ? (p.email ?? null) : null, name: p.name ?? null };
}