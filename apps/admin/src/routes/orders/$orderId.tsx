import { useMutation, useQuery } from '@apollo/client/react';
import { createFileRoute, Link } from '@tanstack/react-router';
import {
  BlockSkeleton,
  buttonDanger,
  buttonOutline,
  buttonPrimary,
  buttonSmall,
  ConfirmDialog,
  cn,
  DataTable,
  DeliveryStatusBadge,
  DetailList,
  EmptyState,
  ErrorNotice,
  errorMessage,
  FormDialog,
  formatDateTime,
  HistoryTimeline,
  LineStatusBadge,
  Money,
  OrderProgress,
  OrderStatusBadge,
  orderPollInterval,
  PageHeader,
  Panel,
  PaymentStatusBadge,
  ProductImage,
  Spinner,
  Td,
  TextAreaField,
  Th,
  usePolling,
} from '@webshop/ui';
import { ArrowLeft, Ban, Check, PackageCheck, PackageX, SearchX, Undo2 } from 'lucide-react';
import { useState } from 'react';
import {
  AcceptOrderDocument,
  AdminOrderDocument,
  type AdminOrderFragment,
  CancelOrderDocument,
  MarkDeliveredDocument,
  MarkLineOutOfStockDocument,
  RefundLineDocument,
  RefundOrderDocument,
} from '@/gql-types/graphql';

/** Ends a message from the backend with a full stop, so another sentence can follow. */
const sentence = (text: string) => (/[.!?]$/.test(text) ? text : `${text}.`);

export const Route = createFileRoute('/orders/$orderId')({
  head: () => ({ meta: [{ title: 'Order · Norrstig admin' }] }),
  component: OrderPage,
});

function OrderPage() {
  const { orderId } = Route.useParams();
  const query = useQuery(AdminOrderDocument, {
    variables: { id: orderId },
    fetchPolicy: 'cache-and-network',
  });
  const order = query.data?.order;
  // The backend moves the order along over events after each action; ask again until it settles.
  usePolling(query, orderPollInterval(order));

  return (
    <>
      <Link
        to="/orders"
        className="inline-flex w-fit items-center gap-1.5 text-muted-foreground text-sm hover:text-foreground"
      >
        <ArrowLeft aria-hidden />
        Orders
      </Link>
      {query.error && (
        <ErrorNotice title="Could not load the order">{query.error.message}</ErrorNotice>
      )}
      {query.loading && !query.data ? (
        <BlockSkeleton label="Loading the order" lines={6} />
      ) : !order ? (
        query.data && <EmptyState icon={SearchX} title="Order not found" />
      ) : (
        <OrderDetail order={order} />
      )}
    </>
  );
}

function OrderDetail({ order }: { order: AdminOrderFragment }) {
  const [actionError, setActionError] = useState<string>();
  const [acceptOrder, accepting] = useMutation(AcceptOrderDocument);
  const [cancelOrder] = useMutation(CancelOrderDocument);
  const [refundOrder] = useMutation(RefundOrderDocument);
  const actions = order.allowedActions;

  const accept = async () => {
    setActionError(undefined);
    try {
      await acceptOrder({ variables: { id: order.id } });
    } catch (error) {
      setActionError(errorMessage(error));
    }
  };

  return (
    <>
      <PageHeader
        title={order.number}
        mono
        titleTestId="order-number"
        badge={<OrderStatusBadge status={order.status} data-testid="order-status" />}
        meta={[
          { label: 'Customer', value: order.customer.name },
          { label: 'Placed', value: formatDateTime(order.createdAt) },
          { label: 'Updated', value: formatDateTime(order.updatedAt) },
        ]}
        actions={
          <>
            {actions.includes('ACCEPT') && (
              <button
                type="button"
                className={buttonPrimary}
                disabled={accepting.loading}
                onClick={accept}
              >
                {accepting.loading ? <Spinner /> : <Check aria-hidden />}
                Accept
              </button>
            )}
            {actions.includes('REFUND') && (
              <ConfirmDialog
                trigger={{
                  label: (
                    <>
                      <Undo2 aria-hidden />
                      Refund order
                    </>
                  ),
                  className: buttonOutline,
                }}
                title={`Refund ${order.number}?`}
                description="Every active line is paid back to the customer. Payments confirms the refund in a few seconds."
                confirmLabel="Refund order"
                danger
                onConfirm={() => refundOrder({ variables: { id: order.id } })}
              />
            )}
            {actions.includes('CANCEL') && (
              <FormDialog
                trigger={{
                  label: (
                    <>
                      <Ban aria-hidden />
                      Cancel order
                    </>
                  ),
                  className: buttonDanger,
                }}
                title={`Cancel ${order.number}?`}
                description="The order stops here. If it is paid, the customer gets the money back."
                submitLabel="Cancel order"
                danger
                onSubmit={async (values) => {
                  const reason = String(values.get('reason') ?? '').trim();
                  await cancelOrder({ variables: { id: order.id, reason: reason || null } });
                }}
              >
                <TextAreaField
                  label="Reason (optional)"
                  name="reason"
                  hint="Shown in the order's history."
                />
              </FormDialog>
            )}
          </>
        }
      />
      {actionError && <ErrorNotice title="That did not work">{actionError}</ErrorNotice>}
      {order.status === 'PAYMENT_FAILED' && (
        <ErrorNotice title="The payment failed">
          {sentence(order.failureReason ?? 'Payments gave no reason')} Accept the order to try
          again, or cancel it.
        </ErrorNotice>
      )}
      {order.status === 'DELIVERY_FAILED' && (
        <ErrorNotice title="The parcel could not be booked">
          {sentence(order.failureReason ?? 'Deliveries gave no reason')}{' '}
          {order.payment?.status === 'RELEASED'
            ? 'The reserved money was released.'
            : 'Payments is releasing the reserved money.'}{' '}
          Fix the cause and accept the order again, or cancel it.
        </ErrorNotice>
      )}
      <OrderProgress
        status={order.status}
        historyTypes={order.history.map((entry) => entry.type)}
        paymentCaptured={order.paymentCaptured}
      />
      <LinesTable order={order} />
      <div className="grid items-start gap-6 md:grid-cols-2 xl:grid-cols-3">
        <Panel title="Customer">
          <DetailList
            items={[
              { label: 'Name', value: order.customer.name },
              { label: 'Email', value: order.customer.email },
              {
                label: 'Ships to',
                value: (
                  <address className="not-italic">
                    {order.shippingAddress.name}
                    <br />
                    {order.shippingAddress.street}
                    <br />
                    {order.shippingAddress.postalCode} {order.shippingAddress.city}
                    <br />
                    {order.shippingAddress.country}
                  </address>
                ),
              },
            ]}
          />
        </Panel>
        <PaymentPanel order={order} />
        <DeliveryPanel order={order} />
      </div>
      <Panel title="History">
        <HistoryTimeline entries={order.history} />
      </Panel>
    </>
  );
}

