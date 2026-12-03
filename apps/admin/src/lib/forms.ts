import { kronorToOre } from '@webshop/ui';

/** A trimmed text value from a form. */
export const text = (values: FormData, name: string) => String(values.get(name) ?? '').trim();

/** A price field in kronor, in öre. Throws a message the dialog shows when it is not a price. */
export const priceInOre = (values: FormData, name: string) => {
  const cents = kronorToOre(text(values, name));
  if (cents === undefined) throw new Error('Enter the price in kronor, such as 149 or 149,50.');
  return cents;
};

/** A whole number of 0 or more. Throws a message the dialog shows when it is not one. */
export const count = (values: FormData, name: string, label: string) => {
  const value = Number(text(values, name));
  if (!Number.isInteger(value) || value < 0) throw new Error(`${label} must be 0 or more.`);
  return value;
};
