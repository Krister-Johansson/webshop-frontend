import { cn, field } from '@webshop/ui';
import { useId } from 'react';
import { useCurrentCustomer } from '@/lib/use-customer';

/**
 * There is no sign-in, so My orders lists one demo customer's orders: the one who checked out
 * last, or the one picked here.
 */
export function CustomerPicker() {
  const id = useId();
  const { customer, customers, loading, setCustomerId } = useCurrentCustomer();
  return (
    <div className="flex min-w-0 items-center gap-2">
      <label htmlFor={id} className="whitespace-nowrap text-muted-foreground text-sm">
        Orders for
      </label>
      <select
        id={id}
        className={cn(field, 'w-auto max-w-52 pr-8')}
        value={customer?.id ?? ''}
        disabled={loading || customers.length === 0}
        onChange={(event) => setCustomerId(event.target.value)}
      >
        {customers.length === 0 && <option value="">{loading ? 'Loading' : 'No customers'}</option>}
        {customers.map((entry) => (
          <option key={entry.id} value={entry.id}>
            {entry.name}
          </option>
        ))}
      </select>
    </div>
  );
}
