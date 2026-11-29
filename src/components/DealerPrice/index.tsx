'use client';

import { memo, type ReactNode } from 'react';

import { InfoCircle } from 'react-bootstrap-icons';

import { cx } from '../../helpers/class-name.helper';
import { named } from '../../helpers/component.helper';
import { resolveLabel } from '../../helpers/label.helper';
import { useUi } from '../../theme/context';
import Disclosure from '../Disclosure';
import Price from '../Price';
import Tooltip from '../Tooltip';

import styles from './index.module.scss';

/** One line of the discount breakdown: "Bayi grubu · %10", "Kampanya · ₺42,00". */
export type DealerPriceBreakdownItem = {
  label: ReactNode;
  value: ReactNode;
};

export type DealerPriceLabels = {
  vatExcluded: string;
  vatIncluded: string;
  list: string;
  breakdown: string;
};

/**
 * `lg` the product page · `md` a card and the quick view · `sm` a table cell and the cart: two
 * lines (net, then VAT included); the list price and the discount go to their own columns.
 */
export type DealerPriceSize = 'sm' | 'md' | 'lg';

type Props = {
  /** The net price excluding VAT, formatted ("1.221,80"): the value a dealer compares. */
  net?: string;
  /** The net price including VAT, formatted. */
  netWithVat?: string;
  /** The list price excluding VAT, formatted: struck through when a discount applies. */
  list?: string;
  /** The list price including VAT, formatted. */
  listWithVat?: string;
  /** The discount in whole percent: a small solid badge. */
  discountPercent?: number;
  /** The discount amount, formatted ("268,20"): a tinted badge beside the percent. */
  discountAmount?: string;
  /** The currency sign; the provider's `labels.currency` by default (`Price`). */
  currency?: string;
  /**
   * Where the discount comes from (group, brand, campaign): lines or your own content. A tooltip
   * on an info button at `sm` and `md`, an expandable section at `lg`.
   */
  breakdown?: ReactNode | readonly DealerPriceBreakdownItem[];
  /** Default `md`. */
  size?: DealerPriceSize;
  /** `end` in a table's money column (the figures line up at the right); default `start`. */
  align?: 'start' | 'end';
  /**
   * A visitor's price (3.10): this replaces the net, VAT and discount lines ("Fiyat için giriş
   * yapın" + sign-in links). A list price passed with it is shown as it is, not struck.
   */
  signIn?: ReactNode;
  labels?: Partial<DealerPriceLabels>;
  className?: string;
  testId?: string;
};

const NET_SIZE = { sm: 'sm', md: 'md', lg: 'xl' } as const;

const isItems = (value: Props['breakdown']): value is readonly DealerPriceBreakdownItem[] =>
  Array.isArray(value);

/**
 * DealerPrice (3.10) — the one price anatomy of the B2B portal, the same on the product page, in
 * a card, a row, a table and the cart: the net price excluding VAT first (the value compared),
 * the price including VAT under it, the list price (excluding / including VAT) struck through with
 * the discount as a percent badge and an amount badge, and where the discount comes from in a
 * tooltip or an expandable section. Figures are tabular and the currency follows `Price`.
 * @example <DealerPrice size="lg" net="1.221,80" netWithVat="1.466,16" list="1.490,00" listWithVat="1.788,00" discountPercent={18} discountAmount="268,20" breakdown={[{ label: 'Bayi grubu', value: '%10' }, { label: 'Kampanya', value: '%8' }]} />
 * @example <DealerPrice size="sm" align="end" net="1.221,80" netWithVat="1.466,16" />
 */
