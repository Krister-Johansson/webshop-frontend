import {
  isOrderInFlux,
  isOrderStatus,
  ORDER_STATUSES,
  type OrderLineStatus,
  type OrderStatus,
  orderPollInterval,
  orderSteps,
  ordersPollInterval,
  POLL_INTERVAL_MS,
} from './status';

const order = (status: OrderStatus, lines: OrderLineStatus[] = ['ACTIVE']) => ({
  status,
  lines: lines.map((line) => ({ status: line })),
});

describe('isOrderInFlux', () => {
  it.each<OrderStatus>(['PLACED', 'ACCEPTED', 'PAYMENT_RESERVED', 'SHIPPED'])(
    'is in flux when %s',
    (status) => {
      expect(isOrderInFlux(order(status))).toBe(true);
    },
  );

  it.each<OrderStatus>(['DELIVERED', 'CANCELLED', 'REFUNDED', 'PAYMENT_FAILED', 'DELIVERY_FAILED'])(
    'is settled when %s',
    (status) => {
      expect(isOrderInFlux(order(status, ['ACTIVE', 'REFUNDED']))).toBe(false);
    },
  );

  it('waits for the capture of a delivered order', () => {
    expect(isOrderInFlux({ ...order('DELIVERED'), paymentCaptured: false })).toBe(true);
    expect(isOrderInFlux({ ...order('DELIVERED'), paymentCaptured: true })).toBe(false);
  });

  it('waits while reserved money is captured or released', () => {
    expect(isOrderInFlux({ ...order('DELIVERY_FAILED'), payment: { status: 'AUTHORIZED' } })).toBe(
      true,
    );
    expect(isOrderInFlux({ ...order('DELIVERY_FAILED'), payment: { status: 'RELEASED' } })).toBe(
      false,
    );
  });

  it('is in flux while a refund is pending, whatever the status', () => {
    expect(isOrderInFlux(order('CANCELLED', ['REFUND_PENDING']))).toBe(true);
    expect(isOrderInFlux(order('DELIVERED', ['ACTIVE', 'REFUND_PENDING']))).toBe(true);
  });
});

describe('poll intervals', () => {
  it('polls an order in flux and stops when it settles', () => {
    expect(orderPollInterval(order('ACCEPTED'))).toBe(POLL_INTERVAL_MS);
    expect(orderPollInterval(order('DELIVERED'))).toBe(0);
    expect(orderPollInterval(undefined)).toBe(0);
  });

  it('polls a list while any order in it is in flux', () => {
    expect(ordersPollInterval([order('DELIVERED'), order('PAYMENT_RESERVED')])).toBe(
      POLL_INTERVAL_MS,
    );
    expect(ordersPollInterval([order('DELIVERED'), order('CANCELLED')])).toBe(0);
    expect(ordersPollInterval([])).toBe(0);
  });
});

describe('isOrderStatus', () => {
  it('accepts the schema values only', () => {
    for (const status of ORDER_STATUSES) expect(isOrderStatus(status)).toBe(true);
    expect(isOrderStatus('placed')).toBe(false);
    expect(isOrderStatus(undefined)).toBe(false);
  });
});

describe('orderSteps', () => {
  const states = (status: OrderStatus, history: string[] = []) =>
    orderSteps(status, history).map((step) => step.state);

  it('marks the next step as current while the order moves', () => {
    expect(states('PLACED')).toEqual(['done', 'current', 'upcoming', 'upcoming', 'upcoming']);
    expect(states('PAYMENT_RESERVED')).toEqual(['done', 'done', 'done', 'current', 'upcoming']);
  });

  it('is all done when delivered', () => {
    expect(states('DELIVERED')).toEqual(['done', 'done', 'done', 'done', 'done']);
  });

  it('marks Payment reserved as failed when the payment failed', () => {
    expect(states('PAYMENT_FAILED', ['OrderPlaced', 'OrderAccepted', 'PaymentFailed'])).toEqual([
      'done',
      'done',
      'failed',
      'upcoming',
      'upcoming',
    ]);
  });

  it('marks Shipped as failed when the parcel could not be booked', () => {
    expect(states('DELIVERY_FAILED')).toEqual(['done', 'done', 'done', 'failed', 'upcoming']);
  });

  it('keeps the reached steps of a cancelled or refunded order and skips the rest', () => {
    expect(states('CANCELLED', ['OrderPlaced'])).toEqual([
      'done',
      'skipped',
      'skipped',
      'skipped',
      'skipped',
    ]);
    expect(
      states('REFUNDED', ['OrderPlaced', 'OrderAccepted', 'PaymentAuthorized', 'RefundCompleted']),
    ).toEqual(['done', 'done', 'done', 'skipped', 'skipped']);
  });

  it('labels the steps in order', () => {
    expect(orderSteps('PLACED', []).map((step) => step.label)).toEqual([
      'Placed',
      'Accepted',
      'Payment reserved',
      'Shipped',
      'Delivered',
    ]);
  });
});
