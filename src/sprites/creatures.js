// Catálogo de Gotchis. Cada uno es un sprite 64x64 en `data.js` (extraído de la galería original).
// Tipos: fuego, agua, planta, tierra, aire, rayo, hielo, sombra, luz, metal.
import { SPRITE_DATA } from './data.js';

export const TYPES = {
  fuego: { label: 'Fuego', emoji: '🔥' },
  agua: { label: 'Agua', emoji: '💧' },
  planta: { label: 'Planta', emoji: '🌿' },
  tierra: { label: 'Tierra', emoji: '⛰️' },
  aire: { label: 'Aire', emoji: '🌪️' },
  rayo: { label: 'Rayo', emoji: '⚡' },
  hielo: { label: 'Hielo', emoji: '❄️' },
  sombra: { label: 'Sombra', emoji: '🌑' },
  luz: { label: 'Luz', emoji: '✨' },
  metal: { label: 'Metal', emoji: '⚙️' },
};

const CHARS = '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ';

/** Devuelve la función de dibujo que pinta el sprite `key` sobre un lienzo del motor. */
function paint(key) {
  const { palette, rows } = SPRITE_DATA[key];
  return (c) => {
    rows.forEach((row, y) => {
      [...row].forEach((ch, x) => {
        if (ch !== '.') c.px(x, y, palette[CHARS.indexOf(ch)]);
      });
    });
  };
}

// [id, clave en data.js, nombre, tipo]
/** @type {[number, string, string, string][]} */
const LIST = [
  [1, 'brasi', 'Brasi', 'fuego'],
  [2, 'magmon', 'Magmón', 'fuego'],
  [3, 'cenizo', 'Cenizo', 'fuego'],
  [4, 'burbi', 'Burbi', 'agua'],
  [5, 'coralin', 'Coralín', 'agua'],
  [6, 'tidal', 'Tidal', 'agua'],
  [7, 'hojin', 'Hojín', 'planta'],
  [8, 'espinoso', 'Espinoso', 'planta'],
  [9, 'musgol', 'Musgol', 'planta'],
  [10, 'penasco', 'Peñasco', 'tierra'],
  [11, 'cuarzi', 'Cuarzi', 'tierra'],
  [12, 'barrito', 'Barrito', 'tierra'],
  [13, 'plumeo', 'Plumeo', 'aire'],
  [14, 'nimbo', 'Nimbo', 'aire'],
  [15, 'zefi', 'Zefí', 'aire'],
  [16, 'voltin', 'Voltín', 'rayo'],
  [17, 'truenito', 'Truenito', 'rayo'],
  [18, 'dinamo', 'Dínamo', 'rayo'],
  [19, 'copo', 'Copo', 'hielo'],
  [20, 'gelido', 'Gélido', 'hielo'],
  [21, 'cervato', 'Cervato', 'hielo'],
  [22, 'umbra', 'Umbra', 'sombra'],
  [23, 'fantin', 'Fantín', 'sombra'],
  [24, 'eclipso', 'Eclipso', 'sombra'],
  [25, 'lumi', 'Lumi', 'luz'],
  [26, 'solario', 'Solario', 'luz'],
  [27, 'aurora', 'Aurora', 'luz'],
  [28, 'tuerquin', 'Tuerquín', 'metal'],
  [29, 'yunque', 'Yunque', 'metal'],
  [30, 'cobrix', 'Cobrix', 'metal'],
];

/** `outline: false` porque el contorno oscuro ya viene dibujado en el sprite. */
export const CREATURES = LIST.map(([id, key, name, type]) => ({ id, key, name, type, outline: false, draw: paint(key) }));
