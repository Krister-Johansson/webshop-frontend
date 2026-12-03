import { useQuery } from '@apollo/client/react';
import { createFileRoute, useNavigate } from '@tanstack/react-router';
import {
  ErrorNotice,
  isOrderStatus,
  ORDER_STATUS_LABELS,
  ORDER_STATUSES,
  type OrderStatus,
  ordersPollInterval,
  PageHeader,
  SelectField,
  TableSkeleton,
  usePolling,
} from '@webshop/ui';
import { OrdersTable } from '@/components/OrdersTable';
import { OrdersDocument } from '@/gql-types/graphql';

type OrdersSearch = { status?: OrderStatus };

export const Route = createFileRoute('/orders/')({
  // The status filter lives in the URL, so a filtered list can be linked and reloaded.
  validateSearch: (search: Record<string, unknown>): OrdersSearch =>
    isOrderStatus(search.status) ? { status: search.status } : {},
  head: () => ({ meta: [{ title: 'Orders · Norrstig admin' }] }),
  component: OrdersPage,
});

function OrdersPage() {
  const { status } = Route.useSearch();
  const navigate = useNavigate({ from: Route.fullPath });
  const query = useQuery(OrdersDocument, {
    variables: { status },
    fetchPolicy: 'cache-and-network',
  });
  const orders = query.data?.orders;
  usePolling(query, ordersPollInterval(orders));

  return (
    <>
      <PageHeader
        title="Orders"
        description="Newest first."
        count={orders ? { value: orders.length, label: 'orders' } : undefined}
        actions={
          <SelectField
            label="Status"
            value={status ?? ''}
            onChange={(event) => {
              const next = event.target.value;
              void navigate({ search: isOrderStatus(next) ? { status: next } : {} });
            }}
            className="w-48"
          >
            <option value="">All statuses</option>
            {ORDER_STATUSES.map((value) => (
              <option key={value} value={value}>
                {ORDER_STATUS_LABELS[value]}
              </option>
            ))}
          </SelectField>
        }
      />
      {query.error && (
        <ErrorNotice title="Could not load the orders">{query.error.message}</ErrorNotice>
      )}
      {!orders ? (
        query.loading && <TableSkeleton label="Loading the orders" columns={6} />
      ) : (
        <OrdersTable
          caption={status ? `${ORDER_STATUS_LABELS[status]} orders` : 'Orders'}
          orders={orders}
          emptyTitle={
            status ? `No ${ORDER_STATUS_LABELS[status].toLowerCase()} orders` : 'No orders yet'
          }
        />
      )}
    </>
  );
}
