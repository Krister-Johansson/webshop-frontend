import { cn } from './cn';
import { formatMoney } from './format';

/** An amount in öre, shown as Swedish kronor such as "1 299,00 kr". */
export function Money({ cents, className }: { cents: number; className?: string }) {
  return (
    <span className={cn('whitespace-nowrap tabular-nums', className)}>{formatMoney(cents)}</span>
  );
}
