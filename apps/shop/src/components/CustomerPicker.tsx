import { cn, field } from '@webshop/ui';
import { useId } from 'react';
import { useCurrentCustomer } from '@/lib/use-customer';

/** "Shopping as": there is no sign-in, so the shop acts for the customer picked here. */
export function CustomerPicker() {
  const id = useId();
  const { customer, customers, loading, setCustomerId } = useCurrentCustomer();
  return (
    <div className="flex min-w-0 items-center gap-2">
      <label
        htmlFor={id}
        className="sr-only whitespace-nowrap text-muted-foreground text-xs md:not-sr-only"
      >
        Shopping as
      </label>
      <select
        id={id}
        className={cn(field, 'h-9 w-auto max-w-44 pr-8')}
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
