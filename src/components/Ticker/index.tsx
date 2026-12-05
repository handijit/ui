'use client';

import { type FocusEvent, memo, useEffect, useId, useRef, useState } from 'react';

import { PauseFill, PlayFill } from 'react-bootstrap-icons';

import { marqueeDuration, shouldAutoplay, wrapIndex } from '../../helpers/autoplay.helper';
import { cx } from '../../helpers/class-name.helper';
import { named } from '../../helpers/component.helper';
import { resolveLabel } from '../../helpers/label.helper';
import useReducedMotion from '../../hooks/useReducedMotion';
import { useUi } from '../../theme/context';
import type { UiLinkExtraProps } from '../../types/link.type';
import Badge, { type BadgeTone } from '../Badge';
import IconButton from '../IconButton';
import UiLink from '../Link';

import styles from './index.module.scss';

/** One notice of the strip: a line of text, or a link when it has `href`. */
export type TickerItem = {
  id: string;
  label: string;
  href?: string;
  /** Extra props for the router's link component. */
  linkProps?: UiLinkExtraProps;
};

export type TickerLabels = {
  label: string;
  pause: string;
  play: string;
};

type Props = {
  items: TickerItem[];
  /** The badge at the strip's start ("Duyuru"); it also names the strip. */
  label?: string;
  /** The badge's colour, one of `Badge`'s tones. */
  tone?: BadgeTone;
  /** How fast the strip moves, in pixels a second. */
  speed?: number;
  /** With reduced motion: how long each notice stays before the next, in milliseconds. */
  interval?: number;
  labels?: Partial<TickerLabels>;
  className?: string;
  testId?: string;
};

/**
 * A strip of short notices that scrolls without end (3.14), under a page's menu: a badge, the
 * notices and a pause button (WCAG 2.2.2). It stops under the pointer and while a notice has the
 * keyboard focus. With `prefers-reduced-motion` it does not scroll: one notice at a time, the next
 * after `interval`, still pausable. The notices are one list for a screen reader (the moving copy
 * is hidden from it) and nothing is announced as they pass. Without notices it draws nothing.
 */
const Ticker = ({
  items,
  label,
  tone = 'danger',
  speed = 60,
  interval = 5000,
  labels: labelProps,
  className,
  testId,
}: Props) => {
  const { labels: config } = useUi();
  const text = { ...config?.ticker, ...labelProps };
  const labelId = useId();
  const listRef = useRef<HTMLUListElement>(null);
  const isReducedMotion = useReducedMotion();

  const [isPaused, setIsPaused] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [hasFocus, setHasFocus] = useState(false);
  /* Seconds for one copy to pass; 0 until it is measured, and the strip does not move before. */
  const [duration, setDuration] = useState(0);
  const [current, setCurrent] = useState(0);

  const isRunning = shouldAutoplay({ isPaused, isHovered, hasFocus });
  const count = items.length;

  /* The list's width sets the duration: the same speed for a short notice and a long one. */
  useEffect(() => {
    const list = listRef.current;
    if (isReducedMotion || !list || typeof ResizeObserver === 'undefined') return;

    const observer = new ResizeObserver(() =>
      setDuration(marqueeDuration(list.getBoundingClientRect().width, speed)),
    );
    observer.observe(list);
    return () => observer.disconnect();
  }, [isReducedMotion, speed, count]);

  /* Reduced motion: the next notice after `interval`, while nothing holds the strip still. */
  useEffect(() => {
    if (!isReducedMotion || !isRunning || count < 2) return;

    const timer = window.setInterval(
      () => setCurrent(index => wrapIndex(index, 1, count)),
      interval,
    );
    return () => window.clearInterval(timer);
  }, [isReducedMotion, isRunning, count, interval]);

  if (count === 0) return null;

  const shown = Math.min(current, count - 1);
  const isScrolling = !isReducedMotion;
  const isMoving = isScrolling || count > 1;

  const handleBlur = (event: FocusEvent<HTMLDivElement>) => {
    if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setHasFocus(false);
  };

  const renderItem = (item: TickerItem, isCopy: boolean) =>
    item.href ? (
      <UiLink
        {...item.linkProps}
        href={item.href}
        className={styles.ticker__link}
        tabIndex={isCopy ? -1 : undefined}
      >
        {item.label}
      </UiLink>
    ) : (
      <span className={styles.ticker__text}>{item.label}</span>
    );

  return (
    <section
      className={cx(
        styles.ticker,
        !isScrolling && styles['ticker--rotate'],
        duration > 0 && styles['ticker--ready'],
        !isRunning && styles['ticker--paused'],
        className,
      )}
      aria-labelledby={label ? labelId : undefined}
      aria-label={label ? undefined : resolveLabel('Ticker.labels.label', text.label)}
      data-testid={testId}
    >
      {label && (
        <span id={labelId} className={styles.ticker__badge}>
          <Badge tone={tone} variant="solid">
            {label}
          </Badge>
        </span>
      )}

      <div
        className={styles.ticker__viewport}
        onPointerEnter={() => setIsHovered(true)}
        onPointerLeave={() => setIsHovered(false)}
        onFocus={() => setHasFocus(true)}
        onBlur={handleBlur}
      >
        <div
          className={styles.ticker__track}
          style={
            duration > 0
              ? ({ '--ui-ticker-duration': `${duration}s` } as React.CSSProperties)
              : undefined
          }
        >
          <ul ref={listRef} className={styles.ticker__list}>
            {items.map((item, index) => (
              <li
                key={item.id}
                className={cx(
                  styles.ticker__item,
                  index === shown && styles['ticker__item--current'],
                )}
                /* Reduced motion: Tab reaches a hidden notice, and it becomes the one shown. */
                onFocus={() => setCurrent(index)}
              >
                {renderItem(item, false)}
              </li>
            ))}
          </ul>
          {/* The second copy closes the loop; it is decoration, out of reach of focus and speech. */}
          {isScrolling && (
            <ul aria-hidden className={styles.ticker__list}>
              {items.map(item => (
                <li key={item.id} className={styles.ticker__item}>
                  {renderItem(item, true)}
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {isMoving && (
        <IconButton
          icon={isPaused ? <PlayFill aria-hidden /> : <PauseFill aria-hidden />}
          label={
            isPaused
              ? resolveLabel('Ticker.labels.play', text.play)
              : resolveLabel('Ticker.labels.pause', text.pause)
          }
          size="sm"
          className={styles.ticker__toggle}
          onClick={() => setIsPaused(!isPaused)}
        />
      )}
    </section>
  );
};

export default /*#__PURE__*/ memo(/*#__PURE__*/ named(Ticker, 'Ticker')) as typeof Ticker;
