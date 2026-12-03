import { useQuery } from '@apollo/client/react';
import { createFileRoute, Link } from '@tanstack/react-router';
import {
  buttonPrimary,
  cn,
  DataTable,
  EmptyState,
  ErrorNotice,
  formatDateTime,
  formatRelativeTime,
  link,
  Money,
  OrderStatusBadge,
  ordersPollInterval,
  PageHeader,
  TableSkeleton,
  Td,
  Th,
  useNow,
  usePolling,
} from '@webshop/ui';
import { Receipt } from 'lucide-react';
import { MyOrdersDocument } from '@/gql-types/graphql';
import { useCurrentCustomer } from '@/lib/use-customer';

export const Route = createFileRoute('/orders/')({
  head: () => ({ meta: [{ title: 'My orders · Webshop' }] }),
  component: MyOrdersPage,
});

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
          current.customer ? `Orders placed by ${current.customer.name}.` : 'Pick who you are.'
        }
        count={orders ? { value: orders.length, label: 'orders' } : undefined}
      />
      {(current.error || query.error) && (
        <ErrorNotice title="Could not load the orders">
          {(current.error ?? query.error)?.message}
        </ErrorNotice>
      )}
      {current.loading || (query.loading && !query.data) ? (
        <TableSkeleton label="Loading the orders" columns={5} rows={3} />
      ) : !orders ? null : (
        <DataTable
          caption="My orders"
          empty={
            orders.length === 0 && (
              <EmptyState
                bare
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
            )
          }
          head={
            <>
              <Th>Order</Th>
              <Th>Status</Th>
              <Th className="hidden @md:table-cell">Placed</Th>
              <Th className="hidden @lg:table-cell">Items</Th>
              <Th className="text-right">Total</Th>
            </>
          }
        >
          {orders.map((order) => (
            <tr key={order.id}>
              <Td>
                <Link
                  to="/orders/$orderId"
                  params={{ orderId: order.id }}
                  className={cn(link, 'font-medium font-mono')}
                >
                  {order.number}
                </Link>
              </Td>
              <Td>
                <OrderStatusBadge status={order.status} />
              </Td>
              <Td className="hidden text-muted-foreground @md:table-cell">
                <time dateTime={order.createdAt} title={formatDateTime(order.createdAt)}>
                  {formatRelativeTime(order.createdAt, now)}
                </time>
              </Td>
              <Td className="hidden @lg:table-cell">
                {order.lines.reduce((sum, line) => sum + line.quantity, 0)}
              </Td>
              <Td className="text-right font-medium">
                <Money cents={order.totalCents} />
              </Td>
            </tr>
          ))}
        </DataTable>
      )}
    </>
  );
}