const DealerPrice = ({
  net,
  netWithVat,
  list,
  listWithVat,
  discountPercent,
  discountAmount,
  currency,
  breakdown,
  size = 'md',
  align = 'start',
  signIn,
  labels: labelProps,
  className,
  testId,
}: Props) => {
  const { labels: config } = useUi();
  const text = config?.dealerPrice;
  const isVisitor = signIn !== undefined;
  const hasDiscount = !isVisitor && discountPercent !== undefined && discountPercent > 0;
  const hasList = list !== undefined || listWithVat !== undefined;
  /* A table cell keeps two lines: the list price and the discount have their own columns. */
  const showsList = hasList && (size !== 'sm' || isVisitor);
  const breakdownLabel =
    breakdown === undefined
      ? ''
      : resolveLabel('DealerPrice.labels.breakdown', labelProps?.breakdown, text?.breakdown);

  const amount = (value: string, priceSize: 'inherit' | 'sm' | 'md' | 'xl' = 'inherit') => (
    <Price value={value} currency={currency} size={priceSize} />
  );
  /*
   * A quiet amount: the colour and weight of its line (`text-3` list price, the badge's tint).
   * Struck, the line goes on `Price` itself — `Price` is inline-flex, an atomic box that a
   * surrounding `<s>` does not decorate (the 3.10 draft's list price was not struck).
   */
  const quiet = (value: string, isStruck = false) => (
    <Price
      value={value}
      currency={currency}
      size="inherit"
      className={cx(styles.quiet, isStruck && styles.struck)}
    />
  );

  const breakdownBody =
    breakdown === undefined ? null : isItems(breakdown) ? (
      <span className={styles.breakdown}>
        {breakdown.map((item, index) => (
          // The lines are a fixed, ordered list given at once: the position is their identity.
          <span key={index} className={styles.breakdown__row}>
            <span className={styles.breakdown__label}>{item.label}</span>{' '}
            <span className={styles.breakdown__value}>{item.value}</span>
          </span>
        ))}
      </span>
    ) : (
      breakdown
    );

  const info = breakdownBody !== null && size !== 'lg' && !isVisitor && (
    <Tooltip content={breakdownBody} side="bottom">
      <button type="button" className={styles.info} aria-label={breakdownLabel}>
        <InfoCircle aria-hidden />
      </button>
    </Tooltip>
  );

  const listLine = showsList && (
    <span className={styles.price__list}>
      <span className={styles.price__listLabel}>
        {resolveLabel('DealerPrice.labels.list', labelProps?.list, text?.list)}
      </span>{' '}
      {list !== undefined && (hasDiscount ? <s>{quiet(list, true)}</s> : quiet(list))}
      {listWithVat !== undefined && (
        <>
          {' '}
          <span className={styles.price__listVat}>
            {resolveLabel(
              'DealerPrice.labels.vatIncluded',
              labelProps?.vatIncluded,
              text?.vatIncluded,
            )}{' '}
            {hasDiscount ? <s>{quiet(listWithVat, true)}</s> : quiet(listWithVat)}
          </span>
        </>
      )}
    </span>
  );

  const badges = hasDiscount && size !== 'sm' && (
    <span className={styles.price__badges}>
      <span className={styles.badge}>%{discountPercent}</span>
      {/* A reduction: `Price` writes the typographic minus before the sign ("−₺268,20"). */}
      {discountAmount !== undefined && (
        <span className={cx(styles.badge, styles['badge--amount'])}>
          {quiet(`-${discountAmount}`)}
        </span>
      )}
    </span>
  );

  return (
    <div
      className={cx(
        styles.price,
        styles[`price--${size}`],
        styles[`price--${align}`],
        isVisitor && styles['price--visitor'],
        className,
      )}
      data-testid={testId}
    >
      {isVisitor ? (
        <div className={styles.price__signIn}>{signIn}</div>
      ) : (
        <>
          {net !== undefined && (
            <span className={styles.price__net}>
              {amount(net, NET_SIZE[size])}
              {size !== 'sm' && (
                <span className={styles.price__tag}>
                  {resolveLabel(
                    'DealerPrice.labels.vatExcluded',
                    labelProps?.vatExcluded,
                    text?.vatExcluded,
                  )}
                </span>
              )}
              {info}
            </span>
          )}
          {netWithVat !== undefined && (
            <span className={styles.price__vat}>
              {resolveLabel(
                'DealerPrice.labels.vatIncluded',
                labelProps?.vatIncluded,
                text?.vatIncluded,
              )}{' '}
              {amount(netWithVat)}
            </span>
          )}
        </>
      )}
      {(listLine || badges) && (
        <span className={styles.price__listRow}>
          {listLine}
          {badges}
        </span>
      )}
      {breakdownBody !== null && size === 'lg' && !isVisitor && (
        <Disclosure variant="plain" summary={breakdownLabel} className={styles.price__breakdown}>
          {breakdownBody}
        </Disclosure>
      )}
    </div>
  );
};

export default /*#__PURE__*/ memo(
  /*#__PURE__*/ named(DealerPrice, 'DealerPrice'),
) as typeof DealerPrice;
