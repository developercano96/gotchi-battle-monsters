import * as X from './expedition.mjs';
const dt = 1/30;
const seen = { bat: {}, boss1: {}, boss2: {}, boss3: {} };
let eshots = 0, slamHits = 0;
for (const [label, wave] of [['bat', 1], ['boss1', 1], ['boss2', 2], ['boss3', 3]]) {
  const run = X.createRun('metal'); run.hp = run.maxHp = 100000; // invulnerable para observar
  run.wave = wave; run.itemCd = 1e9;
  run.breakT = 0;
  if (label !== 'bat') run.spawned = X.WAVES[wave-1].quota; else run.spawned = 0;
  let hpStart = run.hp;
  for (let i = 0; i < 30*40; i++) {
    X.stepRun(run, dt, {x:0,y:0}, 200, false);
    for (const e of run.enemies) {
      const k = e.kind === 'bat' ? 'bat' : e.kind === 'boss' ? 'boss' + e.variant : null;
      if (k === label) seen[k][e.ai] = (seen[k][e.ai] || 0) + 1;
    }
    eshots = Math.max(eshots, run.eshots.length);
    // mantener quietos a los enemigos que no nos interesan: borrar los que no son del tipo observado
    run.enemies = run.enemies.filter((e) => (label === 'bat' ? e.kind === 'bat' : e.kind === 'boss'));
  }
  console.log(label, JSON.stringify(seen[label]), 'daño recibido', Math.round(hpStart - run.hp));
}
console.log('max proyectiles simultáneos', eshots);

