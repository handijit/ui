'use client';

import { cx } from '../../helpers/class-name.helper';
import type { CalendarDay } from '../core/types';

import styles from './index.module.scss';

/** The header of a day: the short text shown, the full name read. */
const DayHeader = ({ day, span }: { day: CalendarDay; span: number }) => (
  <div
    className={cx(styles.header, day.isToday && styles['header--today'])}
    style={{ gridColumn: `span ${span}` }}
    aria-current={day.isToday ? 'date' : undefined}
  >
    {day.shortLabel ? (
      <>
        <span aria-hidden>{day.shortLabel}</span>
        <span className={styles.srOnly}>{day.label}</span>
      </>
    ) : (
      day.label
    )}
  </div>
);

export default DayHeader;
