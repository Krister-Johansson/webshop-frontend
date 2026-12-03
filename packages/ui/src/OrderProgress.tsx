import { Circle, CircleCheck, CircleMinus, CircleX, Lock } from 'lucide-react';
import { cn } from './cn';
import { type OrderStatus, orderSteps, type StepState } from './status';
import { card } from './styles';

const STATE_TEXT: Record<StepState, string> = {
  done: 'done',
  current: 'in progress',
  failed: 'failed',
  upcoming: 'not yet',
  skipped: 'skipped',
};

function StepIcon({ state }: { state: StepState }) {
  if (state === 'done') return <CircleCheck aria-hidden className="size-5 text-status-pass" />;
  if (state === 'failed') return <CircleX aria-hidden className="size-5 text-status-fail" />;
  if (state === 'skipped')
    return <CircleMinus aria-hidden className="size-5 text-muted-foreground/60" />;
  if (state === 'current')
    return (
      <span aria-hidden className="flex size-5 items-center justify-center text-status-busy">
        <span className="size-2.5 animate-status-pulse rounded-full bg-current motion-reduce:animate-none" />
      </span>
    );
  return <Circle aria-hidden className="size-5 text-muted-foreground/50" />;
}

/** Statuses where the money is reserved and is charged once the parcel is booked. */
const RESERVED: readonly OrderStatus[] = ['PAYMENT_RESERVED', 'SHIPPED', 'DELIVERED'];

/**
 * The steps of an order: Placed, Accepted, Payment reserved, Shipped, Delivered, and under them
 * whether the payment is completed. Pass the history entry types so a cancelled or refunded order
 * shows how far it got.
 */
export function OrderProgress({
  status,
  historyTypes,
  paymentCaptured,
  className,
}: {
  status: OrderStatus;
  historyTypes: readonly string[];
  /** True once payments has captured the reserved money. */
  paymentCaptured: boolean;
  className?: string;
}) {
  const steps = orderSteps(status, historyTypes);
  const payment = paymentCaptured
    ? { done: true, text: 'Payment completed' }
    : RESERVED.includes(status)
      ? { done: false, text: 'Payment reserved, charged once the parcel is booked' }
      : undefined;
  return (
    <div className={cn(card, 'flex flex-col gap-3 p-4', className)}>
      <ol aria-label="Order progress" className="grid grid-cols-5 gap-2">
        {steps.map((step, index) => (
          <li
            key={step.key}
            aria-current={step.state === 'current' ? 'step' : undefined}
            className="relative flex flex-col items-center gap-2 text-center"
          >
            {index > 0 && (
              <span
                aria-hidden
                className={cn(
                  'absolute top-2.5 right-[calc(50%+16px)] left-[calc(-50%+16px)] h-px',
                  step.state === 'done' ? 'bg-status-pass/60' : 'bg-border',
                )}
              />
            )}
            <StepIcon state={step.state} />
            <span
              className={cn(
                'font-medium text-xs',
                step.state === 'done' || step.state === 'current'
                  ? 'text-foreground'
                  : step.state === 'failed'
                    ? 'text-status-fail'
                    : 'text-muted-foreground',
              )}
            >
              {step.label}
              <span className="sr-only">: {STATE_TEXT[step.state]}</span>
            </span>
          </li>
        ))}
      </ol>
      {payment && (
        <p
          data-testid="payment-state"
          className={cn(
            'flex items-center justify-center gap-1.5 border-t pt-3 text-xs',
            payment.done ? 'text-status-pass' : 'text-muted-foreground',
          )}
        >
          {payment.done ? (
            <CircleCheck aria-hidden className="size-3.5" />
          ) : (
            <Lock aria-hidden className="size-3.5" />
          )}
          {payment.text}
        </p>
      )}
    </div>
  );
}
