import { useQuery } from '@apollo/client/react';
import { createFileRoute } from '@tanstack/react-router';
import { BRAND_NAME, buttonPrimary, cn, EmptyState, ErrorNotice, Skeleton } from '@webshop/ui';
import { ArrowDown, PackageOpen } from 'lucide-react';
import { ProductCard } from '@/components/ProductCard';
import { CatalogItemsDocument } from '@/gql-types/graphql';

export const Route = createFileRoute('/')({
  head: () => ({ meta: [{ title: `Shop · ${BRAND_NAME}` }] }),
  component: CatalogPage,
});

/** The photo behind the hero: the tent on a meadow. */
const HERO_IMAGE = '/images/items/tnt-012.jpg';

function CatalogPage() {
  const { data, loading, error } = useQuery(CatalogItemsDocument, {
    fetchPolicy: 'cache-and-network',
  });
  const items = data?.items ?? [];

  return (
    <>
      <Hero />
      <section
        aria-labelledby="gear-heading"
        id="gear"
        className="flex scroll-mt-24 flex-col gap-5"
      >
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div className="flex flex-col gap-1">
            <h2 id="gear-heading" className="font-semibold text-2xl tracking-tight">
              All gear
            </h2>
            <p className="text-muted-foreground text-sm">
              {data
                ? `${items.length} ${items.length === 1 ? 'product' : 'products'}, with what is in stock right now.`
                : 'What is in stock right now.'}
            </p>
          </div>
        </div>
        {error && <ErrorNotice title="Could not load the catalog">{error.message}</ErrorNotice>}
        {loading && !data ? (
          <ul aria-label="Loading items" className={grid}>
            {Array.from({ length: 8 }, (_, index) => (
              // biome-ignore lint/suspicious/noArrayIndexKey: static placeholders
              <li key={index} className="flex flex-col gap-3">
                <Skeleton className="aspect-square w-full rounded-xl" />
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
          <ul aria-label="Items" className={grid}>
            {items.map((item, index) => (
              <li key={item.id}>
                <ProductCard item={item} eager={index < 4} />
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}

const grid = 'grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-3 lg:grid-cols-4 lg:gap-x-6';

/** The banner at the top of the shop. */
function Hero() {
  return (
    <section
      aria-labelledby="hero-heading"
      className="relative isolate overflow-hidden rounded-2xl bg-primary text-white"
    >
      <img
        src={HERO_IMAGE}
        alt=""
        className="absolute inset-0 -z-10 size-full object-cover object-[50%_65%]"
      />
      <div
        aria-hidden
        className="absolute inset-0 -z-10 bg-gradient-to-r from-black/70 via-black/35 to-black/0"
      />
      <div className="flex min-h-[22rem] max-w-xl flex-col justify-end gap-4 p-7 md:min-h-[26rem] md:p-12">
        <p className="font-medium text-[13px] text-white/80 uppercase tracking-[0.12em]">
          {BRAND_NAME} outdoor gear
        </p>
        <h1
          id="hero-heading"
          className="text-balance font-semibold text-4xl tracking-tight md:text-5xl"
        >
          Gear for long days outside.
        </h1>
        <p className="max-w-md text-[15px] text-white/85 md:text-base">
          Tents, packs, layers and camp kitchen for the trails of the north. Pick what you need and
          we ship it across the Nordics.
        </p>
        <div className="pt-2">
          <a
            href="#gear"
            className={cn(
              buttonPrimary,
              'h-11 rounded-full bg-white px-5 text-[15px] text-neutral-900 shadow-none hover:bg-white/90',
            )}
          >
            Shop all gear
            <ArrowDown aria-hidden />
          </a>
        </div>
      </div>
    </section>
  );
}
