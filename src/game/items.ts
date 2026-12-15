// Reglas de los objetos (qué hacen y cuánto cuestan). La comida se paga cada vez que se ofrece;
// los juguetes se compran una vez en la tienda (ver wallet.ts). Lo básico es gratis.
// El arte pixel de cada uno vive en src/sprites/items.js, con el mismo `id`.

export interface FoodItem {
  id: string;
  name: string;
  kind: 'meal' | 'snack' | 'drink';
  price: number; // monedas por cada vez que se ofrece (0 = gratis)
  hunger: number;
  happiness: number;
  energy?: number; // energía que devuelve (bebidas)
  weight: number;
}

export interface ToyItem {
  id: string;
  name: string;
  /** Monedas para comprarlo en la tienda (una sola vez; 0 = ya lo tienes de inicio). */
  price: number;
  /** Alegría extra al jugar con él. */
  happiness: number;
  /** Energía extra que cuesta jugar con él (negativo = cansa menos). */
  energy: number;
}

export const FOODS: FoodItem[] = [
  // La manzana es la comida básica y es gratis; el resto se paga al ofrecerla (más cara = mejores stats).
  { id: 'apple', name: 'Manzana', kind: 'meal', price: 0, hunger: 20, happiness: 2, weight: 0 },
  { id: 'onigiri', name: 'Onigiri', kind: 'meal', price: 8, hunger: 30, happiness: 3, weight: 1 },
  { id: 'fish', name: 'Pescado', kind: 'meal', price: 12, hunger: 35, happiness: 5, weight: 1 },
  { id: 'pizza', name: 'Pizza', kind: 'meal', price: 14, hunger: 40, happiness: 8, weight: 2 },
  { id: 'burger', name: 'Hamburguesa', kind: 'meal', price: 15, hunger: 45, happiness: 8, weight: 3 },
  { id: 'candy', name: 'Caramelo', kind: 'snack', price: 4, hunger: 2, happiness: 12, weight: 1 },
  { id: 'cookie', name: 'Galleta', kind: 'snack', price: 6, hunger: 5, happiness: 15, weight: 1 },
  { id: 'icecream', name: 'Helado', kind: 'snack', price: 10, hunger: 5, happiness: 18, weight: 2 },
  { id: 'cupcake', name: 'Magdalena', kind: 'snack', price: 14, hunger: 5, happiness: 25, weight: 3 },
  // Cara a propósito: es la forma de recuperar mucha energía sin esperar a que duerma.
  { id: 'energydrink', name: 'Bebida energética', kind: 'drink', price: 200, hunger: 0, happiness: 3, weight: 0, energy: 50 },
];

export const TOYS: ToyItem[] = [
  { id: 'ball', name: 'Pelota', price: 0, happiness: 0, energy: 0 },
  { id: 'duck', name: 'Patito', price: 20, happiness: 5, energy: 0 },
  { id: 'blocks', name: 'Cubos', price: 25, happiness: 8, energy: -2 },
  { id: 'top', name: 'Peonza', price: 30, happiness: 10, energy: 0 },
  { id: 'teddy', name: 'Peluche', price: 40, happiness: 12, energy: -6 },
  { id: 'console', name: 'Consola', price: 80, happiness: 20, energy: 4 },
];

export const foodById = (id: string) => FOODS.find((f) => f.id === id);
export const toyById = (id: string) => TOYS.find((t) => t.id === id) ?? TOYS[0];
