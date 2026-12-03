import { buttonOutline, buttonPrimary, cn } from '@webshop/ui';
import { Check, ShoppingCart } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useCart } from '@/lib/stores';

/** Adds an item to the cart and says "Added" for a moment. Disabled when out of stock. */
export function AddToCartButton({
  item,
  quantity = 1,
  primary = false,
  className,
}: {
  item: { id: string; name: string; available: number };
  quantity?: number;
  primary?: boolean;
  className?: string;
}) {
  const cart = useCart();
  const [added, setAdded] = useState(false);
  const inCart = cart.lines.find((line) => line.itemId === item.id)?.quantity ?? 0;
  const soldOut = item.available <= 0;
  const full = !soldOut && inCart >= item.available;

  useEffect(() => {
    if (!added) return;
    const timer = setTimeout(() => setAdded(false), 1500);
    return () => clearTimeout(timer);
  }, [added]);

  return (
    <button
      type="button"
      disabled={soldOut || full}
      aria-label={`Add ${item.name} to cart`}
      onClick={() => {
        cart.add(item.id, quantity, item.available);
        setAdded(true);
      }}
      className={cn(primary ? buttonPrimary : buttonOutline, className)}
    >
      {added ? <Check aria-hidden /> : <ShoppingCart aria-hidden />}
      {soldOut ? 'Out of stock' : full ? 'All in your cart' : added ? 'Added' : 'Add to cart'}
    </button>
  );
}
