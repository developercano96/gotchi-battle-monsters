// Mapas de la Expedición: cada uno cambia la dificultad, las recompensas, el escenario, los enemigos y la música.
// Datos puros (sin React ni canvas) para que el motor y el componente los compartan.

export interface WaveDef {
  quota: number; // monstruos normales de la oleada
  interval: number; // segundos entre apariciones al empezar (baja con el avance)
  hpMul: number; // multiplicador de vida de los monstruos
  dmgMul: number; // multiplicador del daño que hacen
  bossHp: number;
  maxEnemies: number; // tope de monstruos a la vez
}

export type MapId = 'normal' | 'dificil' | 'extremo';
export type EnemyArtKind = 'slime' | 'bat' | 'brute' | 'spitter';

/** Peligro del escenario: círculos que se marcan cerca del Gotchi y estallan al cabo de `delay` segundos. */
export interface HazardDef {
  kind: 'curse' | 'meteor';
  every: number; // segundos entre avisos (baja con la oleada)
  delay: number; // segundos desde el aviso hasta el impacto
  r: number; // radio del impacto
  dmg: number; // daño base (se multiplica por el de la oleada)
  count: number; // impactos a la vez
}

export interface MapDef {
  id: MapId;
  name: string;
  emoji: string;
  blurb: string; // una línea para el menú
  stars: number; // dificultad 1..3
  recLevel: number; // nivel de Gotchi recomendado
  coinMul: number; // multiplica las monedas que valen los objetos del mapa
  xpMul: number; // multiplica la experiencia ganada
  waves: WaveDef[];
  bossNames: string[];
  enemyNames: Record<EnemyArtKind, string>;
  speedMul: number; // velocidad de los enemigos
  /** Reparto de enemigos: factor sobre la curva normal de murciélagos y brutos, y probabilidad máxima de lanzadores. */
  spawn: { bat: number; brute: number; spitter: number };
  spitterFan: number; // proyectiles por disparo de los lanzadores
  hazard: HazardDef | null;
  ground: MapId; // juego de baldosas del suelo
  art: Record<EnemyArtKind, string> & { boss: string[] }; // ids de sprites
  bossAura: string[];
  music: MapId;
  accent: string; // color del botón del menú
}

export const MAPS: Record<MapId, MapDef> = {
  normal: {
    id: 'normal',
    name: 'Pradera',
    emoji: '🌿',
    blurb: 'El mapa de siempre: slimes, murciélagos y brutos bajo el sol.',
    stars: 1,
    recLevel: 1,
    coinMul: 1,
    xpMul: 1,
    waves: [
      { quota: 45, interval: 1.0, hpMul: 1, dmgMul: 1, bossHp: 320, maxEnemies: 36 },
      { quota: 70, interval: 0.8, hpMul: 1.35, dmgMul: 1.08, bossHp: 520, maxEnemies: 44 },
      { quota: 100, interval: 0.6, hpMul: 1.75, dmgMul: 1.2, bossHp: 800, maxEnemies: 52 },
    ],
    bossNames: ['Rey Slime', 'Conde Vampiro', 'Golem de Obsidiana'],
    enemyNames: { slime: 'Slime', bat: 'Murciélago', brute: 'Bruto', spitter: 'Lanzador' },
    speedMul: 1,
    spawn: { bat: 1, brute: 1, spitter: 0 },
    spitterFan: 1,
    hazard: null,
    ground: 'normal',
    art: { slime: 'slime', bat: 'bat', brute: 'brute', spitter: 'necro', boss: ['boss1', 'boss2', 'boss3'] },
    bossAura: ['#ff5a5a', '#b06af0', '#ff8a2a'],
    music: 'normal',
    accent: '#5fcf5f',
  },
  dificil: {
    id: 'dificil',
    name: 'Cripta Maldita',
    emoji: '🪦',
    blurb: 'De noche entre tumbas: espectros, nigromantes que disparan y maldiciones que estallan bajo tus pies.',
    stars: 2,
    recLevel: 8,
    coinMul: 1.8,
    xpMul: 1.5,
    waves: [
      { quota: 60, interval: 0.9, hpMul: 1.6, dmgMul: 1.3, bossHp: 700, maxEnemies: 44 },
      { quota: 85, interval: 0.7, hpMul: 2.2, dmgMul: 1.45, bossHp: 1100, maxEnemies: 52 },
      { quota: 115, interval: 0.55, hpMul: 2.9, dmgMul: 1.65, bossHp: 1700, maxEnemies: 60 },
    ],
    bossNames: ['Abominación Podrida', 'Lich Nocturno', 'Coloso de Huesos'],
    enemyNames: { slime: 'Espectro', bat: 'Murciélago de hueso', brute: 'Esqueleto bruto', spitter: 'Nigromante' },
    speedMul: 1.12,
    spawn: { bat: 1.2, brute: 1.3, spitter: 0.16 },
    spitterFan: 1,
    hazard: { kind: 'curse', every: 4.2, delay: 1.5, r: 26, dmg: 14, count: 1 },
    ground: 'dificil',
    art: { slime: 'ghost', bat: 'batBone', brute: 'bruteBone', spitter: 'necro', boss: ['boss1c', 'boss2c', 'boss3c'] },
    bossAura: ['#7dff9a', '#8a6af0', '#e8e4d0'],
    music: 'dificil',
    accent: '#8a6af0',
  },
  extremo: {
    id: 'extremo',
    name: 'Volcán Infernal',
    emoji: '🌋',
    blurb: 'Lava y ceniza: demonios rápidos, brasas que disparan en abanico y una lluvia de meteoritos.',
    stars: 3,
    recLevel: 15,
    coinMul: 3,
    xpMul: 2,
    waves: [
      { quota: 80, interval: 0.75, hpMul: 2.4, dmgMul: 1.7, bossHp: 1300, maxEnemies: 52 },
      { quota: 110, interval: 0.6, hpMul: 3.3, dmgMul: 1.9, bossHp: 2000, maxEnemies: 60 },
      { quota: 140, interval: 0.5, hpMul: 4.4, dmgMul: 2.2, bossHp: 3200, maxEnemies: 66 },
    ],
    bossNames: ['Behemot de Lava', 'Archidemonio', 'Titán de Magma'],
    enemyNames: { slime: 'Magma', bat: 'Murciélago ígneo', brute: 'Demonio de ceniza', spitter: 'Brasa lanzadora' },
    speedMul: 1.25,
    spawn: { bat: 1.5, brute: 1.5, spitter: 0.2 },
    spitterFan: 3,
    hazard: { kind: 'meteor', every: 2.6, delay: 1.2, r: 32, dmg: 20, count: 2 },
    ground: 'extremo',
    art: { slime: 'magma', bat: 'batFire', brute: 'bruteAsh', spitter: 'ember', boss: ['boss1l', 'boss2l', 'boss3l'] },
    bossAura: ['#ff7a2a', '#ff3a3a', '#ffd23f'],
    music: 'extremo',
    accent: '#ff5a2a',
  },
};

export const MAP_ORDER: MapId[] = ['normal', 'dificil', 'extremo'];
