// Statuses from the schema, how they read, and when a page should keep asking for news. The
// unions mirror the enums in schema/schema.graphql; the apps pass their generated types in, so a
// new value in the schema shows up as a type error here.

export type OrderStatus =
  | 'PLACED'
  | 'ACCEPTED'
  | 'PAYMENT_RESERVED'
  | 'SHIPPED'
  | 'DELIVERED'
  | 'PAYMENT_FAILED'
  | 'DELIVERY_FAILED'
  | 'CANCELLED'
  | 'REFUNDED';
export type OrderLineStatus = 'ACTIVE' | 'OUT_OF_STOCK' | 'REFUND_PENDING' | 'REFUNDED';
export type PaymentStatus = 'PENDING' | 'AUTHORIZED' | 'COMPLETED' | 'FAILED' | 'RELEASED';
export type DeliveryStatus = 'SHIPPED' | 'DELIVERED' | 'CANCELLED' | 'FAILED';

/**
 * How a status reads at a glance. Always shown with its label and an icon: pass green, ok (on its
 * way) blue, fail red, busy (waiting or in progress) amber, neutral grey.
 */
export type StatusTone = 'pass' | 'ok' | 'fail' | 'busy' | 'neutral';

export const ORDER_STATUSES: readonly OrderStatus[] = [
  'PLACED',
  'ACCEPTED',
  'PAYMENT_RESERVED',
  'SHIPPED',
  'DELIVERED',
  'PAYMENT_FAILED',
  'DELIVERY_FAILED',
  'CANCELLED',
  'REFUNDED',
];

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  PLACED: 'Placed',
  ACCEPTED: 'Accepted',
  PAYMENT_RESERVED: 'Payment reserved',
  SHIPPED: 'Shipped',
  DELIVERED: 'Delivered',
  PAYMENT_FAILED: 'Payment failed',
  DELIVERY_FAILED: 'Delivery failed',
  CANCELLED: 'Cancelled',
  REFUNDED: 'Refunded',
};

export const ORDER_STATUS_TONES: Record<OrderStatus, StatusTone> = {
  PLACED: 'busy',
  ACCEPTED: 'busy',
  PAYMENT_RESERVED: 'busy',
  SHIPPED: 'ok',
  DELIVERED: 'pass',
  PAYMENT_FAILED: 'fail',
  DELIVERY_FAILED: 'fail',
  CANCELLED: 'neutral',
  REFUNDED: 'neutral',
};

export const LINE_STATUS_LABELS: Record<OrderLineStatus, string> = {
  ACTIVE: 'Active',
  OUT_OF_STOCK: 'Out of stock',
  REFUND_PENDING: 'Refund pending',
  REFUNDED: 'Refunded',
};

export const LINE_STATUS_TONES: Record<OrderLineStatus, StatusTone> = {
  ACTIVE: 'pass',
  OUT_OF_STOCK: 'fail',
  REFUND_PENDING: 'busy',
  REFUNDED: 'neutral',
};

export const PAYMENT_STATUS_LABELS: Record<PaymentStatus, string> = {
  PENDING: 'Pending',
  AUTHORIZED: 'Reserved',
  COMPLETED: 'Completed',
  FAILED: 'Failed',
  RELEASED: 'Released',
};

export const PAYMENT_STATUS_TONES: Record<PaymentStatus, StatusTone> = {
  PENDING: 'busy',
  AUTHORIZED: 'ok',
  COMPLETED: 'pass',
  FAILED: 'fail',
  RELEASED: 'neutral',
};

export const DELIVERY_STATUS_LABELS: Record<DeliveryStatus, string> = {
  SHIPPED: 'Shipped',
  DELIVERED: 'Delivered',
  CANCELLED: 'Cancelled',
  FAILED: 'Failed',
};

export const DELIVERY_STATUS_TONES: Record<DeliveryStatus, StatusTone> = {
  SHIPPED: 'ok',
  DELIVERED: 'pass',
  CANCELLED: 'neutral',
  FAILED: 'fail',
};

export const isOrderStatus = (value: unknown): value is OrderStatus =>
  typeof value === 'string' && (ORDER_STATUSES as readonly string[]).includes(value);

/** How often a page asks again while an order is still changing. */
export const POLL_INTERVAL_MS = 2000;

/**
 * Statuses where nothing more happens on its own. PAYMENT_FAILED and DELIVERY_FAILED wait for the
 * admin, so they count as settled too; the admin's next action returns the new state. PLACED and
 * SHIPPED also wait for the admin, but polling them keeps the shop's order page current.
 */
