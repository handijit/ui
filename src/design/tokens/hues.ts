import type { HueName } from '../types';

/**
 * OKLCH hue angle of every chromatic family: the brand's cobalt and coral, and the status hues:
 * red for danger, green for success and amber for warning (3.25, TASARIM §7; the angles are the
 * design kit's badge colours). The neutrals (`ink`) lean to the cobalt angle, which is ink's own.
 */
const hues: Readonly<Record<HueName, number>> = {
  cobalt: 264,
  coral: 33,
  danger: 14,
  success: 156,
  warning: 62,
};

export default hues;
