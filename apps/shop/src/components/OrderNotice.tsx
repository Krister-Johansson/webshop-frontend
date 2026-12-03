import { formatMoney } from '@webshop/ui';
import { Ban, CircleX, type LucideIcon, PackageX, Undo2 } from 'lucide-react';
import type { ReactNode } from 'react';
import type { OrderStatus, PaymentStatus } from '@/gql-types/graphql';

type NoticeOrder = {
  status: OrderStatus;
  failureReason?: string | null;
  refundedCents: number;
  payment?: { status: PaymentStatus } | null;
  history: readonly { type: string; note: string }[];
};

function Notice({
  icon: Icon,
  title,
  problem = false,
  children,
}: {
  icon: LucideIcon;
  title: string;
  problem?: boolean;
  children?: ReactNode;
}) {
  return (
    <div
      role="status"
      data-testid="order-notice"
      className={
        problem
          ? 'flex items-start gap-2.5 rounded-xl border border-status-fail-border bg-status-fail-bg px-4 py-3 text-sm'
          : 'flex items-start gap-2.5 rounded-xl border bg-card px-4 py-3 text-sm'
      }
    >
      <Icon
        aria-hidden
        className={`mt-0.5 size-4 shrink-0 ${problem ? 'text-status-fail' : 'text-muted-foreground'}`}
      />
      <div className="flex flex-col gap-0.5">
        <p className={problem ? 'font-medium text-status-fail' : 'font-medium'}>{title}</p>
        {children && <p className="text-foreground/80">{children}</p>}
      </div>
    </div>
  );
}

const sentence = (text: string | null | undefined) =>
  text ? (/[.!?]$/.test(text) ? `${text} ` : `${text}. `) : '';

/**
 * A line above the steps when the order left the usual path: the payment or the delivery failed,
 * or the order was cancelled or refunded.
 */
export function OrderNotice({ order }: { order: NoticeOrder }) {
  if (order.status === 'PAYMENT_FAILED') {
    return (
      <Notice icon={CircleX} title="The payment did not go through" problem>
        {sentence(order.failureReason)}The shop will look at the order.
      </Notice>
    );
  }
  if (order.status === 'DELIVERY_FAILED') {
    const released = order.payment?.status === 'RELEASED';
    return (
      <Notice icon={PackageX} title="The parcel could not be booked" problem>
        {sentence(order.failureReason)}
        {released
          ? 'The reserved money was released, so nothing was charged.'
          : 'The reserved money is being released, so nothing is charged.'}
      </Notice>
    );
  }
  if (order.status === 'CANCELLED' || order.status === 'REFUNDED') {
    const cancelled = order.status === 'CANCELLED';
    const note = cancelled
      ? order.history.findLast((entry) => entry.type === 'OrderCancelled')?.note
      : undefined;
    const refunded =
      order.refundedCents > 0 ? `${formatMoney(order.refundedCents)} was paid back.` : '';
    return (
      <Notice
        icon={cancelled ? Ban : Undo2}
        title={cancelled ? 'This order was cancelled' : 'This order was refunded'}
      >
        {`${sentence(note)}${refunded}`.trim() || undefined}
      </Notice>
    );
  }
  return null;
}
