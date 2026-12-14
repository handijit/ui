import {
  EMPTY_VALUE,
  formatDate,
  formatDateTime,
  formatIban,
  formatMoney,
  formatNumber,
  formatPercent,
  formatPhone,
  formatPlate,
} from '@/helpers/format.helper';

/* 3.25: the one set of display formats, TASARIM §9 row by row. */

describe('formatMoney', () => {
  it.each([
    [123456, undefined, '1.234,56 TL'],
    [0, undefined, '0,00 TL'],
    [5, 'USD', '0,05 USD'],
    [-123456789, undefined, '-1.234.567,89 TL'],
    [100.5, undefined, '1,01 TL'],
    [-100.5, undefined, '-1,01 TL'],
    [123456789012345678n, undefined, '1.234.567.890.123.456,78 TL'],
  ] as const)('%p kuruş → %s', (kurus, currency, text) => {
    expect(formatMoney(kurus, currency)).toBe(text);
  });

  it('reads an empty or broken amount as "–"', () => {
    expect(formatMoney(null)).toBe(EMPTY_VALUE);
    expect(formatMoney(undefined)).toBe(EMPTY_VALUE);
    expect(formatMoney(Number.NaN)).toBe(EMPTY_VALUE);
  });
});

describe('formatNumber and formatPercent', () => {
  it.each([
    [1234, '1.234'],
    [12.5, '12,5'],
    [1234567.891, '1.234.567,89'],
    [-0.001, '0'],
    [-12.5, '-12,5'],
    [0, '0'],
  ])('%p → %s', (value, text) => {
    expect(formatNumber(value)).toBe(text);
  });

  it('keeps the decimals asked for and writes a percentage with its sign first', () => {
    expect(formatNumber(1.23456, 4)).toBe('1,2346');
    expect(formatNumber(1234.6, 0)).toBe('1.235');
    expect(formatPercent(18)).toBe('%18');
    expect(formatPercent(12.5)).toBe('%12,5');
    expect(formatNumber(null)).toBe(EMPTY_VALUE);
    expect(formatPercent(undefined)).toBe(EMPTY_VALUE);
    expect(formatPercent(Number.POSITIVE_INFINITY)).toBe(EMPTY_VALUE);
  });
});

describe('formatDate and formatDateTime', () => {
  it('writes a calendar date as it is and an instant on its Istanbul day', () => {
    expect(formatDate('2026-12-14')).toBe('14.12.2026');
    expect(formatDate('2026-12-13T22:30:00Z')).toBe('14.12.2026');
    expect(formatDate(new Date('2026-12-14T06:30:00Z'))).toBe('14.12.2026');
    expect(formatDate(Date.UTC(2026, 11, 14, 6, 30))).toBe('14.12.2026');
    expect(formatDateTime('2026-12-14T06:30:00Z')).toBe('14.12.2026 09:30');
  });

  it('shows what it cannot read as given and an empty value as "–"', () => {
    expect(formatDate('yarın')).toBe('yarın');
    expect(formatDateTime('yarın')).toBe('yarın');
    expect(formatDate(null)).toBe(EMPTY_VALUE);
    expect(formatDateTime('')).toBe(EMPTY_VALUE);
  });
});

describe('formatPhone', () => {
  it.each([
    ['+905329000000', '0532 900 00 00'],
    ['05329000000', '0532 900 00 00'],
    ['532 900 00 00', '0532 900 00 00'],
    ['0 (212) 555 12 34', '0212 555 12 34'],
    [' 112 ', '112'],
  ])('%s → %s', (value, text) => {
    expect(formatPhone(value)).toBe(text);
  });

  it('reads an empty phone as "–"', () => {
    expect(formatPhone(undefined)).toBe(EMPTY_VALUE);
  });
});

describe('formatPlate and formatIban', () => {
  it.each([
    ['34abc123', '34 ABC 123'],
    ['06 çk 1234', '06 ÇK 1234'],
    ['34-a-12', '34 A 12'],
    ['cd  123  ab', 'CD 123 AB'],
  ])('plate %s → %s', (value, text) => {
    expect(formatPlate(value)).toBe(text);
  });

  it('groups an IBAN by four and reads empty values as "–"', () => {
    expect(formatIban('tr120006400000112345678901')).toBe('TR12 0006 4000 0011 2345 6789 01');
    expect(formatPlate(null)).toBe(EMPTY_VALUE);
    expect(formatIban('')).toBe(EMPTY_VALUE);
  });
});
