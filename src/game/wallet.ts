// Economía del jugador: las monedas. Es del jugador, no del Gotchi:
// si el Gotchi muere o se cambia, el dinero se conserva.

export interface Wallet {
  v: 1;
  coins: number;
  /** Sin uso desde que los juguetes se pagan al usarlos; se mantiene para no romper partidas guardadas. */
  toys: string[];
}

export const BASIC_TOY = 'ball';

export function newWallet(): Wallet {
  return { v: 1, coins: 0, toys: [BASIC_TOY] };
}

/** Cobra `price` monedas. No modifica la cartera si no llega el dinero. */
export function pay(w: Wallet, price: number): Wallet | null {
  return w.coins >= price ? { ...w, coins: w.coins - price } : null;
}

export const addCoins = (w: Wallet, n: number): Wallet => ({ ...w, coins: Math.max(0, w.coins + n) });
