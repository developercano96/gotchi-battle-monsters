import * as X from './expedition.mjs';
// Hielo: 5 enemigos en fila delante; la ola debe atravesarlos a todos y congelarlos una sola vez
const run = X.createRun('hielo'); run.itemCd = 1e9; run.breakT = 99; run.energy = 100;
for (let i = 0; i < 5; i++) run.enemies.push({ id: i + 1, kind: 'slime', x: 40 + i * 28, y: (i % 2 ? 10 : -12), hp: 500, maxHp: 500, hitCd: 0, slowT: 0, freeze: 0, flash: 0, variant: 0, vineCd: 0, ai: 'chase', aiT: 0, aiMax: 1, cd: 0, auraCd: 0, locked: false, dx: 0, dy: 0, tx: 0, ty: 0, side: 1 });
// un enemigo fuera del ancho (a un lado) no debe ser alcanzado
run.enemies.push({ ...run.enemies[0], id: 99, x: 60, y: 90 });
run.nextId = 100;
X.stepRun(run, 1/30, {x:0,y:0}, 200, true);  // lanza
X.stepRun(run, 1/30, {x:0,y:0}, 200, false);
for (let i = 0; i < 40; i++) X.stepRun(run, 1/30, {x:0,y:0}, 200, false);
const frozen = run.enemies.filter(e => e.id <= 5 && e.freeze > 0).length;
const hurt = run.enemies.filter(e => e.id <= 5 && e.hp < 500).length;
const side = run.enemies.find(e => e.id === 99);
console.log('alcanzados en fila:', hurt + '/5', 'congelados:', frozen + '/5', '| lateral intacto:', side && side.hp === 500 && side.freeze === 0, '| energía gastada:', Math.round(100 - run.energy));
