'use client';

import { type CSSProperties, memo } from 'react';

import { cx } from '../../helpers/class-name.helper';
import { named } from '../../helpers/component.helper';
import useReducedMotion from '../../hooks/useReducedMotion';

import styles from './index.module.scss';

/** What a tour step shows the user doing (4.6, TASARIM §11 "Rehber turları"). */
export type TourMotionVariant = 'click' | 'drag' | 'type' | 'print';

/** The shortest and longest loop a tour animation may have, in seconds (TASARIM §11: 2–6 s). */
export const TOUR_MOTION_SECONDS = { min: 2, max: 6 } as const;

type Props = {
  /** What the loop shows. */
  variant: TourMotionVariant;
  /** One loop in seconds, held within 2–6. Default 3. */
  seconds?: number;
  className?: string;
  testId?: string;
};

/**
 * A short silent loop beside a tour step's text (4.7): a pointer clicks a button, drags a card to
 * another column, types into a field, or a printer gives out a page. Shared primitives, so no
 * program draws its own. Drawn from the theme's tokens; with reduced motion it is a still frame
 * of the action done. Decorative: hidden from screen readers (the step's text says it).
 */
const TourMotion = ({ variant: kind, seconds = 3, className, testId }: Props) => {
  const isReducedMotion = useReducedMotion();
  const loop = Math.min(Math.max(seconds, TOUR_MOTION_SECONDS.min), TOUR_MOTION_SECONDS.max);
  return (
    <svg
      className={cx(
        styles.motion,
        styles[`motion--${kind}`],
        isReducedMotion && styles['motion--still'],
        className,
      )}
      style={{ '--ui-tour-motion-duration': `${loop}s` } as CSSProperties}
      viewBox="0 0 120 72"
      width={120}
      height={72}
      aria-hidden="true"
      focusable="false"
      data-tour-motion={kind}
      data-testid={testId}
    >
      {kind === 'click' && (
        <>
          <rect className={styles.surface} x="22" y="26" width="64" height="22" rx="6" />
          <rect className={styles.line} x="34" y="35" width="40" height="4" rx="2" />
          <circle className={styles.ripple} cx="62" cy="40" r="10" />
        </>
      )}
      {kind === 'drag' && (
        <>
          <rect className={styles.lane} x="8" y="10" width="46" height="54" rx="6" />
          <rect className={styles.lane} x="66" y="10" width="46" height="54" rx="6" />
          <g className={styles.card}>
            <rect className={styles.surface} x="14" y="18" width="34" height="16" rx="4" />
            <rect className={styles.line} x="19" y="24" width="20" height="4" rx="2" />
          </g>
        </>
      )}
      {kind === 'type' && (
        <>
          <rect className={styles.surface} x="12" y="24" width="96" height="24" rx="6" />
          <rect className={styles.typed} x="20" y="33" width="56" height="6" rx="3" />
          <rect className={styles.caret} x="78" y="30" width="2" height="12" />
        </>
      )}
      {kind === 'print' && (
        <>
          <rect className={styles.paper} x="40" y="30" width="40" height="34" rx="2" />
          <rect className={styles.surface} x="24" y="14" width="72" height="26" rx="6" />
          <rect className={styles.line} x="34" y="24" width="30" height="4" rx="2" />
        </>
      )}
      {kind !== 'print' && kind !== 'type' && (
        <path
          className={styles.pointer}
          d="M0 0 L0 16 L4 12 L7 19 L10 18 L7 11 L12 11 Z"
          transform={kind === 'click' ? 'translate(60 38)' : 'translate(40 28)'}
        />
      )}
    </svg>
  );
};

export default /*#__PURE__*/ memo(
  /*#__PURE__*/ named(TourMotion, 'TourMotion'),
) as typeof TourMotion;
