import * as X from './expedition.mjs';
const dt = 1/30;
const run = X.createRun('metal'); run.itemCd = 1e9; run.wave = 1; run.spawned = 45; run.breakT = 0;
let last = '';
for (let i = 0; i < 30*30; i++) {
  X.stepRun(run, dt, {x:0,y:0}, 200, false);
  run.enemies = run.enemies.filter((e) => e.kind === 'boss');
  const e = run.enemies[0];
  if (!e) { console.log('t', run.t.toFixed(1), 'sin jefe', 'hp', run.hp); break; }
  const s = e.ai + ' d=' + Math.round(Math.hypot(e.x, e.y)) + ' hp=' + Math.round(run.hp) + ' hurt=' + run.hurt.toFixed(2);
  if (e.ai !== last) { console.log(run.t.toFixed(1), s); last = e.ai; }
}
console.log('final hp', Math.round(run.hp), 'jefe hp', run.enemies[0] && Math.round(run.enemies[0].hp));
