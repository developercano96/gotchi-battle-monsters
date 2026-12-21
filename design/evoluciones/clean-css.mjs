// Elimina del CSS las reglas del sprite DOM antiguo y añade las del escenario y las tarjetas de objetos.
import { readFileSync, writeFileSync } from 'node:fs';

const file = process.argv[2];
let css = readFileSync(file, 'utf8');

const dead = ['.pet-wrap', '.pet-wrap.stage-baby', '.pet-wrap.stage-young', '.pet', '.pet-wrap.sleeping', '.pet-wrap.sleeping .pet', '.pet-wrap.sick .pet', '.pet-wrap.gone', '.badge', '.poops', '.zzz', '.fx'];
for (const sel of dead) {
  const esc = sel.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  css = css.replace(new RegExp('\\n' + esc + ' \\{[^}]*\\}\\n', 'g'), '\n');
}
for (const name of ['bob', 'breathe', 'shake', 'float', 'fx']) {
  css = css.replace(new RegExp('@keyframes ' + name + ' \\{(?:[^{}]|\\{[^{}]*\\})*\\}\\n', 'g'), '');
}

css += `
/* Escenario animado (canvas pixelado de 96x80) */
.stage {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  width: 100%;
  aspect-ratio: 96 / 80;
  image-rendering: pixelated;
}

/* Tarjetas de objetos (menús de comida y juguetes; luego, la tienda) */
.items {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 8px;
}
.item {
  background: var(--panel-2);
  border-radius: 14px;
  border-bottom: 4px solid #1a1740;
  min-height: 112px;
  padding: 8px 4px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 4px;
}
.item:active {
  transform: translateY(3px);
  border-bottom-width: 1px;
}
.item-icon {
  width: 48px;
  height: 48px;
  image-rendering: pixelated;
}
.item-name {
  font-size: 0.82rem;
  font-weight: 700;
}
.item-fx {
  font-size: 0.68rem;
  color: var(--muted);
  text-align: center;
}
`;
writeFileSync(file, css);
console.log('CSS actualizado');
