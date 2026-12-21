import * as X from './out/expedition.mjs';
const run = X.createRun('fuego', 1); run.energy = 100;
const k = Object.keys(X.ENEMIES)[0];
const mk = (dx, dy) => ({ id: Math.random(), kind: k, x: run.x + dx, y: run.y + dy, hp: 1e6, maxHp: 1e6, flash: 0, vx: 0, vy: 0, speed: 0 });
const a = mk(90, 0), b = mk(-160, 0);
run.enemies.push(a, b);
X.stepRun(run, 0.016, {x:0,y:0}, 300, true);
const z = run.zones[0]; const x0 = z.x;
a.hp = 0; // muere el objetivo: el charco no debe girar hacia b
run.enemies = run.enemies.filter(e => e !== a);
for (let i = 0; i < 125; i++) X.stepRun(run, 0.016, {x:0,y:0}, 300, false);
console.log('dx fijo', z.dx, 'desplazamiento x:', Math.round(run.zones[0].x - x0));
