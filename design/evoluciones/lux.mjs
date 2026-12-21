import * as X from './expedition.mjs';
const mk = (id, x, y) => ({ id, kind: 'brute', x, y, hp: 1e9, maxHp: 1e9, hitCd: 0, slowT: 0, freeze: 999, flash: 0, variant: 0, vineCd: 0, ai: 'chase', aiT: 0, aiMax: 1, cd: 0, auraCd: 0, locked: false, dx: 0, dy: 0, tx: 0, ty: 0, side: 1 });
const run = X.createRun('luz'); run.itemCd = 1e9; run.breakT = 99; run.energy = 100;
run.enemies.push(mk(1, 30, 0), mk(2, 150, 0));
run.pickups.push({ x: 60, y: 30, kind: 'coin', value: 1, age: 0, fly: false });
const dt = 1/30; let prev = run.enemies[0].hp; const out = [];
for (let i = 1; i <= 30*4; i++) {
  run.atkCd = 99; run.hp = run.maxHp;
  X.stepRun(run, dt, {x:0,y:0}, 200, true);
  if (i % 15 === 0) { const h = run.enemies[0].hp; out.push((i/30).toFixed(1) + 's:' + Math.round((prev - h) / (15*dt)) + 'dps'); prev = h; }
}
console.log(out.join('  '));
console.log('enemigo a 150 px intacto:', run.enemies[1].hp === 1e9, '| moneda atraída hasta recogerse:', run.coins === 1);
console.log('energía restante', Math.round(run.energy));
