// Regenera collect.jsonl ejecutando todos los scripts de criaturas en modo COLLECT y reconstruye evoluciones-actual.html
import { execFileSync } from 'node:child_process';
import { rmSync } from 'node:fs';
const scripts = ['brasi-forms.mjs', 'brasi3.mjs', 'magmon.mjs', 'cenizo.mjs', 'burbi2.mjs', 'coralin-tidal.mjs', 'ojin.mjs', 'espinoso2.mjs', 'musgol2.mjs', 'penasco.mjs', 'cuarzi.mjs', 'barrito.mjs', 'plumeo.mjs', 'nimbo.mjs', 'zefi.mjs', 'voltin-front.mjs', 'truenito.mjs', 'dinamo-front.mjs', 'copo3.mjs', 'gelido.mjs', 'cervato.mjs', 'umbra.mjs', 'fantin.mjs', 'eclipso.mjs', 'lumi.mjs', 'tuerquin.mjs', 'yunque.mjs', 'cobrix.mjs', 'solario.mjs', 'aurora.mjs'];
rmSync('collect.jsonl', { force: true });
for (const s of scripts) {
  try { execFileSync('node', [s], { env: { ...process.env, COLLECT: 'collect.jsonl' }, stdio: ['ignore', 'ignore', 'pipe'] }); }
  catch (e) { console.log('ERROR en', s, String(e.stderr || e.message).split(String.fromCharCode(10)).slice(0, 3).join(' | ')); }
}
execFileSync('node', ['build-all.mjs'], { stdio: 'inherit' });
