import { buttonOutline, buttonPrimary, buttonSmall, cn } from '@webshop/ui';
import { Check, Plus, ShoppingBag } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useCart } from '@/lib/stores';

/**
 * Adds an item to the cart and says "Added" for a moment. Disabled when out of stock or when the
 * cart already holds all there is. `primary` is the large button on the item page; `compact` is
 * the small one on a catalog card.
 */
export function AddToCartButton({
  item,
  quantity = 1,
  primary = false,
  compact = false,
  className,
}: {
  item: { id: string; name: string; available: number };
  quantity?: number;
  primary?: boolean;
  compact?: boolean;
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

  const label = soldOut
    ? 'Out of stock'
    : full
      ? 'All in your cart'
      : added
        ? 'Added'
        : compact
          ? 'Add'
          : 'Add to cart';
  const Icon = added ? Check : compact ? Plus : ShoppingBag;

  return (
    <button
      type="button"
      disabled={soldOut || full}
      aria-label={`Add ${item.name} to cart`}
      onClick={() => {
        cart.add(item.id, quantity, item.available);
        setAdded(true);
      }}
      className={cn(
        primary ? buttonPrimary : buttonOutline,
        primary && 'h-11 px-6 text-[15px]',
        compact && cn(buttonSmall, 'h-8 rounded-full px-3'),
        added && !primary && 'border-status-pass-border text-status-pass',
        className,
      )}
    >
      <Icon aria-hidden />
      {label}
    </button>
  );
}
