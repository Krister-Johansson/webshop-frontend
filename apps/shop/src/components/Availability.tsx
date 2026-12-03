import { cn, formatAvailability } from '@webshop/ui';

/** "12 in stock" in green, or "Out of stock" in red. */
export function Availability({ available, className }: { available: number; className?: string }) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 text-xs',
        available > 0 ? 'text-status-pass' : 'text-status-fail',
        className,
      )}
    >
      <span aria-hidden className="size-1.5 rounded-full bg-current" />
      {formatAvailability(available)}
    </span>
  );
}
