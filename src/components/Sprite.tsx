'use client';

import { useEffect, useRef } from 'react';
import { formArt, type Form } from '@/sprites/forms';

/** Dibuja un Gotchi en un <canvas> a su tamaño real; el tamaño visible lo da el CSS (pixelado, object-fit). */
export function Sprite({ speciesId, form = 1, className }: { speciesId: number; form?: Form; className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    const { w, h, pixels } = formArt(speciesId, form);
    canvas.width = w;
    canvas.height = h;
    pixels.forEach((color, i) => {
      if (!color) return;
      ctx.fillStyle = color;
      ctx.fillRect(i % w, Math.floor(i / w), 1, 1);
    });
  }, [speciesId, form]);

  return <canvas ref={ref} className={className} aria-hidden />;
}
