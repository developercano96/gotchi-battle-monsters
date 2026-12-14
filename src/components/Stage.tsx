'use client';

import { useEffect, useRef } from 'react';
import { renderStage, STAGE_H, STAGE_W, type StageState } from '@/sprites/animator';

const FRAME_MS = 80; // ~12 fps: el movimiento "a saltos" encaja con el pixel art y gasta poca batería

/** Escenario animado: un <canvas> pixelado donde viven el Gotchi, los objetos y los efectos. */
export function Stage({ state, onActionDone }: { state: StageState; onActionDone: (id: number) => void }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const stateRef = useRef(state);
  const doneRef = useRef(onActionDone);
  stateRef.current = state;
  doneRef.current = onActionDone;

  useEffect(() => {
    const ctx = canvasRef.current?.getContext('2d');
    if (!ctx) return;
    const img = ctx.createImageData(STAGE_W, STAGE_H);
    let raf = 0;
    let last = 0;
    const loop = (t: number) => {
      raf = requestAnimationFrame(loop);
      if (t - last < FRAME_MS) return;
      last = t;
      const st = stateRef.current;
      const finished = renderStage(ctx, img, st, Date.now());
      if (finished && st.action) doneRef.current(st.action.id);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, []);

  return <canvas ref={canvasRef} width={STAGE_W} height={STAGE_H} className="stage" aria-hidden />;
}
