import { type FC, memo, type ReactNode } from 'react';

import { cx } from '../../helpers/class-name.helper';
import { named } from '../../helpers/component.helper';
import type { StatTrend } from '../../types/stat.type';
import type { UiLinkExtraProps } from '../../types/link.type';
import StatCard, { type StatCardTone } from '../StatCard';
import StatDelta from '../StatCard/StatDelta';

import styles from './index.module.scss';

export type { StatTrend } from '../../types/stat.type';

type Props = {
  /** Ölçülen şeyin adı ("Bugünkü sipariş"). */
  label: string;
  /** Değerin KENDİSİ — biçimlendirilmiş dize. */
  value: ReactNode;
  /** Değerin yanındaki birim ("₺", "adet"). */
  unit?: string;
  /** Değişim metni ("%12", "+3"). `trend` ile birlikte anlamlı. */
  delta?: string;
  /** Değişimin yönü. */
  trend?: StatTrend;
  /** Artış İYİ mi. */
  isUpPositive?: boolean;
  /** Değerin altındaki bir cümlelik bağlam ("geçen haftaya göre"). */
  description?: ReactNode;
  /** Sol üstte duran ikon madalyonu. */
  icon?: ReactNode;
  /**
   * `plain` KUTUYU kaldırır: zemin, kenarlık ve dolgu gider, yalnızca sayı kalır.
   * `inline` etiketi ve değeri TEK SATIRA dizer, değer teknik fontta — metrik satırı ("Gecikme
   * 412 ms"). Değişim ve açıklama bu kipte de çizilir, satırı uzatır.
   */
  variant?: 'card' | 'plain' | 'inline';
  /** 4.9, `card` only: `danger` draws the value in the danger colour (`StatCard`'s `tone`). */
  tone?: StatCardTone;
  /** 4.9, `card` only: the address of what is counted; the card becomes a link (`StatCard`). */
  href?: string;
  /** 4.9, `card` only: extra props for the router's link. */
  linkProps?: UiLinkExtraProps;
  size?: 'sm' | 'md';
  className?: string;
  testId?: string;
};

/**
 * Ölçüm kutusu (KPI). 3.7: the `card` variant IS `StatCard` — one KPI pattern (a one-line label
 * with its icon, a one-line value in tabular figures, the change); `plain` and `inline` keep
 * their own layout.
 */
const Stat: FC<Props> = ({
  label,
  value,
  unit,
  delta,
  trend,
  isUpPositive = true,
  description,
  icon,
  variant = 'card',
  tone,
  href,
  linkProps,
  size = 'md',
  className,
  testId,
}) => {
  if (variant === 'card')
    return (
      <StatCard
        label={label}
        value={value}
        unit={unit}
        delta={delta}
        trend={trend}
        isUpPositive={isUpPositive}
        description={description}
        icon={icon}
        tone={tone}
        href={href}
        linkProps={linkProps}
        size={size}
        className={className}
        testId={testId}
      />
    );

  return (
    <div
      className={cx(styles.stat, styles[`stat--${size}`], styles[`stat--${variant}`], className)}
      data-testid={testId}
    >
      {icon && (
        <span className={styles.stat__icon} aria-hidden>
          {icon}
        </span>
      )}

      <span className={styles.stat__label}>{label}</span>

      <span className={styles.stat__value}>
        {value}
        {unit && <span className={styles.stat__unit}>{unit}</span>}
      </span>

      {delta && trend && (
        <StatDelta
          delta={delta}
          trend={trend}
          isUpPositive={isUpPositive}
          className={styles.stat__delta}
          positiveClassName={styles['stat__delta--positive']}
          negativeClassName={styles['stat__delta--negative']}
          srOnlyClassName={styles.stat__srOnly}
        />
      )}

      {description && <span className={styles.stat__description}>{description}</span>}
    </div>
  );
};

export default /*#__PURE__*/ memo(/*#__PURE__*/ named(Stat, 'Stat')) as typeof Stat;
