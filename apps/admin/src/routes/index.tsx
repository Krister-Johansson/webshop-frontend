import { useQuery } from '@apollo/client/react';
import { createFileRoute, Link } from '@tanstack/react-router';
import {
  buttonOutline,
  buttonSmall,
  cn,
  ErrorNotice,
  type OrderStatus,
  ordersPollInterval,
  PageHeader,
  Section,
  TableSkeleton,
  usePolling,
} from '@webshop/ui';
import { CircleX, CreditCard, PackageX, ShoppingBag, Truck } from 'lucide-react';
import { useState } from 'react';
import { OrdersTable } from '@/components/OrdersTable';
import { StatTile } from '@/components/StatTile';
import { OrdersDocument } from '@/gql-types/graphql';

export const Route = createFileRoute('/')({
  head: () => ({ meta: [{ title: 'Overview · Norrstig admin' }] }),
  component: OverviewPage,
});

function OverviewPage() {
  const query = useQuery(OrdersDocument, { fetchPolicy: 'cache-and-network' });
  const orders = query.data?.orders;
  usePolling(query, ordersPollInterval(orders));
  const [acceptError, setAcceptError] = useState<string>();

  const count = (...statuses: OrderStatus[]) =>
    orders ? orders.filter((order) => statuses.includes(order.status)).length : undefined;
  const toAccept = (orders ?? []).filter((order) => order.status === 'PLACED');

  return (
    <>
      <PageHeader title="Overview" description="What needs the shop's attention right now." />
      {query.error && (
        <ErrorNotice title="Could not load the orders">{query.error.message}</ErrorNotice>
      )}
      <ul
        aria-label="Key numbers"
        className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-5"
      >
        <StatTile
          label="Waiting for acceptance"
          value={count('PLACED')}
          icon={<ShoppingBag />}
          tone={count('PLACED') ? 'busy' : undefined}
          note="Placed, waiting for you"
          to={{ to: '/orders', search: { status: 'PLACED' } }}
        />
        <StatTile
          label="In payment"
          value={count('ACCEPTED', 'PAYMENT_RESERVED')}
          icon={<CreditCard />}
          note="Accepted, or money reserved"
        />
        <StatTile
          label="Shipped"
          value={count('SHIPPED')}
          icon={<Truck />}
          tone={count('SHIPPED') ? 'ok' : undefined}
          note="On the way to the customer"
          to={{ to: '/orders', search: { status: 'SHIPPED' } }}
        />
        <StatTile
          label="Failed payments"
          value={count('PAYMENT_FAILED')}
          icon={<CircleX />}
          tone={count('PAYMENT_FAILED') ? 'fail' : undefined}
          note="Accept again or cancel"
          to={{ to: '/orders', search: { status: 'PAYMENT_FAILED' } }}
        />
        <StatTile
          label="Failed deliveries"
          value={count('DELIVERY_FAILED')}
          icon={<PackageX />}
          tone={count('DELIVERY_FAILED') ? 'fail' : undefined}
          note="Parcel not booked, money released"
          to={{ to: '/orders', search: { status: 'DELIVERY_FAILED' } }}
        />
      </ul>
      <Section
        title="Orders to accept"
        count={orders ? { value: toAccept.length, label: 'orders' } : undefined}
        aside={
          <Link to="/orders" className={cn(buttonOutline, buttonSmall)}>
            All orders
          </Link>
        }
      >
        {acceptError && <ErrorNotice title="Could not accept the order">{acceptError}</ErrorNotice>}
        {!orders ? (
          query.loading && <TableSkeleton label="Loading the orders" columns={6} rows={3} />
        ) : (
          <OrdersTable
            caption="Orders to accept"
            orders={toAccept}
            emptyTitle="No orders waiting"
            onAcceptError={setAcceptError}
          />
        )}
      </Section>
    </>
  );
}
