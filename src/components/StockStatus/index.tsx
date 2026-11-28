import { type FC, memo, type ReactNode } from 'react';

import { cx } from '../../helpers/class-name.helper';
import { named } from '../../helpers/component.helper';
import Tooltip from '../Tooltip';

import styles from './index.module.scss';

/**
 * `available` in stock (cobalt, a filled dot) · `limited` low or on supply (ink, a ring) ·
 * `unavailable` out of stock (red, a filled dot). The shape and the words carry it as well.
 */
export type StockTone = 'available' | 'limited' | 'unavailable';

/** One line of the warehouse breakdown: "İstanbul" · "24". */
export type StockBreakdownItem = { label: string; value: ReactNode };

type Props = {
  tone: StockTone;
  /** The words: "Stokta (24)", "Son 3 adet", "2 günde tedarik", "Stokta yok". */
  label: string;
  /** Per-warehouse stock, shown in a tooltip on the status (hover, focus, long press). */
  breakdown?: StockBreakdownItem[];
  className?: string;
  testId?: string;
};

/**
 * StockStatus (3.8) — a stock state in colour, shape AND words, on one line: a dot and the label,
 * with the warehouse breakdown in a tooltip. The same in a card, a table row and a product page.
 * @example <StockStatus tone="available" label="Stokta (24)" breakdown={[{ label: 'İstanbul', value: 20 }, { label: 'Ankara', value: 4 }]} />
 */
const StockStatus: FC<Props> = ({ tone, label, breakdown = [], className, testId }) => {
  const hasBreakdown = breakdown.length > 0;
  const status = (
    <span
      className={cx(styles.stock, styles[`stock--${tone}`], className)}
      title={hasBreakdown ? undefined : label}
      data-testid={testId}
    >
      <span aria-hidden className={styles.stock__dot} />
      <span className={styles.stock__label}>{label}</span>
    </span>
  );

  if (!hasBreakdown) return status;

  return (
    <Tooltip
      content={
        <span className={styles.breakdown}>
          {breakdown.map(item => (
            <span key={item.label} className={styles.breakdown__row}>
              <span>{item.label}</span>
              <span className={styles.breakdown__value}>{item.value}</span>
            </span>
          ))}
        </span>
      }
    >
      {status}
    </Tooltip>
  );
};

export default /*#__PURE__*/ memo(
  /*#__PURE__*/ named(StockStatus, 'StockStatus'),
) as typeof StockStatus;
