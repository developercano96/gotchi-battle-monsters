// Economía del jugador: monedas y juguetes comprados. Es del jugador, no del Gotchi:
// si el Gotchi muere o se cambia, el dinero y los juguetes se conservan.

import { toyById } from './items';

export interface Wallet {
  v: 1;
  coins: number;
  /** Juguetes que ya tiene (se compran una vez y se conservan). */
  toys: string[];
}

export const BASIC_TOY = 'ball';

export function newWallet(): Wallet {
  return { v: 1, coins: 0, toys: [BASIC_TOY] };
}

export const hasToy = (w: Wallet, id: string) => w.toys.includes(id);

export interface BuyResult {
  wallet: Wallet;
  ok: boolean;
  msg: string;
}

/** Cobra `price` monedas. No modifica la cartera si no llega el dinero. */
export function pay(w: Wallet, price: number): Wallet | null {
  return w.coins >= price ? { ...w, coins: w.coins - price } : null;
}

export function buyToy(w: Wallet, toyId: string): BuyResult {
  const toy = toyById(toyId);
  if (hasToy(w, toy.id)) return { wallet: w, ok: false, msg: `Ya tienes ${toy.name}.` };
  const paid = pay(w, toy.price);
  if (!paid) return { wallet: w, ok: false, msg: `Te faltan ${toy.price - w.coins} monedas para ${toy.name}.` };
  return { wallet: { ...paid, toys: [...paid.toys, toy.id] }, ok: true, msg: `¡Has comprado ${toy.name}!` };
}

export const addCoins = (w: Wallet, n: number): Wallet => ({ ...w, coins: Math.max(0, w.coins + n) });
