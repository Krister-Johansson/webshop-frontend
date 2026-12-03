// Formatting for money and time. Money is integer öre (1/100 SEK) everywhere in the API.

const SEK = new Intl.NumberFormat('sv-SE', { style: 'currency', currency: 'SEK' });

/** 129900 -> "1 299,00 kr". */
export const formatMoney = (cents: number) => SEK.format(cents / 100);

/** 129950 -> "1299,50", for a price field in kronor. */
export const oreToKronorInput = (cents: number) => (cents / 100).toFixed(2).replace('.', ',');

/**
 * A price typed in kronor, as "1 299,50", "1299.5" or "1299", in öre. Undefined when it is not a
 * price: empty, negative, letters, or more than two decimals.
 */
export const kronorToOre = (input: string): number | undefined => {
  // \s also matches the no-break spaces Intl puts in Swedish amounts.
  const text = input.replace(/\s/g, '').replace(/kr$/i, '').replace(',', '.');
  if (!/^\d+(\.\d{1,2})?$/.test(text)) return undefined;
  const [whole, fraction = ''] = text.split('.');
  return Number(whole) * 100 + Number(fraction.padEnd(2, '0'));
};

const DATE_TIME = new Intl.DateTimeFormat('en-GB', { dateStyle: 'medium', timeStyle: 'short' });

/** "4 Dec 2026, 12:41" in the viewer's time zone. */
export const formatDateTime = (iso: string) => DATE_TIME.format(new Date(iso));

const RELATIVE = new Intl.RelativeTimeFormat('en', { numeric: 'auto' });

const UNITS: [Intl.RelativeTimeFormatUnit, number][] = [
  ['year', 365 * 24 * 3600],
  ['month', 30 * 24 * 3600],
  ['week', 7 * 24 * 3600],
  ['day', 24 * 3600],
  ['hour', 3600],
  ['minute', 60],
];

/** "3 minutes ago", "yesterday", or "just now" under a minute. */
export const formatRelativeTime = (iso: string, now: number) => {
  const seconds = Math.round((new Date(iso).getTime() - now) / 1000);
  for (const [unit, size] of UNITS) {
    if (Math.abs(seconds) >= size) return RELATIVE.format(Math.trunc(seconds / size), unit);
  }
  return 'just now';
};

/** "Expedition tent" -> "ET", for a tile without a picture. */
export const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter((word) => /^\p{L}/u.test(word))
    .slice(0, 2)
    .map((word) => word[0]?.toUpperCase())
    .join('');

/** "12 in stock" or "Out of stock". */
export const formatAvailability = (available: number) =>
  available > 0 ? `${available} in stock` : 'Out of stock';
