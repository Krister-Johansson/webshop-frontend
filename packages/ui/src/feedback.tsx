import { CircleX, type LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';
import { cn } from './cn';
import { card, table, tableCard, td, th } from './styles';

/** A grey placeholder block while something loads. */
export function Skeleton({ className }: { className?: string }) {
  return (
    <div
      aria-hidden
      className={cn('animate-pulse rounded-md bg-muted motion-reduce:animate-none', className)}
    />
  );
}

/** Placeholder rows in the shape of a table while it loads. */
export function TableSkeleton({
  label,
  columns = 5,
  rows = 6,
}: {
  /** What is loading, for screen readers, such as "Loading orders". */
  label: string;
  columns?: number;
  rows?: number;
}) {
  const cols = Array.from({ length: columns }, (_, index) => index);
  return (
    <div role="status" aria-label={label} className={tableCard}>
      <table className={table} aria-hidden>
        <thead>
          <tr>
            {cols.map((col) => (
              <th key={col} className={th}>
                <Skeleton className="h-3 w-16" />
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {Array.from({ length: rows }, (_, row) => (
            // biome-ignore lint/suspicious/noArrayIndexKey: static placeholder rows
            <tr key={row}>
              {cols.map((col) => (
                <td key={col} className={td}>
                  <Skeleton className={cn('h-4', col === 0 ? 'w-20' : 'w-full max-w-40')} />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** Placeholder lines in a card while a block loads. */
export function BlockSkeleton({ label, lines = 3 }: { label: string; lines?: number }) {
  return (
    <div role="status" aria-label={label} className={cn(card, 'flex flex-col gap-3 p-4')}>
      <Skeleton className="h-4 w-40" />
      {Array.from({ length: lines }, (_, line) => (
        // biome-ignore lint/suspicious/noArrayIndexKey: static placeholder lines
        <Skeleton key={line} className="h-3 w-full max-w-md" />
      ))}
    </div>
  );
}

/** Nothing to show yet, with what to do about it. */
export function EmptyState({
  icon: Icon,
  title,
  children,
  action,
  bare = false,
}: {
  icon?: LucideIcon;
  title: string;
  children?: ReactNode;
  action?: ReactNode;
  /** Without its own border, for inside a table or card. */
  bare?: boolean;
}) {
  return (
    <div
      className={cn(
        'flex flex-col items-center gap-2 bg-card px-6 py-10 text-center',
        !bare && 'rounded-xl border border-dashed',
      )}
    >
      {Icon && (
        <span className="mb-1 flex size-9 items-center justify-center rounded-lg border bg-page text-muted-foreground">
          <Icon aria-hidden className="size-4.5" />
        </span>
      )}
      <p className="font-medium">{title}</p>
      {children && <p className="max-w-md text-muted-foreground text-sm">{children}</p>}
      {action && <div className="mt-2">{action}</div>}
    </div>
  );
}

/** Something failed, such as a query or an action. */
export function ErrorNotice({
  title,
  children,
  className,
}: {
  title: string;
  /** The error message or details. */
  children?: ReactNode;
  className?: string;
}) {
  return (
    <div
      role="alert"
      className={cn(
        'flex items-start gap-2.5 rounded-xl border border-status-fail-border bg-status-fail-bg px-4 py-3 text-sm',
        className,
      )}
    >
      <CircleX aria-hidden className="mt-0.5 size-4 shrink-0 text-status-fail" />
      <div className="flex min-w-0 flex-col gap-0.5">
        <p className="font-medium text-status-fail">{title}</p>
        {children && (
          <div className="whitespace-pre-line break-words text-foreground/80">{children}</div>
        )}
      </div>
    </div>
  );
}

/** The message of an error from a query or a mutation. */
export const errorMessage = (error: unknown) =>
  error instanceof Error ? error.message : String(error);
