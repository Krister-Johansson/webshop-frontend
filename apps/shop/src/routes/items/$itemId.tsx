import { useQuery } from '@apollo/client/react';
import { createFileRoute, Link } from '@tanstack/react-router';
import {
  BlockSkeleton,
  BRAND_NAME,
  cn,
  EmptyState,
  ErrorNotice,
  field,
  Money,
  ProductImage,
} from '@webshop/ui';
import { ChevronRight, CreditCard, PackageX, RotateCcw, Truck } from 'lucide-react';
import { useId, useState } from 'react';
import { AddToCartButton } from '@/components/AddToCartButton';
import { Availability } from '@/components/Availability';
import { CatalogItemDocument } from '@/gql-types/graphql';
import { MAX_QUANTITY } from '@/lib/cart';

export const Route = createFileRoute('/items/$itemId')({
  head: () => ({ meta: [{ title: `Item · ${BRAND_NAME}` }] }),
  component: ItemPage,
});

/** What happens after checkout, as the services do it. */
const PROMISES = [
  { icon: Truck, text: 'Ships to Sweden, Norway, Denmark and Finland, with a tracking number.' },
  { icon: CreditCard, text: 'The amount is reserved at order and charged when the parcel ships.' },
  { icon: RotateCcw, text: 'Refunds go back to the card you paid with.' },
];

function ItemPage() {
  const { itemId } = Route.useParams();
  const { data, loading, error } = useQuery(CatalogItemDocument, {
    variables: { id: itemId },
    fetchPolicy: 'cache-and-network',
  });
  const [quantity, setQuantity] = useState(1);
  const quantityId = useId();
  const item = data?.item;
  const max = item ? Math.min(Math.max(item.available, 1), MAX_QUANTITY) : 1;

  return (
    <>
      <nav aria-label="Breadcrumb">
        <ol className="flex items-center gap-1.5 text-muted-foreground text-sm">
          <li>
            <Link to="/" className="hover:text-foreground">
              Shop
            </Link>
          </li>
          <ChevronRight aria-hidden className="size-3.5" />
          <li aria-current="page" className="truncate text-foreground">
            {item?.name ?? 'Item'}
          </li>
        </ol>
      </nav>
      {error && <ErrorNotice title="Could not load the item">{error.message}</ErrorNotice>}
      {loading && !data ? (
        <BlockSkeleton label="Loading the item" lines={4} />
      ) : !item?.active ? (
        data && (
          <EmptyState icon={PackageX} title="This item is not for sale">
            It may have been taken out of the catalog.
          </EmptyState>
        )
      ) : (
        <article className="grid gap-8 md:grid-cols-2 lg:gap-14">
          <ProductImage
            src={item.imageUrl}
            name={item.name}
            eager
            initialsClassName="text-6xl"
            className="aspect-square w-full rounded-2xl"
          />
          <div className="flex flex-col gap-6 md:py-4">
            <div className="flex flex-col gap-3">
              <p className="font-mono text-muted-foreground text-xs uppercase tracking-wider">
                {item.sku}
              </p>
              <h1 className="text-balance font-semibold text-3xl leading-tight tracking-tight md:text-4xl">
                {item.name}
              </h1>
              <Money cents={item.priceCents} className="font-semibold text-2xl" />
              <Availability available={item.available} />
            </div>
            {item.description && (
              <p className="max-w-prose text-[15px] text-muted-foreground leading-relaxed">
                {item.description}
              </p>
            )}
            <div className="flex flex-wrap items-end gap-3 border-y py-6">
              <div className="flex flex-col gap-1.5">
                <label htmlFor={quantityId} className="font-medium text-muted-foreground text-xs">
                  Quantity
                </label>
                <input
                  id={quantityId}
                  type="number"
                  inputMode="numeric"
                  min={1}
                  max={max}
                  value={quantity}
                  disabled={item.available <= 0}
                  onChange={(event) =>
                    setQuantity(Math.min(max, Math.max(1, Number(event.target.value) || 1)))
                  }
                  className={cn(field, 'h-11 w-24 text-[15px]')}
                />
              </div>
              <AddToCartButton item={item} quantity={quantity} primary className="flex-1" />
            </div>
            <ul className="flex flex-col gap-3 text-sm">
              {PROMISES.map(({ icon: Icon, text }) => (
                <li key={text} className="flex items-start gap-3 text-muted-foreground">
                  <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-surface text-foreground">
                    <Icon aria-hidden />
                  </span>
                  <span className="pt-1.5">{text}</span>
                </li>
              ))}
            </ul>
          </div>
        </article>
      )}
    </>
  );
}
