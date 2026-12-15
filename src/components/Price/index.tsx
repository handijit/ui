'use client';

import { type FC, memo, type ReactNode } from 'react';

import { cx } from '../../helpers/class-name.helper';
import { resolveLabel } from '../../helpers/label.helper';
import { useUi } from '../../theme/context';
import type { BadgeTone } from '../Badge';

import styles from './index.module.scss';

/** `prefix`: "₺2.649,57". `suffix`: "2.649,57₺". */
export type PriceCurrencyPosition = 'prefix' | 'suffix';

type Props = {
  /** BİÇİMLENMİŞ tutar: "1.299,90". */
  value: string;
  /** Para birimi simgesi ya da kodu. */
  currency?: string;
  /**
   * Where the symbol sits. Default: `prefix` for "₺" — the ecosystem's lira format, as
   * `@handijitcom/tr` `formatLira` writes it ("₺2.649,57", "-₺0,05", no space) — and `suffix` for any
   * other symbol or code ("2.649,57 TL" style, as before 3.2.1).
   */
  currencyPosition?: PriceCurrencyPosition;
  /** Değeri `Intl.NumberFormat` ile biçimlendirir. */
  isFormatted?: boolean;
  /** Üstü çizili liste fiyatı; indirim varsa verilir (biçimlenmiş). */
  listValue?: string;
  /** İndirim oranı (tam sayı yüzde). */
  discountPercent?: number;
  /** İndirim rozetinin metnini üretir ("%20", "-20%"). */
  formatDiscount?: (percent: number) => string;
  /**
   * The discount badge's tone (4.6), default `success`: a discount is good news, and red is for a
   * problem only (TASARIM §7). The same option as `@handijitcom/ui-native`'s `Price`.
   */
  discountTone?: BadgeTone;
  /**
   * `inherit` (3.7) takes the size of the surrounding text: a price inside a `StatCard` value, a
   * `TotalsList` row or a table cell follows that slot instead of bringing its own size.
   */
  size?: 'sm' | 'md' | 'lg' | 'xl' | 'inherit';
  className?: string;
  testId?: string;
};

/** The lira sign: written before the amount by default (3.2.1). */
const LIRA_SIGN = '₺';
/* A leading minus (ASCII or U+2212) stays in front of a prefixed symbol: "−₺0,05". */
const SIGN = /^[-\u2212]/;
/*
 * 3.7: the minus is drawn as the typographic minus (U+2212), as wide as a digit and level with
 * the plus — "−₺1.229,00". The hyphen of "-₺1.229,00" was half a digit wide and sat low, so a
 * negative amount did not line up under a positive one and was easy to miss.
 */
const MINUS = '\u2212';
const withMinus = (text: string): string => (SIGN.test(text) ? `${MINUS}${text.slice(1)}` : text);

/** Tutar gösterimi. */
const Price: FC<Props> = ({
  value,
  currency,
  currencyPosition,
  listValue,
  discountPercent,
  formatDiscount = percent => `%${percent}`,
  discountTone = 'success',
  isFormatted,
  size = 'md',
  className,
  testId,
}) => {
  const { labels } = useUi();
  const symbol = resolveLabel('Price.currency', currency, labels?.currency);
  const isPrefix = (currencyPosition ?? (symbol === LIRA_SIGN ? 'prefix' : 'suffix')) === 'prefix';

  /* BICIMLENDIRME OPSIYONEL ve yerel ayara BAGLI. */
  const format = (raw: string): string => {
    if (!isFormatted || !labels?.locale) return raw;

    /* RAKAM ICERMEYEN deger biciMLENDIRILMEZ. */
    if (!/\d/.test(raw)) return raw;

    const numeric = Number(
      raw
        .replace(/[^\d.,-]/g, '')
        .replace(/\.(?=\d{3}\b)/g, '')
        .replace(',', '.'),
    );
    if (!Number.isFinite(numeric)) return raw;

    try {
      return new Intl.NumberFormat(labels.locale).format(numeric);
    } catch {
      return raw;
    }
  };

  const amount = (raw: string): ReactNode => {
    const text = withMinus(format(raw));
    if (!isPrefix) {
      return (
        <>
          {text}
          <span className={styles.price__currency}>{symbol}</span>
        </>
      );
    }

    const sign = SIGN.test(text) ? MINUS : '';
    return (
      <>
        {sign}
        <span className={cx(styles.price__currency, styles['price__currency--prefix'])}>
          {symbol}
        </span>
        {text.slice(sign.length)}
      </>
    );
  };

  return (
    // 3.26: marked as an amount for the design standard's check (an amount without its currency).
    <span
      className={cx(styles.price, styles[`price--${size}`], className)}
      data-testid={testId}
      data-qa-kind="money"
    >
      <span className={styles.price__current}>{amount(value)}</span>

      {listValue && <s className={styles.price__list}>{amount(listValue)}</s>}

      {/* `isDefined` DEGIL acik karsilastirma: handy-utils'in koruyucusu
        `Exclude<any, …>` donuyor ve TypeScript'te daraltma uretmiyor. */}
      {discountPercent !== undefined && discountPercent > 0 && (
        <span className={cx(styles.price__discount, styles[`price__discount--${discountTone}`])}>
          {formatDiscount(discountPercent)}
        </span>
      )}
    </span>
  );
};

export default /*#__PURE__*/ memo(Price) as typeof Price;
