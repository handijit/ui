'use client';

import { type RefObject, useEffect, useLayoutEffect, useRef, useState } from 'react';

/** What a notice never covers while there is room elsewhere. */
const CONTROLS = 'button, a[href], input, select, textarea';

/** What a notice may lie over, but not for long. */
const CONTENT = `${CONTROLS}, td`;

/** Clear space kept between a notice and a control (px). */
const GAP = 8;

/** The sides tried in turn; the first is the stack's own. */
const SIDES = ['', 'center', 'flex-start', 'flex-end'];

/** How often the stack goes past what is in its way, from its edge towards the middle. */
const STEPS = 4;

/** Rows that come one after the other are waited for before the stack is placed again (ms). */
const SETTLE = 150;

type Box = Pick<DOMRect, 'left' | 'right' | 'top' | 'bottom' | 'width' | 'height'>;
type Edge = 'top' | 'bottom';
/** Where the stack stands: its side, and how far it is off its edge (px; `null`: its own `inset`). */
type Spot = { side: string; off: number | null };
const HOME: Spot = { side: '', off: null };

const put = ({ style }: HTMLElement, edge: Edge, { off, side }: Spot): void => {
  style.top = style.bottom = '';
  style.alignItems = side;
  if (off !== null) style[edge] = `${off}px`;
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

/** The first spot with nothing in the way, `kept` before all others; else the one with the least. */
const findSpot = (
  stack: HTMLElement,
  edge: Edge,
  taken: readonly Box[],
  kept: Spot | null,
): Spot => {
  let best: { spot: Spot; count: number } | undefined;
  let off: Spot['off'] = null;

  const countAt = (spot: Spot): Box[] => {
    put(stack, edge, spot);
    const covered = under(stack, taken);
    if (covered.length < (best?.count ?? Infinity)) best = { spot, count: covered.length };
    return covered;
  };

  if (kept && countAt(kept).length === 0) return kept;

  for (let step = 0; step < STEPS; step += 1) {
    const ways: number[] = [];
    for (const side of SIDES) {
      const spot = { side, off };
      const covered = countAt(spot);
      if (covered.length === 0) return spot;
      ways.push(
        ...covered.map(box => (edge === 'top' ? box.bottom : window.innerHeight - box.top)),
      );
    }
    /*
     * An `inset` goes past a bar that may take one side only (the bill beside the menu's items): at the
     * edge itself the other sides may have nothing in the way, before the stack goes further from it.
     */
    if (step === 0) {
      put(stack, edge, HOME);
      const { bottom, top } = stack.getBoundingClientRect();
      if (edge === 'top' ? top > 0 : bottom < window.innerHeight)
        for (const side of SIDES) {
          const spot = { side, off: 0 };
          if (countAt(spot).length === 0) return spot;
        }
    }
    /* The nearest of them is passed first. Past the middle the stack would stand nowhere it is looked for. */
    off = Math.min(...ways);
    if (off > window.innerHeight / 2) break;
  }

  return (best as { spot: Spot }).spot;
};

/**
 * Keeps a stack of notices clear of what is pressed: on a page of its controls, over an open dialog of
 * the dialog's title bar and footer. It keeps its place while nothing is under it, else goes to the
 * middle or the other side, else past what is in its way. A stack that still stands clear is not
 * moved by a notice that comes or goes, for one of its buttons may be about to be pressed.
 * @returns whether the stack lies over a control or a row all the same.
 */
const useClearPlace = (
  stackRef: RefObject<HTMLElement | null>,
  dialog: HTMLElement | null,
  edge: Edge,
  /** What the stack draws: a notice that comes or goes is placed again. */
  content: readonly unknown[],
): boolean => {
  const keptRef = useRef<Spot | null>(null);
  const [isCrowded, setIsCrowded] = useState(false);
  const [round, setRound] = useState(0);

  useLayoutEffect(() => {
    keptRef.current = null;
  }, [dialog, edge]);

  useLayoutEffect(() => {
    const stack = stackRef.current;
    if (!stack) return;
    if (content.length === 0) {
      keptRef.current = null;
      put(stack, edge, HOME);
      return;
    }

    const root = dialog ?? document;
    const keep = () => {
      const taken = dialog ? barsOf(dialog) : boxesOf(root, CONTROLS, stack);
      keptRef.current = findSpot(stack, edge, taken, keptRef.current);
      put(stack, edge, keptRef.current);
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
  }, [stackRef, dialog, edge, content, round]);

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
