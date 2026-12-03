import { useQuery } from '@apollo/client/react';
import { createFileRoute, Link } from '@tanstack/react-router';
import {
  BlockSkeleton,
  BRAND_NAME,
  buttonGhost,
  buttonPrimary,
  buttonSmall,
  card,
  cn,
  EmptyState,
  ErrorNotice,
  field,
  Money,
  PageHeader,
  ProductImage,
} from '@webshop/ui';
import { ArrowRight, ShoppingBag, Trash2 } from 'lucide-react';
import { CatalogItemsDocument } from '@/gql-types/graphql';
import { cartCount, MAX_QUANTITY, priceCart } from '@/lib/cart';
import { useCart } from '@/lib/stores';

export const Route = createFileRoute('/cart')({
  head: () => ({ meta: [{ title: `Cart · ${BRAND_NAME}` }] }),
  component: CartPage,
});

function CartPage() {
  const cart = useCart();
  const { data, loading, error } = useQuery(CatalogItemsDocument, {
    fetchPolicy: 'cache-and-network',
  });
  const priced = priceCart(cart.lines, data?.items ?? []);
  const count = cartCount(cart.lines);

  return (
    <>
      <PageHeader
        title="Your cart"
        count={{ value: count, label: count === 1 ? 'item' : 'items' }}
        description="Prices are today's prices from the catalog."
      />
      {error && <ErrorNotice title="Could not load prices">{error.message}</ErrorNotice>}
      {cart.lines.length === 0 ? (
        <EmptyState
          icon={ShoppingBag}
          title="Your cart is empty"
          action={
            <Link to="/" className={buttonPrimary}>
              Go to the shop
            </Link>
          }
        >
          Add something from the shop and it shows up here.
        </EmptyState>
      ) : loading && !data ? (
        <BlockSkeleton label="Loading the cart" lines={cart.lines.length + 1} />
      ) : (
        <div className="grid items-start gap-8 lg:grid-cols-[1fr_22rem]">
          <ul aria-label="Items in the cart" className={cn(card, 'divide-y')}>
            {priced.lines.map((line) => {
              const name = line.item?.name ?? 'Item no longer sold';
              return (
                <li key={line.itemId} className="flex gap-4 p-4 sm:p-5">
                  <ProductImage
                    src={line.item?.imageUrl}
                    name={name}
                    className="size-20 shrink-0 rounded-lg sm:size-24"
                  />
                  <div className="flex min-w-0 flex-1 flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                    <div className="flex min-w-0 flex-col gap-1">
                      {line.item ? (
                        <Link
                          to="/items/$itemId"
                          params={{ itemId: line.itemId }}
                          className="truncate font-medium text-[15px] underline-offset-4 hover:underline"
                        >
                          {name}
                        </Link>
                      ) : (
                        <span className="font-medium text-muted-foreground">{name}</span>
                      )}
                      {line.item && (
                        <span className="text-muted-foreground text-sm">
                          <Money cents={line.item.priceCents} /> each
                        </span>
                      )}
                      {line.item && line.shortBy > 0 && (
                        <span className="text-status-fail text-xs">
                          {line.item.available > 0
                            ? `Only ${line.item.available} in stock`
                            : 'Out of stock'}
                        </span>
                      )}
                      {!line.item && (
                        <span className="text-status-fail text-xs">Remove it to check out</span>
                      )}
                    </div>
                    <div className="flex items-center gap-3 sm:gap-5">
                      <input
                        type="number"
                        inputMode="numeric"
                        min={1}
                        max={MAX_QUANTITY}
                        aria-label={`Quantity of ${name}`}
                        value={line.quantity}
                        onChange={(event) => {
                          const value = Number(event.target.value);
                          if (value >= 1) cart.setQuantity(line.itemId, value);
                        }}
                        className={cn(field, 'h-9 w-20')}
                      />
                      <Money
                        cents={line.totalCents}
                        className="min-w-24 text-right font-semibold text-[15px]"
                      />
                      <button
                        type="button"
                        aria-label={`Remove ${name}`}
                        onClick={() => cart.remove(line.itemId)}
                        className={cn(buttonGhost, buttonSmall, 'ml-auto w-8 px-0 sm:ml-0')}
                      >
                        <Trash2 aria-hidden />
                      </button>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
          <section
            aria-labelledby="cart-summary"
            className={cn(card, 'flex flex-col gap-4 p-5 lg:sticky lg:top-24')}
          >
            <h2 id="cart-summary" className="font-semibold text-lg tracking-tight">
              Summary
            </h2>
            <dl className="flex flex-col gap-2 text-sm">
              <div className="flex justify-between gap-4">
                <dt className="text-muted-foreground">Subtotal</dt>
                <dd data-testid="cart-subtotal">
                  <Money cents={priced.subtotalCents} />
                </dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-muted-foreground">Shipping</dt>
                <dd>Free</dd>
              </div>
              <div className="mt-2 flex items-baseline justify-between gap-4 border-t pt-4">
                <dt className="font-medium">Total</dt>
                <dd className="font-semibold text-xl">
                  <Money cents={priced.subtotalCents} />
                </dd>
              </div>
            </dl>
            {priced.canOrder ? (
              <Link to="/checkout" className={cn(buttonPrimary, 'h-11 w-full text-[15px]')}>
                Check out
                <ArrowRight aria-hidden />
              </Link>
            ) : (
              <>
                <button
                  type="button"
                  disabled
                  className={cn(buttonPrimary, 'h-11 w-full text-[15px]')}
                >
                  Check out
                </button>
                <p className="text-muted-foreground text-xs">
                  Fix the lines marked in red to check out.
                </p>
              </>
            )}
            <Link
              to="/"
              className="text-center text-muted-foreground text-sm hover:text-foreground"
            >
              Continue shopping
            </Link>
          </section>
        </div>
      )}
    </>
  );
}
