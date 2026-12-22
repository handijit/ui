'use client';

import {
  type FC,
  type KeyboardEvent,
  type ReactNode,
  type RefObject,
  useEffect,
  useRef,
  useState,
} from 'react';

import { ChevronLeft, ChevronRight } from 'react-bootstrap-icons';

import { cx } from '../../helpers/class-name.helper';
import { scrollIntoInlineView } from '../../helpers/scroll.helper';
import IconButton from '../IconButton';

import styles from './index.module.scss';

type Props = {
  /** The strip's element: `nav` for links, else a `tablist`. */
  as?: 'div' | 'nav';
  ariaLabel?: string;
  /** The items' own box, for the caller that moves the focus in it. */
  listRef?: RefObject<HTMLDivElement | null>;
  onKeyDown?: (event: KeyboardEvent<HTMLDivElement>) => void;
  /** What the strip shows: the chosen item, the names and the counts. A new value brings the chosen one into view. */
  contentKey: string;
  /** A mouse wheel over the strip scrolls it while it hides items on that side, then the page. */
  isWheelScrolled?: boolean;
  className?: string;
  listClassName?: string;
  testId?: string;
  children: ReactNode;
};

/** Kept free (px) at each edge: the round button (32) and a gap. The chosen item is never under it. */
const EDGE = 40;

/** A wheel that turns by lines (Firefox) in pixels. */
const WHEEL_LINE = 16;

/**
 * Internal: one row of tabs that may not fit (`Tabs`, `StatusTabs`). The chosen one is always wholly in
 * view: on the first paint, when another is chosen, when a count arrives and when the window changes. An
 * edge that hides items fades and carries a round button.
 *
 * Only the strip moves: `scrollIntoView` would pull the page down to a strip below the fold.
 */
const ScrollStrip: FC<Props> = ({
  as: Tag = 'div',
  ariaLabel,
  listRef,
  onKeyDown,
  contentKey,
  isWheelScrolled = false,
  className,
  listClassName,
  testId,
  children,
}) => {
  const ownRef = useRef<HTMLDivElement>(null);
  const ref = listRef ?? ownRef;

  /* Which edge hides items: the fade and the button are drawn at that edge only. */
  const [hiddenEdges, setHiddenEdges] = useState({ start: false, end: false });

  useEffect(() => {
    const list = ref.current;
    if (!list) return;

    const measure = () => {
      /* `scrollLeft` is negative right to left; the distance from the start counts. 1px: fractions. */
      const offset = Math.abs(list.scrollLeft);
      const start = offset > 1;
      const end = offset + list.clientWidth < list.scrollWidth - 1;
      setHiddenEdges(prev => (prev.start === start && prev.end === end ? prev : { start, end }));
    };
    const settle = () => {
      scrollIntoInlineView(
        list,
        list.querySelector('[aria-selected="true"], [aria-current="page"]'),
        EDGE,
      );
      measure();
    };

    settle();
    list.addEventListener('scroll', measure, { passive: true });
    /* The items too: a font that loads late widens them and not the strip. */
    const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(settle);
    observer?.observe(list);
    for (const item of Array.from(list.children)) observer?.observe(item);

    return () => {
      list.removeEventListener('scroll', measure);
      observer?.disconnect();
    };
  }, [ref, contentKey]);

  useEffect(() => {
    const list = ref.current;
    if (!list || !isWheelScrolled) return;

    /* Not React's `onWheel`: that listener is passive and cannot keep the page still. */
    const turn = (event: WheelEvent) => {
      if (event.ctrlKey || Math.abs(event.deltaY) <= Math.abs(event.deltaX)) return;

      const delta = event.deltaY * (event.deltaMode === 1 ? WHEEL_LINE : 1);
      const offset = Math.abs(list.scrollLeft);
      const room = list.scrollWidth - list.clientWidth - offset;
      if (delta > 0 ? room <= 1 : offset <= 1) return;

      event.preventDefault();
      const left = list.scrollLeft + delta * (getComputedStyle(list).direction === 'rtl' ? -1 : 1);
      /* At once: a smooth scroll started again at every notch lags behind the wheel. */
      list.scrollTo({ left, behavior: 'instant' });
    };

    list.addEventListener('wheel', turn, { passive: false });
    return () => list.removeEventListener('wheel', turn);
  }, [ref, isWheelScrolled]);

  /** Two thirds of the strip; `direction` 1 towards the end, -1 towards the start. */
  const scrollBy = (direction: 1 | -1) => {
    const list = ref.current;
    if (!list) return;

    const isRtl = getComputedStyle(list).direction === 'rtl';
    list.scrollLeft += direction * (isRtl ? -1 : 1) * Math.round((list.clientWidth * 2) / 3);
  };

  /*
   * The buttons are for the MOUSE (touch hides them, the finger scrolls). The keyboard walks with the
   * arrows and the chosen item comes into view by itself: out of the tab order, hidden from a screen reader.
   */
  const scrollButton = (direction: 1 | -1) => {
    const Icon = direction < 0 ? ChevronLeft : ChevronRight;

    return (
      <IconButton
        icon={<Icon aria-hidden className={styles.scrollStrip__icon} />}
        label=""
        size="sm"
        variant="secondary"
        shape="round"
        tabIndex={-1}
        aria-hidden
        className={cx(
          styles.scrollStrip__button,
          styles[`scrollStrip__button--${direction < 0 ? 'start' : 'end'}`],
        )}
        onClick={() => scrollBy(direction)}
      />
    );
  };

  return (
    <div
      className={cx(styles.scrollStrip, className)}
      data-fade-start={hiddenEdges.start ? '' : undefined}
      data-fade-end={hiddenEdges.end ? '' : undefined}
    >
      <Tag
        ref={ref}
        className={cx(styles.scrollStrip__list, listClassName)}
        role={Tag === 'nav' ? undefined : 'tablist'}
        aria-label={ariaLabel}
        data-testid={testId}
        onKeyDown={onKeyDown}
      >
        {children}
      </Tag>
      {hiddenEdges.start && scrollButton(-1)}
      {hiddenEdges.end && scrollButton(1)}
    </div>
  );
};

export default ScrollStrip;
