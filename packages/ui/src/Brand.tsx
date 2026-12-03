import { cn } from './cn';

/** The shop's name, used in titles, headers and the footer. */
export const BRAND_NAME = 'Norrstig';

/** The mark: two peaks with a trail running up between them, on the deep brand green. */
export function BrandMark({ className }: { className?: string }) {
  return (
    <span
      aria-hidden
      className={cn(
        'flex size-8 shrink-0 items-center justify-center rounded-[9px] bg-brand text-brand-foreground shadow-[inset_0_1px_0_oklch(1_0_0/14%),0_1px_2px_oklch(0_0_0/20%)]',
        className,
      )}
    >
      <svg aria-hidden="true" viewBox="0 0 24 24" className="size-[62%]" fill="none">
        <path d="M2.5 19.5 9 8.5l3.2 5.3L15 9.5l6.5 10z" fill="currentColor" />
        <path
          d="M12 19.5c.6-1.6 2.6-2 2.2-3.4-.3-1-1.6-1.2-1.4-2.3"
          stroke="var(--color-brand)"
          strokeWidth={1.4}
          strokeLinecap="round"
        />
      </svg>
    </span>
  );
}

/** The mark and the name side by side, with an optional line under the name. */
export function BrandLockup({ subtitle, className }: { subtitle?: string; className?: string }) {
  return (
    <span className={cn('flex min-w-0 items-center gap-2.5', className)}>
      <BrandMark />
      <span className="flex min-w-0 flex-col leading-none">
        <span className="font-semibold text-[16px] tracking-[-0.02em]">{BRAND_NAME}</span>
        {subtitle && (
          <span className="mt-1 truncate text-[11px] text-muted-foreground uppercase tracking-[0.08em]">
            {subtitle}
          </span>
        )}
      </span>
    </span>
  );
}