function LinesTable({ order }: { order: AdminOrderFragment }) {
  const [markOutOfStock] = useMutation(MarkLineOutOfStockDocument);
  const [refundLine] = useMutation(RefundLineDocument);
  return (
    <section aria-labelledby="lines-heading" className="flex flex-col gap-3">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 id="lines-heading" className="font-semibold text-[15px] tracking-tight">
          Lines
        </h2>
        <p className="text-muted-foreground text-sm">
          Total <Money cents={order.totalCents} className="font-medium text-foreground" />
          {order.refundedCents > 0 && (
            <>
              {' '}
              · Refunded{' '}
              <Money cents={order.refundedCents} className="font-medium text-foreground" />
            </>
          )}
        </p>
      </div>
      <DataTable
        caption="Order lines"
        head={
          <>
            <Th>Item</Th>
            <Th className="w-14">Qty</Th>
            <Th className="hidden w-28 @3xl:table-cell">Price</Th>
            <Th className="w-28 text-right">Total</Th>
            <Th className="hidden w-36 @2xl:table-cell">Status</Th>
            <Th className="hidden w-44 @4xl:table-cell">Stock</Th>
            <Th className="w-48">
              <span className="sr-only">Actions</span>
            </Th>
          </>
        }
      >
        {order.lines.map((line) => (
          <tr key={line.id}>
            <Td>
              <div className="flex min-w-0 items-center gap-3">
                <ProductImage
                  src={line.item.imageUrl}
                  name={line.name}
                  className="hidden size-11 shrink-0 rounded-md @xl:block"
                />
                <div className="flex min-w-0 flex-col">
                  <span className="truncate font-medium">{line.name}</span>
                  <span className="font-mono text-muted-foreground text-xs">{line.sku}</span>
                  <span className="mt-1.5 @2xl:hidden">
                    <LineStatusBadge status={line.status} />
                  </span>
                </div>
              </div>
            </Td>
            <Td>{line.quantity}</Td>
            <Td className="hidden @3xl:table-cell">
              <Money cents={line.unitPriceCents} />
            </Td>
            <Td className="text-right">
              <Money cents={line.totalCents} />
            </Td>
            <Td className="hidden @2xl:table-cell">
              <LineStatusBadge status={line.status} />
            </Td>
            <Td className="hidden text-muted-foreground @4xl:table-cell">
              <span className="text-foreground">{line.item.available}</span> available
              <span className="block text-xs">
                {line.item.stock} on the shelf, {line.item.reserved} reserved
              </span>
            </Td>
            <Td>
              <div className="flex flex-wrap justify-end gap-2">
                {line.allowedActions.includes('MARK_OUT_OF_STOCK') && (
                  <ConfirmDialog
                    trigger={{
                      label: (
                        <>
                          <PackageX aria-hidden />
                          Mark out of stock
                        </>
                      ),
                      ariaLabel: `Mark ${line.name} out of stock`,
                      className: cn(buttonOutline, buttonSmall),
                    }}
                    title={`Mark ${line.name} out of stock?`}
                    description="The line comes off the order and the item's stock is set to 0. A paid line is refunded."
                    confirmLabel="Mark out of stock"
                    danger
                    onConfirm={() => markOutOfStock({ variables: { lineId: line.id } })}
                  />
                )}
                {line.allowedActions.includes('REFUND') && (
                  <ConfirmDialog
                    trigger={{
                      label: (
                        <>
                          <Undo2 aria-hidden />
                          Refund line
                        </>
                      ),
                      ariaLabel: `Refund ${line.name}`,
                      className: cn(buttonOutline, buttonSmall),
                    }}
                    title={`Refund ${line.name}?`}
                    description={
                      <>
                        <Money cents={line.totalCents} /> goes back to the customer. Payments
                        confirms the refund in a few seconds.
                      </>
                    }
                    confirmLabel="Refund line"
                    danger
                    onConfirm={() => refundLine({ variables: { lineId: line.id } })}
                  />
                )}
              </div>
            </Td>
          </tr>
        ))}
      </DataTable>
    </section>
  );
}

