import { useQuery } from '@apollo/client/react';
import { createFileRoute, Link } from '@tanstack/react-router';
import {
  cn,
  DataTable,
  EmptyState,
  ErrorNotice,
  formatDateTime,
  link,
  Money,
  PageHeader,
  PaymentStatusBadge,
  POLL_INTERVAL_MS,
  TableSkeleton,
  Td,
  Th,
  usePolling,
} from '@webshop/ui';
import { CreditCard } from 'lucide-react';
import { PaymentsDocument } from '@/gql-types/graphql';

export const Route = createFileRoute('/payments')({
  head: () => ({ meta: [{ title: 'Payments · Norrstig admin' }] }),
  component: PaymentsPage,
});

function PaymentsPage() {
  const query = useQuery(PaymentsDocument, { fetchPolicy: 'cache-and-network' });
  const payments = query.data?.payments;
  // Pending and reserved payments still move: charged, captured or released.
  const moving = payments?.some((payment) => ['PENDING', 'AUTHORIZED'].includes(payment.status));
  usePolling(query, moving ? POLL_INTERVAL_MS : 0);

  return (
    <>
      <PageHeader
        title="Payments"
        description="Newest first. Accepting an order reserves the money; it is captured once the parcel is booked."
        count={payments ? { value: payments.length, label: 'payments' } : undefined}
      />
      {query.error && (
        <ErrorNotice title="Could not load the payments">{query.error.message}</ErrorNotice>
      )}
      {!payments ? (
        query.loading && <TableSkeleton label="Loading the payments" columns={6} />
      ) : (
        <DataTable
          caption="Payments"
          empty={
            payments.length === 0 && (
              <EmptyState bare icon={CreditCard} title="No payments yet">
                A payment starts when an order is accepted.
              </EmptyState>
            )
          }
          head={
            <>
              <Th className="w-28">Order</Th>
              <Th className="text-right">Amount</Th>
              <Th className="hidden text-right @xl:table-cell">Refunded</Th>
              <Th className="w-36">Status</Th>
              <Th className="hidden @2xl:table-cell">Reason</Th>
              <Th className="hidden @3xl:table-cell">Created</Th>
            </>
          }
        >
          {payments.map((payment) => (
            <tr key={payment.id}>
              <Td>
                <Link
                  to="/orders/$orderId"
                  params={{ orderId: payment.orderId }}
                  className={cn(link, 'font-medium font-mono')}
                >
                  {payment.orderNumber}
                </Link>
              </Td>
              <Td className="text-right">
                <Money cents={payment.amountCents} />
              </Td>
              <Td className="hidden text-right text-muted-foreground @xl:table-cell">
                {payment.refundedCents > 0 ? <Money cents={payment.refundedCents} /> : 'None'}
              </Td>
              <Td>
                <PaymentStatusBadge status={payment.status} />
              </Td>
              <Td className="hidden truncate @2xl:table-cell">
                {payment.failureReason ? (
                  <span className="text-status-fail" title={payment.failureReason}>
                    {payment.failureReason}
                  </span>
                ) : payment.releaseReason ? (
                  <span className="text-muted-foreground" title={payment.releaseReason}>
                    Released: {payment.releaseReason}
                  </span>
                ) : (
                  <span className="text-muted-foreground">None</span>
                )}
              </Td>
              <Td className="hidden text-muted-foreground @3xl:table-cell">
                {formatDateTime(payment.createdAt)}
              </Td>
            </tr>
          ))}
        </DataTable>
      )}
    </>
  );
}
