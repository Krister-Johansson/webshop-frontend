import { cn } from './cn';
import { formatDateTime } from './format';

export type HistoryEntry = { id: string; type: string; note: string; at: string };

/** "OrderLineOutOfStock" -> "Order line out of stock". */
export const historyTitle = (type: string) => {
  const words = type.replace(/([a-z])([A-Z])/g, '$1 $2').toLowerCase();
  return words.charAt(0).toUpperCase() + words.slice(1);
};

const isProblem = (type: string) => /Failed|Cancelled|OutOfStock/.test(type);

/** What happened to an order, oldest first, as an ordered list. */
export function HistoryTimeline({ entries }: { entries: readonly HistoryEntry[] }) {
  if (entries.length === 0) {
    return <p className="p-4 text-muted-foreground text-sm">Nothing has happened yet.</p>;
  }
  return (
    <ol aria-label="Order history" className="flex flex-col p-4">
      {entries.map((entry, index) => (
        <li key={entry.id} className="relative flex gap-3 pb-4 last:pb-0">
          {index < entries.length - 1 && (
            <span aria-hidden className="absolute top-4 bottom-0 left-[5px] w-px bg-border" />
          )}
          <span
            aria-hidden
            className={cn(
              'relative mt-1.5 size-[11px] shrink-0 rounded-full border-2 bg-card',
              isProblem(entry.type) ? 'border-status-fail' : 'border-foreground/40',
            )}
          />
          <div className="flex min-w-0 flex-col gap-0.5">
            <p className="font-medium">{historyTitle(entry.type)}</p>
            {entry.note && <p className="text-muted-foreground text-sm">{entry.note}</p>}
            <time dateTime={entry.at} className="text-muted-foreground text-xs">
              {formatDateTime(entry.at)}
            </time>
          </div>
        </li>
      ))}
    </ol>
  );
}
