import { readFileSync, writeFileSync } from 'node:fs';
let s = readFileSync('brasi-real.mjs', 'utf8');
const rep = (a, b) => { if (!s.includes(a)) console.log('NO MATCH', a.slice(0, 50)); s = s.replace(a, () => b); };
s = s.replace(/const body = '.*?';/, () => "const body = 'M262 410 C255 350 300 318 380 312 C470 303 580 300 660 296 C720 300 752 350 748 410 C744 470 710 510 660 505 C600 480 520 478 440 486 C390 492 340 520 305 505 C275 480 266 440 262 410 Z';");
s = s.replace(/const legs = \[[\s\S]*?\];/, () => `const legs = [
  'M330 470 C300 520 330 580 350 610 L342 662 L405 664 C405 645 385 640 388 612 C410 560 440 500 430 450 Z',
  'M660 460 C660 530 672 570 670 618 L664 664 L728 664 C730 648 712 640 714 618 C720 560 740 500 736 450 Z',
  'M290 420 C225 480 285 570 315 606 L305 664 L378 668 C380 648 355 640 358 610 C395 560 420 500 410 430 Z',
  'M630 450 C632 530 642 568 640 618 L632 668 L702 668 C706 650 686 642 688 618 C694 560 716 500 712 450 Z',
];`);
rep('<stop offset="0" stop-color="#4a2813"/><stop offset=".45" stop-color="#6e4122"/><stop offset="1" stop-color="#2c170b"/>', '<stop offset="0" stop-color="#9a5a2a"/><stop offset=".3" stop-color="#6e4122"/><stop offset="1" stop-color="#2a160b"/>');
rep('<stop offset="0" stop-color="#2a160b"/><stop offset=".5" stop-color="#4b2a15"/><stop offset="1" stop-color="#1d0f07"/>', '<stop offset="0" stop-color="#3a1f0f"/><stop offset=".5" stop-color="#6a3d1f"/><stop offset="1" stop-color="#241208"/>');
rep('<g fill="#160b05"><ellipse cx="385" cy="664" rx="40" ry="12"/><ellipse cx="633" cy="668" rx="40" ry="12"/></g>', '');
rep('<g filter="url(#rough)"><ellipse cx="700" cy="440" rx="72" ry="78" fill="url(#chest)"/></g>', '<g filter="url(#rough)"><path d="M672 380 C715 360 770 380 765 440 C760 490 730 520 712 540 C690 515 655 480 660 430 Z" fill="url(#chest)"/></g>');
rep("'--window-size=1000,900'", "'--window-size=1000,790'");
rep("${fur('cNeck'", "${fur('cBody', 300, 600, 750, 380, 520, ['#e8cfa2','#c9a873','#f3e2bd'], 20)}\n${fur('cNeck'");
rep("fur('cTail', 260, 100, 320, 80, 430, dark.concat(mid), 22)", "fur('cTail', 700, 100, 320, 80, 430, mid.concat(light, dark), 24)");
rep('<g filter="url(#rough)"><path d="${tail}" fill="url(#bodyG)"/></g>', '<g filter="url(#rough)"><path d="${tail}" fill="#7a4524"/></g>');
writeFileSync('brasi-real.mjs', s);
