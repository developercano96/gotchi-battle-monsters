'use client';

import { useEffect, useRef } from 'react';
import { drawCreature, SIZE } from '@/sprites/engine';
import { speciesOf } from '@/game/engine';

/** Dibuja un Gotchi en un <canvas> de 64x64; el tamaño visible lo da el CSS (pixelado). */
export function Sprite({ speciesId, className }: { speciesId: number; className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    const { pixels } = drawCreature(speciesOf(speciesId).draw);
    ctx.clearRect(0, 0, SIZE, SIZE);
    pixels.forEach((color: string | null, i: number) => {
      if (!color) return;
      ctx.fillStyle = color;
      ctx.fillRect(i % SIZE, Math.floor(i / SIZE), 1, 1);
    });
  }, [speciesId]);

  return <canvas ref={ref} width={SIZE} height={SIZE} className={className} aria-hidden />;
}
