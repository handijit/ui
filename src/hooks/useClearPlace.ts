'use client';

import { type RefObject, useEffect, useLayoutEffect, useRef, useState } from 'react';

/** What a notice never covers while there is room over it. */
const CONTROLS = 'button, a[href], input, select, textarea';

/** What a notice may lie over, but not for long. */
const CONTENT = `${CONTROLS}, td`;

/** Clear space kept between a notice and a control (px). */
const GAP = 8;

/** Rows that come one after the other are waited for before the stack is placed again (ms). */
const SETTLE = 150;

type Box = Pick<DOMRect, 'left' | 'right' | 'top' | 'bottom' | 'width' | 'height'>;
/** How far the stack is off the window's bottom (px); `null`: at home, its own `inset`. */
type Off = number | null;

const put = ({ style }: HTMLElement, off: Off): void => {
  style.bottom = off === null ? '' : `${off}px`;
};

/** Where the notices rest: `offset*` leaves out the movement they come in with. */
const restOf = (stack: HTMLElement): Box[] => {
  const { left, top } = stack.getBoundingClientRect();
  return ([...stack.children] as HTMLElement[]).map(item => {
    const { offsetHeight: height, offsetWidth: width } = item;
    const x = left + item.offsetLeft;
    const y = top + item.offsetTop;
    return { left: x, right: x + width, top: y, bottom: y + height, width, height };
  });
};

const meet = (a: Box, b: Box): boolean =>
  a.left < b.right + GAP &&
  b.left < a.right + GAP &&
  a.top < b.bottom + GAP &&
  b.top < a.bottom + GAP;

const under = (stack: HTMLElement, boxes: readonly Box[]): Box[] => {
  const notices = restOf(stack);
  return boxes.filter(box => notices.some(notice => meet(notice, box)));
};

/** Whether it is seen: not scrolled out of the box it stands in. */
const isSeen = (element: Element, { height, left, top, width }: Box): boolean =>
  document.elementsFromPoint(left + width / 2, top + height / 2).includes(element);

const boxesOf = (root: ParentNode, selector: string, stack: HTMLElement): Box[] =>
  [...root.querySelectorAll(selector)].flatMap(element => {
    const box = element.getBoundingClientRect();
    return box.width > 0 && !stack.contains(element) && isSeen(element, box) ? [box] : [];
  });

/** The dialog's title bar and its buttons' bar, over their whole width. */
const barsOf = (dialog: HTMLElement): Box[] =>
  [...dialog.querySelectorAll(':scope > :is(header, footer), :scope > div > :is(header, footer)')]
    .map(bar => bar.getBoundingClientRect())
    .filter(({ width }) => width > 0);

/** Covering one of a dialog's bars is worse than covering any number of its fields. */
const BAR = 1_000;

/**
 * The lowest place with nothing in the way, up to the middle of the window; else the one with the least,
 * the lowest first. `kept` is asked before all others.
 */
const findPlace = (
  stack: HTMLElement,
  controls: readonly Box[],
  bars: readonly Box[],
  kept: Off,
): Off => {
  const taken = [...controls, ...bars];
  if (kept !== null) {
    put(stack, kept);
    if (under(stack, taken).length === 0) return kept;
  }

  let best: Off = null;
  let least = Infinity;
  let off: Off = null;
  do {
    put(stack, off);
    const covered = under(stack, taken);
    if (covered.length === 0) return off;

    const cost = covered.reduce((sum, box) => sum + (bars.includes(box) ? BAR : 1), 0);
    if (cost < least) {
      best = off;
      least = cost;
    }
    /* Over the nearest of them; each round is at least a notice's gap higher than the one before. */
    off = Math.min(...covered.map(({ top }) => window.innerHeight - top));
  } while (off <= window.innerHeight / 2);

  return best;
};

/**
 * Keeps a stack of notices off what is pressed, on the page or in the open dialog. It stands in its
 * corner and only ever goes up from there, never to a side: over the controls under it, at most to the
 * middle of the window. A stack that still stands clear is not moved by a notice that comes or goes,
 * for one of its buttons may be about to be pressed.
 * @returns whether the stack lies over a control or a row all the same.
 */
const useClearPlace = (
  stackRef: RefObject<HTMLElement | null>,
  dialog: HTMLElement | null,
  /** What the stack draws: a notice that comes or goes is placed again. */
  content: readonly unknown[],
): boolean => {
  const keptRef = useRef<Off>(null);
  const [isCrowded, setIsCrowded] = useState(false);
  const [round, setRound] = useState(0);

  useLayoutEffect(() => {
    keptRef.current = null;
  }, [dialog]);

  useLayoutEffect(() => {
    const stack = stackRef.current;
    if (!stack) return;
    if (content.length === 0) {
      keptRef.current = null;
      put(stack, null);
      return;
    }

    const root = dialog ?? document;
    const keep = () => {
      const controls = boxesOf(root, CONTROLS, stack);
      keptRef.current = findPlace(stack, controls, dialog ? barsOf(dialog) : [], keptRef.current);
      put(stack, keptRef.current);
      setIsCrowded(under(stack, boxesOf(root, CONTENT, stack)).length > 0);
    };
    const update = () => {
      keptRef.current = null;
      keep();
    };
    keep();

    window.addEventListener('resize', update);
    /* The dialog comes in moving; its buttons rest when that ends. */
    dialog?.addEventListener('transitionend', update);
    return () => {
      window.removeEventListener('resize', update);
      dialog?.removeEventListener('transitionend', update);
    };
  }, [stackRef, dialog, content, round]);

  /* A notice often comes before the page it stands on: the list is read, the record opens. */
  const isShown = content.length > 0;
  useEffect(() => {
    if (!isShown) return;

    let timer: number | undefined;
    const observer = new MutationObserver(records => {
      if (records.every(({ target }) => stackRef.current?.contains(target))) return;
      window.clearTimeout(timer);
      timer = window.setTimeout(() => setRound(round => round + 1), SETTLE);
    });
    observer.observe(document.body, { childList: true, subtree: true });
    return () => {
      window.clearTimeout(timer);
      observer.disconnect();
    };
  }, [isShown, stackRef]);

  return isCrowded;
};

export default useClearPlace;
