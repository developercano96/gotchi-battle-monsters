// Sonido de la Expedición: todo sintetizado con Web Audio (sin archivos), así pesa 0 y funciona sin conexión.
// Solo cliente. El motor del juego emite nombres de evento (`Run.ev`) y el componente los reproduce con `play`.

export type SfxName =
  | 'shot' | 'hit' | 'kill' | 'coin' | 'item' | 'hurt' | 'pulse'
  | 'windup' | 'dash' | 'eshot' | 'slam' | 'rumble' | 'boss' | 'wave' | 'win' | 'lose' | 'click';

const KEY = 'gotchi:sound:v1';

let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let noiseBuf: AudioBuffer | null = null;
let muted = false;
let loaded = false;

function loadPref() {
  if (loaded) return;
  loaded = true;
  try {
    muted = localStorage.getItem(KEY) === 'off';
  } catch {
    /* sin almacenamiento: sonido activado */
  }
}

export function isMuted() {
  loadPref();
  return muted;
}

export function setMuted(m: boolean) {
  loadPref();
  muted = m;
  try {
    localStorage.setItem(KEY, m ? 'off' : 'on');
  } catch {
    /* ignorar */
  }
  if (master && ctx) master.gain.setTargetAtTime(m ? 0 : 0.9, ctx.currentTime, 0.02);
  if (m) stopChannel();
}

/** Crea el contexto de audio (hay que llamarlo desde un gesto del usuario) y lo reanuda si estaba parado. */
export function initAudio(): boolean {
  loadPref();
  if (typeof window === 'undefined') return false;
  if (!ctx) {
    const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AC) return false;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = muted ? 0 : 0.9;
    master.connect(ctx.destination);
    // 1 s de ruido blanco reutilizable
    noiseBuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const d = noiseBuf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  if (ctx.state === 'suspended') void ctx.resume();
  return true;
}

export function suspendAudio() {
  if (ctx && ctx.state === 'running') void ctx.suspend();
}
export function resumeAudio() {
  if (ctx && ctx.state === 'suspended') void ctx.resume();
}

// ───────────── Bloques básicos ─────────────

function tone(freq: number, dur: number, type: OscillatorType, vol: number, slideTo?: number, delay = 0) {
  if (!ctx || !master) return;
  const t0 = ctx.currentTime + delay;
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t0);
  if (slideTo) o.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t0 + dur);
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(vol, t0 + 0.008);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  o.connect(g).connect(master);
  o.start(t0);
  o.stop(t0 + dur + 0.02);
}

function noise(dur: number, vol: number, freq: number, type: BiquadFilterType = 'lowpass', delay = 0, sweepTo?: number) {
  if (!ctx || !master || !noiseBuf) return;
  const t0 = ctx.currentTime + delay;
  const s = ctx.createBufferSource();
  s.buffer = noiseBuf;
  const f = ctx.createBiquadFilter();
  f.type = type;
  f.frequency.setValueAtTime(freq, t0);
  if (sweepTo) f.frequency.exponentialRampToValueAtTime(Math.max(40, sweepTo), t0 + dur);
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(vol, t0 + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  s.connect(f).connect(g).connect(master);
  s.start(t0);
  s.stop(t0 + dur + 0.02);
}

// ───────────── Efectos ─────────────

const lastPlay: Partial<Record<SfxName, number>> = {};
const MIN_GAP: Partial<Record<SfxName, number>> = { shot: 70, hit: 55, kill: 40, coin: 35, windup: 120, dash: 90, eshot: 120, hurt: 150 };

export function play(name: SfxName) {
  if (!ctx || !master || muted) return;
  const now = performance.now();
  if (now - (lastPlay[name] ?? 0) < (MIN_GAP[name] ?? 0)) return;
  lastPlay[name] = now;

  switch (name) {
    case 'shot':
      tone(760 + Math.random() * 80, 0.06, 'square', 0.035, 380);
      break;
    case 'hit':
      noise(0.05, 0.05, 2400, 'bandpass');
      break;
    case 'kill':
      tone(320, 0.14, 'triangle', 0.08, 110);
      noise(0.08, 0.04, 1800, 'highpass');
      break;
    case 'coin':
      tone(988, 0.06, 'square', 0.045);
      tone(1319, 0.1, 'square', 0.045, undefined, 0.055);
      break;
    case 'item':
      [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.12, 'triangle', 0.07, undefined, i * 0.055));
      break;
    case 'hurt':
      tone(220, 0.22, 'sawtooth', 0.11, 70);
      noise(0.12, 0.07, 900);
      break;
    case 'pulse':
      noise(0.4, 0.14, 300, 'lowpass', 0, 3500);
      tone(140, 0.35, 'sawtooth', 0.07, 620);
      break;
    case 'windup':
      tone(520, 0.2, 'sine', 0.05, 760);
      break;
    case 'dash':
      tone(280, 0.16, 'sawtooth', 0.06, 950);
      noise(0.14, 0.05, 1500, 'bandpass');
      break;
    case 'eshot':
      tone(420, 0.2, 'sine', 0.07, 230);
      tone(215, 0.2, 'triangle', 0.05, 120);
      break;
    case 'slam':
      noise(0.4, 0.22, 500, 'lowpass', 0, 90);
      tone(100, 0.35, 'sine', 0.2, 38);
      break;
    case 'rumble':
      noise(2, 0.16, 260, 'lowpass', 0, 120);
      tone(55, 2, 'sine', 0.16, 42);
      break;
    case 'boss':
      tone(110, 0.9, 'sawtooth', 0.09, 98);
      tone(165, 0.9, 'sawtooth', 0.06, 147);
      tone(82, 1.0, 'square', 0.04, 73);
      break;
    case 'wave':
      [392, 523, 659].forEach((f, i) => tone(f, 0.18, 'triangle', 0.08, undefined, i * 0.1));
      break;
    case 'win':
      [523, 659, 784, 1047, 784, 1047, 1319].forEach((f, i) => tone(f, 0.22, 'square', 0.06, undefined, i * 0.13));
      break;
    case 'lose':
      [392, 349, 311, 262].forEach((f, i) => tone(f, 0.3, 'triangle', 0.09, f * 0.97, i * 0.2));
      break;
    case 'click':
      tone(880, 0.04, 'square', 0.03);
      break;
  }
}

