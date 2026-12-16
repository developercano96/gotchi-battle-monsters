'use client';

import { Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { Expedition } from '@/components/Expedition';
import { MAPS, type MapId } from '@/game/maps';

/**
 * Sala de pruebas de la Expedición (no guarda nada ni pide sesión).
 * /expedicion?mapa=normal|dificil|extremo&nivel=10&especie=3&oleada=2 (oleada: empieza en el jefe de esa oleada).
 */
function Sala() {
  const q = useSearchParams();
  const m = q.get('mapa') ?? 'normal';
  const mapId = (m in MAPS ? m : 'normal') as MapId;
  const level = Math.max(1, Math.min(50, Number(q.get('nivel')) || 1));
  const species = Math.max(0, Number(q.get('especie')) || 0);
  return (
    <Expedition
      key={`${mapId}-${level}-${species}`}
      speciesId={species}
      level={level}
      mapId={mapId}
      onFinish={() => {
        window.location.href = '/expedicion?mapa=' + mapId + '&nivel=' + level + '&especie=' + species;
      }}
    />
  );
}

export default function Page() {
  return (
    <Suspense fallback={null}>
      <Sala />
    </Suspense>
  );
}
