import type { PositioningRect, PositionSide } from '@/types/positioning.type';

/**
 * What a tour step points at: a CSS selector, a function that returns the element (read when the
 * step opens, so it may find an element rendered later), or `null` for a card in the middle of
 * the screen with no spotlight.
 */
export type TourTarget = string | (() => Element | null | undefined) | null;

/**
 * Where the card stands: beside the spotlight on one of its sides, in the middle of the screen
 * (no target), or `over` a target too large to stand beside (the card takes the free end of the
 * screen and covers part of it).
 */
export type TourCardSide = PositionSide | 'center' | 'over';

/** The card's top-left corner in viewport coordinates and the side it took. */
export type TourCardPlacement = { top: number; left: number; side: TourCardSide };

type Size = { width: number; height: number };

const OPPOSITE: Record<PositionSide, PositionSide> = {
  top: 'bottom',
  bottom: 'top',
  left: 'right',
  right: 'left',
};

/* The two sides the preferred one and its opposite leave, the vertical pair first. */
const FALLBACK_ORDER: readonly PositionSide[] = ['bottom', 'top', 'right', 'left'];

/** An inverted range keeps `min`: the card leans on the start edge rather than leaving the screen. */
const clamp = (value: number, min: number, max: number): number =>
  max < min ? min : Math.min(Math.max(value, min), max);

/**
 * The step's element, or `null` when the target is `null`, the selector matches nothing or is not
 * a valid selector, or the function finds nothing (or throws: a tour never breaks the page).
 */
export const resolveTourTarget = (target: TourTarget): Element | null => {
  if (target === null) return null;

  try {
    return (typeof target === 'function' ? target() : document.querySelector(target)) ?? null;
  } catch {
    return null;
  }
};

/**
 * The element is in the document and drawn: not `display: none` itself or through an ancestor
 * (a menu inside a closed drawer, a column the user hid). `checkVisibility` where the browser has
 * it; elsewhere an undrawn element has no box.
 */
export const isTargetPresent = (element: Element | null): boolean => {
  if (!element?.isConnected) return false;
  if (typeof element.checkVisibility === 'function') return element.checkVisibility();

  return element.getClientRects().length > 0;
};

/**
 * The first index from `from` in `direction` whose step is present, or `-1`. A step without a
 * target is always present.
 */
export const findPresentStep = (
  present: readonly boolean[],
  from: number,
  direction: 1 | -1,
): number => {
  for (let index = from; index >= 0 && index < present.length; index += direction) {
    if (present[index]) return index;
  }

  return -1;
};

/** The target's box grown by `padding` on every side: the spotlight's hole. */
export const padRect = (rect: PositioningRect, padding: number): PositioningRect => ({
  top: rect.top - padding,
  left: rect.left - padding,
  width: rect.width + padding * 2,
  height: rect.height + padding * 2,
});

/** The card's corner on one side of the hole, centred on the cross axis. */
const besideHole = (hole: PositioningRect, card: Size, side: PositionSide, gap: number) => {
  const isVertical = side === 'top' || side === 'bottom';
  const main = {
    top: hole.top - gap - card.height,
    bottom: hole.top + hole.height + gap,
    left: hole.left - gap - card.width,
    right: hole.left + hole.width + gap,
  }[side];

  return isVertical
    ? { top: main, left: hole.left + hole.width / 2 - card.width / 2 }
    : { top: hole.top + hole.height / 2 - card.height / 2, left: main };
};

const fitsOnSide = (
  position: { top: number; left: number },
  card: Size,
  side: PositionSide,
  viewport: Size,
  margin: number,
): boolean =>
  ({
    top: position.top >= margin,
    bottom: position.top + card.height <= viewport.height - margin,
    left: position.left >= margin,
    right: position.left + card.width <= viewport.width - margin,
  })[side];

/**
 * Where the card goes: on the preferred side of the hole if it fits there, else the opposite side,
 * else one of the other two; with no hole in the middle of the screen; and when no side has room
 * (a target as large as the screen) over the target at the end of the screen with more free room.
 * The cross axis is clamped to the screen, `margin` from its edges.
 */
