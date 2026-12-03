import { useMutation, useQuery } from '@apollo/client/react';
import { createFileRoute, Link } from '@tanstack/react-router';
import {
  buttonOutline,
  buttonSmall,
  cn,
  DataTable,
  DeliveryStatusBadge,
  EmptyState,
  ErrorNotice,
  errorMessage,
  formatDateTime,
  link,
  PageHeader,
  Spinner,
  TableSkeleton,
  Td,
  Th,
} from '@webshop/ui';
import { PackageCheck, Truck } from 'lucide-react';
import { useState } from 'react';
import {
  DeliveriesDocument,
  type DeliveriesQuery,
  MarkDeliveredDocument,
} from '@/gql-types/graphql';

export const Route = createFileRoute('/deliveries')({
  head: () => ({ meta: [{ title: 'Deliveries · Norrstig admin' }] }),
  component: DeliveriesPage,
});

type Delivery = DeliveriesQuery['deliveries'][number];

function DeliveriesPage() {
  const { data, loading, error } = useQuery(DeliveriesDocument, {
    fetchPolicy: 'cache-and-network',
  });
  const deliveries = data?.deliveries;
  const [actionError, setActionError] = useState<string>();

  return (
    <>
      <PageHeader
        title="Deliveries"
        description="Newest first. Mark a parcel delivered when it reaches the customer."
        count={deliveries ? { value: deliveries.length, label: 'deliveries' } : undefined}
      />
      {error && <ErrorNotice title="Could not load the deliveries">{error.message}</ErrorNotice>}
      {actionError && <ErrorNotice title="Could not mark it delivered">{actionError}</ErrorNotice>}
      {!deliveries ? (
        loading && <TableSkeleton label="Loading the deliveries" columns={6} />
      ) : (
        <DataTable
          caption="Deliveries"
          empty={
            deliveries.length === 0 && (
              <EmptyState bare icon={Truck} title="No deliveries yet">
                A parcel is booked when an order's payment is reserved.
              </EmptyState>
            )
          }
          head={
            <>
              <Th className="w-28">Order</Th>
              <Th className="hidden @xl:table-cell">Tracking number</Th>
              <Th className="hidden @3xl:table-cell">Carrier</Th>
              <Th className="w-32">Status</Th>
              <Th className="hidden @2xl:table-cell">Address</Th>
              <Th className="hidden @4xl:table-cell">Created</Th>
              <Th className="w-40">
                <span className="sr-only">Actions</span>
              </Th>
            </>
          }
        >
          {deliveries.map((delivery) => (
            <tr key={delivery.id}>
              <Td>
                <Link
                  to="/orders/$orderId"
                  params={{ orderId: delivery.orderId }}
                  className={cn(link, 'font-medium font-mono')}
                >
                  {delivery.orderNumber}
                </Link>
              </Td>
              <Td className="hidden truncate font-mono text-[13px] @xl:table-cell">
                {delivery.trackingNumber ?? (
                  <span className="font-sans text-muted-foreground">None</span>
                )}
              </Td>
              <Td className="hidden truncate @3xl:table-cell">{delivery.carrier}</Td>
              <Td>
                <DeliveryStatusBadge status={delivery.status} />
              </Td>
              <Td className="hidden truncate text-muted-foreground @2xl:table-cell">
                {delivery.failureReason ? (
                  <span className="text-status-fail" title={delivery.failureReason}>
                    {delivery.failureReason}
                  </span>
                ) : (
                  `${delivery.address.name}, ${delivery.address.street}, ${delivery.address.postalCode} ${delivery.address.city}, ${delivery.address.country}`
                )}
              </Td>
              <Td className="hidden text-muted-foreground @4xl:table-cell">
                {formatDateTime(delivery.createdAt)}
              </Td>
              <Td>
                <div className="flex justify-end">
                  {delivery.status === 'SHIPPED' && (
                    <MarkDeliveredButton delivery={delivery} onError={setActionError} />
                  )}
                </div>
              </Td>
            </tr>
          ))}
        </DataTable>
      )}
    </>
  );
}

function MarkDeliveredButton({
  delivery,
  onError,
}: {
  delivery: Delivery;
  onError: (message: string | undefined) => void;
}) {
  const [markDelivered, { loading }] = useMutation(MarkDeliveredDocument);
  return (
    <button
      type="button"
      disabled={loading}
      aria-label={`Mark ${delivery.orderNumber} delivered`}
      className={cn(buttonOutline, buttonSmall)}
      onClick={async () => {
        onError(undefined);
        try {
          await markDelivered({ variables: { id: delivery.id } });
        } catch (error) {
          onError(`${delivery.orderNumber}: ${errorMessage(error)}`);
        }
      }}
    >
      {loading ? <Spinner className="size-3.5" /> : <PackageCheck aria-hidden />}
      Mark delivered
    </button>
  );
}
