'use client';

import { type CSSProperties, memo } from 'react';

import { cx } from '../../helpers/class-name.helper';
import { named } from '../../helpers/component.helper';
import useReducedMotion from '../../hooks/useReducedMotion';

import styles from './index.module.scss';

/** The pointer: its tip at (0, 0). */
const POINTER = 'M0 0 L0 15 L4 11.5 L6.8 18 L9.6 16.8 L6.8 10.5 L12 10.5 Z';

/** The words typed in the `type` loop, one after another: bars of a line of text (4.7.5). */
const WORD_WIDTHS = [13, 8, 17, 10, 8, 11] as const;
const WORD_GAP = 3;
const WORD_START = 18;
/** Each word's left edge. */
const WORD_X = WORD_WIDTHS.map((_, index) =>
  WORD_WIDTHS.slice(0, index).reduce((x, width) => x + width + WORD_GAP, WORD_START),
);
const CARET_X = 17;
/** Where the caret stands after each word, as CSS variables its keyframes read. */
const CARET_STOPS = Object.fromEntries(
  WORD_WIDTHS.map((width, index) => [
    `--ui-tour-caret-${index}`,
    `${(WORD_X[index] as number) + width + 2 - CARET_X}px`,
  ]),
) as CSSProperties;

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
      {/*
        4.7.3: every moving part is a group moved by CSS; the shapes inside keep their places by
        attributes. (A CSS transform on an element replaces its `transform` attribute: the
        pointer drew at the corner and every loop looked alike.) No ids: two loops on one page
        share nothing.
      */}
      {kind === 'click' && (
        <>
          <g className={styles.press}>
            <rect className={styles.button} x="30" y="24" width="60" height="24" rx="8" />
            <rect className={styles.buttonText} x="44" y="34" width="32" height="4" rx="2" />
          </g>
          <circle className={styles.ripple} cx="70" cy="40" r="12" />
          <g className={styles.pointerClick}>
            <path className={styles.pointer} d={POINTER} transform="translate(68 38)" />
          </g>
        </>
      )}
      {kind === 'drag' && (
        <>
          <rect className={styles.lane} x="6" y="6" width="50" height="60" rx="6" />
          <rect className={styles.laneHead} x="12" y="12" width="22" height="4" rx="2" />
          <rect className={styles.lane} x="64" y="6" width="50" height="60" rx="6" />
          <rect className={styles.laneHead} x="70" y="12" width="22" height="4" rx="2" />
          <g className={styles.drag}>
            <rect className={styles.card} x="11" y="24" width="40" height="18" rx="4" />
            <rect className={styles.cardStripe} x="11" y="24" width="4" height="18" rx="2" />
            <rect className={styles.line} x="19" y="31" width="24" height="4" rx="2" />
            <path className={styles.pointer} d={POINTER} transform="translate(38 33)" />
          </g>
        </>
      )}
      {kind === 'type' && (
        <>
          <rect className={styles.label} x="12" y="14" width="30" height="4" rx="2" />
          <rect className={styles.field} x="12" y="24" width="96" height="26" rx="6" />
          {WORD_WIDTHS.map((width, index) => (
            <rect
              key={index}
              className={cx(styles.glyph, styles[`glyph--${index}`])}
              x={WORD_X[index]}
              y="34.5"
              width={width}
              height="5"
              rx="2.5"
            />
          ))}
          <g className={styles.caretMove} style={CARET_STOPS}>
            <rect className={styles.caret} x={CARET_X} y="31" width="2" height="12" rx="1" />
          </g>
        </>
      )}
      {kind === 'print' && (
        <>
          <g className={styles.paperOut}>
            <rect className={styles.paper} x="38" y="32" width="44" height="30" rx="2" />
            <rect className={styles.line} x="44" y="46" width="30" height="3" rx="1.5" />
            <rect className={styles.line} x="44" y="53" width="22" height="3" rx="1.5" />
          </g>
          <rect className={styles.printer} x="20" y="10" width="80" height="30" rx="6" />
          <rect className={styles.slot} x="34" y="33" width="52" height="4" rx="2" />
          <circle className={styles.light} cx="88" cy="18" r="2.5" />
        </>
      )}
    </svg>
  );
};

export default /*#__PURE__*/ memo(
  /*#__PURE__*/ named(TourMotion, 'TourMotion'),
) as typeof TourMotion;
