import { writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
const dir = 'C:/Users/Cano/AppData/Local/Temp/claude/s/324992492723/scratchpad';
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

// ---- siluetas ----
const body = 'M262 410 C255 350 300 318 380 312 C470 303 580 300 660 296 C720 300 752 350 748 410 C744 470 710 510 660 505 C600 480 520 478 440 486 C390 492 340 520 305 505 C275 480 266 440 262 410 Z';
const neck = 'M640 330 C690 270 740 235 790 235 C840 240 850 300 830 360 C810 420 760 470 700 480 C650 470 620 400 640 330 Z';
const head = 'M770 235 C800 215 860 225 905 262 C935 285 960 300 975 315 C985 330 975 345 955 350 C925 358 895 350 870 362 C840 380 800 375 775 340 C755 310 750 260 770 235 Z';
const legs = [
  'M330 470 C300 520 330 580 350 610 L342 662 L405 664 C405 645 385 640 388 612 C410 560 440 500 430 450 Z',
  'M660 460 C660 530 672 570 670 618 L664 664 L728 664 C730 648 712 640 714 618 C720 560 740 500 736 450 Z',
  'M290 420 C225 480 285 570 315 606 L305 664 L378 668 C380 648 355 640 358 610 C395 560 420 500 410 430 Z',
  'M630 450 C632 530 642 568 640 618 L632 668 L702 668 C706 650 686 642 688 618 C694 560 716 500 712 450 Z',
];
const tail = 'M262 420 C190 400 120 330 110 230 C108 170 140 120 175 90 C170 150 190 190 225 230 C250 262 300 300 310 360 Z';
const ear1 = 'M790 240 C780 190 790 130 822 95 C835 140 850 185 850 235 Z';
const ear2 = 'M845 250 C860 200 890 160 930 140 C925 190 915 230 895 262 Z';

// ---- pelo ----
function fur(clipId, n, x0, x1, y0, y1, cols, len = 26) {
  let s = `<g clip-path="url(#${clipId})" stroke-linecap="round" fill="none">`;
  for (let i = 0; i < n; i++) {
    const x = x0 + rnd() * (x1 - x0), y = y0 + rnd() * (y1 - y0);
    const a = 1.1 + rnd() * 0.5 + (x > 600 ? -0.4 : 0.1), l = len * (0.5 + rnd());
    const c = cols[Math.floor(rnd() * cols.length)];
    s += `<path d="M${x.toFixed(1)} ${y.toFixed(1)} q${(Math.cos(a) * l * 0.5).toFixed(1)} ${(Math.sin(a) * l * 0.4).toFixed(1)} ${(Math.cos(a) * l).toFixed(1)} ${(Math.sin(a) * l).toFixed(1)}" stroke="${c}" stroke-width="${(1.2 + rnd() * 1.6).toFixed(1)}" opacity="${(0.25 + rnd() * 0.5).toFixed(2)}"/>`;
  }
  return s + '</g>';
}
const dark = ['#1c0f08', '#2a160b', '#3a2010'], mid = ['#6b3f21', '#7d4a27', '#8a5630'], light = ['#a5703f', '#b98350', '#c99a68'];

// ---- fuego ----
function flame(x, y, w, h, lean, layer) {
  const cols = [['#7a1208', '#d93a10'], ['#f0560f', '#ff9a1e'], ['#ffb824', '#ffe27a'], ['#fff3b8', '#ffffff']][layer];
  const k = [1, 0.74, 0.48, 0.24][layer];
  const ww = w * k, hh = h * k, yy = y - 2 * layer;
  const id = `fg${Math.floor(rnd() * 1e9)}`;
  return `<linearGradient id="${id}" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="${cols[1]}"/><stop offset="1" stop-color="${cols[0]}" stop-opacity=".9"/></linearGradient>
<path d="M${x - ww} ${yy} C${x - ww} ${yy - hh * 0.4} ${x - ww * 0.3 + lean * 0.3} ${yy - hh * 0.6} ${x + lean} ${yy - hh} C${x + ww * 0.4 + lean * 0.5} ${yy - hh * 0.55} ${x + ww} ${yy - hh * 0.35} ${x + ww} ${yy} Z" fill="url(#${id})"/>`;
}
function fireRow(pts, hMul = 1) {
  let s = '';
  for (let layer = 0; layer < 4; layer++) pts.forEach(([x, y, w, h, l]) => (s += flame(x, y, w, h * hMul, l, layer)));
  return s;
}
// lomo: del cuello (760,270) a la grupa (300,340) siguiendo la curva del cuerpo
const back = [];
for (let i = 0; i <= 17; i++) {
  const t = i / 17;
  const x = 740 - t * 470;
  const y = 300 + Math.sin(t * Math.PI) * -22 + t * 40 + (t > 0.9 ? 8 : 0);
  back.push([x, y + 12, 34 + rnd() * 14, 110 + rnd() * 90 + Math.sin(t * 3) * 30, -22 - t * 28 + rnd() * 16]);
}
const tailF = [[150, 230, 40, 190, -26], [190, 250, 36, 150, -18], [125, 190, 34, 160, -30], [175, 150, 30, 150, -16], [145, 300, 38, 130, -24], [215, 285, 30, 110, -14]];
const embers = Array.from({ length: 46 }, () => {
  const x = 120 + rnd() * 660, y = 40 + rnd() * 220, r = 1.5 + rnd() * 3.5;
  return `<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="${r.toFixed(1)}" fill="${rnd() > 0.5 ? '#ffb02a' : '#ff6a1a'}" opacity="${(0.5 + rnd() * 0.5).toFixed(2)}" filter="url(#sm)"/>`;
}).join('');

const svg = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 780" width="1000" height="780">
<defs>
 <radialGradient id="bg" cx="40%" cy="30%" r="85%"><stop offset="0" stop-color="#4a2a1e"/><stop offset=".5" stop-color="#1e1410"/><stop offset="1" stop-color="#0a0706"/></radialGradient>
 <linearGradient id="bodyG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7a4524"/><stop offset=".3" stop-color="#4c2a15"/><stop offset="1" stop-color="#20100a"/></linearGradient>
 <linearGradient id="legG" x1="0" x2="1"><stop offset="0" stop-color="#2a160b"/><stop offset=".5" stop-color="#4a2813"/><stop offset="1" stop-color="#1a0d06"/></linearGradient>
 <radialGradient id="headG" cx="40%" cy="30%" r="80%"><stop offset="0" stop-color="#8c5732"/><stop offset=".6" stop-color="#5e3519"/><stop offset="1" stop-color="#2b160a"/></radialGradient>
 <radialGradient id="chest" cx="50%" cy="40%" r="60%"><stop offset="0" stop-color="#e8cfa2"/><stop offset=".7" stop-color="#b78f5e"/><stop offset="1" stop-color="#7d5a35" stop-opacity="0"/></radialGradient>
 <radialGradient id="muz" cx="50%" cy="35%" r="70%"><stop offset="0" stop-color="#d6b78a"/><stop offset="1" stop-color="#8a6540"/></radialGradient>
 <radialGradient id="glowG" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#ff7a1a" stop-opacity=".75"/><stop offset="1" stop-color="#ff5a0a" stop-opacity="0"/></radialGradient>
 <radialGradient id="eyeG" cx="40%" cy="40%" r="70%"><stop offset="0" stop-color="#ffd25a"/><stop offset="1" stop-color="#c2590a"/></radialGradient>
 <filter id="rough"><feTurbulence type="fractalNoise" baseFrequency=".09" numOctaves="3" seed="3" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="9"/></filter>
 <filter id="flameF" x="-30%" y="-30%" width="160%" height="160%"><feTurbulence type="fractalNoise" baseFrequency=".018 .035" numOctaves="3" seed="11" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="34" result="d"/><feGaussianBlur in="d" stdDeviation="2.2"/></filter>
 <filter id="blur"><feGaussianBlur stdDeviation="28"/></filter>
 <filter id="sm"><feGaussianBlur stdDeviation="1.2"/></filter>
 <filter id="shadow"><feGaussianBlur stdDeviation="14"/></filter>
 <clipPath id="cLegs"><path d="${legs[0]}"/><path d="${legs[1]}"/><path d="${legs[2]}"/><path d="${legs[3]}"/></clipPath>
 <clipPath id="cBody"><path d="${body}"/></clipPath>
 <clipPath id="cHead"><path d="${head}"/></clipPath>
 <clipPath id="cNeck"><path d="${neck}"/></clipPath>
 <clipPath id="cTail"><path d="${tail}"/></clipPath>
</defs>
<rect width="1000" height="780" fill="url(#bg)"/>
<ellipse cx="450" cy="230" rx="480" ry="210" fill="url(#glowG)" filter="url(#blur)"/>
<ellipse cx="500" cy="690" rx="330" ry="26" fill="#000" opacity=".6" filter="url(#shadow)"/>

<!-- patas lejanas -->
<g filter="url(#rough)"><path d="${legs[0]}" fill="#22120a"/><path d="${legs[1]}" fill="#22120a"/></g>
<!-- cola -->
<g filter="url(#rough)"><path d="${tail}" fill="#5a3119"/></g>
<g clip-path="url(#cTail)">${fur('cTail', 700, 100, 320, 80, 430, mid.concat(light, dark), 24).replace(/<\/?g[^>]*>/g, '')}</g>
<!-- cuerpo -->
<g filter="url(#rough)"><path d="${body}" fill="url(#bodyG)"/><path d="${neck}" fill="url(#bodyG)"/></g>
<g clip-path="url(#cBody)"><ellipse cx="500" cy="330" rx="300" ry="60" fill="#8a5630" opacity=".35" filter="url(#shadow)"/><ellipse cx="500" cy="540" rx="300" ry="50" fill="#000" opacity=".55" filter="url(#shadow)"/></g>
${fur('cBody', 1500, 240, 750, 280, 550, dark.concat(mid, mid, light), 26)}
${fur('cBody', 300, 600, 750, 380, 520, ['#e8cfa2','#c9a873','#f3e2bd'], 20)}
${fur('cNeck', 500, 620, 850, 230, 490, dark.concat(mid, light), 24)}
<!-- patas cercanas -->
<g filter="url(#rough)"><path d="${legs[2]}" fill="url(#legG)"/><path d="${legs[3]}" fill="url(#legG)"/></g>

${fur('cLegs', 900, 280, 740, 430, 670, dark.concat(mid), 18)}
<!-- pecho -->
<g filter="url(#rough)"><path d="M672 380 C715 360 770 380 765 440 C760 490 730 520 712 540 C690 515 655 480 660 430 Z" fill="url(#chest)"/></g>
<!-- cabeza -->
<g filter="url(#rough)"><path d="${ear1}" fill="#3b1f0f"/><path d="${ear2}" fill="#4a2813"/></g>
<path d="M805 235 C800 195 806 150 822 122 C834 160 842 195 842 235 Z" fill="#b66a3c" opacity=".55"/>
<g filter="url(#rough)"><path d="${head}" fill="url(#headG)"/></g>
${fur('cHead', 420, 750, 985, 215, 385, dark.concat(mid, light), 18)}
<!-- hocico -->
<g filter="url(#rough)"><path d="M880 300 C915 292 955 305 976 322 C985 336 972 350 950 352 C920 356 895 350 872 358 C860 335 862 315 880 300 Z" fill="url(#muz)"/></g>
<ellipse cx="972" cy="322" rx="17" ry="13" fill="#0c0706"/><ellipse cx="967" cy="317" rx="6" ry="3.5" fill="#fff" opacity=".35"/>
<path d="M900 350 Q930 366 962 350" fill="none" stroke="#1a0d07" stroke-width="3.5" stroke-linecap="round"/>
<!-- ojo -->
<ellipse cx="862" cy="288" rx="15" ry="11" fill="#14090a"/><ellipse cx="862" cy="288" rx="12" ry="9" fill="url(#eyeG)"/><ellipse cx="864" cy="288" rx="4" ry="8" fill="#120707"/><circle cx="858" cy="284" r="3" fill="#fff" opacity=".9"/>
<path d="M840 276 Q862 262 884 280" fill="none" stroke="#1a0d07" stroke-width="4" stroke-linecap="round"/>

<!-- fuego -->
<g filter="url(#flameF)">${fireRow(tailF, 1)}${fireRow(back, 1)}</g>
<g filter="url(#flameF)" opacity=".9">${fireRow(back.filter((_, i) => i % 3 === 0).map(([x, y, w, h, l]) => [x + 10, y + 6, w * 0.6, h * 1.25, l * 1.2]), 1)}</g>
<g>${embers}</g>
</svg>`;

const html = `<!doctype html><meta charset="utf-8"><style>html,body{margin:0;background:#0a0706;overflow:hidden}svg{display:block}</style>${svg}`;
writeFileSync(`${dir}/brasi-real.html`, html);
execFileSync('C:/Program Files (x86)/Google/Chrome/Application/chrome.exe', ['--headless', '--disable-gpu', `--screenshot=${dir}/brasi-real.png`, '--window-size=1000,790', `file:///${dir}/brasi-real.html`], { stdio: 'ignore' });
console.log('ok');
