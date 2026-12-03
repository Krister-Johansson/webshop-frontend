import { useQuery } from '@apollo/client/react';
import { createFileRoute, Link } from '@tanstack/react-router';
import {
  BlockSkeleton,
  BRAND_NAME,
  DataTable,
  DetailList,
  EmptyState,
  ErrorNotice,
  formatDateTime,
  HistoryTimeline,
  LineStatusBadge,
  Money,
  OrderProgress,
  OrderStatusBadge,
  orderPollInterval,
  PageHeader,
  Panel,
  ProductImage,
  Td,
  Th,
  usePolling,
} from '@webshop/ui';
import { ArrowLeft, SearchX } from 'lucide-react';
import { OrderNotice } from '@/components/OrderNotice';
import { ShopOrderDocument } from '@/gql-types/graphql';

export const Route = createFileRoute('/orders/$orderId')({
  head: () => ({ meta: [{ title: `Order · ${BRAND_NAME}` }] }),
  component: OrderPage,
});

function OrderPage() {
  const { orderId } = Route.useParams();
  const query = useQuery(ShopOrderDocument, {
    variables: { id: orderId },
    fetchPolicy: 'cache-and-network',
  });
  const order = query.data?.order;
  usePolling(query, orderPollInterval(order));

  return (
    <>
      <Link
        to="/orders"
        className="inline-flex w-fit items-center gap-1.5 text-muted-foreground text-sm hover:text-foreground"
      >
        <ArrowLeft aria-hidden />
        My orders
      </Link>
      {query.error && (
        <ErrorNotice title="Could not load the order">{query.error.message}</ErrorNotice>
      )}
      {query.loading && !query.data ? (
        <BlockSkeleton label="Loading the order" lines={5} />
      ) : !order ? (
        query.data && (
          <EmptyState icon={SearchX} title="Order not found">
            There is no order with this link.
          </EmptyState>
        )
      ) : (
        <>
          <PageHeader
            title={order.number}
            mono
            titleTestId="order-number"
            badge={<OrderStatusBadge status={order.status} data-testid="order-status" />}
            meta={[
              { label: 'Placed', value: formatDateTime(order.createdAt) },
              { label: 'Updated', value: formatDateTime(order.updatedAt) },
            ]}
          />
          <OrderNotice order={order} />
          <OrderProgress
            status={order.status}
            historyTypes={order.history.map((entry) => entry.type)}
            paymentCaptured={order.paymentCaptured}
          />
          <div className="grid items-start gap-6 lg:grid-cols-[1fr_22rem]">
            <div className="flex min-w-0 flex-col gap-6">
              <DataTable
                caption="Order lines"
                head={
                  <>
                    <Th className="w-[44%]">Item</Th>
                    <Th className="hidden @lg:table-cell">Price</Th>
                    <Th className="w-16">Qty</Th>
                    <Th>Status</Th>
                    <Th className="text-right">Total</Th>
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
                          className="size-12 shrink-0 rounded-md"
                        />
                        <div className="flex min-w-0 flex-col">
                          <Link
                            to="/items/$itemId"
                            params={{ itemId: line.itemId }}
                            className="truncate font-medium underline-offset-4 hover:underline"
                          >
                            {line.name}
                          </Link>
                          <span className="font-mono text-muted-foreground text-xs">
                            {line.sku}
                          </span>
                        </div>
                      </div>
                    </Td>
                    <Td className="hidden @lg:table-cell">
                      <Money cents={line.unitPriceCents} />
                    </Td>
                    <Td>{line.quantity}</Td>
                    <Td>
                      <LineStatusBadge status={line.status} />
                    </Td>
                    <Td className="text-right">
                      <Money cents={line.totalCents} />
                    </Td>
                  </tr>
                ))}
              </DataTable>
              <Panel title="History">
                <HistoryTimeline entries={order.history} />
              </Panel>
            </div>
            <div className="flex min-w-0 flex-col gap-6">
              <Panel title="Totals">
                <DetailList
                  items={[
                    { label: 'Total', value: <Money cents={order.totalCents} /> },
                    {
                      label: 'Refunded',
                      value: <Money cents={order.refundedCents} />,
                    },
                  ]}
                />
              </Panel>
              <Panel title="Delivery">
                <DetailList
                  items={[
                    {
                      label: 'Tracking number',
                      mono: true,
                      value: order.trackingNumber ? (
                        <span data-testid="tracking-number">{order.trackingNumber}</span>
                      ) : (
                        <span className="font-sans text-muted-foreground">Not shipped yet</span>
                      ),
                    },
                    { label: 'Carrier', value: order.carrier ?? 'Not shipped yet' },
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
            </div>
          </div>
        </>
      )}
    </>
  );
}
