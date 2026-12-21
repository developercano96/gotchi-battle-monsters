import * as X from './expedition.mjs';
const dt = 1/30;
for (const useSpecial of [false, true]) {
  let kills = 0, n = 0, wins = 0, t = 0;
  for (let i = 0; i < 8; i++) {
    const run = X.createRun('planta');
    let steps = 0;
    while (run.phase === 'playing' && steps < 30*60*10) {
      let near = null, nd = 1e9;
      for (const e of run.enemies) { const d = Math.hypot(e.x-run.x, e.y-run.y); if (d < nd) { nd = d; near = e; } }
      let dir = {x:0,y:0};
      if (near && nd < 42) dir = {x:(run.x-near.x)/nd, y:(run.y-near.y)/nd};
      else if (near) { const ux=(near.x-run.x)/nd, uy=(near.y-run.y)/nd; dir = nd>80 ? {x:ux,y:uy} : {x:-uy*0.8-ux*0.2, y:ux*0.8-uy*0.2}; }
      X.stepRun(run, dt, dir, 200, useSpecial && run.enemies.length > 6);
      steps++;
    }
    kills += run.kills; n++; t += run.t; if (run.phase === 'won') wins++;
  }
  console.log('especial', useSpecial, 'victorias', wins + '/8', 'kills medios', Math.round(kills/n), 'tiempo', Math.round(t/n) + 's');
}
