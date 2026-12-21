import * as X from './expedition.mjs';
const mk = (id, x, y, hp = 1e6) => ({ id, kind: 'brute', x, y, hp, maxHp: hp, hitCd: 0, slowT: 0, freeze: 999, flash: 0, variant: 0, vineCd: 0, ai: 'chase', aiT: 0, aiMax: 1, cd: 0, auraCd: 0, locked: false, dx: 0, dy: 0, tx: 0, ty: 0, side: 1 });
// 1) piedra: 5 enemigos en fila delante, congelados (inmóviles)
let run = X.createRun('tierra'); run.itemCd = 1e9; run.breakT = 99;
for (let i = 0; i < 5; i++) run.enemies.push(mk(i + 1, 35 + i * 14, 0));
for (let i = 0; i < 60; i++) { run.hp = run.maxHp; X.stepRun(run, 1/30, {x:0,y:0}, 200, false); }
const hurt = run.enemies.filter(e => e.hp < 1e6).length;
console.log('piedra: enemigos golpeados en fila de 5 =', hurt, '(máx. esperado 3) | tipo disparo:', X.modsOf('tierra').shot);
// 2) terremoto
run = X.createRun('tierra'); run.itemCd = 1e9; run.breakT = 99; run.energy = 100; run.atkCd = 1e9;
run.enemies.push(mk(1, 40, 0), mk(2, 200, 0));
X.stepRun(run, 1/30, {x:0,y:0}, 200, true); X.stepRun(run, 1/30, {x:0,y:0}, 200, false);
const zx = run.zones[0] && run.zones[0].x;
// el Gotchi se aleja: la zona debe quedarse
let t = 0, mid = null;
for (let i = 0; i < 90; i++) { run.hp = run.maxHp; run.atkCd = 1e9; X.stepRun(run, 1/30, {x:1,y:0}, 200, false); t += 1/30; if (i === 30) mid = run.enemies[0].hp; }
console.log('terremoto: zona fija en x=', zx, '| zonas activas tras 3 s:', run.zones.length, '| dañado dentro:', run.enemies[0].hp < 1e6, '| fuera intacto:', run.enemies[1].hp === 1e6, '| daño total dentro:', Math.round(1e6 - run.enemies[0].hp));
