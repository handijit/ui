'use client';

import { type FC, type ReactNode } from 'react';

import { ArrowDownShort, ArrowUpShort, DashLg } from 'react-bootstrap-icons';

import { cx } from '../../helpers/class-name.helper';
import { resolveLabel } from '../../helpers/label.helper';
import { useUi } from '../../theme/context';
import type { StatTrend } from '../../types/stat.type';

type Props = {
  delta: string;
  trend: StatTrend;
  isUpPositive: boolean;
  className: string;
  positiveClassName: string;
  negativeClassName: string;
  srOnlyClassName: string;
};

const TREND_ICON: Record<StatTrend, ReactNode> = {
  up: <ArrowUpShort aria-hidden />,
  down: <ArrowDownShort aria-hidden />,
  flat: <DashLg aria-hidden />,
};

/* ⚠ YON METNI SR-ONLY ve SAGLAYICIDAN gelir. */
const TREND_KEY: Record<StatTrend, 'increase' | 'decrease' | 'unchanged'> = {
  up: 'increase',
  down: 'decrease',
  flat: 'unchanged',
};

/**
 * The change of a KPI — arrow, figure and the direction in words for a screen reader. Shared by
 * `Stat` and `StatCard` so both say a change the same way; whether "up" is good is the caller's.
 */
const StatDelta: FC<Props> = ({
  delta,
  trend,
  isUpPositive,
  className,
  positiveClassName,
  negativeClassName,
  srOnlyClassName,
}) => {
  const { labels } = useUi();
  /* Yonun IYI mi KOTU mu oldugu ayri bir karar: "artis" her zaman iyi degil. */
  const isPositive = trend === 'flat' ? undefined : (trend === 'up') === isUpPositive;

  return (
    <span
      className={cx(
        className,
        isPositive === true && positiveClassName,
        isPositive === false && negativeClassName,
      )}
    >
      {TREND_ICON[trend]}
      {delta}
      {/* Yon METIN olarak da okunur: ok ve renk ekran okuyucuya gecmiyor. */}
      <span className={srOnlyClassName}>
        {resolveLabel(`Stat.${TREND_KEY[trend]}`, labels?.stat?.[TREND_KEY[trend]])}
      </span>
    </span>
  );
};

export default StatDelta;
