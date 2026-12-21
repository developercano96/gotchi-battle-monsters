import { writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
const dir = 'C:/Users/Cano/AppData/Local/Temp/claude/s/324992492723/scratchpad';

// tentáculos: curvas con grosor variable (polígono) + ventosas
const tents = [
  { x: 250, a: -0.5, len: 1 }, { x: 330, a: -0.28, len: 1.08 }, { x: 410, a: -0.1, len: 1.12 },
  { x: 490, a: 0.1, len: 1.12 }, { x: 570, a: 0.28, len: 1.08 }, { x: 650, a: 0.5, len: 1 },
];
let tentSvg = '';
tents.forEach((t, i) => {
  const y0 = 395, L = 400 * t.len;
  const pts = [];
  for (let k = 0; k <= 24; k++) {
    const u = k / 24;
    const x = t.x + Math.sin(u * 5 + i) * 22 * u + t.a * 330 * u * u * 0.8 + t.a * 90 * u;
    const y = y0 + u * L - Math.sin(u * 3.1) * 14;
    pts.push([x, y, 30 * (1 - u * 0.86)]);
  }
  const left = pts.map(([x, y, w]) => `${(x - w).toFixed(1)},${y.toFixed(1)}`);
  const right = pts.slice().reverse().map(([x, y, w]) => `${(x + w).toFixed(1)},${y.toFixed(1)}`);
  const d = 'M' + left.concat(right).join(' L') + ' Z';
  const col = i % 2 ? 'url(#tentA)' : 'url(#tentB)';
  tentSvg += `<path d="${d}" fill="${col}" stroke="#2c2d3d" stroke-width="2.5" stroke-linejoin="round" filter="url(#soft)"/>`;
  // ventosas
  for (let k = 3; k < 23; k += 2) {
    const [x, y, w] = pts[k];
    tentSvg += `<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="${(w * 0.42).toFixed(1)}" ry="${(w * 0.3).toFixed(1)}" fill="#cfd1e2" opacity=".85"/><ellipse cx="${x.toFixed(1)}" cy="${(y + 1).toFixed(1)}" rx="${(w * 0.22).toFixed(1)}" ry="${(w * 0.14).toFixed(1)}" fill="#6d6f88"/>`;
  }
  // brillo lateral
  const hl = pts.slice(0, 20).map(([x, y, w]) => `${(x - w * 0.45).toFixed(1)},${y.toFixed(1)}`).join(' L');
  tentSvg += `<path d="M${hl}" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="5" stroke-linecap="round"/>`;
});

const bubbles = [[130, 200, 52], [800, 170, 62], [95, 400, 34], [850, 400, 40], [190, 90, 22]].map(([x, y, r]) => `
<g><circle cx="${x}" cy="${y}" r="${r}" fill="url(#bub)" stroke="#bfe6ff" stroke-opacity=".7" stroke-width="2"/>
<ellipse cx="${x - r * 0.35}" cy="${y - r * 0.4}" rx="${r * 0.28}" ry="${r * 0.16}" fill="#fff" opacity=".9" transform="rotate(-35 ${x - r * 0.35} ${y - r * 0.4})"/>
<circle cx="${x + r * 0.35}" cy="${y + r * 0.4}" r="${r * 0.1}" fill="#fff" opacity=".5"/></g>`).join('');

const eye = (cx) => `
<g>
<ellipse cx="${cx}" cy="330" rx="66" ry="76" fill="#0b1a55" opacity=".35" transform="translate(0,6)"/>
<ellipse cx="${cx}" cy="326" rx="64" ry="74" fill="url(#sclera)" stroke="#1a3bd0" stroke-width="7"/>
<ellipse cx="${cx + 6}" cy="330" rx="34" ry="52" fill="url(#iris)"/>
<ellipse cx="${cx + 6}" cy="334" rx="19" ry="34" fill="#05060d"/>
<ellipse cx="${cx - 6}" cy="302" rx="13" ry="17" fill="#fff" opacity=".95"/>
<circle cx="${cx + 22}" cy="352" r="6" fill="#fff" opacity=".7"/>
<path d="M${cx - 62} 300 Q${cx} 250 ${cx + 62} 300" fill="none" stroke="#0e2a96" stroke-opacity=".5" stroke-width="8" stroke-linecap="round"/>
</g>`;

const spots = [[330, 190, 10], [420, 160, 7], [560, 175, 12], [610, 230, 8], [380, 235, 6], [520, 150, 6], [680, 280, 7], [270, 270, 8]]
  .map(([x, y, r]) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * 0.75}" fill="url(#spot)" opacity=".9"/>`).join('');

const svg = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 -70 960 930" width="960" height="930">
<defs>
  <radialGradient id="bg" cx="50%" cy="40%" r="70%"><stop offset="0" stop-color="#3b4a8c"/><stop offset=".55" stop-color="#1d2347"/><stop offset="1" stop-color="#0c0f22"/></radialGradient>
  <radialGradient id="dome" cx="38%" cy="28%" r="80%"><stop offset="0" stop-color="#bfe9ff"/><stop offset=".22" stop-color="#5fb4f5"/><stop offset=".6" stop-color="#2b73d6"/><stop offset="1" stop-color="#14327f"/></radialGradient>
  <radialGradient id="domeRim" cx="50%" cy="50%" r="50%"><stop offset=".82" stop-color="#1b4fb8" stop-opacity="0"/><stop offset="1" stop-color="#8fe0ff" stop-opacity=".55"/></radialGradient>
  <linearGradient id="tentA" x1="0" x2="1"><stop offset="0" stop-color="#9798ad"/><stop offset=".45" stop-color="#d4d5e6"/><stop offset="1" stop-color="#6b6c85"/></linearGradient>
  <linearGradient id="tentB" x1="0" x2="1"><stop offset="0" stop-color="#85869e"/><stop offset=".5" stop-color="#bfc0d4"/><stop offset="1" stop-color="#5b5c75"/></linearGradient>
  <radialGradient id="bub" cx="40%" cy="35%" r="70%"><stop offset="0" stop-color="#ffffff" stop-opacity=".55"/><stop offset=".6" stop-color="#9fd8ff" stop-opacity=".25"/><stop offset="1" stop-color="#5fb4f5" stop-opacity=".5"/></radialGradient>
  <radialGradient id="sclera" cx="40%" cy="35%" r="75%"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#cfe0f7"/></radialGradient>
  <radialGradient id="iris" cx="45%" cy="40%" r="70%"><stop offset="0" stop-color="#4b8bff"/><stop offset="1" stop-color="#0d1c6b"/></radialGradient>
  <radialGradient id="spot" cx="40%" cy="35%" r="70%"><stop offset="0" stop-color="#e3e4f0"/><stop offset="1" stop-color="#8d8ea8"/></radialGradient>
  <linearGradient id="horn" x1="0" x2="1"><stop offset="0" stop-color="#5a2fa0"/><stop offset=".4" stop-color="#b784ff"/><stop offset="1" stop-color="#3a1b78"/></linearGradient>
  <filter id="soft"><feDropShadow dx="0" dy="6" stdDeviation="5" flood-color="#000" flood-opacity=".35"/></filter>
  <filter id="glow"><feGaussianBlur stdDeviation="14"/></filter>
</defs>
<rect x="0" y="-70" width="960" height="930" fill="url(#bg)"/>
<ellipse cx="480" cy="810" rx="300" ry="30" fill="#000" opacity=".35" filter="url(#glow)"/>
${bubbles}
${tentSvg}
<!-- cúpula -->
<ellipse cx="480" cy="330" rx="300" ry="215" fill="#5fb4f5" opacity=".35" filter="url(#glow)"/>
<ellipse cx="480" cy="330" rx="272" ry="228" fill="url(#dome)" stroke="#12307a" stroke-width="5"/>
<ellipse cx="480" cy="330" rx="272" ry="228" fill="url(#domeRim)"/>
<path d="M300 200 Q400 110 560 130" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="22" stroke-linecap="round" filter="url(#soft)"/>
<ellipse cx="380" cy="165" rx="70" ry="26" fill="#fff" opacity=".35" transform="rotate(-18 380 165)"/>
${spots}
<!-- cuerno -->
<path d="M430 140 L480 -10 L530 140 Q480 165 430 140 Z" fill="url(#horn)" stroke="#2a1160" stroke-width="4" stroke-linejoin="round" transform="translate(0,12)"/>
<path d="M468 20 L478 -2 L480 130 L458 128 Z" fill="#e6d0ff" opacity=".6" transform="translate(0,12)"/>
<ellipse cx="480" cy="150" rx="60" ry="16" fill="#3a1b78" stroke="#2a1160" stroke-width="3"/>
${eye(380)}${eye(580)}
<!-- boquita -->
<path d="M455 470 Q480 486 505 470" fill="none" stroke="#12307a" stroke-width="6" stroke-linecap="round" opacity=".7"/>
<ellipse cx="480" cy="432" rx="12" ry="8" fill="#e3e4f0" opacity=".8"/>
</svg>`;

const html = `<!doctype html><meta charset="utf-8"><style>html,body{margin:0;background:#0c0f22;overflow:hidden}svg{display:block}</style>${svg}`;
writeFileSync(`${dir}/burbi-real.html`, html);
execFileSync('C:/Program Files (x86)/Google/Chrome/Application/chrome.exe', ['--headless', '--disable-gpu', `--screenshot=${dir}/burbi-real.png`, '--window-size=960,960', `file:///${dir}/burbi-real.html`], { stdio: 'ignore' });
console.log('ok');
