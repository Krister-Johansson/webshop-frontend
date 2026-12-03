import { cn, initials } from '@webshop/ui';

/** A neutral tile with the item's initials, in place of a product photo. */
export function ItemArt({ name, className }: { name: string; className?: string }) {
  return (
    <div
      aria-hidden
      className={cn(
        'flex items-center justify-center rounded-lg border bg-surface font-semibold text-muted-foreground tracking-tight',
        className,
      )}
    >
      {initials(name)}
    </div>
  );
}