// ───────────── Especial mantenido (sonido continuo mientras se pulsa) ─────────────

let chan: { src: AudioBufferSourceNode; gain: GainNode; lfo?: OscillatorNode } | null = null;

export function startChannel(kind: 'torrent' | 'whirl' | 'drain' | 'shell' | string) {
  if (!ctx || !master || !noiseBuf || muted) return;
  stopChannel();
  const t0 = ctx.currentTime;
  const s = ctx.createBufferSource();
  s.buffer = noiseBuf;
  s.loop = true;
  const f = ctx.createBiquadFilter();
  const g = ctx.createGain();
  const [type, freq, vol]: [BiquadFilterType, number, number] =
    kind === 'torrent' ? ['bandpass', 1800, 0.09] : kind === 'radiance' ? ['bandpass', 3200, 0.05] : kind === 'whirl' ? ['bandpass', 700, 0.1] : kind === 'drain' ? ['lowpass', 320, 0.12] : ['bandpass', 1100, 0.05];
  f.type = type;
  f.frequency.value = freq;
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(vol, t0 + 0.05);
  s.connect(f).connect(g).connect(master);
  s.start(t0);
  let lfo: OscillatorNode | undefined;
  if (kind === 'whirl' || kind === 'drain' || kind === 'radiance') {
    // vaivén que recuerda al remolino / al zumbido
    lfo = ctx.createOscillator();
    const lg = ctx.createGain();
    lfo.frequency.value = kind === 'whirl' ? 5 : kind === 'radiance' ? 3 : 9;
    lg.gain.value = freq * 0.6;
    lfo.connect(lg).connect(f.frequency);
    lfo.start(t0);
  }
  if (kind === 'shell') tone(330, 0.18, 'triangle', 0.06, 440);
  if (kind === 'radiance') [880, 1175, 1568].forEach((f, i) => tone(f, 0.25, 'sine', 0.04, undefined, i * 0.07));
  chan = { src: s, gain: g, lfo };
}

export function stopChannel() {
  if (!ctx || !chan) return;
  const { src, gain, lfo } = chan;
  chan = null;
  const t = ctx.currentTime;
  gain.gain.cancelScheduledValues(t);
  gain.gain.setTargetAtTime(0.0001, t, 0.04);
  src.stop(t + 0.2);
  lfo?.stop(t + 0.2);
}

// ───────────── Música de fondo (arpegio en bucle; se acelera con los jefes) ─────────────

