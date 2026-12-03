import type { ReactNode, TdHTMLAttributes, ThHTMLAttributes } from 'react';
import { cn } from './cn';
import { table, tableCard, tbody, td, th } from './styles';

/**
 * A table in a card. The caption names the table for screen readers and tests; pass `head` with
 * `Th` cells and the rows as children. `empty` shows under the header instead of the rows, such
 * as an EmptyState when there is nothing to list. It sits outside the table, so columns that a
 * narrow table hides do not throw off its width.
 */
export function DataTable({
  caption,
  head,
  children,
  empty,
  className,
}: {
  caption: string;
  head: ReactNode;
  children: ReactNode;
  empty?: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn(tableCard, className)}>
      <table className={table}>
        <caption className="sr-only">{caption}</caption>
        <thead>
          <tr>{head}</tr>
        </thead>
        {!empty && <tbody className={tbody}>{children}</tbody>}
      </table>
      {empty}
    </div>
  );
}

export function Th({ className, ...props }: ThHTMLAttributes<HTMLTableCellElement>) {
  return <th scope="col" {...props} className={cn(th, className)} />;
}

export function Td({ className, ...props }: TdHTMLAttributes<HTMLTableCellElement>) {
  return <td {...props} className={cn(td, className)} />;
}
