/** When a moving component (`Ticker`, `HeroSlider`) may move on its own (3.14). */

export type AutoplayState = {
  /** The user pressed the pause button: it stays still until they press play. */
  isPaused: boolean;
  /** A pointer rests on it: the reader is looking at it. */
  isHovered: boolean;
  /** Keyboard focus is inside it: a link or a control is about to be used. */
  hasFocus: boolean;
  /** It is on screen (`IntersectionObserver`); `true` where that cannot be known. */
  isVisible?: boolean;
  /** The document is hidden (another tab, a minimised window). */
  isDocumentHidden?: boolean;
};

/**
 * True when nothing holds it still. WCAG 2.2.2: movement that starts by itself can be paused
 * (`isPaused`), and it never moves under the reader's pointer or focus, off screen or in a hidden
 * tab (where it would only spend the battery and change what the reader comes back to).
 */
export const shouldAutoplay = ({
  isPaused,
  isHovered,
  hasFocus,
  isVisible = true,
  isDocumentHidden = false,
}: AutoplayState): boolean =>
  !isPaused && !isHovered && !hasFocus && isVisible && !isDocumentHidden;

/** The index `step` places after `index` among `count`, wrapping at both ends; 0 when empty. */
export const wrapIndex = (index: number, step: number, count: number): number =>
  count > 0 ? (((index + step) % count) + count) % count : 0;

/**
 * Seconds for a scrolling strip to travel `width` pixels at `speed` pixels a second, so the same
 * speed reads the same whatever the length of the text; 0 (do not move) until both are known.
 */
export const marqueeDuration = (width: number, speed: number): number =>
  width > 0 && speed > 0 ? width / speed : 0;
