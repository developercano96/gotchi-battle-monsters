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

/**
 * Todos los tipos de enemigo, cada uno con su propia mecánica.
 * Pradera: slime, bat, brute. Cripta: wraith, skeleton, necro, skull, digger. Volcán: lizard, bomb, imp, berserker.
 */
export type EnemyKind = 'slime' | 'bat' | 'brute' | 'wraith' | 'skeleton' | 'necro' | 'skull' | 'digger' | 'lizard' | 'bomb' | 'imp' | 'berserker' | 'boss';

/** Un tipo del plantel del mapa: sale con probabilidad `p` (sube desde `from` = avance 0..3 de la expedición). El resto son el `filler`. */
export interface SpawnDef {
  kind: EnemyKind;
  from: number;
  p: number;
}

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
  enemyNames: Partial<Record<EnemyKind, string>>;
  speedMul: number; // velocidad de los enemigos
  /** Plantel propio del mapa; null = el reparto clásico de la Pradera (slime, murciélago, bruto). */
  roster: SpawnDef[] | null;
  filler: EnemyKind; // el enemigo básico que rellena el resto
  hazard: HazardDef | null;
  ground: MapId; // juego de baldosas del suelo
  art: Partial<Record<Exclude<EnemyKind, 'boss'>, string>> & { boss: string[] }; // ids de sprites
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
    enemyNames: { slime: 'Slime', bat: 'Murciélago', brute: 'Bruto' },
    speedMul: 1,
    roster: null,
    filler: 'slime',
    hazard: null,
    ground: 'normal',
    art: { slime: 'slime', bat: 'bat', brute: 'brute', boss: ['boss1', 'boss2', 'boss3'] },
    bossAura: ['#ff5a5a', '#b06af0', '#ff8a2a'],
    music: 'normal',
    accent: '#5fcf5f',
  },
  dificil: {
    id: 'dificil',
    name: 'Cripta Maldita',
    emoji: '🪦',
    blurb: 'De noche entre tumbas: espectros que se vuelven intangibles, esqueletos que reviven y nigromantes que invocan.',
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
    enemyNames: { wraith: 'Espectro', skeleton: 'Esqueleto', necro: 'Nigromante', skull: 'Calavera', digger: 'Sepulturero' },
    speedMul: 1.1,
    roster: [
      { kind: 'skeleton', from: 0, p: 0.3 },
      { kind: 'necro', from: 0.3, p: 0.1 },
      { kind: 'digger', from: 0.6, p: 0.12 },
    ],
    filler: 'wraith',
    hazard: { kind: 'curse', every: 4.2, delay: 1.5, r: 26, dmg: 14, count: 1 },
    ground: 'dificil',
    art: { wraith: 'wraith', skeleton: 'skeleton', necro: 'necromancer', skull: 'skull', digger: 'digger', boss: ['boss1c', 'boss2c', 'boss3c'] },
    bossAura: ['#9aff6a', '#8a6af0', '#e8e4d0'],
    music: 'dificil',
    accent: '#8a6af0',
  },
  extremo: {
    id: 'extremo',
    name: 'Volcán Infernal',
    emoji: '🌋',
    blurb: 'Lava y ceniza: salamandras que dejan fuego, bombas vivientes, diablillos con mortero y berserkers que embisten.',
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
    enemyNames: { lizard: 'Salamandra', bomb: 'Bomba de magma', imp: 'Diablillo', berserker: 'Berserker' },
    speedMul: 1.15,
    roster: [
      { kind: 'bomb', from: 0, p: 0.2 },
      { kind: 'imp', from: 0.2, p: 0.12 },
      { kind: 'berserker', from: 0.5, p: 0.14 },
    ],
    filler: 'lizard',
    hazard: { kind: 'meteor', every: 2.6, delay: 1.2, r: 32, dmg: 20, count: 2 },
    ground: 'extremo',
    art: { lizard: 'lizard', bomb: 'bomb', imp: 'imp', berserker: 'berserker', boss: ['boss1l', 'boss2l', 'boss3l'] },
    bossAura: ['#ff7a2a', '#ff3a3a', '#ffd23f'],
    music: 'extremo',
    accent: '#ff5a2a',
  },
};

export const MAP_ORDER: MapId[] = ['normal', 'dificil', 'extremo'];
