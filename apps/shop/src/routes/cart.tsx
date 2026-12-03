import { useQuery } from '@apollo/client/react';
import { createFileRoute, Link } from '@tanstack/react-router';
import {
  buttonGhost,
  buttonPrimary,
  buttonSmall,
  card,
  cn,
  DataTable,
  EmptyState,
  ErrorNotice,
  field,
  link,
  Money,
  PageHeader,
  TableSkeleton,
  Td,
  Th,
} from '@webshop/ui';
import { ArrowRight, ShoppingCart, Trash2 } from 'lucide-react';
import { ItemArt } from '@/components/ItemArt';
import { CatalogItemsDocument } from '@/gql-types/graphql';
import { cartCount, MAX_QUANTITY, priceCart } from '@/lib/cart';
import { useCart } from '@/lib/stores';

export const Route = createFileRoute('/cart')({
  head: () => ({ meta: [{ title: 'Cart · Webshop' }] }),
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
        title="Cart"
        count={{ value: count, label: count === 1 ? 'item' : 'items' }}
        description="Prices are today's prices from the catalog."
      />
      {error && <ErrorNotice title="Could not load prices">{error.message}</ErrorNotice>}
      {cart.lines.length === 0 ? (
        <EmptyState
          icon={ShoppingCart}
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
        <TableSkeleton label="Loading the cart" columns={4} rows={cart.lines.length} />
      ) : (
        <div className="grid items-start gap-6 lg:grid-cols-[1fr_20rem]">
          <DataTable
            caption="Items in the cart"
            head={
              <>
                <Th className="w-[45%]">Item</Th>
                <Th className="hidden @lg:table-cell">Price</Th>
                <Th className="w-28">Quantity</Th>
                <Th className="text-right">Total</Th>
                <Th className="w-14">
                  <span className="sr-only">Remove</span>
                </Th>
              </>
            }
          >
            {priced.lines.map((line) => {
              const name = line.item?.name ?? 'Item no longer sold';
              return (
                <tr key={line.itemId}>
                  <Td>
                    <div className="flex min-w-0 items-center gap-3">
                      <ItemArt name={name} className="size-10 shrink-0 text-xs" />
                      <div className="flex min-w-0 flex-col gap-0.5">
                        {line.item ? (
                          <Link
                            to="/items/$itemId"
                            params={{ itemId: line.itemId }}
                            className={cn(link, 'truncate font-medium')}
                          >
                            {name}
                          </Link>
                        ) : (
                          <span className="font-medium text-muted-foreground">{name}</span>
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
                    </div>
                  </Td>
                  <Td className="hidden @lg:table-cell">
                    {line.item && <Money cents={line.item.priceCents} />}
                  </Td>
                  <Td>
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
                      className={cn(field, 'h-8 w-20')}
                    />
                  </Td>
                  <Td className="text-right font-medium">
                    <Money cents={line.totalCents} />
                  </Td>
                  <Td>
                    <button
                      type="button"
                      aria-label={`Remove ${name}`}
                      onClick={() => cart.remove(line.itemId)}
                      className={cn(buttonGhost, buttonSmall, 'w-8 px-0')}
                    >
                      <Trash2 aria-hidden />
                    </button>
                  </Td>
                </tr>
              );
            })}
          </DataTable>
          <section aria-labelledby="cart-summary" className={cn(card, 'flex flex-col gap-4 p-5')}>
            <h2 id="cart-summary" className="font-semibold text-[15px] tracking-tight">
              Summary
            </h2>
            <dl className="flex items-baseline justify-between gap-4">
              <dt className="text-muted-foreground">Subtotal</dt>
              <dd className="font-semibold text-lg" data-testid="cart-subtotal">
                <Money cents={priced.subtotalCents} />
              </dd>
            </dl>
            {priced.canOrder ? (
              <Link to="/checkout" className={cn(buttonPrimary, 'w-full')}>
                Check out
                <ArrowRight aria-hidden />
              </Link>
            ) : (
              <>
                <button type="button" disabled className={cn(buttonPrimary, 'w-full')}>
                  Check out
                </button>
                <p className="text-muted-foreground text-xs">
                  Fix the lines marked in red to check out.
                </p>
              </>
            )}
          </section>
        </div>
      )}
    </>
  );
}
