import oklchToHex from '../modules/oklch-to-hex';
import type { Surfaces } from '../types';

/** A true grey: chroma 0, so the hairlines and wells of the flat mode carry no cobalt lean. */
const grey = (l: number): string => oklchToHex({ l, c: 0, h: 0 });

/**
 * Surface modes (3.10). `flat` is a light-theme mode for a dense B2B interface (the parts portal):
 * the page is white like its cards, and what separates a card from the page is the 1px neutral grey
 * `border` alone, not a cooler page colour. Secondary grounds (a table head, a well, a hovered row)
 * are neutral light greys, and every ink neutral becomes a grey of the same role. The dark theme
 * keeps its own neutrals: a night page needs the step between page and card.
 *
 * Measured (gated in `gates.test.ts` and `check:contrast`): `text-3` 5.02:1 on white, 4.69:1 on
 * `bg-raised`; `border-control` 3.50:1 on white, 3.12:1 on `bg-inset`; `border` 1.28:1 on white.
 */
const surfaces: Surfaces = {
  flat: {
    'bg-page': grey(1),
    'bg-surface': grey(1),
    'bg-raised': grey(0.975),
    'bg-inset': grey(0.96),
    'bg-overlay': grey(1),
    'bg-disabled': grey(0.96),
    border: grey(0.915),
    'border-strong': grey(0.865),
    'border-control': grey(0.63),
    text: grey(0.2),
    'text-2': grey(0.47),
    'text-3': grey(0.54),
    'text-disabled': grey(0.74),
  },
};

export default surfaces;
