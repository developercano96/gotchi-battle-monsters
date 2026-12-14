'use client';

import { useEffect, useRef } from 'react';
import { getArt } from '@/sprites/items';

/** Dibuja el arte pixel de un objeto (comida, juguete...) en un <canvas>. */
export function ItemIcon({ id, className }: { id: string; className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    const a = getArt(id) as { w: number; h: number; pixels: (string | null)[] };
    canvas.width = a.w;
    canvas.height = a.h;
    a.pixels.forEach((color, i) => {
      if (!color) return;
      ctx.fillStyle = color;
      ctx.fillRect(i % a.w, Math.floor(i / a.w), 1, 1);
    });
  }, [id]);

  return <canvas ref={ref} className={className} aria-hidden />;
}
