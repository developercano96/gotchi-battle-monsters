import * as X from './expedition.mjs';

const types = Object.keys(X.TYPE_MODS);
const dt = 1 / 30;
for (const type of types) {
  const res = [];
  for (let n = 0; n < 6; n++) {
    const run = X.createRun(type);
    let steps = 0;
    const waveAt = {};
    // Bot: se mueve en círculo y usa el especial cuando hay enemigos cerca
    while (run.phase === 'playing' && steps < 30 * 60 * 12) {
      // Kiteo: busca objetos de ayuda cercanos; si no, mantiene ~60 px del enemigo más cercano
      let dir = { x: 0, y: 0 };
      let near = null, nd = 1e9;
      for (const e of run.enemies) { const d = Math.hypot(e.x - run.x, e.y - run.y); if (d < nd) { nd = d; near = e; } }
      let item = null, id = 1e9;
      for (const p of run.pickups) { if (p.kind === 'coin' || p.kind === 'rupee') continue; const d = Math.hypot(p.x - run.x, p.y - run.y); if (d < id && d < 110) { id = d; item = p; } }
      if (near && nd < 42) { dir = { x: (run.x - near.x) / nd, y: (run.y - near.y) / nd }; }
      else if (item) { dir = { x: (item.x - run.x) / id, y: (item.y - run.y) / id }; }
      else if (near) {
        const ux = (near.x - run.x) / nd, uy = (near.y - run.y) / nd;
        if (nd > 80) dir = { x: ux, y: uy };
        else dir = { x: -uy * 0.8 - ux * 0.2, y: ux * 0.8 - uy * 0.2 };
      }
      const hold = run.mods.special.mode === 'hold' ? run.enemies.length > 4 : run.enemies.length > 6;
      X.stepRun(run, dt, dir, 200, hold);
      if (!(run.wave in waveAt)) waveAt[run.wave] = Math.round(run.t);
      steps++;
    }
    res.push({ phase: run.phase, t: Math.round(run.t), wave: run.wave, coins: run.coins, power: run.power, kills: run.kills, waveAt: JSON.stringify(waveAt) });
  }
  const won = res.filter((r) => r.phase === 'won').length;
  const avg = (k) => Math.round(res.reduce((s, r) => s + r[k], 0) / res.length);
  console.log(type.padEnd(7), 'wins', won + '/6', 'time', avg('t') + 's', 'wave', avg('wave'), 'coins', avg('coins'), 'power', avg('power'), 'kills', avg('kills'), res[0].waveAt);
}