export const placeTourCard = (
  hole: PositioningRect | null,
  card: Size,
  viewport: Size,
  preferred: PositionSide,
  { gap = 12, margin = 12 }: { gap?: number; margin?: number } = {},
): TourCardPlacement => {
  const centredLeft = clamp(
    (viewport.width - card.width) / 2,
    margin,
    viewport.width - card.width - margin,
  );

  if (!hole) {
    return {
      top: Math.round(
        clamp((viewport.height - card.height) / 2, margin, viewport.height - card.height - margin),
      ),
      left: Math.round(centredLeft),
      side: 'center',
    };
  }

  const order = [
    preferred,
    OPPOSITE[preferred],
    ...FALLBACK_ORDER.filter(side => side !== preferred && side !== OPPOSITE[preferred]),
  ];

  for (const side of order) {
    const position = besideHole(hole, card, side, gap);
    if (!fitsOnSide(position, card, side, viewport, margin)) continue;

    return {
      top: Math.round(clamp(position.top, margin, viewport.height - card.height - margin)),
      left: Math.round(clamp(position.left, margin, viewport.width - card.width - margin)),
      side,
    };
  }

  const isHoleLow = hole.top + hole.height / 2 > viewport.height / 2;

  return {
    top: Math.round(isHoleLow ? margin : Math.max(margin, viewport.height - card.height - margin)),
    left: Math.round(centredLeft),
    side: 'over',
  };
};

/**
 * The element sits in a layer that does not scroll with the page (a fixed or sticky header, a
 * fixed bar): scrolling would not bring it closer, so the tour does not scroll for it.
 */
export const isInFixedLayer = (element: Element): boolean => {
  for (let node: Element | null = element; node; node = node.parentElement) {
    const position = getComputedStyle(node).position;
    if (position === 'fixed' || position === 'sticky') return true;
  }

  return false;
};

/**
 * A fixed layer with its own scroll (4.20; a side menu longer than the screen): that box alone is
 * scrolled until the target is in its middle; the page behind it stays.
 */
const revealInFixedLayer = (element: Element, behavior: ScrollBehavior): void => {
  for (let node = element.parentElement; node && isInFixedLayer(node); node = node.parentElement) {
    const isScroller = /auto|scroll/.test(getComputedStyle(node).overflowY);
    if (!isScroller || node.scrollHeight <= node.clientHeight) continue;

    const box = node.getBoundingClientRect();
    const rect = element.getBoundingClientRect();
    if (rect.top < box.top || rect.bottom > box.bottom) {
      const top = rect.top - box.top - (node.clientHeight - rect.height) / 2;
      node.scrollBy({ top, behavior });
    }
    return;
  }
};

const isInStickyLayer = (element: Element): boolean =>
  getComputedStyle(element).position === 'sticky' ||
  (element.parentElement !== null && isInStickyLayer(element.parentElement));

/**
 * A sticky bar of the page (a settings page's "Kaydet" bar) lies over the target (4.22.9), in its
 * middle or at its top or bottom edge. What is fixed over the
 * page, the tour itself first, is not such a bar: scrolling does not bring the target from under it.
 */
const isUnderStickyBar = (element: Element, rect: DOMRect): boolean => {
  /* jsdom lays nothing out; axe gives it an `elementsFromPoint` that needs the other one. */
  if (typeof document.elementFromPoint !== 'function') return false;

  return [rect.top + 1, rect.top + rect.height / 2, rect.bottom - 1].some(top => {
    const layers = document.elementsFromPoint(rect.left + rect.width / 2, top);
    const own = layers.findIndex(layer => element.contains(layer));

    return layers.slice(0, Math.max(own, 0)).some(isInStickyLayer);
  });
};

/**
 * The part of the page every box that scrolls around the target leaves to be seen (4.35), no more than
 * `free`. A program's page scrolls in a box over a bar that does not: behind that bar the target is in
 * the window and seen by nobody.
 */
