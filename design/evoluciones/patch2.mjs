import { readFileSync, writeFileSync } from 'node:fs';
let s = readFileSync('brasi-real.mjs', 'utf8');
const rep = (a, b) => { if (!s.includes(a)) console.log('NO MATCH', a.slice(0, 50)); s = s.replace(a, () => b); };
rep('<stop offset="0" stop-color="#9a5a2a"/><stop offset=".3" stop-color="#6e4122"/><stop offset="1" stop-color="#2a160b"/>', '<stop offset="0" stop-color="#7a4524"/><stop offset=".3" stop-color="#4c2a15"/><stop offset="1" stop-color="#20100a"/>');
rep('<stop offset="0" stop-color="#3a1f0f"/><stop offset=".5" stop-color="#6a3d1f"/><stop offset="1" stop-color="#241208"/>', '<stop offset="0" stop-color="#2a160b"/><stop offset=".5" stop-color="#4a2813"/><stop offset="1" stop-color="#1a0d06"/>');
rep(' <clipPath id="cBody">', ' <clipPath id="cLegs"><path d="${legs[0]}"/><path d="${legs[1]}"/><path d="${legs[2]}"/><path d="${legs[3]}"/></clipPath>\n <clipPath id="cBody">');
rep('<!-- pecho -->', "${fur('cLegs', 900, 280, 740, 430, 670, dark.concat(mid), 18)}\n<!-- pecho -->");
rep('fill="#7a4524"/></g>', 'fill="#5a3119"/></g>');
writeFileSync('brasi-real.mjs', s);
