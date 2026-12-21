// Renderiza sprites (filas + paleta) a un HTML para capturarlo con Chrome headless.
import { writeFileSync, appendFileSync } from 'node:fs';
import { SPRITE_DATA } from 'file:///D:/Dev/gotchi-battle-monsters/src/sprites/data.js';

export function trim(sp) {
  const rows = sp.rows;
  let x0 = 99, x1 = -1, y0 = 99, y1 = -1;
  rows.forEach((r, y) => [...r].forEach((c, x) => { if (c !== '.') { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); } }));
  return { palette: sp.palette, map: sp.map, rows: rows.slice(y0, y1 + 1).map((r) => r.slice(x0, x1 + 1)) };
}

export function page(items, out, zoom = 8, title = '') {
  if (process.env.COLLECT) { appendFileSync(process.env.COLLECT, JSON.stringify({ name: 'brasi-formas', items: items.map((i) => ({ label: i.label, sub: i.sub, sprite: i.sprite })) }) + String.fromCharCode(10)); return; }
  const data = items.map((i) => ({ label: i.label, sub: i.sub, ...i.sprite }));
  const html = `<!doctype html><meta charset=utf-8><style>
body{margin:0;background:#2a2438;font-family:system-ui,sans-serif;color:#fff;padding:20px}
h1{font-size:22px;margin:0 0 14px}
.row{display:flex;gap:18px;align-items:flex-end}
.c{background:#3b3352;border-radius:12px;padding:14px;text-align:center;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;min-width:200px}
.c b{display:block;margin-top:10px;font-size:16px}.c small{opacity:.75;font-size:12px}
canvas{image-rendering:pixelated}
</style><h1>${title}</h1><div class=row id=r></div><script>
const D=${JSON.stringify(data)},Z=${zoom};
for(const d of D){const rows=d.rows,h=rows.length,w=Math.max(...rows.map(r=>r.length));
const cv=document.createElement('canvas');cv.width=w;cv.height=h;cv.style.width=w*Z+'px';cv.style.height=h*Z+'px';
const g=cv.getContext('2d');rows.forEach((r,y)=>[...r].forEach((c,x)=>{if(c==='.')return;const i=c>='0'&&c<='9'?+c:c.charCodeAt(0)-87;g.fillStyle=d.map?d.map[c]:d.palette[i];g.fillRect(x,y,1,1)}));
const e=document.createElement('div');e.className='c';e.append(cv);e.insertAdjacentHTML('beforeend','<b>'+d.label+'</b><small>'+(d.sub||'')+'</small>');r.append(e)}
</script>`;
  writeFileSync(out, html);
}

if (process.argv[1] && process.argv[1].endsWith('render.mjs')) {
  page([{ label: 'Brasi actual', sub: '64x64 recortado', sprite: trim(SPRITE_DATA.brasi) }], process.argv[2] || 'out.html', 10, 'Brasi');
}
