import { readFileSync, writeFileSync } from 'node:fs';
import { SPRITE_DATA } from 'file:///D:/Dev/gotchi-battle-monsters/src/sprites/data.js';
import { trim } from './render.mjs';

const names = { brasi: 'Brasi', magmon: 'Magmon', cenizo: 'Cenizo', burbi: 'Burbi', coralin: 'Coralín', tidal: 'Tidal', ojin: 'Ojín', espinoso: 'Espinoso', musgol: 'Musgol', penasco: 'Peñasco', cuarzi: 'Cuarzi', barrito: 'Barrito', plumeo: 'Plumeo', nimbo: 'Nimbo', cephii: 'Cephii', voltin: 'Voltín', truenito: 'Truenito', dinamo: 'Dínamo', copo: 'Copo', gelido: 'Gélido', cervato: 'Cervato', umbra: 'Umbra', fantin: 'Fantín', eclipso: 'Eclipso', lumi: 'Lumi', tuerquin: 'Tuerquín', yunque: 'Yunque', cobrix: 'Cobrix', solario: 'Solario', aurora: 'Aurora' };
// de qué captura sale cada forma (por defecto: las 3 primeras de "<id>-formas")
const plan = {
  brasi: [['brasi-formas', 0], ['brasi-formas', 1], ['brasi3-ataque', 1]],
  voltin: [['voltin-lemur', 0], ['voltin-lemur', 1], ['voltin-lemur', 2]],
  dinamo: [['dinamo-front', 0], ['dinamo-front', 1], ['dinamo-front', 2]],
};
const lines = readFileSync('collect.jsonl', 'utf8').trim().split(String.fromCharCode(10)).map((l) => JSON.parse(l));
const byName = Object.fromEntries(lines.map((o) => [o.name, o]));
const done = [];
for (const [key, name] of Object.entries(names)) {
  const src = plan[key] || [0, 1, 2].map((i) => [key + '-formas', i]);
  const forms = src.map(([n, i]) => byName[n]?.items[i]?.sprite).filter(Boolean);
  if (forms.length === 3) done.push({ name, forms }); else console.log('FALTA', key, forms.length);
}

const singles = []
  .map(([id, name]) => { if (!SPRITE_DATA[id]) console.log('FALTA', id); return { name, forms: [trim(SPRITE_DATA[id])] }; });

const stamp = new Date().toLocaleString('es-ES', { dateStyle: 'short', timeStyle: 'short' });
const html = `<!doctype html><html lang="es"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Gotchi · evoluciones</title><style>
body{margin:0;background:#2a2438;color:#fff;font-family:system-ui,sans-serif;padding:12px}
h2{font-size:15px;margin:22px 0 8px;opacity:.7;font-weight:600}
.cr{background:#3b3352;border-radius:12px;padding:10px;margin-bottom:12px}
.cr b{display:block;font-size:14px;margin-bottom:6px}
.fs{display:flex;gap:10px;align-items:flex-end;overflow-x:auto}
canvas{image-rendering:pixelated;flex:none}
small{opacity:.5;font-weight:400}
</style><h2>Con sus 3 evoluciones (${done.length}) <small>· actualizado ${stamp} · se recarga solo cada 20 s</small></h2><div id=a></div><h2>Pendientes, solo la forma actual (${singles.length})</h2><div id=b></div><script>
const A=${JSON.stringify(done)},B=${JSON.stringify(singles)};
function draw(sp,Z){const rows=sp.rows,h=rows.length,w=Math.max(...rows.map(r=>r.length));const cv=document.createElement('canvas');cv.width=w;cv.height=h;cv.style.width=w*Z+'px';cv.style.height=h*Z+'px';const g=cv.getContext('2d');
rows.forEach((r,y)=>[...r].forEach((c,x)=>{if(c==='.')return;const i=c>='0'&&c<='9'?+c:c.charCodeAt(0)-87;g.fillStyle=sp.map?sp.map[c]:sp.palette[i];g.fillRect(x,y,1,1)}));return cv}
function fill(id,L,Z){const root=document.getElementById(id);for(const c of L){const d=document.createElement('div');d.className='cr';d.innerHTML='<b>'+c.name+'</b>';const f=document.createElement('div');f.className='fs';for(const s of c.forms)f.append(draw(s,Z));d.append(f);root.append(d)}}
fill('a',A,2);fill('b',B,3);
setTimeout(()=>location.reload(),20000);
</script></html>`;
writeFileSync('evoluciones-actual.html', html);
console.log(done.length, singles.length, html.length);