const NOTE = (n: number) => 440 * Math.pow(2, (n - 69) / 12);
// Acordes en La menor: Am, F, C, G (notas MIDI de la raíz y del arpegio)
const CHORDS = [
  { bass: 45, arp: [57, 60, 64, 60] },
  { bass: 41, arp: [53, 57, 60, 57] },
  { bass: 48, arp: [60, 64, 67, 64] },
  { bass: 43, arp: [55, 59, 62, 59] },
];
// Cada mapa tiene su música: la pradera (arpegio alegre), la cripta (lenta, disonante, con campanas) y el volcán (rápida, grave y con percusión).
export type MusicTheme = 'normal' | 'dificil' | 'extremo';
const CRYPT = [
  { bass: 45, arp: [57, 60, 63, 60] },
  { bass: 41, arp: [53, 56, 60, 56] },
  { bass: 44, arp: [56, 59, 62, 59] },
  { bass: 40, arp: [52, 55, 59, 55] },
];
const VOLCANO = [
  { bass: 40, arp: [52, 53, 56, 53] },
  { bass: 41, arp: [53, 56, 60, 56] },
  { bass: 40, arp: [52, 55, 56, 55] },
  { bass: 38, arp: [50, 53, 57, 53] },
];
let musicTimer: ReturnType<typeof setInterval> | null = null;
let nextTime = 0;
let step = 0;
let boss = false;
let theme: MusicTheme = 'normal';

export function setBossMusic(on: boolean) {
  boss = on;
}

function scheduleMusic() {
  if (!ctx || !master) return;
  const spb = theme === 'dificil' ? (boss ? 0.2 : 0.3) : theme === 'extremo' ? (boss ? 0.11 : 0.15) : boss ? 0.15 : 0.22; // segundos por corchea
  while (nextTime < ctx.currentTime + 0.35) {
    const chords = theme === 'dificil' ? CRYPT : theme === 'extremo' ? VOLCANO : CHORDS;
    const ch = chords[Math.floor(step / 8) % chords.length];
    const i = step % 8;
    const delay = Math.max(0, nextTime - ctx.currentTime);
    if (!muted) {
      if (theme === 'dificil') {
        // Arpegio de seno con eco, bajo largo y una campana lejana al empezar cada compás
        const n = NOTE(ch.arp[i % 4] + (i % 2 ? 12 : 0));
        tone(n, spb * 1.6, 'sine', 0.034, undefined, delay);
        if (i % 2 === 1) tone(n, spb * 1.2, 'sine', 0.012, undefined, delay + spb * 0.75);
        if (i === 0) {
          tone(NOTE(ch.bass - 12), spb * 7, 'sawtooth', 0.02, undefined, delay);
          tone(NOTE(ch.arp[2] + 24), spb * 6, 'sine', 0.014, undefined, delay);
        }
        if (boss && i % 4 === 2) noise(0.08, 0.03, 300, 'lowpass', delay);
      } else if (theme === 'extremo') {
        // Bajo marcado con sierra, arpegio agudo cortante y percusión de ceniza
        tone(NOTE(ch.arp[i % 4] + 12), spb * 0.8, 'sawtooth', 0.02, undefined, delay);
        if (i % 2 === 0) tone(NOTE(ch.bass - 12), spb * 1.7, 'square', 0.045, undefined, delay);
        if (i % 4 === 0) noise(0.12, 0.05, 220, 'lowpass', delay);
        if (i % 4 === 2) noise(0.06, 0.03, 5000, 'highpass', delay);
        if (boss && i % 2 === 1) noise(0.04, 0.024, 7000, 'highpass', delay);
      } else {
        tone(NOTE(ch.arp[i % 4] + (boss ? 0 : 12)), spb * 0.9, boss ? 'square' : 'triangle', boss ? 0.022 : 0.03, undefined, delay);
        if (i % 4 === 0) tone(NOTE(ch.bass - 12), spb * 3.6, 'triangle', 0.05, undefined, delay);
        if (boss && i % 2 === 1) noise(0.05, 0.018, 6000, 'highpass', delay);
      }
    }
    nextTime += spb;
    step++;
  }
}

export function startMusic(t: MusicTheme = 'normal') {
  if (!ctx || musicTimer) return;
  theme = t;
  nextTime = ctx.currentTime + 0.1;
  step = 0;
  boss = false;
  musicTimer = setInterval(scheduleMusic, 90);
}

export function stopMusic() {
  if (musicTimer) clearInterval(musicTimer);
  musicTimer = null;
  stopChannel();
}
