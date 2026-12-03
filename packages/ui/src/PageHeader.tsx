import { type ReactNode, useId } from 'react';
import { cn } from './cn';
import { card } from './styles';

export type MetaItem = { label: string; value: ReactNode; mono?: boolean };

type PageHeaderProps = {
  title: ReactNode;
  /** Set the title in Geist Mono, for numbers such as an order number. */
  mono?: boolean;
  /** Test id on the title, for values tests read, such as the order number. */
  titleTestId?: string;
  /** Shown next to the title, such as a status badge. */
  badge?: ReactNode;
  /** How many items the page lists, next to the title. */
  count?: { value: number; label: string };
  /** A line under the title. */
  description?: ReactNode;
  /** Label and value pairs under the title, such as who placed an order and when. */
  meta?: MetaItem[];
  /** Buttons on the right. */
  actions?: ReactNode;
};

/** The title block of a page, with the page's one h1. */
export function PageHeader({
  title,
  mono = false,
  titleTestId,
  badge,
  count,
  description,
  meta,
  actions,
}: PageHeaderProps) {
  return (
    <header className="flex flex-wrap items-start justify-between gap-4">
      <div className="flex min-w-0 flex-[1_1_20rem] flex-col gap-1.5">
        <div className="flex min-w-0 flex-wrap items-center gap-3">
          <h1
            data-testid={titleTestId}
            className={cn(
              'min-w-0 break-words text-[26px] leading-tight tracking-tight',
              mono ? 'font-medium font-mono tracking-tighter' : 'font-semibold',
            )}
          >
            {title}
          </h1>
          {badge}
          {count !== undefined && <CountBadge count={count.value} label={count.label} />}
        </div>
        {description && (
          <p className="max-w-3xl text-[15px] text-muted-foreground">{description}</p>
        )}
        {meta && meta.length > 0 && <MetaList items={meta} />}
      </div>
      {actions && <div className="flex shrink-0 flex-wrap items-center gap-3">{actions}</div>}
    </header>
  );
}

/** Label and value pairs in a row that wraps. */
export function MetaList({ items }: { items: MetaItem[] }) {
  return (
    <dl className="flex flex-wrap gap-x-6 gap-y-1 pt-0.5 text-[13px] text-muted-foreground">
      {items.map((item) => (
        <div key={item.label} className="flex min-w-0 gap-1.5">
          <dt className="shrink-0">{item.label}</dt>
          <dd
            className={cn('min-w-0 truncate text-foreground', item.mono && 'font-mono text-[13px]')}
          >
            {item.value}
          </dd>
        </div>
      ))}
    </dl>
  );
}

/** A number next to a title, such as how many orders a list holds. */
export function CountBadge({ count, label }: { count: number; label: string }) {
  return (
    <span className="inline-flex h-5 shrink-0 items-center rounded-full border bg-foreground/[0.04] px-2 font-medium font-mono text-[11px] text-muted-foreground tabular-nums">
      {count}
      <span className="sr-only"> {label}</span>
    </span>
  );
}

type SectionProps = {
  title: string;
  count?: { value: number; label: string };
  /** A line beside the heading. */
  description?: ReactNode;
  /** Right of the heading, such as a link to the full list. */
  aside?: ReactNode;
  children: ReactNode;
  className?: string;
};

/** A titled block on a page, with its content (often a card) under an h2. */
export function Section({ title, count, description, aside, children, className }: SectionProps) {
  const id = useId();
  return (
    <section className={cn('flex min-w-0 flex-col gap-3', className)} aria-labelledby={id}>
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
        <div className="flex min-w-0 flex-wrap items-center gap-x-2.5 gap-y-1">
          <h2 id={id} className="font-semibold text-[15px] tracking-tight">
            {title}
          </h2>
          {count !== undefined && <CountBadge count={count.value} label={count.label} />}
          {description && <span className="text-muted-foreground text-sm">{description}</span>}
        </div>
        {aside}
      </div>
      {children}
    </section>
  );
}

type PanelProps = {
  title: string;
  /** A short summary right of the title. */
  summary?: ReactNode;
  /** Right of the header, such as a button. */
  aside?: ReactNode;
  children: ReactNode;
  className?: string;
};

/** A card with its title (an h2) in a header row, such as the payment of an order. */
export function Panel({ title, summary, aside, children, className }: PanelProps) {
  const id = useId();
  return (
    <section aria-labelledby={id} className={cn(card, 'flex min-w-0 flex-col', className)}>
      <div className="flex min-h-12 flex-wrap items-center justify-between gap-x-3 gap-y-1 border-b px-4 py-2.5">
        <div className="flex min-w-0 flex-wrap items-baseline gap-x-3 gap-y-1">
          <h2 id={id} className="font-semibold text-[15px] tracking-tight">
            {title}
          </h2>
          {summary && <span className="text-muted-foreground text-sm">{summary}</span>}
        </div>
        {aside}
      </div>
      {children}
    </section>
  );
}

/** Label and value rows inside a panel. */
export function DetailList({ items }: { items: MetaItem[] }) {
  return (
    <dl className="grid grid-cols-[minmax(7rem,auto)_1fr] gap-x-4 gap-y-2.5 p-4 text-sm">
      {items.map((item) => (
        <div key={item.label} className="contents">
          <dt className="text-muted-foreground">{item.label}</dt>
          <dd className={cn('min-w-0 break-words', item.mono && 'font-mono text-[13px]')}>
            {item.value}
          </dd>
        </div>
      ))}
    </dl>
  );
}
