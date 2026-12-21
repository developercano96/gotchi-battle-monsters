import * as X from './out/expedition.mjs';
const run = X.createRun('fuego', 1);
run.energy = 100;
const k = Object.keys(X.ENEMIES)[0];
const mk = (dx) => ({ id: Math.random(), kind: k, x: run.x + dx, y: run.y, hp: 1000, maxHp: 1000, flash: 0, vx: 0, vy: 0, speed: 0 });
const a = mk(30), b = mk(400);
run.enemies.push(a, b);
X.stepRun(run, 0.016, {x:0,y:0}, 300, true);
console.log('zonas', run.zones.length, run.zones[0]?.kind, 'hp justo tras lanzar', a.hp);
for (let i = 0; i < 300; i++) { a.x = run.x + 30; b.x = run.x + 400; X.stepRun(run, 0.016, {x:0,y:0}, 300, false); }
console.log('dentro hp', a.hp, 'fuera hp', b.hp, 'zonas restantes', run.zones.length);
