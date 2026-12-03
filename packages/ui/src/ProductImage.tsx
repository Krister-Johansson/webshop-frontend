import { useState } from 'react';
import { cn } from './cn';
import { initials } from './format';

/**
 * An item's photo, cropped to fill its box. Without a photo, or when it fails to load, the box
 * shows the item's initials instead. Size and shape come from `className`, such as
 * `aspect-square w-full` or `size-12`.
 */
export function ProductImage({
  src,
  name,
  className,
  eager = false,
  initialsClassName,
}: {
  src: string | null | undefined;
  name: string;
  className?: string;
  /** Load at once, for the image a page is about. Others load as they come into view. */
  eager?: boolean;
  /** Text size of the initials fallback, such as `text-3xl` on a large tile. */
  initialsClassName?: string;
}) {
  const [failed, setFailed] = useState(false);
  const box = cn('relative overflow-hidden rounded-lg bg-surface', className);

  if (!src || failed) {
    return (
      <div aria-hidden className={cn(box, 'flex items-center justify-center border')}>
        <span
          className={cn('font-semibold text-muted-foreground tracking-tight', initialsClassName)}
        >
          {initials(name)}
        </span>
      </div>
    );
  }

  return (
    <div className={box}>
      <img
        src={src}
        alt={name}
        loading={eager ? 'eager' : 'lazy'}
        decoding="async"
        onError={() => setFailed(true)}
        className="absolute inset-0 size-full object-cover"
      />
      {/* A hairline on top of the photo, so light photos keep an edge on a light page. */}
      <span
        aria-hidden
        className="pointer-events-none absolute inset-0 rounded-[inherit] shadow-[inset_0_0_0_1px_oklch(0_0_0/6%)] dark:shadow-[inset_0_0_0_1px_oklch(1_0_0/6%)]"
      />
    </div>
  );
}
