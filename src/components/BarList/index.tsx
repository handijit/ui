import { type FC, memo, type ReactNode } from 'react';

import { cx } from '../../helpers/class-name.helper';
import { named } from '../../helpers/component.helper';
import { formatNumber, formatPercent } from '../../helpers/format.helper';
import type { UiLinkExtraProps } from '../../types/link.type';
import UiLink from '../Link';

import styles from './index.module.scss';

export type BarListItem = {
  id: string;
  /** What the row counts ("Bakım", a customer's name). One line; a longer one ends in "…". */
  label: string;
  /** The row's amount, the length of its bar. A negative one counts as 0. */
  value: number;
  /** The value as written (`formatMoney(value)` → "1.250,00 TL"). Default `formatNumber(value)`. */
  valueText?: ReactNode;
  /** The address of the row's records; the label becomes a link. */
  href?: string;
  /** One line of context under the bar ("12 iş"). */
  note?: ReactNode;
};

type Props = {
  /** The rows, largest first: the caller decides the order and how many. */
  items: readonly BarListItem[];
  /** The list's accessible name ("Gelir dağılımı"); a visible heading above it says the same. */
  ariaLabel: string;
  /** What is written when no row has an amount ("Bu dönemde kayıt yok."). */
  emptyText: string;
  /**
   * Each row's share of `total`, "%18", after its value; the bar is that share. Default `true`.
   * `false`: no share, and the bars scale to the largest row.
   */
  isShareShown?: boolean;
  /** The whole the shares are of; default the sum of the rows. A top-N list passes the period total. */
  total?: number;
  /** Extra props for the router's links. */
  linkProps?: UiLinkExtraProps;
  className?: string;
  testId?: string;
};

/* The shortest bar drawn: a row with a tiny share still shows a mark on its track. */
const MIN_FILL_PERCENT = 1.5;

/**
 * BarList (4.9) — a ranked list of horizontal bars: one series, so no legend and no axis. Each row
 * writes its value (and its share) beside its label, so the list is its own table; the bars are
 * decoration for the eye (`aria-hidden`). For a trend or a comparison of series use `/charts`.
 * @example <BarList ariaLabel="Gelir dağılımı" emptyText="Bu dönemde kayıt yok." items={[{ id: 'bakim', label: 'Bakım', value: 125000, valueText: formatMoney(125000) }]} />
 */
const BarList: FC<Props> = ({
  items,
  ariaLabel,
  emptyText,
  isShareShown = true,
  total: totalProp,
  linkProps,
  className,
  testId,
}) => {
  const values = items.map(item => Math.max(0, item.value));
  const max = Math.max(0, ...values);
  if (max === 0)
    return (
      <p className={cx(styles.barList__empty, className)} data-testid={testId}>
        {emptyText}
      </p>
    );

  const total = totalProp ?? values.reduce((sum, value) => sum + value, 0);
  return (
    <ol className={cx(styles.barList, className)} aria-label={ariaLabel} data-testid={testId}>
      {items.map((item, index) => {
        const value = values[index] as number;
        const share = total > 0 ? value / total : 0;
        const fill = isShareShown ? share : value / max;
        return (
          <li key={item.id} className={styles.barList__row}>
            <div className={styles.barList__head}>
              {item.href ? (
                <UiLink
                  href={item.href}
                  className={cx(styles.barList__label, styles.barList__link)}
                  {...linkProps}
                >
                  {item.label}
                </UiLink>
              ) : (
                <span className={styles.barList__label}>{item.label}</span>
              )}
              <span className={styles.barList__value}>
                {item.valueText ?? formatNumber(item.value)}
                {isShareShown && (
                  <span className={styles.barList__share}> · {formatPercent(share * 100, 0)}</span>
                )}
              </span>
            </div>
            <span className={styles.barList__track} aria-hidden>
              <span
                className={styles.barList__fill}
                style={{ width: `${Math.min(100, Math.max(MIN_FILL_PERCENT, fill * 100))}%` }}
              />
            </span>
            {item.note && <span className={styles.barList__note}>{item.note}</span>}
          </li>
        );
      })}
    </ol>
  );
};

export default /*#__PURE__*/ memo(/*#__PURE__*/ named(BarList, 'BarList')) as typeof BarList;
