import { useQuery } from '@apollo/client/react';
import { createFileRoute, Link } from '@tanstack/react-router';
import {
  BlockSkeleton,
  card,
  chip,
  cn,
  EmptyState,
  ErrorNotice,
  Money,
  TextField,
} from '@webshop/ui';
import { ArrowLeft, PackageX } from 'lucide-react';
import { useState } from 'react';
import { AddToCartButton } from '@/components/AddToCartButton';
import { Availability } from '@/components/Availability';
import { ItemArt } from '@/components/ItemArt';
import { CatalogItemDocument } from '@/gql-types/graphql';
import { MAX_QUANTITY } from '@/lib/cart';

export const Route = createFileRoute('/items/$itemId')({
  head: () => ({ meta: [{ title: 'Item · Webshop' }] }),
  component: ItemPage,
});

function ItemPage() {
  const { itemId } = Route.useParams();
  const { data, loading, error } = useQuery(CatalogItemDocument, {
    variables: { id: itemId },
    fetchPolicy: 'cache-and-network',
  });
  const [quantity, setQuantity] = useState(1);
  const item = data?.item;

  return (
    <>
      <Link
        to="/"
        className="inline-flex w-fit items-center gap-1.5 text-muted-foreground text-sm hover:text-foreground"
      >
        <ArrowLeft aria-hidden />
        Back to the shop
      </Link>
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
        <article className="grid gap-8 md:grid-cols-2">
          <ItemArt name={item.name} className="aspect-square w-full text-6xl" />
          <div className="flex flex-col gap-5">
            <div className="flex flex-col gap-2">
              <span className={cn(chip, 'w-fit')}>{item.sku}</span>
              <h1 className="font-semibold text-[28px] leading-tight tracking-tight">
                {item.name}
              </h1>
              <Money cents={item.priceCents} className="font-semibold text-xl" />
              <Availability available={item.available} />
            </div>
            {item.description && (
              <p className="max-w-prose text-[15px] text-muted-foreground">{item.description}</p>
            )}
            <div className={cn(card, 'flex flex-wrap items-end gap-3 p-4')}>
              <TextField
                label="Quantity"
                type="number"
                inputMode="numeric"
                min={1}
                max={Math.min(Math.max(item.available, 1), MAX_QUANTITY)}
                value={quantity}
                disabled={item.available <= 0}
                onChange={(event) => setQuantity(Math.max(1, Number(event.target.value) || 1))}
                className="w-28"
              />
              <AddToCartButton item={item} quantity={quantity} primary />
            </div>
          </div>
        </article>
      )}
    </>
  );
}
