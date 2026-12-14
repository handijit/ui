import type { Typography } from '../types';

/**
 * The type scale. Sizes are CSS pixels at a 16px root (body is 15px); headings are set in
 * the display family, slightly wide (`stretch` above 100) and tight.
 *
 * `title-1` … `title-5` (3.7) are the headings of an interface — a portal, a panel, a product
 * page. 4.0 follows the owner-approved application canvas (TASARIM): the page, top-bar and count
 * titles (`title-1` … `title-3`) are the display family at 700; a section or card heading
 * (`title-4`, `title-5`) is the body family at 600. The wide roles above stay for marketing pages.
 */
const title = (size: number, lineHeight: number, letterSpacing: number) =>
  ({ font: 'display', size, lineHeight, weight: 700, letterSpacing, stretch: 100 }) as const;
const section = (size: number, lineHeight: number) =>
  ({ font: 'body', size, lineHeight, weight: 600, letterSpacing: 0, stretch: 100 }) as const;

const typography: Typography = {
  display: {
    font: 'display',
    size: 56,
    lineHeight: 1.05,
    weight: 700,
    letterSpacing: -0.03,
    stretch: 112,
  },
  h1: {
    font: 'display',
    size: 40,
    lineHeight: 1.1,
    weight: 700,
    letterSpacing: -0.025,
    stretch: 110,
  },
  h2: {
    font: 'display',
    size: 30,
    lineHeight: 1.15,
    weight: 700,
    letterSpacing: -0.02,
    stretch: 110,
  },
  h3: {
    font: 'display',
    size: 22,
    lineHeight: 1.2,
    weight: 650,
    letterSpacing: -0.015,
    stretch: 108,
  },
  h4: {
    font: 'display',
    size: 18,
    lineHeight: 1.3,
    weight: 650,
    letterSpacing: -0.01,
    stretch: 108,
  },
  'title-1': title(32, 1.2, -0.015),
  'title-2': title(28, 1.25, -0.012),
  'title-3': title(22, 1.3, -0.008),
  'title-4': section(18, 1.35),
  'title-5': section(15, 1.4),
  lead: {
    font: 'body',
    size: 17,
    lineHeight: 1.55,
    weight: 400,
    letterSpacing: 0,
    stretch: 100,
  },
  body: {
    font: 'body',
    size: 15,
    lineHeight: 1.55,
    weight: 400,
    letterSpacing: 0,
    stretch: 100,
  },
  small: {
    font: 'body',
    size: 13,
    lineHeight: 1.5,
    weight: 400,
    letterSpacing: 0,
    stretch: 100,
  },
  caption: {
    font: 'body',
    size: 12,
    lineHeight: 1.4,
    weight: 500,
    letterSpacing: 0.01,
    stretch: 100,
  },
  code: {
    font: 'mono',
    size: 13,
    lineHeight: 1.5,
    weight: 400,
    letterSpacing: 0,
    stretch: 100,
  },
};

export default typography;
