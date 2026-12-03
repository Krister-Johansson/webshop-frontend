import { useQuery } from '@apollo/client/react';
import { createFileRoute, Link } from '@tanstack/react-router';
import {
  BlockSkeleton,
  BRAND_NAME,
  buttonPrimary,
  card,
  cn,
  EmptyState,
  ErrorNotice,
  formatDateTime,
  formatRelativeTime,
  Money,
  OrderStatusBadge,
  ordersPollInterval,
  PageHeader,
  ProductImage,
  useNow,
  usePolling,
} from '@webshop/ui';
import { ChevronRight, Receipt } from 'lucide-react';
import { CustomerPicker } from '@/components/CustomerPicker';
import { MyOrdersDocument } from '@/gql-types/graphql';
import { useCurrentCustomer } from '@/lib/use-customer';

export const Route = createFileRoute('/orders/')({
  head: () => ({ meta: [{ title: `My orders · ${BRAND_NAME}` }] }),
  component: MyOrdersPage,
});

/** Photos shown per order before "+n". */
const THUMBNAILS = 4;

function MyOrdersPage() {
  const now = useNow();
  const current = useCurrentCustomer();
  const customerId = current.customer?.id;
  const query = useQuery(MyOrdersDocument, {
    variables: { customerId: customerId ?? '' },
    skip: !customerId,
    fetchPolicy: 'cache-and-network',
  });
  const orders = query.data?.customer?.orders;
  usePolling(query, ordersPollInterval(orders));

  return (
    <>
      <PageHeader
        title="My orders"
        description={
          current.customer
            ? `Orders placed by ${current.customer.name}, newest first.`
            : 'Pick whose orders to show.'
        }
        count={orders ? { value: orders.length, label: 'orders' } : undefined}
        actions={<CustomerPicker />}
      />
      {(current.error || query.error) && (
        <ErrorNotice title="Could not load the orders">
          {(current.error ?? query.error)?.message}
        </ErrorNotice>
      )}
      {current.loading || (query.loading && !query.data) ? (
        <BlockSkeleton label="Loading the orders" lines={4} />
      ) : !orders ? null : orders.length === 0 ? (
        <EmptyState
          icon={Receipt}
          title="No orders yet"
          action={
            <Link to="/" className={buttonPrimary}>
              Go to the shop
            </Link>
          }
        >
          Orders you place show up here.
        </EmptyState>
      ) : (
        <ul aria-label="My orders" className="flex flex-col gap-3">
          {orders.map((order) => {
            const count = order.lines.reduce((sum, line) => sum + line.quantity, 0);
            const extra = order.lines.length - THUMBNAILS;
            return (
              <li key={order.id}>
                <Link
                  to="/orders/$orderId"
                  params={{ orderId: order.id }}
                  aria-label={`Order ${order.number}`}
                  className={cn(
                    card,
                    'group flex flex-wrap items-center gap-x-6 gap-y-4 p-4 transition-[border-color,box-shadow] hover:border-foreground/20 hover:shadow-raised sm:p-5',
                  )}
                >
                  <div className="flex -space-x-3">
                    {order.lines.slice(0, THUMBNAILS).map((line) => (
                      <ProductImage
                        key={line.id}
                        src={line.item.imageUrl}
                        name={line.name}
                        className="size-14 rounded-lg ring-2 ring-card"
                      />
                    ))}
                    {extra > 0 && (
                      <span className="flex size-14 items-center justify-center rounded-lg bg-surface font-medium text-muted-foreground text-sm ring-2 ring-card">
                        +{extra}
                      </span>
                    )}
                  </div>
                  <div className="flex min-w-0 flex-1 flex-col gap-1">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span className="font-medium font-mono">{order.number}</span>
                      <OrderStatusBadge status={order.status} />
                    </div>
                    <span className="text-muted-foreground text-sm">
                      <time dateTime={order.createdAt} title={formatDateTime(order.createdAt)}>
                        Placed {formatRelativeTime(order.createdAt, now)}
                      </time>
                      {' · '}
                      {count} {count === 1 ? 'item' : 'items'}
                    </span>
                  </div>
                  <div className="ml-auto flex items-center gap-3">
                    <Money cents={order.totalCents} className="font-semibold text-[15px]" />
                    <ChevronRight
                      aria-hidden
                      className="size-4 text-muted-foreground transition-transform group-hover:translate-x-0.5"
                    />
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}
