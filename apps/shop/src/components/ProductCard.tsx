import { Link } from '@tanstack/react-router';
import { Money, ProductImage } from '@webshop/ui';
import { AddToCartButton } from '@/components/AddToCartButton';
import { Availability } from '@/components/Availability';

type CardItem = {
  id: string;
  name: string;
  description: string;
  priceCents: number;
  imageUrl?: string | null;
  available: number;
};

/** Few enough left that the card says so. */
const LOW_STOCK = 3;

/** An item in the catalog grid: the photo, name, price, stock and an add button. */
export function ProductCard({ item, eager = false }: { item: CardItem; eager?: boolean }) {
  const soldOut = item.available <= 0;
  const low = !soldOut && item.available <= LOW_STOCK;

  return (
    <article className="group flex h-full flex-col gap-3">
      <Link
        to="/items/$itemId"
        params={{ itemId: item.id }}
        tabIndex={-1}
        aria-hidden
        className="relative block overflow-hidden rounded-xl"
      >
        <ProductImage
          src={item.imageUrl}
          name={item.name}
          eager={eager}
          initialsClassName="text-3xl"
          className="aspect-square w-full rounded-xl transition-transform duration-500 ease-out group-hover:scale-[1.03] motion-reduce:transition-none"
        />
        {(soldOut || low) && (
          <span className="absolute top-3 left-3 rounded-full bg-background/90 px-2.5 py-1 font-medium text-xs shadow-xs backdrop-blur">
            {soldOut ? 'Sold out' : `Only ${item.available} left`}
          </span>
        )}
      </Link>
      <div className="flex flex-1 flex-col gap-1">
        <div className="flex items-start justify-between gap-3">
          <h3 className="font-medium text-[15px] leading-snug">
            <Link
              to="/items/$itemId"
              params={{ itemId: item.id }}
              className="underline-offset-4 hover:underline"
            >
              {item.name}
            </Link>
          </h3>
          <Money cents={item.priceCents} className="shrink-0 font-semibold text-[15px]" />
        </div>
        {item.description && (
          <p className="line-clamp-2 text-muted-foreground text-sm">{item.description}</p>
        )}
      </div>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Availability available={item.available} />
        <AddToCartButton item={item} compact />
      </div>
    </article>
  );
}
