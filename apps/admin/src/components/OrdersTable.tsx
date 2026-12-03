import { useMutation } from '@apollo/client/react';
import { Link } from '@tanstack/react-router';
import {
  buttonPrimary,
  buttonSmall,
  cn,
  DataTable,
  EmptyState,
  errorMessage,
  formatDateTime,
  formatRelativeTime,
  link,
  Money,
  OrderStatusBadge,
  Spinner,
  Td,
  Th,
  useNow,
} from '@webshop/ui';
import { Check, Receipt } from 'lucide-react';
import { AcceptOrderDocument, type OrderRowFragment } from '@/gql-types/graphql';

/**
 * Orders in a table: number, customer, status, total, refunded and when they came in. With
 * `onAcceptError`, a row the backend lets the admin accept gets an Accept button.
 */
export function OrdersTable({
  caption,
  orders,
  emptyTitle,
  onAcceptError,
}: {
  caption: string;
  orders: readonly OrderRowFragment[];
  emptyTitle: string;
  onAcceptError?: (message: string | undefined) => void;
}) {
  const now = useNow();
  const accept = onAcceptError !== undefined;
  return (
    <DataTable
      caption={caption}
      empty={orders.length === 0 && <EmptyState bare icon={Receipt} title={emptyTitle} />}
      head={
        <>
          <Th className="w-28">Order</Th>
          <Th>Customer</Th>
          <Th className="w-40">Status</Th>
          <Th className="text-right">Total</Th>
          <Th className="hidden text-right @2xl:table-cell">Refunded</Th>
          <Th className="hidden @3xl:table-cell">Created</Th>
          {accept && (
            <Th className="w-28">
              <span className="sr-only">Actions</span>
            </Th>
          )}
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
          <Td className="truncate">{order.customer.name}</Td>
          <Td>
            <OrderStatusBadge status={order.status} />
          </Td>
          <Td className="text-right">
            <Money cents={order.totalCents} />
          </Td>
          <Td className="hidden text-right text-muted-foreground @2xl:table-cell">
            {order.refundedCents > 0 ? <Money cents={order.refundedCents} /> : 'None'}
          </Td>
          <Td className="hidden text-muted-foreground @3xl:table-cell">
            <time dateTime={order.createdAt} title={formatDateTime(order.createdAt)}>
              {formatRelativeTime(order.createdAt, now)}
            </time>
          </Td>
          {onAcceptError && (
            <Td>
              {order.allowedActions.includes('ACCEPT') && (
                <AcceptButton order={order} onError={onAcceptError} />
              )}
            </Td>
          )}
        </tr>
      ))}
    </DataTable>
  );
}

function AcceptButton({
  order,
  onError,
}: {
  order: OrderRowFragment;
  onError: (message: string | undefined) => void;
}) {
  const [acceptOrder, { loading }] = useMutation(AcceptOrderDocument);
  return (
    <button
      type="button"
      disabled={loading}
      aria-label={`Accept ${order.number}`}
      onClick={async () => {
        onError(undefined);
        try {
          await acceptOrder({ variables: { id: order.id } });
        } catch (error) {
          onError(`${order.number}: ${errorMessage(error)}`);
        }
      }}
      className={cn(buttonPrimary, buttonSmall)}
    >
      {loading ? <Spinner className="size-3.5" /> : <Check aria-hidden />}
      Accept
    </button>
  );
}
