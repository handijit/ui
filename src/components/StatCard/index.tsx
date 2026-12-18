import { type FC, memo, type ReactNode } from 'react';

import { cx } from '../../helpers/class-name.helper';
import { named } from '../../helpers/component.helper';
import type { UiLinkExtraProps } from '../../types/link.type';
import type { StatTrend } from '../../types/stat.type';
import UiLink from '../Link';

import StatDelta from './StatDelta';
import styles from './index.module.scss';

/** `danger` draws the value in the danger colour: an amount that needs action (overdue > 0). */
export type StatCardTone = 'default' | 'danger';

type Props = {
  /** What is measured ("Vadesi geçmiş alacak"), in sentence case. 4.10: wraps, never cut. */
  label: string;
  /** The value itself, formatted: a string, a number or a `Price size="inherit"`. One line. */
  value: ReactNode;
  /** A unit after the value ("adet"). */
  unit?: string;
  /** The change ("%12", "+3"); drawn with `trend`. */
  delta?: string;
  trend?: StatTrend;
  /** Whether a rise is good (spending: `false`). Default `true`. */
  isUpPositive?: boolean;
  /** Context under the value ("12 sipariş", "geçen aya göre"). 4.10: wraps, never cut. */
  description?: ReactNode;
  /** An icon at the end of the label row (decorative). */
  icon?: ReactNode;
  tone?: StatCardTone;
  /**
   * 4.9: the address of what the card counts ("Vadesi geçmiş alacak" → the overdue list). The label
   * is the link and the whole card answers the pointer.
   */
  href?: string;
  /** Extra props for the router's link (`{ prefetch: false }`). */
  linkProps?: UiLinkExtraProps;
  /** `sm` 18px value for a dense row of six; `md` 22px (default). */
  size?: 'sm' | 'md';
  className?: string;
  testId?: string;
};

/**
 * StatCard (3.7) — THE key-figure pattern: the label with its icon at the end, the value on one line
 * in tabular figures, then the change and its context. Every row of KPIs uses it (`Stat` draws its
 * `card` variant with it). 4.10: the label and the context wrap instead of ending in "…" (TASARIM
 * §1: everything on screen is complete). 4.10.1: label, value, context in three fixed rows; in a grid
 * the cards share those rows (`subgrid`), so the values of a row sit on one baseline whatever the
 * label or context length.
 * @example <StatCard label="Bugünkü sipariş tutarı" value={<Price value="212.058,87" size="inherit" />} delta="%12" trend="up" icon={<Cash />} />
 */
const StatCard: FC<Props> = ({
  label,
  value,
  unit,
  delta,
  trend,
  isUpPositive = true,
  description,
  icon,
  tone = 'default',
  size = 'md',
  href,
  linkProps,
  className,
  testId,
}) => {
  const hasFoot = Boolean((delta && trend) || description);

  return (
    <div
      className={cx(
        styles.statCard,
        styles[`statCard--${size}`],
        !hasFoot && styles['statCard--noFoot'],
        tone === 'danger' && styles['statCard--danger'],
        href && styles['statCard--link'],
        className,
      )}
      data-testid={testId}
    >
      <div className={styles.statCard__head}>
        <span className={styles.statCard__label}>
          {href ? (
            <UiLink href={href} className={styles.statCard__link} {...linkProps}>
              {label}
            </UiLink>
          ) : (
            label
          )}
        </span>
        {icon && (
          <span className={styles.statCard__icon} aria-hidden>
            {icon}
          </span>
        )}
      </div>

      <span className={styles.statCard__value}>
        <span className={styles.statCard__figure}>{value}</span>
        {unit && <span className={styles.statCard__unit}>{unit}</span>}
      </span>

      {hasFoot && (
        <span className={styles.statCard__foot}>
          {delta && trend && (
            <StatDelta
              delta={delta}
              trend={trend}
              isUpPositive={isUpPositive}
              className={styles.statCard__delta}
              positiveClassName={styles['statCard__delta--positive']}
              negativeClassName={styles['statCard__delta--negative']}
              srOnlyClassName={styles.statCard__srOnly}
            />
          )}
          {description && <span className={styles.statCard__description}>{description}</span>}
        </span>
      )}
    </div>
  );
};

export default /*#__PURE__*/ memo(/*#__PURE__*/ named(StatCard, 'StatCard')) as typeof StatCard;
