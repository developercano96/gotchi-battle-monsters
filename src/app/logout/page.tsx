'use client';

import { useEffect, useState } from 'react';
import { logout } from '@/game/cloud';

/** /logout: cierra la sesión de este dispositivo (la partida local se conserva) y vuelve al juego. */
export default function LogoutPage() {
  const [done, setDone] = useState(false);
  useEffect(() => {
    void logout().then(() => {
      setDone(true);
      window.location.replace('/');
    });
  }, []);
  return (
    <main style={{ padding: 32, textAlign: 'center', fontFamily: 'system-ui, sans-serif' }}>
      <p>{done ? 'Sesión cerrada.' : 'Cerrando sesión…'}</p>
    </main>
  );
}
