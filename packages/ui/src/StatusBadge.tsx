import {
  Ban,
  CircleCheck,
  CircleX,
  Clock,
  CreditCard,
  Hourglass,
  Lock,
  LockOpen,
  type LucideIcon,
  PackageCheck,
  PackageX,
  ShoppingBag,
  Truck,
  Undo2,
} from 'lucide-react';
import type { HTMLAttributes } from 'react';
import { cn } from './cn';
import {
  DELIVERY_STATUS_LABELS,
  DELIVERY_STATUS_TONES,
  type DeliveryStatus,
  LINE_STATUS_LABELS,
  LINE_STATUS_TONES,
  ORDER_STATUS_LABELS,
  ORDER_STATUS_TONES,
  type OrderLineStatus,
  type OrderStatus,
  PAYMENT_STATUS_LABELS,
  PAYMENT_STATUS_TONES,
  type PaymentStatus,
  type StatusTone,
} from './status';

/** Badge colors per tone. */
export const TONE_BADGE: Record<StatusTone, string> = {
  pass: 'border-status-pass-border bg-status-pass-bg text-status-pass',
  ok: 'border-status-ok-border bg-status-ok-bg text-status-ok',
  fail: 'border-status-fail-border bg-status-fail-bg text-status-fail',
  busy: 'border-status-busy-border bg-status-busy-bg text-status-busy',
  neutral: 'bg-foreground/[0.04] text-muted-foreground',
};

/** Text color per tone, for icons and values. */
export const TONE_TEXT: Record<StatusTone, string> = {
  pass: 'text-status-pass',
  ok: 'text-status-ok',
  fail: 'text-status-fail',
  busy: 'text-status-busy',
  neutral: 'text-muted-foreground',
};

type BadgeProps = Omit<HTMLAttributes<HTMLSpanElement>, 'children'> & {
  tone: StatusTone;
  label: string;
  icon: LucideIcon;
};

/** A status: colored by its tone, with an icon and its name. */
export function StatusBadge({ tone, label, icon: Icon, className, ...rest }: BadgeProps) {
  return (
    <span
      {...rest}
      className={cn(
        'inline-flex h-6 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 font-medium text-xs leading-none',
        TONE_BADGE[tone],
        className,
      )}
    >
      <Icon aria-hidden className="size-3.5 shrink-0" />
      {label}
    </span>
  );
}

type Rest = Omit<HTMLAttributes<HTMLSpanElement>, 'children'>;

const ORDER_ICONS: Record<OrderStatus, LucideIcon> = {
  PLACED: ShoppingBag,
  ACCEPTED: Hourglass,
  PAYMENT_RESERVED: CreditCard,
  SHIPPED: Truck,
  DELIVERED: PackageCheck,
  PAYMENT_FAILED: CircleX,
  DELIVERY_FAILED: PackageX,
  CANCELLED: Ban,
  REFUNDED: Undo2,
};

export function OrderStatusBadge({ status, ...rest }: Rest & { status: OrderStatus }) {
  return (
    <StatusBadge
      {...rest}
      tone={ORDER_STATUS_TONES[status]}
      label={ORDER_STATUS_LABELS[status]}
      icon={ORDER_ICONS[status]}
    />
  );
}

const LINE_ICONS: Record<OrderLineStatus, LucideIcon> = {
  ACTIVE: CircleCheck,
  OUT_OF_STOCK: PackageX,
  REFUND_PENDING: Hourglass,
  REFUNDED: Undo2,
};

export function LineStatusBadge({ status, ...rest }: Rest & { status: OrderLineStatus }) {
  return (
    <StatusBadge
      {...rest}
      tone={LINE_STATUS_TONES[status]}
      label={LINE_STATUS_LABELS[status]}
      icon={LINE_ICONS[status]}
    />
  );
}

const PAYMENT_ICONS: Record<PaymentStatus, LucideIcon> = {
  PENDING: Clock,
  AUTHORIZED: Lock,
  COMPLETED: CircleCheck,
  FAILED: CircleX,
  RELEASED: LockOpen,
};

export function PaymentStatusBadge({ status, ...rest }: Rest & { status: PaymentStatus }) {
  return (
    <StatusBadge
      {...rest}
      tone={PAYMENT_STATUS_TONES[status]}
      label={PAYMENT_STATUS_LABELS[status]}
      icon={PAYMENT_ICONS[status]}
    />
  );
}

const DELIVERY_ICONS: Record<DeliveryStatus, LucideIcon> = {
  SHIPPED: Truck,
  DELIVERED: PackageCheck,
  CANCELLED: Ban,
  FAILED: PackageX,
};

export function DeliveryStatusBadge({ status, ...rest }: Rest & { status: DeliveryStatus }) {
  return (
    <StatusBadge
      {...rest}
      tone={DELIVERY_STATUS_TONES[status]}
      label={DELIVERY_STATUS_LABELS[status]}
      icon={DELIVERY_ICONS[status]}
    />
  );
}
