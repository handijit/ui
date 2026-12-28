/**
 * A SCALED INTEGER as a person types and reads it — the text side of `ScaledInput` (2.4).
 *
 * The value is a safe integer that carries `scaleDigits` decimal places (`123456` at 2 is
 * "1.234,56"): the scaled types of the data contract (`Kurus`, `Qty4`, `Price4`, `Rate6`, `Pct2`).
 * Nothing here goes through a float: the digits are read as text and put together with `BigInt`,
 * so "0,1" at 2 is exactly `10`, never `10.000000000000002`.
 *
 * ⚠ The GRAMMAR is the data contract's (§4.3), pinned by the vectors in `__tests__/helpers/scaled-number.helper.test.ts`:
 * the comma is the decimal point; with a comma, dots may only group the whole part by three;
 * without one, a dot followed by groups of three groups thousands ("1.250" is 1250) unless the
 * first group starts with zero ("0.250" is 0,25), and any other single dot is the point ("12.5"
 * is 12,5 — the dot key of a number pad). A dot with more digits after it than the field has
 * decimals waits for its group to be complete ("125.0" on the way to "125.000" in a field of whole
 * numbers). With `isCommaGrouping` (an amount of money) a comma followed by exactly three digits
 * groups thousands too: "1,500" is 1500. `ui` depends on no decimal library; the test table is the
 * reference for the grammar.
 */

/** Text the field cannot hold: the keystroke that produced it is refused. */
export const REFUSED = Symbol('refused');

export type ScaledReadOptions = {
  /** Decimal places the integer carries. */
  scaleDigits: number;
  /** Decimal places a person may type (≤ `scaleDigits`). */
  maxFractionDigits: number;
  /** The smallest value; a minus sign is refused when it is 0 or more. */
  min: number;
  /** The largest value; a keystroke past it is refused. */
  max: number;
  /** A comma before exactly three digits groups thousands ("1,500" is 1500); off by default. */
  isCommaGrouping?: boolean;
};

/**
 * What the typed text means: a scaled integer, `null` (nothing yet, or a number still being
 * typed that is not one on its own: "-", ",", "1.250.0"), or `REFUSED` (no number starts this
 * way, or it has more decimals than allowed, or it is out of range).
 */
export type ScaledReading = number | null | typeof REFUSED;

/** The whole part grouped by three, every group complete: "1.250", "12.345.678". */
const THOUSANDS = /^[1-9]\d{0,2}(\.\d{3})+$/;
/** On the way to `THOUSANDS`: the last group may still be short ("1.250.0"). */
const THOUSANDS_PREFIX = /^[1-9]\d{0,2}(\.\d{3})*\.\d{0,3}$/;

/** Thousands grouped with commas, every group complete: "1,500", "12,345,678". */
const COMMA_THOUSANDS = /^-?[1-9]\d{0,2}(,\d{3})+$/;
/** On the way to `COMMA_THOUSANDS` past what a decimal comma can mean ("1,500,0"). */
const COMMA_THOUSANDS_PREFIX = /^-?[1-9]\d{0,2}(,\d{3})*,\d{0,3}$/;

/**
 * Drops spaces anywhere and signs around the number (a currency code, "%", a plus) — a pasted
 * "1.234,56 TL" reads. A letter INSIDE the number stays and refuses it: "1e3" is not 13.
 */
export const cleanScaledText = (input: string): string =>
  input.replace(/\s/g, '').replace(/^[^\d.,-]+|[^\d.,-]+$/g, '');

/** Sign, whole digits and fraction digits of a complete number, or `null`. */
const split = (text: string): { isNegative: boolean; whole: string; fraction: string } | null => {
  const isNegative = text.startsWith('-');
  const body = isNegative ? text.slice(1) : text;
  const [whole, fraction, ...more] = body.split(',') as [string, ...string[]];

  if (more.length > 0 || body.includes('-')) return null;

  if (fraction !== undefined) {
    if (fraction.includes('.')) return null;
    if (whole.includes('.') && !THOUSANDS.test(whole)) return null;

    return { isNegative, whole: whole.replaceAll('.', ''), fraction };
  }

  if (THOUSANDS.test(whole)) return { isNegative, whole: whole.replaceAll('.', ''), fraction: '' };

  const [integer, point, ...rest] = whole.split('.') as [string, ...string[]];
  if (rest.length > 0) return null;

  return { isNegative, whole: integer, fraction: point ?? '' };
};

