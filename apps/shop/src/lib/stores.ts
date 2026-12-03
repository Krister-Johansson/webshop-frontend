import { addToCart, type CartLine, parseCart, removeFromCart, setLineQuantity } from './cart';
import { createStoredValue, useStoredValue } from './stored-value';

/** The cart, in localStorage under webshop.cart. */
export const cartStore = createStoredValue<CartLine[]>('webshop.cart', parseCart, []);

/** The customer who checked out last or was picked on My orders, in localStorage under webshop.customerId. */
export const customerStore = createStoredValue<string | null>(
  'webshop.customerId',
  (raw) => (typeof raw === 'string' && raw ? raw : null),
  null,
);

/** The cart and what can be done with it. */
export function useCart() {
  const lines = useStoredValue(cartStore);
  return {
    lines,
    add: (itemId: string, quantity = 1, available?: number) =>
      cartStore.set(addToCart(cartStore.get(), itemId, quantity, available)),
    setQuantity: (itemId: string, quantity: number) =>
      cartStore.set(setLineQuantity(cartStore.get(), itemId, quantity)),
    remove: (itemId: string) => cartStore.set(removeFromCart(cartStore.get(), itemId)),
    clear: () => cartStore.set([]),
  };
}
