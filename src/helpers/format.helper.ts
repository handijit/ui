/**
 * The one set of display formats (3.25, TASARIM §9): the same text on the screen, in a document
 * and in an export. Turkish forms only; a value that does not parse is shown as it was given, so a
 * formatter never hides data.
 */

/** What an empty amount, number or date reads as. */
export const EMPTY_VALUE = '–';

const TIME_ZONE = 'Europe/Istanbul';

const isBlank = (value: unknown): value is null | undefined | '' =>
  value === null || value === undefined || value === '';

/** "1234567" → "1.234.567". */
const groupDigits = (digits: string): string => digits.replace(/\B(?=(\d{3})+(?!\d))/g, '.');

/** How `formatMoney` writes an amount (4.9). */
export type FormatMoneyOptions = {
  /**
   * The two decimals (default `true`, TASARIM §9). `false` rounds half away from zero to the whole
   * unit and writes none ("1.235 TL"): for a summary whose every amount is whole, so its lines add
   * up on screen.
   */
  fraction?: boolean;
  /** `negative` (default): a sign only before a negative amount; `always`: "+" before a positive one. */
  sign?: 'negative' | 'always';
};

/**
 * An amount in kuruş (an integer: 123456 is 1.234,56) as "1.234,56 TL": always two decimals, the
 * currency after a space. A fractional kuruş is rounded half away from zero. `options.fraction`
 * false writes the whole unit ("1.235 TL"), `options.sign` "always" a "+" before a positive amount.
 * @example formatMoney(123456) // "1.234,56 TL"; formatMoney(-5, 'USD') // "−0,05 USD" (U+2212, as `Price` and @handijitcom/tr)
 */
export const formatMoney = (
  kurus: number | bigint | null | undefined,
  currency = 'TL',
  { fraction = true, sign = 'negative' }: FormatMoneyOptions = {},
): string => {
  if (isBlank(kurus) || (typeof kurus === 'number' && !Number.isFinite(kurus))) return EMPTY_VALUE;
  const whole =
    typeof kurus === 'bigint' ? kurus : BigInt(Math.sign(kurus) * Math.round(Math.abs(kurus)));
  const isNegative = whole < 0n;
  const absolute = isNegative ? -whole : whole;
  /* Rounded before the sign is chosen: -0,49 TL as a whole unit is "0 TL", not "-0 TL". */
  const units = fraction ? absolute / 100n : (absolute + 50n) / 100n;
  const text = fraction
    ? `${groupDigits(units.toString())},${(absolute % 100n).toString().padStart(2, '0')}`
    : groupDigits(units.toString());
  const isZero = fraction ? absolute === 0n : units === 0n;
  const signText = isZero ? '' : isNegative ? '−' : sign === 'always' ? '+' : '';
  return `${signText}${text} ${currency}`;
};

/**
 * A count or a measure: "1.234", "12,5". At most `maxDecimals` decimals (default 2), trailing
 * zeros dropped. A year is not a number to group: write it as it is.
 */
export const formatNumber = (value: number | null | undefined, maxDecimals = 2): string => {
  if (isBlank(value) || !Number.isFinite(value)) return EMPTY_VALUE;
  const factor = 10 ** maxDecimals;
  const rounded = Math.round(Math.abs(value) * factor) / factor;
  const [integer, fraction] = rounded.toFixed(maxDecimals).split('.') as [string, string?];
  const decimals = (fraction ?? '').replace(/0+$/, '');
  const sign = value < 0 && rounded !== 0 ? '-' : '';
  return `${sign}${groupDigits(integer)}${decimals ? `,${decimals}` : ''}`;
};

/** A percentage: 18 → "%18", 12.5 → "%12,5". */
export const formatPercent = (value: number | null | undefined, maxDecimals = 2): string =>
  isBlank(value) || !Number.isFinite(value) ? EMPTY_VALUE : `%${formatNumber(value, maxDecimals)}`;

const CALENDAR_DATE = /^(\d{4})-(\d{2})-(\d{2})$/;

const dayParts = (date: Date) => {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: TIME_ZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(date);
  const part = (type: Intl.DateTimeFormatPartTypes): string =>
    (parts.find(item => item.type === type) as Intl.DateTimeFormatPart).value;
  return {
    day: `${part('day')}.${part('month')}.${part('year')}`,
    time: `${part('hour')}:${part('minute')}`,
  };
};

const toDate = (value: Date | string | number): Date | undefined => {
  const date = value instanceof Date ? value : new Date(value);
  return Number.isNaN(date.getTime()) ? undefined : date;
};

/**
 * A day as "14.12.2026". A calendar date ("2026-12-14") is written as it is; an instant (a `Date`,
 * an ISO time, epoch milliseconds) is shown on its Istanbul day.
 */
export const formatDate = (value: Date | string | number | null | undefined): string => {
  if (isBlank(value)) return EMPTY_VALUE;
  if (typeof value === 'string') {
    const calendar = CALENDAR_DATE.exec(value.trim());
    if (calendar) return `${calendar[3]}.${calendar[2]}.${calendar[1]}`;
  }
  const date = toDate(value);
  return date ? dayParts(date).day : String(value);
};

/** An instant as "14.12.2026 09:30", in Istanbul time. */
export const formatDateTime = (value: Date | string | number | null | undefined): string => {
  if (isBlank(value)) return EMPTY_VALUE;
  const date = toDate(value);
  if (!date) return String(value);
  const { day, time } = dayParts(date);
  return `${day} ${time}`;
};

/**
 * A Turkish phone number as "0532 900 00 00", from any way it is written ("+90 532 900 0000",
 * "05329000000", "5329000000"). Anything else is shown trimmed, as given.
 */
export const formatPhone = (value: string | null | undefined): string => {
  if (isBlank(value)) return EMPTY_VALUE;
  let digits = value.replace(/\D/g, '');
  if (digits.length === 12 && digits.startsWith('90')) digits = digits.slice(2);
  if (digits.length === 11 && digits.startsWith('0')) digits = digits.slice(1);
  if (digits.length !== 10) return value.trim();
  return `0${digits.slice(0, 3)} ${digits.slice(3, 6)} ${digits.slice(6, 8)} ${digits.slice(8)}`;
};

const PLATE = /^(\d{2})([A-ZÇĞİÖŞÜ]{1,3})(\d{2,4})$/;

/**
 * A licence plate as "34 ABC 123": Turkish capitals, a space between the province, the letters and
 * the number. A plate of another shape is upper-cased with its runs of space made one.
 */
export const formatPlate = (value: string | null | undefined): string => {
  if (isBlank(value)) return EMPTY_VALUE;
  const upper = value.trim().toLocaleUpperCase('tr-TR');
  const parts = PLATE.exec(upper.replace(/[\s-]/g, ''));
  return parts ? `${parts[1]} ${parts[2]} ${parts[3]}` : upper.replace(/\s+/g, ' ');
};

/** An IBAN in groups of four: "TR12 0006 4000 0011 2345 6789 01". */
export const formatIban = (value: string | null | undefined): string => {
  if (isBlank(value)) return EMPTY_VALUE;
  const compact = value.replace(/\s/g, '').toUpperCase();
  return compact.replace(/(.{4})(?=.)/g, '$1 ');
};
