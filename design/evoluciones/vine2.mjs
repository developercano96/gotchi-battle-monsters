import * as X from './expedition.mjs';
const mk = (id, a) => ({ id, kind: 'slime', x: 40*Math.cos(a), y: 40*Math.sin(a), hp: 30, maxHp: 30, hitCd: 0, slowT: 0, freeze: 999, flash: 0, variant: 0, vineCd: 0, ai: 'chase', aiT: 0, aiMax: 1, cd: 0, auraCd: 0, locked: false, dx: 0, dy: 0, tx: 0, ty: 0, side: 1 });
const run = X.createRun('planta'); run.itemCd = 1e9; run.breakT = 99; run.energy = 100; run.atkCd = 1e9;
for (let i = 0; i < 12; i++) run.enemies.push(mk(i+1, i/12*6.283));
X.stepRun(run, 1/30, {x:0,y:0}, 200, true); X.stepRun(run, 1/30, {x:0,y:0}, 200, false);
const after = run.energy;
for (let i = 0; i < 30*5; i++) { run.hp = run.maxHp; run.atkCd = 1e9; X.stepRun(run, 1/30, {x:0,y:0}, 200, false); }
console.log('energía tras lanzar:', Math.round(after), '| 5 s después:', Math.round(run.energy), '| muertos:', run.kills, '| ramas aún activas:', run.vineT > 0);
