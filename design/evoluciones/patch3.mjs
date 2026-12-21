import { readFileSync, writeFileSync } from 'node:fs';
let s = readFileSync('brasi-real2.mjs', 'utf8');

// 1) quitar las llamas sueltas
const a = s.indexOf('<g filter="url(#flameF)">${fireRow(tailF');
const b = s.indexOf('<g>${embers}</g>');
if (a < 0 || b < 0) throw new Error('no match');

const spine = 'M748 298 C660 290 520 298 380 308 C320 314 282 350 268 408 C192 398 126 330 112 232 C108 172 136 126 172 92';
const fire = `
<g filter="url(#fireBig)"><path d="${spine}" fill="none" stroke="#fff" stroke-width="64" stroke-linecap="round" stroke-linejoin="round"/></g>
<g filter="url(#fireHot)"><path d="${spine}" fill="none" stroke="#fff" stroke-width="40" stroke-linecap="round" stroke-linejoin="round"/></g>
`;
s = s.slice(0, a) + fire + s.slice(b);

// 2) filtros de fuego continuo
const fireFilter = (id, seedN, fx, fy, blur, off, k1, sway, thr) => `
 <filter id="${id}" x="-20%" y="-60%" width="150%" height="180%" color-interpolation-filters="sRGB">
  <feGaussianBlur in="SourceGraphic" stdDeviation="${blur}" result="b"/>
  <feOffset in="b" dx="0" dy="${off}" result="H"/>
  <feTurbulence type="fractalNoise" baseFrequency="${fx} ${fy}" numOctaves="4" seed="${seedN}" result="n"/>
  <feColorMatrix in="n" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  3.4 0 0 0 -1.15" result="Na"/>
  <feComposite in="H" in2="Na" operator="arithmetic" k1="${k1}" k2="0.55" k3="0" k4="0" result="HN"/>
  <feTurbulence type="fractalNoise" baseFrequency=".012 .02" numOctaves="2" seed="${seedN + 3}" result="w"/>
  <feDisplacementMap in="HN" in2="w" scale="${sway}" xChannelSelector="R" yChannelSelector="G" result="HD"/>
  <feColorMatrix in="HD" type="matrix" values="0 0 0 1 0  0 0 0 1 0  0 0 0 1 0  0 0 0 ${thr} -0.42" result="heat"/>
  <feComponentTransfer in="heat" result="col">
   <feFuncR type="table" tableValues="0.4 0.85 1 1 1"/>
   <feFuncG type="table" tableValues="0 0.12 0.42 0.82 1"/>
   <feFuncB type="table" tableValues="0 0 0.04 0.25 0.8"/>
  </feComponentTransfer>
  <feGaussianBlur in="col" stdDeviation="1.1" result="c2"/>
  <feGaussianBlur in="col" stdDeviation="16" result="glow"/>
  <feMerge><feMergeNode in="glow"/><feMergeNode in="c2"/></feMerge>
 </filter>`;
s = s.replace(' <filter id="flameF"', () => fireFilter('fireBig', 31, '.034', '.007', '16 62', -85, 3.0, 46, 2.6) + fireFilter('fireHot', 77, '.05', '.010', '10 40', -48, 2.1, 34, 2.8) + '\n <filter id="flameF"');
writeFileSync('brasi-real3.mjs', s.replace(/brasi-real2\.(html|png)/g, 'brasi-real3.$1'));