function PaymentPanel({ order }: { order: AdminOrderFragment }) {
  const payment = order.payment;
  return (
    <Panel title="Payment" aside={payment && <PaymentStatusBadge status={payment.status} />}>
      {!payment ? (
        <p className="p-4 text-muted-foreground text-sm">
          No payment yet. Payments reserves the money when the order is accepted.
        </p>
      ) : (
        <>
          <DetailList
            items={[
              { label: 'Amount', value: <Money cents={payment.amountCents} /> },
              { label: 'Refunded', value: <Money cents={payment.refundedCents} /> },
              { label: 'Created', value: formatDateTime(payment.createdAt) },
              {
                label: 'Reserved',
                value: payment.authorizedAt ? formatDateTime(payment.authorizedAt) : 'Not yet',
              },
              {
                label: 'Completed',
                value: payment.completedAt
                  ? formatDateTime(payment.completedAt)
                  : payment.status === 'AUTHORIZED'
                    ? 'Captured once the parcel is booked'
                    : 'No',
              },
              ...(payment.releasedAt
                ? [{ label: 'Released', value: formatDateTime(payment.releasedAt) }]
                : []),
              ...(payment.releaseReason
                ? [{ label: 'Release reason', value: payment.releaseReason }]
                : []),
              ...(payment.failureReason
                ? [
                    {
                      label: 'Failure',
                      value: <span className="text-status-fail">{payment.failureReason}</span>,
                    },
                  ]
                : []),
            ]}
          />
          {payment.refunds.length > 0 && (
            <div className="border-t px-4 py-3">
              <h3 className="mb-2 font-medium text-muted-foreground text-xs">Refunds</h3>
              <ul className="flex flex-col gap-1.5 text-sm">
                {payment.refunds.map((refund) => (
                  <li key={refund.id} className="flex justify-between gap-3">
                    <span className="text-muted-foreground">
                      {formatDateTime(refund.createdAt)}
                      {' · '}
                      {refund.lineIds
                        .map((id) => order.lines.find((line) => line.id === id)?.name ?? 'Line')
                        .join(', ')}
                    </span>
                    <Money cents={refund.amountCents} />
                  </li>
                ))}
              </ul>
            </div>
          )}
        </>
      )}
    </Panel>
  );
}

function DeliveryPanel({ order }: { order: AdminOrderFragment }) {
  const delivery = order.delivery;
  const [markDelivered, { loading }] = useMutation(MarkDeliveredDocument);
  const [error, setError] = useState<string>();
  return (
    <Panel title="Delivery" aside={delivery && <DeliveryStatusBadge status={delivery.status} />}>
      {!delivery ? (
        <p className="p-4 text-muted-foreground text-sm">
          Not shipped yet. Deliveries books a parcel once the payment is reserved.
        </p>
      ) : (
        <>
          <DetailList
            items={[
              {
                label: 'Tracking number',
                mono: true,
                value: delivery.trackingNumber ? (
                  <span data-testid="tracking-number">{delivery.trackingNumber}</span>
                ) : (
                  <span className="font-sans text-muted-foreground">None</span>
                ),
              },
              { label: 'Carrier', value: delivery.carrier },
              {
                label: delivery.status === 'FAILED' ? 'Tried' : 'Shipped',
                value: formatDateTime(delivery.createdAt),
              },
              ...(delivery.failureReason
                ? [
                    {
                      label: 'Failure',
                      value: <span className="text-status-fail">{delivery.failureReason}</span>,
                    },
                  ]
                : []),
              ...(delivery.deliveredAt
                ? [{ label: 'Delivered', value: formatDateTime(delivery.deliveredAt) }]
                : []),
            ]}
          />
          {delivery.status === 'SHIPPED' && (
            <div className="flex flex-col gap-3 border-t p-4">
              {error && <ErrorNotice title="Could not mark it delivered">{error}</ErrorNotice>}
              <button
                type="button"
                disabled={loading}
                className={cn(buttonOutline, 'w-full')}
                onClick={async () => {
                  setError(undefined);
                  try {
                    await markDelivered({ variables: { id: delivery.id } });
                  } catch (caught) {
                    setError(errorMessage(caught));
                  }
                }}
              >
                {loading ? <Spinner /> : <PackageCheck aria-hidden />}
                Mark delivered
              </button>
            </div>
          )}
        </>
      )}
    </Panel>
  );
}
