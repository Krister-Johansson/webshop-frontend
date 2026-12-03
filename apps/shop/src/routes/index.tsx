import { useQuery } from '@apollo/client/react';
import { createFileRoute, Link } from '@tanstack/react-router';
import { card, cn, EmptyState, ErrorNotice, link, Money, PageHeader, Skeleton } from '@webshop/ui';
import { PackageOpen } from 'lucide-react';
import { AddToCartButton } from '@/components/AddToCartButton';
import { Availability } from '@/components/Availability';
import { ItemArt } from '@/components/ItemArt';
import { CatalogItemsDocument } from '@/gql-types/graphql';

export const Route = createFileRoute('/')({
  head: () => ({ meta: [{ title: 'Shop · Webshop' }] }),
  component: CatalogPage,
});

function CatalogPage() {
  const { data, loading, error } = useQuery(CatalogItemsDocument, {
    fetchPolicy: 'cache-and-network',
  });
  const items = data?.items ?? [];

  return (
    <>
      <PageHeader
        title="Shop"
        description="Everything in the catalog, with what is in stock right now."
        count={data ? { value: items.length, label: 'items' } : undefined}
      />
      {error && <ErrorNotice title="Could not load the catalog">{error.message}</ErrorNotice>}
      {loading && !data ? (
        <ul aria-label="Loading items" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }, (_, index) => (
            // biome-ignore lint/suspicious/noArrayIndexKey: static placeholders
            <li key={index} className={cn(card, 'flex flex-col gap-3 p-4')}>
              <Skeleton className="aspect-[4/3] w-full" />
              <Skeleton className="h-4 w-40" />
              <Skeleton className="h-4 w-20" />
            </li>
          ))}
        </ul>
      ) : data && items.length === 0 ? (
        <EmptyState icon={PackageOpen} title="Nothing for sale yet">
          Items show up here when the shop adds them.
        </EmptyState>
      ) : (
        <ul aria-label="Items" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item) => (
            <li key={item.id} className={cn(card, 'flex flex-col gap-4 p-4')}>
              <Link to="/items/$itemId" params={{ itemId: item.id }} tabIndex={-1}>
                <ItemArt name={item.name} className="aspect-[4/3] w-full text-3xl" />
              </Link>
              <div className="flex flex-1 flex-col gap-1">
                <h2 className="font-semibold text-[15px] tracking-tight">
                  <Link to="/items/$itemId" params={{ itemId: item.id }} className={link}>
                    {item.name}
                  </Link>
                </h2>
                {item.description && (
                  <p className="line-clamp-2 text-muted-foreground text-sm">{item.description}</p>
                )}
              </div>
              <div className="flex items-end justify-between gap-3">
                <div className="flex flex-col gap-1">
                  <Money cents={item.priceCents} className="font-semibold text-base" />
                  <Availability available={item.available} />
                </div>
                <AddToCartButton item={item} />
              </div>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