const SETTLED: readonly OrderStatus[] = [
  'DELIVERED',
  'CANCELLED',
  'REFUNDED',
  'PAYMENT_FAILED',
  'DELIVERY_FAILED',
];

/** Payment states where money is still on its way: charged, captured or released next. */
const PAYMENT_MOVING: readonly PaymentStatus[] = ['PENDING', 'AUTHORIZED'];

type OrderLike = {
  status: OrderStatus;
  lines?: readonly { status: OrderLineStatus }[];
  /** False until payments captures the reserved money, after the parcel is booked. */
  paymentCaptured?: boolean;
  payment?: { status: PaymentStatus } | null;
};

/**
 * Whether the order can still change without anyone acting on this page: the backend moves it
 * along over events a few seconds after a mutation. A shipped or delivered order waits for the
 * capture, a refund is pending until payments confirms it, and a reserved payment is captured or
 * released after the order settles.
 */
export const isOrderInFlux = (order: OrderLike) =>
  !SETTLED.includes(order.status) ||
  (order.status === 'DELIVERED' && order.paymentCaptured === false) ||
  (order.lines ?? []).some((line) => line.status === 'REFUND_PENDING') ||
  (!!order.payment && PAYMENT_MOVING.includes(order.payment.status));

/** The poll interval for an order page: POLL_INTERVAL_MS while in flux, else 0 (off). */
export const orderPollInterval = (order: OrderLike | null | undefined) =>
  order && isOrderInFlux(order) ? POLL_INTERVAL_MS : 0;

/** For a list: keep polling while any order in it is in flux. */
export const ordersPollInterval = (orders: readonly OrderLike[] | null | undefined) =>
  orders?.some(isOrderInFlux) ? POLL_INTERVAL_MS : 0;

export type StepKey = 'PLACED' | 'ACCEPTED' | 'PAYMENT_RESERVED' | 'SHIPPED' | 'DELIVERED';
export type StepState = 'done' | 'current' | 'failed' | 'upcoming' | 'skipped';
export type OrderStep = { key: StepKey; label: string; state: StepState };

/** The steps, with the history entry types that show an order reached each one. */
const STEPS: { key: StepKey; label: string; events: string[] }[] = [
  { key: 'PLACED', label: 'Placed', events: ['OrderPlaced'] },
  { key: 'ACCEPTED', label: 'Accepted', events: ['OrderAccepted'] },
  {
    key: 'PAYMENT_RESERVED',
    label: 'Payment reserved',
    events: ['PaymentAuthorized', 'PaymentReserved'],
  },
  { key: 'SHIPPED', label: 'Shipped', events: ['DeliveryCreated'] },
  { key: 'DELIVERED', label: 'Delivered', events: ['DeliveryDelivered'] },
];

/** The step each status has reached, and for a failure the step that failed. */
const STATUS_STEP: Partial<Record<OrderStatus, number>> = {
  PLACED: 0,
  ACCEPTED: 1,
  PAYMENT_RESERVED: 2,
  SHIPPED: 3,
  DELIVERED: 4,
};
const FAILED_STEP: Partial<Record<OrderStatus, number>> = {
  PAYMENT_FAILED: 2,
  DELIVERY_FAILED: 3,
};

/**
 * The step indicator of an order: Placed, Accepted, Payment reserved, Shipped, Delivered. Steps
 * the order reached are done; the next one is current while the order moves. A failed payment or
 * delivery marks its step as failed. A cancelled or refunded order keeps the steps it reached,
 * found in its history, and skips the rest.
 */
export const orderSteps = (status: OrderStatus, historyTypes: readonly string[]): OrderStep[] => {
  const failed = FAILED_STEP[status];
  let reached = STATUS_STEP[status] ?? 0;
  if (failed !== undefined) reached = failed - 1;
  else {
    for (const [index, step] of STEPS.entries()) {
      if (step.events.some((event) => historyTypes.includes(event))) {
        reached = Math.max(reached, index);
      }
    }
  }
  const stopped = status === 'CANCELLED' || status === 'REFUNDED';

  return STEPS.map(({ key, label }, index): OrderStep => {
    let state: StepState;
    if (index <= reached) state = 'done';
    else if (failed !== undefined) state = index === failed ? 'failed' : 'upcoming';
    else if (stopped) state = 'skipped';
    else state = index === reached + 1 ? 'current' : 'upcoming';
    return { key, label, state };
  });
};
