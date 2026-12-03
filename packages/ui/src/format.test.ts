import {
  formatAvailability,
  formatMoney,
  formatRelativeTime,
  initials,
  kronorToOre,
  oreToKronorInput,
} from './format';

// Intl puts no-break spaces in Swedish amounts; compare with plain spaces.
const plain = (text: string) => text.replace(/\s/g, ' ');
const NBSP = String.fromCharCode(0xa0);

describe('formatMoney', () => {
  it('formats öre as Swedish kronor', () => {
    expect(plain(formatMoney(129900))).toBe('1 299,00 kr');
    expect(plain(formatMoney(14900))).toBe('149,00 kr');
    expect(plain(formatMoney(1299500))).toBe('12 995,00 kr');
  });

  it('keeps the öre', () => {
    expect(plain(formatMoney(5))).toBe('0,05 kr');
    expect(plain(formatMoney(0))).toBe('0,00 kr');
  });
});

describe('kronorToOre', () => {
  it('reads kronor with a comma, a point, spaces or no decimals', () => {
    expect(kronorToOre('1 299,50')).toBe(129950);
    expect(kronorToOre(`12${NBSP}995,00`)).toBe(1299500);
    expect(kronorToOre('149')).toBe(14900);
    expect(kronorToOre(' 0,05 kr')).toBe(5);
    expect(kronorToOre(`12${NBSP}995,00`)).toBe(1299500);
  });

  it('rejects what is not a price', () => {
    expect(kronorToOre('')).toBeUndefined();
    expect(kronorToOre('-5')).toBeUndefined();
    expect(kronorToOre('abc')).toBeUndefined();
    expect(kronorToOre('1,234')).toBeUndefined();
  });

  it('round-trips with oreToKronorInput', () => {
    expect(oreToKronorInput(129950)).toBe('1299,50');
    expect(kronorToOre(oreToKronorInput(129950))).toBe(129950);
  });
});

describe('formatRelativeTime', () => {
  const now = Date.parse('2026-12-04T12:00:00Z');

  it('says just now under a minute', () => {
    expect(formatRelativeTime('2026-12-04T11:59:30Z', now)).toBe('just now');
  });

  it('uses the largest whole unit', () => {
    expect(formatRelativeTime('2026-12-04T11:57:00Z', now)).toBe('3 minutes ago');
    expect(formatRelativeTime('2026-12-04T10:00:00Z', now)).toBe('2 hours ago');
    expect(formatRelativeTime('2026-12-03T12:00:00Z', now)).toBe('yesterday');
  });
});

describe('initials and availability', () => {
  it('takes up to two initials', () => {
    expect(initials('Expedition tent')).toBe('ET');
    expect(initials('Day pack 20 l')).toBe('DP');
    expect(initials('Mug')).toBe('M');
  });

  it('says how many are in stock', () => {
    expect(formatAvailability(12)).toBe('12 in stock');
    expect(formatAvailability(0)).toBe('Out of stock');
  });
});
