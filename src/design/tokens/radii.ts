import type { Radii } from '../types';

/** Corner radii in CSS pixels. `pill` is large enough to round any control fully. */
const radii: Radii = {
  xs: 6,
  sm: 10,
  md: 14,
  // 4.0: the dialog's 16px of the approved canvas (was 20).
  lg: 16,
  pill: 999,
};

export default radii;
