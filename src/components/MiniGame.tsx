'use client';

import { useState } from 'react';
import { Sprite } from './Sprite';

const ROUNDS = 5;
type Side = 'L' | 'R';

/** Minijuego clásico: adivina hacia qué lado mirará el Gotchi. */
export function MiniGame({
  speciesId,
  onFinish,
  onCancel,
}: {
  speciesId: number;
  onFinish: (wins: number) => void;
  onCancel: () => void;
}) {
  const [round, setRound] = useState(1);
  const [wins, setWins] = useState(0);
  const [reveal, setReveal] = useState<{ answer: Side; won: boolean } | null>(null);
  const [done, setDone] = useState(false);

  const pick = (side: Side) => {
    if (reveal) return;
    const answer: Side = Math.random() < 0.5 ? 'L' : 'R';
    const won = answer === side;
    const total = wins + (won ? 1 : 0);
    setReveal({ answer, won });
    setWins(total);
    navigator.vibrate?.(won ? [15, 30, 15] : 40);
    setTimeout(() => {
      setReveal(null);
      if (round >= ROUNDS) setDone(true);
      else setRound((r) => r + 1);
    }, 900);
  };

  return (
    <div className="sheet-backdrop">
      <div className="sheet" role="dialog" aria-label="Minijuego">
        <h2>¿Hacia dónde mirará?</h2>
        <p className="muted">
          Ronda {Math.min(round, ROUNDS)} de {ROUNDS} · Aciertos: {wins}
        </p>
        <div className={`mini-stage ${reveal?.answer === 'L' ? 'face-left' : reveal?.answer === 'R' ? 'face-right' : ''}`}>
          <Sprite speciesId={speciesId} className="mini-sprite" />
          {reveal && <div className="mini-result">{reveal.won ? '¡Acierto! 🎉' : 'Fallaste 😅'}</div>}
        </div>

        {done ? (
          <>
            <p className="big">{wins >= 3 ? '¡Has ganado!' : 'Otra vez será'} ({wins}/{ROUNDS})</p>
            <button className="btn primary wide" onClick={() => onFinish(wins)}>
              Terminar
            </button>
          </>
        ) : (
          <div className="row2">
            <button className="btn big-btn" disabled={!!reveal} onClick={() => pick('L')}>
              ◀ Izquierda
            </button>
            <button className="btn big-btn" disabled={!!reveal} onClick={() => pick('R')}>
              Derecha ▶
            </button>
          </div>
        )}
        {!done && (
          <button className="btn ghost wide" onClick={onCancel}>
            Salir sin jugar
          </button>
        )}
      </div>
    </div>
  );
}
