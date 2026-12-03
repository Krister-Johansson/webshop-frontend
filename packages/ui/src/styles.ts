// Tailwind classes shared by both apps, so buttons, cards, tables and fields look the same
// everywhere: cards raised on the page with a hairline border and a 12px radius, 8px on buttons
// and fields, full rounds on badges, a 4px spacing grid.

/** A raised surface with a hairline border: tables, panels, tiles. */
export const card = 'surface rounded-xl border text-card-foreground';

const buttonBase =
  'inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-lg font-medium text-sm outline-none transition-[background-color,border-color,box-shadow,color] duration-150 data-pending:opacity-70 data-disabled:pointer-events-none data-disabled:opacity-45 disabled:pointer-events-none disabled:opacity-45';

/** The main action of a page or form. */
export const buttonPrimary = `${buttonBase} h-9 bg-primary px-3.5 text-primary-foreground shadow-glow hover:bg-primary/90`;

/** A secondary action. */
export const buttonOutline = `${buttonBase} h-9 border border-input bg-card px-3 text-foreground shadow-xs hover:border-foreground/20 hover:bg-accent data-open:bg-accent`;

/** An action that ends or takes something back, such as Cancel order or Refund. */
export const buttonDanger = `${buttonBase} h-9 border border-status-fail-border bg-status-fail-bg px-3 text-status-fail hover:border-status-fail/50 hover:bg-status-fail/15`;

/** A quiet action without a border, such as Remove in a cart line. */
export const buttonGhost = `${buttonBase} h-9 px-2.5 text-muted-foreground hover:bg-accent hover:text-foreground`;

/** Smaller buttons, for table rows. Add after one of the buttons above. */
export const buttonSmall = 'h-7 gap-1.5 rounded-md px-2.5 text-[13px]';

/** A square button with only an icon. Give it an aria-label. */
export const buttonIcon = 'w-9 px-0';

/** Text inputs and selects. */
export const field =
  'h-9 w-full min-w-0 rounded-lg border border-input bg-card px-3 text-foreground text-sm shadow-xs outline-none transition-[border-color,box-shadow] duration-150 placeholder:text-muted-foreground hover:border-foreground/20 focus-visible:border-ring focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/25 disabled:opacity-60 aria-invalid:border-status-fail';

/** A multi-line text field. */
export const textareaField = `${field} h-auto min-h-20 py-2`;

/** The small label above a field. */
export const fieldLabel = 'font-medium text-muted-foreground text-xs';

/** A small rounded tag, such as a SKU. */
export const chip =
  'inline-flex h-6 min-w-0 max-w-full items-center gap-1 rounded-md border bg-surface px-1.5 font-mono text-xs';

/** A link in running text or a table cell. */
export const link = 'underline-offset-3 decoration-foreground/40 hover:underline';

// Tables: the outer card clips without scrolling, so the header can stick to the top of the
// window. Columns that do not fit narrow screens are hidden instead of scrolling sideways.
/** A card around a table. It is a size container, so a table drops columns by its own width. */
export const tableCard = `${card} @container overflow-clip`;
export const table = 'w-full table-fixed border-separate border-spacing-0 text-sm';
export const th =
  'sticky top-14 z-10 bg-card/90 px-4 py-2.5 text-left font-medium text-[12px] text-muted-foreground shadow-[inset_0_-1px_0_var(--color-border)] backdrop-blur-md';
export const td = 'border-b px-4 py-3 align-middle';
/** On the tbody: row hover, and no line under the last row. */
export const tbody =
  '[&>tr]:transition-colors [&>tr:hover]:bg-surface [&>tr:last-child>td]:border-b-0';

/** The backdrop behind a dialog. */
export const dialogBackdrop =
  'fixed inset-0 z-50 bg-black/30 backdrop-blur-[2px] transition-opacity duration-150 data-ending-style:opacity-0 data-starting-style:opacity-0 motion-reduce:transition-none dark:bg-black/60';

/** The panel of a dialog, centered on the page. */
export const dialogContent =
  'fixed inset-0 z-50 m-auto flex h-fit max-h-[calc(100dvh-2rem)] w-[min(32rem,calc(100%-2rem))] flex-col gap-4 overflow-y-auto rounded-2xl border bg-popover p-5 text-left text-popover-foreground shadow-raised transition-[opacity,scale] duration-150 data-ending-style:scale-[0.98] data-starting-style:scale-[0.98] data-ending-style:opacity-0 data-starting-style:opacity-0 motion-reduce:transition-none';
