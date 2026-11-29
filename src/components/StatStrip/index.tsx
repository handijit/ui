import { type FC, memo, type ReactNode } from 'react';

import { cx } from '../../helpers/class-name.helper';
import { clampTitle } from '../../helpers/text.helper';

import styles from './index.module.scss';

/** One fact: the value is read first, then its label ("12 yıl" · "tecrübe"). */
export type StatStripItem = {
  value: ReactNode;
  label: ReactNode;
  /**
   * A second, smaller line under the label (3.10): the context of the value ("Limit ₺1.200.000"
   * under "Kullanılabilir limit"), so the label itself stays one short line.
   */
  hint?: ReactNode;
};

/**
 * `page`: on a theme surface, no frame. `card` (3.10): its own card surface (fill, hairline,
 * radius), labels on one line — a dealer's balance strip, a dashboard's figures. `brand`: the deep
 * strip at the foot of a `BrandSurface`, full width.
 */
export type StatStripVariant = 'page' | 'card' | 'brand';

type Props = {
  items: readonly StatStripItem[];
  variant?: StatStripVariant;
  /** Names the list when the facts need a context ("Han Dijit in numbers"). */
  'aria-label'?: string;
  className?: string;
  testId?: string;
};

/**
 * StatStrip — a row of short facts (value and label) separated by thin dividers: the trust
 * line under a hero or at the foot of the brand surface, or (`card`, 3.10) a figures strip on its
 * own card. A list, read value then label; the dividers are borders, never content. Rows wrap on a
 * narrow screen and a wrapped row starts without a divider. On a card a label is one line with an
 * ellipsis and its full text in the tooltip; the context goes to `hint`.
 * @example <StatStrip variant="card" items={[{ value: <Price value="1.043.647,00" size="inherit" />, label: 'Kullanılabilir limit', hint: 'Limit ₺1.200.000,00' }]} />
 */
const StatStrip: FC<Props> = ({
  items,
  variant = 'page',
  'aria-label': ariaLabel,
  className,
  testId,
}) => (
  /*
   * `role="list"`: Safari drops the list semantics of a `ul` whose markers are removed, and the
   * count ("list, 4 items") is what tells a screen reader these facts belong together.
   */
  <ul
    role="list"
    className={cx(styles.strip, styles[`strip--${variant}`], className)}
    aria-label={ariaLabel}
    data-testid={testId}
  >
    {items.map((item, index) => (
      // The facts are a fixed, ordered list given at once: the position is their identity.
      <li key={index} className={styles.strip__item}>
        <span className={styles.strip__value}>{item.value}</span>{' '}
        <span className={styles.strip__label} title={clampTitle(item.label)}>
          {item.label}
        </span>
        {item.hint !== undefined && (
          <>
            {' '}
            <span className={styles.strip__hint} title={clampTitle(item.hint)}>
              {item.hint}
            </span>
          </>
        )}
      </li>
    ))}
  </ul>
);

export default /*#__PURE__*/ memo(StatStrip) as typeof StatStrip;
