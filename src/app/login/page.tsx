'use client';

import { useEffect, useRef, useState } from 'react';
import { logout, me, startLogin } from '@/game/cloud';
import { resetLocalOnce } from '@/game/storage';

/** /login: fuerza el inicio de sesión con Google. Si este dispositivo ya tenía una sesión, la cierra antes. */
export default function LoginPage() {
  const [msg, setMsg] = useState('Preparando el inicio de sesión…');
  const once = useRef(false);
  useEffect(() => {
    if (once.current) return;
    once.current = true;
    (async () => {
      resetLocalOnce();
      const p = await me();
      if (p?.loggedIn) {
        setMsg(`Cerrando la sesión anterior (${p.email ?? p.name ?? 'cuenta'})…`);
        await logout();
      }
      setMsg('Redirigiendo a Google…');
      const r = await startLogin();
      if ('url' in r) window.location.href = r.url;
      else setMsg(r.error === 'not_configured' ? 'El inicio de sesión con Google no está activado en este servidor.' : 'No se pudo conectar. Revisa tu conexión y recarga.');
    })();
  }, []);
  return (
    <main style={{ padding: 32, textAlign: 'center', fontFamily: 'system-ui, sans-serif' }}>
      <p>{msg}</p>
      <p>
        <a href="/">Volver al juego</a>
      </p>
    </main>
  );
}