const seenThrough = (
  element: Element,
  free: { top: number; bottom: number; left?: number; right?: number },
): { top: number; bottom: number; left: number; right: number } => {
  const seen = { left: -Infinity, right: Infinity, ...free };
  /* What is fixed is cut by the window alone. */
  const around = (node: Element) =>
    getComputedStyle(node).position === 'fixed' ? null : node.parentElement;
  for (let node = around(element); node && node !== document.body; node = around(node)) {
    const { overflowX, overflowY } = getComputedStyle(node);
    const box = node.getBoundingClientRect();
    if (/auto|scroll/.test(overflowY) && node.scrollHeight > node.clientHeight) {
      const top = box.top + node.clientTop;
      seen.top = Math.max(seen.top, top);
      seen.bottom = Math.min(seen.bottom, top + node.clientHeight);
    }
    if (/auto|scroll/.test(overflowX) && node.scrollWidth > node.clientWidth) {
      const left = box.left + node.clientLeft;
      seen.left = Math.max(seen.left, left);
      seen.right = Math.min(seen.right, left + node.clientWidth);
    }
  }

  return seen;
};

/**
 * Brings the target into the part of the screen the card does not cover: below the sticky header
 * (`--ui-header-height`), above `bottomInset` (the docked card on a phone) and inside every box that
 * scrolls around it. Nothing moves when it is already there and no sticky bar lies over it; in a fixed layer only the layer's own scroll moves. A target taller than the
 * free room is aligned at its top.
 */
export const revealTarget = (
  element: Element,
  { isReducedMotion, bottomInset = 0 }: { isReducedMotion: boolean; bottomInset?: number },
): void => {
  const behavior = isReducedMotion ? 'auto' : 'smooth';
  if (isInFixedLayer(element)) {
    revealInFixedLayer(element, behavior);
    return;
  }
  if (typeof element.scrollIntoView !== 'function') return;

  const header =
    Number.parseFloat(
      getComputedStyle(document.documentElement).getPropertyValue('--ui-header-height'),
    ) || 0;
  const rect = element.getBoundingClientRect();
  const bottom = window.innerHeight - bottomInset;
  const seen = seenThrough(element, { top: header, bottom });
  /* A box's edge falls on a part of a pixel. */
  const isInHeight = rect.top >= seen.top - 1 && rect.bottom <= seen.bottom + 1;
  /* One wider than its box is never seen whole. */
  const isInWidth =
    rect.width > seen.right - seen.left ||
    (rect.left >= seen.left - 1 && rect.right <= seen.right + 1);
  if (isInHeight && isInWidth && !isUnderStickyBar(element, rect)) return;

  const isTall = rect.height > seen.bottom - seen.top;
  const { style } = element as HTMLElement;
  const previous = style.scrollMarginTop;
  /* The scroll's end is computed when it is asked for: the margin is only needed for this call. */
  style.scrollMarginTop = `${header + 16}px`;
  element.scrollIntoView({
    block: isTall || bottomInset > 0 ? 'start' : 'center',
    inline: 'nearest',
    behavior,
  });
  style.scrollMarginTop = previous;
};

/**
 * The spotlight's hole: the part of the target that is seen, grown by `padding` (4.36.2). A target longer
 * than its page lit the bar under it too. A side where it is cut gets no room, what lies there is no part of
 * it. A target of which nothing is seen yet is followed as it is, on its way.
 */
export const spotlightOf = (element: Element, padding: number): PositioningRect => {
  const rect = element.getBoundingClientRect();
  const seen = seenThrough(element, {
    top: 0,
    left: 0,
    bottom: window.innerHeight,
    right: window.innerWidth,
  });
  const isSeen =
    rect.top < seen.bottom &&
    rect.bottom > seen.top &&
    rect.left < seen.right &&
    rect.right > seen.left;
  if (!isSeen) return padRect(rect, padding);

  /* A box's edge falls on a part of a pixel. */
  const top = rect.top < seen.top - 1 ? seen.top : rect.top - padding;
  const left = rect.left < seen.left - 1 ? seen.left : rect.left - padding;
  const bottom = rect.bottom > seen.bottom + 1 ? seen.bottom : rect.bottom + padding;
  const right = rect.right > seen.right + 1 ? seen.right : rect.right + padding;

  return { top, left, width: right - left, height: bottom - top };
};
