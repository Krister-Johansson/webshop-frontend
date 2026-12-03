// The cart: item IDs and quantities, kept in localStorage. Prices and stock come live from the
// items query, so the cart never shows a stale price.

export type CartLine = { itemId: string; quantity: number };

/** The most of one item a cart holds. */
export const MAX_QUANTITY = 99;

const clamp = (quantity: number) => Math.min(Math.max(Math.trunc(quantity), 1), MAX_QUANTITY);

/** Reads a stored cart, dropping anything that is not a line and merging repeated items. */
export function parseCart(raw: unknown): CartLine[] {
  if (!Array.isArray(raw)) return [];
  let cart: CartLine[] = [];
  for (const entry of raw) {
    if (
      entry &&
      typeof entry === 'object' &&
      typeof entry.itemId === 'string' &&
      entry.itemId &&
      typeof entry.quantity === 'number' &&
      Number.isFinite(entry.quantity) &&
      entry.quantity >= 1
    ) {
      cart = addToCart(cart, entry.itemId, entry.quantity);
    }
  }
  return cart;
}

/**
 * Adds `quantity` of an item, on top of what the cart holds. With `available`, the line stops at
 * what is in stock.
 */
export function addToCart(
  cart: readonly CartLine[],
  itemId: string,
  quantity = 1,
  available?: number,
): CartLine[] {
  const existing = cart.find((line) => line.itemId === itemId);
  let next = clamp((existing?.quantity ?? 0) + quantity);
  if (available !== undefined) next = Math.min(next, Math.max(available, 0));
  if (next <= 0) return removeFromCart(cart, itemId);
  if (!existing) return [...cart, { itemId, quantity: next }];
  return cart.map((line) => (line.itemId === itemId ? { ...line, quantity: next } : line));
}

/** Sets a line's quantity; 0 or less takes the line out. */
export function setLineQuantity(
  cart: readonly CartLine[],
  itemId: string,
  quantity: number,
): CartLine[] {
  if (!Number.isFinite(quantity) || quantity < 1) return removeFromCart(cart, itemId);
  if (!cart.some((line) => line.itemId === itemId)) return [...cart];
  return cart.map((line) =>
    line.itemId === itemId ? { ...line, quantity: clamp(quantity) } : line,
  );
}

export function removeFromCart(cart: readonly CartLine[], itemId: string): CartLine[] {
  return cart.filter((line) => line.itemId !== itemId);
}

/** How many units the cart holds, for the badge on the cart button. */
export function cartCount(cart: readonly CartLine[]): number {
  return cart.reduce((sum, line) => sum + line.quantity, 0);
}

export type CatalogItem = { id: string; name: string; priceCents: number; available: number };

export type PricedLine<Item extends CatalogItem> = CartLine & {
  /** Undefined when the item is no longer sold. */
  item?: Item;
  totalCents: number;
  /** More in the cart than is in stock. */
  shortBy: number;
};

/**
 * The cart with today's prices: each line's total, the subtotal of the lines still sold, and
 * whether it can be ordered as it is (every item sold and in stock).
 */
export function priceCart<Item extends CatalogItem>(
  cart: readonly CartLine[],
  items: readonly Item[],
) {
  const byId = new Map(items.map((item) => [item.id, item]));
  const lines: PricedLine<Item>[] = cart.map((line) => {
    const item = byId.get(line.itemId);
    return {
      ...line,
      item,
      totalCents: item ? item.priceCents * line.quantity : 0,
      shortBy: item ? Math.max(line.quantity - item.available, 0) : line.quantity,
    };
  });
  const subtotalCents = lines.reduce((sum, line) => sum + line.totalCents, 0);
  const canOrder = lines.length > 0 && lines.every((line) => line.item && line.shortBy === 0);
  return { lines, subtotalCents, canOrder };
}
