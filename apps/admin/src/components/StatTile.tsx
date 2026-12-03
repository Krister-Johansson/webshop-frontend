import { Link, type LinkProps } from '@tanstack/react-router';
import { card, cn, type StatusTone, TONE_TEXT } from '@webshop/ui';
import { ArrowRight } from 'lucide-react';
import type { ReactNode } from 'react';

/**
 * A tile with a label, a big number and a note, for a row of key numbers in a `ul`. With `to` the
 * whole tile links to the list behind the number. An undefined value shows a loading block.
 */
export function StatTile({
  label,
  value,
  icon,
  tone,
  to,
  note,
}: {
  label: string;
  value: ReactNode | undefined;
  icon: ReactNode;
  /** Color of the value and icon when it is worth attention. */
  tone?: StatusTone;
  to?: LinkProps;
  note: ReactNode;
}) {
  const body = (
    <>
      <span className="flex items-center justify-between gap-2 font-medium text-muted-foreground text-xs">
        {label}
        {to && (
          <ArrowRight
            aria-hidden
            className="size-3.5 opacity-0 transition-opacity group-hover:opacity-100"
          />
        )}
      </span>
      <span
        className={cn(
          'flex min-w-0 items-center gap-2.5 font-semibold text-[28px] leading-none tracking-tight tabular-nums',
          tone ? TONE_TEXT[tone] : 'text-foreground',
        )}
      >
        <span
          aria-hidden
          className={cn(
            'flex size-5 shrink-0 items-center justify-center [&>svg]:size-5',
            !tone && 'text-muted-foreground',
          )}
        >
          {icon}
        </span>
        {value ?? <span className="h-7 w-10 animate-pulse rounded-md bg-muted" />}
      </span>
      <span className="truncate text-muted-foreground text-xs">{note}</span>
    </>
  );
  const box = cn(card, 'flex h-full flex-col gap-3 p-4');
  return (
    <li className="min-w-0">
      {to ? (
        <Link
          {...to}
          className={cn(
            box,
            'group transition-[border-color,translate] duration-200 hover:-translate-y-px hover:border-foreground/20',
          )}
        >
          {body}
        </Link>
      ) : (
        <div className={box}>{body}</div>
      )}
    </li>
  );
}
