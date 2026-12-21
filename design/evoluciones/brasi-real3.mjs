import { writeFileSync, readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
const dir = 'C:/Users/Cano/AppData/Local/Temp/claude/s/324992492723/scratchpad';
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

const body = 'M262 410 C255 350 300 318 380 312 C470 303 580 300 660 296 C720 300 752 350 748 410 C744 470 710 510 660 505 C600 480 520 478 440 486 C390 492 340 520 305 505 C275 480 266 440 262 410 Z';
const neck = 'M630 320 C680 262 740 232 800 240 L845 390 C800 440 740 470 700 480 C650 470 610 400 630 320 Z';
const legs = [
  'M330 470 C300 520 330 580 350 610 L342 662 L405 664 C405 645 385 640 388 612 C410 560 440 500 430 450 Z',
  'M660 460 C660 530 672 570 670 618 L664 664 L728 664 C730 648 712 640 714 618 C720 560 740 500 736 450 Z',
  'M290 420 C225 480 285 570 315 606 L305 664 L378 668 C380 648 355 640 358 610 C395 560 420 500 410 430 Z',
  'M630 450 C632 530 642 568 640 618 L632 668 L702 668 C706 650 686 642 688 618 C694 560 716 500 712 450 Z',
];
const tail = 'M268 410 C190 400 120 330 108 230 C106 170 138 120 175 90 C172 150 192 190 228 230 C254 262 302 300 312 362 Z';
// cabeza de canido, perfil 3/4 mirando a la derecha
const head = 'M762 252 C790 230 832 228 862 246 C888 262 908 284 938 297 C962 304 982 311 989 326 C993 341 981 353 962 357 C942 360 926 362 906 367 C888 388 852 398 816 394 C782 388 756 352 752 312 C750 286 752 264 762 252 Z';
const muzzle = 'M900 322 C930 316 966 322 988 332 C992 345 978 356 960 358 C938 361 918 366 900 372 C884 362 882 340 900 322 Z';
const ruff = 'M770 376 L760 410 L785 396 L790 428 L815 402 L828 436 L846 400 L868 420 L866 384 Z';
const ear1 = 'M792 244 C778 196 786 140 818 100 C838 146 852 192 852 240 Z';
const ear2 = 'M846 252 C858 206 888 162 934 140 C930 192 918 236 896 266 Z';

const dark = ['#1c0f08', '#2a160b'], mid = ['#6b3f21', '#7d4a27'], light = ['#a5703f', '#c99a68'];
function tufts(clipId, n, x0, x1, y0, y1, cols, len, dirA) {
  let s = `<g clip-path="url(#${clipId})" fill="none" stroke-linecap="round" filter="url(#fine)">`;
  for (let i = 0; i < n; i++) {
    const x = x0 + rnd() * (x1 - x0), y = y0 + rnd() * (y1 - y0), a = dirA + (rnd() - 0.5) * 0.5, l = len * (0.6 + rnd() * 0.8);
    s += `<path d="M${x.toFixed(1)} ${y.toFixed(1)} l${(Math.cos(a) * l).toFixed(1)} ${(Math.sin(a) * l).toFixed(1)}" stroke="${cols[Math.floor(rnd() * cols.length)]}" stroke-width="${(0.8 + rnd() * 0.9).toFixed(1)}" opacity="${(0.12 + rnd() * 0.22).toFixed(2)}"/>`;
  }
  return s + '</g>';
}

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

const furFilter = (id, freq, seedN, scale = 2.6, k1 = 1.3, ed = 7) => `
 <filter id="${id}" x="-5%" y="-5%" width="110%" height="110%" color-interpolation-filters="sRGB">
  <feTurbulence type="fractalNoise" baseFrequency=".07" numOctaves="3" seed="${seedN + 40}" result="e"/>
  <feDisplacementMap in="SourceGraphic" in2="e" scale="${ed}" result="D"/>
  <feTurbulence type="fractalNoise" baseFrequency="${freq}" numOctaves="4" seed="${seedN}" result="n"/>
  <feDiffuseLighting in="n" surfaceScale="${scale}" diffuseConstant="1.05" lighting-color="#fff" result="L"><feDistantLight azimuth="235" elevation="52"/></feDiffuseLighting>
  <feComposite in="D" in2="L" operator="arithmetic" k1="${k1}" k2="0" k3="0" k4="0" result="M"/>
  <feComposite in="M" in2="D" operator="in"/>
 </filter>`;

const svg = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 -100 1030 880" width="1030" height="880">
<defs>
 <radialGradient id="bg" cx="40%" cy="30%" r="85%"><stop offset="0" stop-color="#4a2a1e"/><stop offset=".5" stop-color="#1e1410"/><stop offset="1" stop-color="#0a0706"/></radialGradient>
 <linearGradient id="bodyG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6e3f1f"/><stop offset=".3" stop-color="#46270f"/><stop offset=".75" stop-color="#34190c"/><stop offset="1" stop-color="#1c0e07"/></linearGradient>
 <linearGradient id="legG" x1="0" x2="1"><stop offset="0" stop-color="#34190c"/><stop offset=".5" stop-color="#593219"/><stop offset="1" stop-color="#1c0e07"/></linearGradient>
 <radialGradient id="headG" cx="42%" cy="28%" r="85%"><stop offset="0" stop-color="#7e4c28"/><stop offset=".55" stop-color="#512f16"/><stop offset="1" stop-color="#2a150a"/></radialGradient>
 <radialGradient id="chest" cx="50%" cy="40%" r="62%"><stop offset="0" stop-color="#d9bf92"/><stop offset=".7" stop-color="#a98558"/><stop offset="1" stop-color="#6e5030"/></radialGradient>
 <linearGradient id="muz" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b48a58"/><stop offset=".5" stop-color="#d9c09a"/><stop offset="1" stop-color="#efe0c2"/></linearGradient>
 <linearGradient id="earIn" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#c88a68"/><stop offset="1" stop-color="#5a2f1c"/></linearGradient>
 <radialGradient id="glowG" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#ff7a1a" stop-opacity=".75"/><stop offset="1" stop-color="#ff5a0a" stop-opacity="0"/></radialGradient>
 <radialGradient id="iris" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#d8861c"/><stop offset=".55" stop-color="#e9a62e"/><stop offset=".9" stop-color="#8a4210"/><stop offset="1" stop-color="#2a1205"/></radialGradient>
 <radialGradient id="nose" cx="40%" cy="35%" r="70%"><stop offset="0" stop-color="#4a4350"/><stop offset=".4" stop-color="#16110f"/><stop offset="1" stop-color="#050303"/></radialGradient>
 <linearGradient id="lid" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity=".75"/><stop offset="1" stop-color="#000" stop-opacity="0"/></linearGradient>
 ${furFilter('furBody', '.8 .055', 5)}
 ${furFilter('furLeg', '.8 .05', 9, 2.4, 1.28, 5)}
 ${furFilter('furHead', '.05 .85', 13, 2.2, 1.3, 4)}
 ${furFilter('furCream', '.07 .9', 17, 2.4, 1.35, 8)}
 ${furFilter('furTail', '.75 .06', 21, 2.8, 1.3, 9)}
 <filter id="fine"><feGaussianBlur stdDeviation=".5"/></filter>

 <filter id="fireBig" x="-20%" y="-60%" width="150%" height="180%" color-interpolation-filters="sRGB">
  <feGaussianBlur in="SourceGraphic" stdDeviation="16 62" result="b"/>
  <feOffset in="b" dx="0" dy="-85" result="H"/>
  <feTurbulence type="fractalNoise" baseFrequency=".034 .007" numOctaves="4" seed="31" result="n"/>
  <feColorMatrix in="n" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  3.4 0 0 0 -1.15" result="Na"/>
  <feComposite in="H" in2="Na" operator="arithmetic" k1="3" k2="0.55" k3="0" k4="0" result="HN"/>
  <feTurbulence type="fractalNoise" baseFrequency=".012 .02" numOctaves="2" seed="34" result="w"/>
  <feDisplacementMap in="HN" in2="w" scale="46" xChannelSelector="R" yChannelSelector="G" result="HD"/>
  <feColorMatrix in="HD" type="matrix" values="0 0 0 1 0  0 0 0 1 0  0 0 0 1 0  0 0 0 2.6 -0.42" result="heat"/>
  <feComponentTransfer in="heat" result="col">
   <feFuncR type="table" tableValues="0.4 0.85 1 1 1"/>
   <feFuncG type="table" tableValues="0 0.12 0.42 0.82 1"/>
   <feFuncB type="table" tableValues="0 0 0.04 0.25 0.8"/>
  </feComponentTransfer>
  <feGaussianBlur in="col" stdDeviation="1.1" result="c2"/>
  <feGaussianBlur in="col" stdDeviation="16" result="glow"/>
  <feMerge><feMergeNode in="glow"/><feMergeNode in="c2"/></feMerge>
 </filter>
 <filter id="fireHot" x="-20%" y="-60%" width="150%" height="180%" color-interpolation-filters="sRGB">
  <feGaussianBlur in="SourceGraphic" stdDeviation="10 40" result="b"/>
  <feOffset in="b" dx="0" dy="-48" result="H"/>
  <feTurbulence type="fractalNoise" baseFrequency=".05 .010" numOctaves="4" seed="77" result="n"/>
  <feColorMatrix in="n" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  3.4 0 0 0 -1.15" result="Na"/>
  <feComposite in="H" in2="Na" operator="arithmetic" k1="2.1" k2="0.55" k3="0" k4="0" result="HN"/>
  <feTurbulence type="fractalNoise" baseFrequency=".012 .02" numOctaves="2" seed="80" result="w"/>
  <feDisplacementMap in="HN" in2="w" scale="34" xChannelSelector="R" yChannelSelector="G" result="HD"/>
  <feColorMatrix in="HD" type="matrix" values="0 0 0 1 0  0 0 0 1 0  0 0 0 1 0  0 0 0 2.8 -0.42" result="heat"/>
  <feComponentTransfer in="heat" result="col">
   <feFuncR type="table" tableValues="0.4 0.85 1 1 1"/>
   <feFuncG type="table" tableValues="0 0.12 0.42 0.82 1"/>
   <feFuncB type="table" tableValues="0 0 0.04 0.25 0.8"/>
  </feComponentTransfer>
  <feGaussianBlur in="col" stdDeviation="1.1" result="c2"/>
  <feGaussianBlur in="col" stdDeviation="16" result="glow"/>
  <feMerge><feMergeNode in="glow"/><feMergeNode in="c2"/></feMerge>
 </filter>
 <filter id="flameF" x="-30%" y="-30%" width="160%" height="160%"><feTurbulence type="fractalNoise" baseFrequency=".018 .035" numOctaves="3" seed="11" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="34" result="d"/><feGaussianBlur in="d" stdDeviation="2.2"/></filter>
 <filter id="blur"><feGaussianBlur stdDeviation="28"/></filter>
 <filter id="sm"><feGaussianBlur stdDeviation="1.2"/></filter>
 <filter id="shadow"><feGaussianBlur stdDeviation="14"/></filter>
 <filter id="soft1"><feGaussianBlur stdDeviation="2"/></filter>
 <clipPath id="cLegs"><path d="${legs[0]}"/><path d="${legs[1]}"/><path d="${legs[2]}"/><path d="${legs[3]}"/></clipPath>
 <clipPath id="cBody"><path d="${body}"/><path d="${neck}"/></clipPath>
 <clipPath id="cHead"><path d="${head}"/></clipPath>
 <clipPath id="cTail"><path d="${tail}"/></clipPath>
 <clipPath id="cEye"><path d="M846 289 C856 274 880 271 893 284 C880 296 858 298 846 289 Z"/></clipPath>
</defs>
<rect x="0" y="-100" width="1030" height="880" fill="url(#bg)"/>
<ellipse cx="450" cy="230" rx="480" ry="210" fill="url(#glowG)" filter="url(#blur)"/>
<ellipse cx="500" cy="690" rx="330" ry="26" fill="#000" opacity=".6" filter="url(#shadow)"/>

<!-- patas lejanas -->
<g filter="url(#furLeg)" opacity=".85"><path d="${legs[0]}" fill="#1e0f07"/><path d="${legs[1]}" fill="#1e0f07"/></g>
<!-- cola -->
<g filter="url(#furTail)"><path d="${tail}" fill="#5e341a"/></g>
<!-- cuerpo y cuello -->
<g filter="url(#furBody)"><path d="${body}" fill="url(#bodyG)"/><path d="${neck}" fill="url(#bodyG)"/></g>
<g clip-path="url(#cBody)"><ellipse cx="500" cy="545" rx="300" ry="55" fill="#000" opacity=".5" filter="url(#shadow)"/><ellipse cx="420" cy="345" rx="170" ry="32" fill="#b4743a" opacity=".22" filter="url(#shadow)"/></g>
${tufts('cBody', 700, 250, 760, 290, 520, mid.concat(light, dark), 14, 1.9)}
<!-- patas cercanas -->
<g filter="url(#furLeg)"><path d="${legs[2]}" fill="url(#legG)"/><path d="${legs[3]}" fill="url(#legG)"/></g>
${tufts('cLegs', 350, 280, 740, 430, 670, mid.concat(dark), 12, 1.7)}
<g fill="#0d0603" opacity=".7" filter="url(#soft1)"><ellipse cx="342" cy="666" rx="42" ry="7"/><ellipse cx="666" cy="668" rx="38" ry="7"/></g>
<!-- pecho -->
<g filter="url(#furCream)"><path d="M672 380 C715 360 770 380 765 440 C760 490 730 520 712 540 C690 515 655 480 660 430 Z" fill="url(#chest)"/></g>
<!-- orejas -->
<g filter="url(#furHead)"><path d="${ear1}" fill="#2e180c"/><path d="${ear2}" fill="#4a2814"/></g>
<path d="M806 240 C798 200 804 158 822 124 C836 162 842 200 842 240 Z" fill="url(#earIn)" opacity=".75" filter="url(#soft1)"/>
<path d="M862 252 C872 214 894 180 922 160 C920 200 910 234 892 260 Z" fill="url(#earIn)" opacity=".8" filter="url(#soft1)"/>
<!-- gola de la mejilla -->
<g filter="url(#furCream)"><path d="${ruff}" fill="#6e5030"/></g>
<!-- cabeza -->
<g filter="url(#furHead)"><path d="${head}" fill="url(#headG)"/></g>
<g clip-path="url(#cHead)"><ellipse cx="840" cy="395" rx="110" ry="34" fill="#000" opacity=".4" filter="url(#shadow)"/><path d="M770 250 C820 236 880 262 925 296" stroke="#c0824a" stroke-width="16" fill="none" opacity=".3" filter="url(#shadow)"/></g>
<ellipse cx="748" cy="335" rx="42" ry="70" fill="#4a2a14" opacity=".9" filter="url(#sm)"/>
<g filter="url(#furCream)"><path d="${muzzle}" fill="url(#muz)"/></g>
<g clip-path="url(#cHead)">${tufts('cHead', 380, 752, 990, 230, 395, dark.concat(mid, light), 12, 0.2)}</g>
<!-- ceja y cuenca -->
<path d="M838 276 C856 262 884 266 898 282" fill="none" stroke="#1a0d07" stroke-width="7" opacity=".5" filter="url(#soft1)"/>
<ellipse cx="868" cy="262" rx="20" ry="6" fill="#d7b07a" opacity=".6" filter="url(#soft1)" transform="rotate(-12 868 262)"/>
<!-- ojo -->
<path d="M846 289 C856 274 880 271 893 284 C880 296 858 298 846 289 Z" fill="#1b0c06"/>
<g clip-path="url(#cEye)">
 <circle cx="870" cy="285" r="11.5" fill="url(#iris)"/>
 <circle cx="870" cy="285" r="11.5" fill="none" stroke="#2a1205" stroke-width="1.6"/>
 <ellipse cx="871" cy="285" rx="5" ry="7.2" fill="#050303"/>
 <ellipse cx="866" cy="281" rx="3.2" ry="2.4" fill="#fff" opacity=".95"/>
 <circle cx="875" cy="290" r="1.4" fill="#fff" opacity=".6"/>
 <rect x="840" y="268" width="60" height="14" fill="url(#lid)"/>
</g>
<path d="M846 289 C856 274 880 271 893 284" fill="none" stroke="#0e0603" stroke-width="3.2" stroke-linecap="round"/>
<path d="M846 289 C858 298 880 297 893 284" fill="none" stroke="#2a150a" stroke-width="1.6" stroke-linecap="round" opacity=".8"/>
<path d="M893 284 C905 290 918 300 930 312" fill="none" stroke="#1a0d07" stroke-width="3" stroke-linecap="round" opacity=".55" filter="url(#fine)"/>
<!-- nariz -->
<g filter="url(#soft1)"><ellipse cx="982" cy="329" rx="15" ry="12.5" fill="url(#nose)"/></g>
<ellipse cx="978" cy="323" rx="7" ry="3.4" fill="#fff" opacity=".4" filter="url(#fine)"/>
<path d="M984 332 C990 334 992 338 989 342" fill="none" stroke="#000" stroke-width="2.6" stroke-linecap="round"/>
<!-- boca -->
<path d="M984 348 C972 360 950 362 932 364 C918 366 908 370 900 376" fill="none" stroke="#150a05" stroke-width="3.2" stroke-linecap="round"/>
<path d="M984 349 C972 362 950 364 934 366" fill="none" stroke="#e8d3ae" stroke-width="1.5" opacity=".5" transform="translate(0,3)"/>
<!-- bigotes -->
<g stroke="#f1e6cf" stroke-width="1.1" fill="none" opacity=".65" filter="url(#fine)"><path d="M950 346 C975 352 1000 366 1010 380"/><path d="M944 342 C972 342 1004 346 1022 354"/><path d="M938 350 C962 362 984 380 992 396"/></g>

<!-- fuego -->

<g filter="url(#fireBig)"><path d="M748 298 C660 290 520 298 380 308 C320 314 282 350 268 408 C192 398 126 330 112 232 C108 172 136 126 172 92" fill="none" stroke="#fff" stroke-width="64" stroke-linecap="round" stroke-linejoin="round"/></g>
<g filter="url(#fireHot)"><path d="M748 298 C660 290 520 298 380 308 C320 314 282 350 268 408 C192 398 126 330 112 232 C108 172 136 126 172 92" fill="none" stroke="#fff" stroke-width="40" stroke-linecap="round" stroke-linejoin="round"/></g>
<g>${embers}</g>
</svg>`;

const html = `<!doctype html><meta charset="utf-8"><style>html,body{margin:0;background:#0a0706;overflow:hidden}svg{display:block}</style>${svg}`;
writeFileSync(`${dir}/brasi-real3.html`, html);
execFileSync('C:/Program Files (x86)/Google/Chrome/Application/chrome.exe', ['--headless', '--disable-gpu', `--screenshot=${dir}/brasi-real3.png`, '--window-size=1030,890', `file:///${dir}/brasi-real3.html`], { stdio: 'ignore' });
console.log('ok');