/** Reads cleaned text whose comma, if any, is the decimal point. */
const readPlainText = (text: string, options: ScaledReadOptions): ScaledReading => {
  const parts = split(text);

  if (!parts) {
    /* Not a number, but maybe the start of one: "1.250.0" on the way to "1.250.000". */
    const body = text.startsWith('-') ? text.slice(1) : text;
    return THOUSANDS_PREFIX.test(body) && (options.min < 0 || !text.startsWith('-'))
      ? null
      : REFUSED;
  }

  const { isNegative, whole } = parts;
  if (isNegative && options.min >= 0) return REFUSED;
  const allowedFraction = Math.min(options.maxFractionDigits, options.scaleDigits);
  /*
   * Zeros past the allowed decimals say nothing: "1.500,00" in whole units is 1500. Not three digits
   * of money after its comma: "1234,500" may as well mean a million.
   */
  const isAmbiguous = options.isCommaGrouping === true && parts.fraction.length > 2;
  const rest = text.includes(',') && !isAmbiguous ? parts.fraction.slice(allowedFraction) : '';
  const fraction = /^0+$/.test(rest) ? parts.fraction.slice(0, allowedFraction) : parts.fraction;
  if (fraction.length > allowedFraction) {
    /* "125.0" on the way to "125.000": a dot may still turn out to group thousands. */
    const body = isNegative ? text.slice(1) : text;
    return THOUSANDS_PREFIX.test(body) ? null : REFUSED;
  }
  if (whole === '' && fraction === '') return null;

  const magnitude = BigInt(`${whole}${fraction.padEnd(options.scaleDigits, '0')}`);
  const signed = isNegative ? -magnitude : magnitude;

  const isTooLarge = signed > BigInt(Math.trunc(options.max));
  /* Under a positive `min` the field still takes the digits on the way up ("0" towards "5"). */
  const isTooSmall = signed < BigInt(Math.trunc(Math.min(options.min, 0)));
  if (isTooLarge || isTooSmall) return REFUSED;

  /* No negative zero: "-0" is 0. */
  return Number(signed) + 0;
};

/** Reads typed text as a scaled integer; see `ScaledReading`. */
export const readScaledText = (input: string, options: ScaledReadOptions): ScaledReading => {
  const cleaned = cleanScaledText(input);
  if (/[^\d.,-]/.test(cleaned)) return REFUSED;
  /* Nothing but letters is no empty field: "abc" typed over an amount must not clear it. */
  if (cleaned === '' && input.trim() !== '') return REFUSED;
  const isGroupedByComma = options.isCommaGrouping === true && COMMA_THOUSANDS.test(cleaned);
  const text = isGroupedByComma ? cleaned.replaceAll(',', '') : cleaned;
  const reading = readPlainText(text, options);

  return reading === REFUSED &&
    options.isCommaGrouping === true &&
    !isGroupedByComma &&
    COMMA_THOUSANDS_PREFIX.test(text) &&
    (options.min < 0 || !text.startsWith('-'))
    ? null
    : reading;
};

export type ScaledFormatOptions = {
  /** Decimal places the integer carries. */
  scaleDigits: number;
  /** Decimal places always shown ("12,50" at 2); trailing zeros past them are dropped. */
  minFractionDigits: number;
  /** Groups the whole part by three with a dot ("1.234,5"); off while the field is edited. */
  isGrouped: boolean;
};

/**
 * A scaled integer as text: `123450` at 2 → "1.234,50" (min 2) or "1234,5" (min 0, ungrouped).
 * Every carried digit that is not a trailing zero is shown — the field never hides part of the
 * value it holds.
 */
export const formatScaledValue = (value: number, options: ScaledFormatOptions): string => {
  const { scaleDigits, minFractionDigits, isGrouped } = options;
  const digits = String(Math.abs(value)).padStart(scaleDigits + 1, '0');
  const whole = digits.slice(0, digits.length - scaleDigits);
  const fraction = digits.slice(digits.length - scaleDigits).replace(/0+$/, '');
  const shownFraction = fraction.padEnd(Math.min(minFractionDigits, scaleDigits), '0');
  const shownWhole = isGrouped ? whole.replace(/\B(?=(\d{3})+(?!\d))/g, '.') : whole;
  const sign = value < 0 ? '-' : '';

  return `${sign}${shownWhole}${shownFraction === '' ? '' : `,${shownFraction}`}`;
};
