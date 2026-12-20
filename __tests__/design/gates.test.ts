/** @jest-environment node */
import { parseHex } from '@/design/helpers/srgb.helper';
import contrast from '@/design/modules/contrast';
import deltaE from '@/design/modules/delta-e';
import effectValues from '@/design/tokens/effect-values';
import effects from '@/design/tokens/effects';
import surfaces from '@/design/tokens/surfaces';
import themes from '@/design/tokens/themes';
import type { ColorToken, StatusName, ThemeName } from '@/design/types';

// WCAG 2.2 AA floors: 1.4.3 for text, 1.4.11 for graphics and focus indicators.
const TEXT = 4.5;
const PRIMARY_TEXT = 7;
// TASARIM §7 exception: the white label on the conversion fill (3.99:1). Hover and pressed pass TEXT.
const CONVERSION_LABEL = 3.9;
const GRAPHIC = 3;
// Borders separate surfaces that already differ; this keeps them visible, not WCAG-rated.
const BORDER = 1.25;
// Disabled text is exempt from 1.4.3, yet it has to stay legible as "there but off".
const DISABLED = 2;
// OKLab distance × 100 below which two colours start to be confused in a legend.
const DISTINCT = 10;
// TASARIM §7 exception: the conversion coral and the destructive red (light 8.1, dark 9.5); the two
// never share a role, and the label tells them apart.
const CONVERSION_APART = 8;
// OKLab distance × 100 between the page and the surface on it.
const LAYER_STEP = 4;

const THEME_NAMES: ThemeName[] = ['light', 'dark'];
const SURFACES: ColorToken[] = ['bg-page', 'bg-surface', 'bg-raised'];
// Every ground a form control is drawn on, the disabled fill included.
const CONTROL_GROUNDS: ColorToken[] = [...SURFACES, 'bg-inset', 'bg-overlay', 'bg-disabled'];
const STATUSES: StatusName[] = ['danger', 'info'];
const CHARTS: ColorToken[] = ['chart-1', 'chart-2', 'chart-3', 'chart-4', 'chart-5', 'chart-6'];

type Pair = [foreground: ColorToken, background: ColorToken, minimum: number];

/** The pairs the approved recipe gates for the interface and status roles. */
const recipePairs = (): Pair[] => [
  ...SURFACES.flatMap((surface): Pair[] => [
    ['text', surface, PRIMARY_TEXT],
    ['text-2', surface, TEXT],
    ['text-3', surface, TEXT],
    ['primary-text', surface, TEXT],
    ['accent-text', surface, TEXT],
    ['focus', surface, GRAPHIC],
    ['border-strong', surface, BORDER],
    ...CHARTS.map((chart): Pair => [chart, surface, GRAPHIC]),
  ]),
  ['on-primary', 'primary', TEXT],
  ['on-primary', 'primary-hover', TEXT],
  ['on-accent', 'accent', CONVERSION_LABEL],
  ['on-accent', 'accent-hover', TEXT],
  ['on-accent', 'accent-active', TEXT],
  ['danger-on-solid', 'danger-solid', TEXT],
  ['primary-text', 'primary-soft', TEXT],
  ['accent-text', 'accent-soft', TEXT],
  ['danger-fg', 'danger-bg', TEXT],
];

/** Pairs introduced by the tokens this package added to the recipe. */
const addedPairs = (): Pair[] => [
  ['text', 'bg-overlay', PRIMARY_TEXT],
  ['text-2', 'bg-overlay', TEXT],
  ['text-3', 'bg-overlay', TEXT],
  ['text', 'bg-inset', PRIMARY_TEXT],
  ['text-2', 'bg-inset', TEXT],
  ['text', 'selection-bg', PRIMARY_TEXT],
  ['on-primary', 'primary-active', TEXT],
  // The link role: read as text on every ground, at rest and hovered.
  ...SURFACES.flatMap((surface): Pair[] => [
    ['link', surface, TEXT],
    ['link-hover', surface, TEXT],
  ]),
  // The brand surface: white text, the white focus ring and white outlines on cobalt and on its
  // deeper step. Secondary text there is white too: white at 92% is already 4.50:1.
  ['on-brand-surface', 'brand-surface', TEXT],
  ['on-brand-surface', 'brand-surface-deep', PRIMARY_TEXT],
  ['on-brand-surface', 'brand-surface', GRAPHIC],
  ['on-primary', 'primary', GRAPHIC],
  ['on-accent', 'accent', CONVERSION_LABEL],
  ...STATUSES.flatMap((status): Pair[] => [
    [`${status}-fg`, `${status}-bg`, TEXT],
    [`${status}-on-solid`, `${status}-solid`, TEXT],
    ...SURFACES.map((surface): Pair => [`${status}-solid`, surface, GRAPHIC]),
  ]),
  ...[...SURFACES, 'bg-disabled' as const].map((surface): Pair => [
    'text-disabled',
    surface,
    DISABLED,
  ]),
  // WCAG 1.4.11: the boundary is what identifies a field, a checkbox, an off switch.
  ...CONTROL_GROUNDS.map((ground): Pair => ['border-control', ground, GRAPHIC]),
];

const failures = (theme: ThemeName, pairs: Pair[]): string[] =>
  pairs
    .map(([foreground, background, minimum]) => ({
      foreground,
      background,
      minimum,
      ratio: contrast(themes[theme][foreground], themes[theme][background]),
    }))
    .filter(({ ratio, minimum }) => ratio < minimum)
    .map(
      ({ foreground, background, minimum, ratio }) =>
        `${theme}: ${foreground} on ${background} is ${ratio.toFixed(2)}:1, needs ${minimum}:1`,
    );

const channels = (hex: string): string => {
  const { r, g, b } = parseHex(hex, 'channels');
  return [r, g, b].map(channel => Math.round(channel * 255)).join(' ');
};

/** `rgb(r g b / a)` painted over an opaque hex, as an opaque hex. */
const composite = (overlay: string, backdrop: string): string => {
  const match = /^rgb\((\d+) (\d+) (\d+) \/ ([\d.]+)\)$/.exec(overlay);
  if (match === null) throw new Error(`unexpected overlay: ${overlay}`);

  const alpha = Number(match[4]);
  const under = parseHex(backdrop, 'composite');
  const channel = (over: string, below: number): string =>
    Math.round(Number(over) * alpha + below * 255 * (1 - alpha))
      .toString(16)
      .padStart(2, '0');

  return `#${channel(match[1] as string, under.r)}${channel(match[2] as string, under.g)}${channel(match[3] as string, under.b)}`;
};

describe.each(THEME_NAMES)('accessibility gates: %s theme', theme => {
  test('should pass every contrast pair of the approved recipe', () => {
    expect(recipePairs()).toHaveLength(48);
    expect(failures(theme, recipePairs())).toEqual([]);
  });

  test('should pass the contrast pairs of the added tokens', () => {
    expect(failures(theme, addedPairs())).toEqual([]);
  });

  test('should keep disabled text visibly weaker than tertiary text', () => {
    for (const surface of SURFACES) {
      expect(contrast(themes[theme]['text-disabled'], themes[theme][surface])).toBeLessThan(
        contrast(themes[theme]['text-3'], themes[theme][surface]),
      );
    }
  });

  test('should keep the control boundary calm: seen, never as loud as text', () => {
    for (const ground of CONTROL_GROUNDS) {
      const boundary = contrast(themes[theme]['border-control'], themes[theme][ground]);

      expect(boundary).toBeLessThan(TEXT);
      expect(boundary).toBeLessThan(contrast(themes[theme]['text-3'], themes[theme][ground]));
      expect(boundary).toBeGreaterThan(
        contrast(themes[theme]['border-strong'], themes[theme][ground]),
      );
    }
  });

  test('should keep the chart colours apart from each other', () => {
    const close: string[] = [];
    CHARTS.forEach((first, index) => {
      for (const second of CHARTS.slice(index + 1)) {
        const distance = deltaE(themes[theme][first], themes[theme][second]);
        if (distance < DISTINCT) {
          close.push(`${first} / ${second}: ${distance.toFixed(1)}`);
        }
      }
    });

    expect(close).toEqual([]);
  });

  test('should keep the conversion colour apart from the destructive colour', () => {
    expect(deltaE(themes[theme].accent, themes[theme]['danger-solid'])).toBeGreaterThanOrEqual(
      CONVERSION_APART,
    );
  });

  test('should keep white text readable over the centre of a glow on the brand surface', () => {
    const { glow } = effectValues[theme].brandSurface;
    const lit = composite(
      `rgb(${channels(glow.color)} / ${glow.alpha})`,
      themes[theme]['brand-surface'],
    );

    expect(contrast(themes[theme]['on-brand-surface'], lit)).toBeGreaterThanOrEqual(TEXT);
  });

  test('should stand the brand surface out of the page without an edge', () => {
    expect(
      contrast(themes[theme]['brand-surface'], themes[theme]['bg-page']),
    ).toBeGreaterThanOrEqual(GRAPHIC);
  });

  test('should keep the brand surface cobalt and identical in both themes', () => {
    // The brand surface has its own pair: the dark theme's primary is a lighter cobalt.
    expect(themes[theme]['brand-surface']).toBe(themes.light['brand-surface']);
    expect(themes[theme]['on-brand-surface']).toBe(themes.light['on-brand-surface']);
    expect(themes[theme]['brand-surface-deep']).toBe(themes.light['brand-surface-deep']);
  });

  test('should lift a dialog off the page it dims', () => {
    const dimmed = composite(effects[theme].scrim, themes[theme]['bg-page']);

    expect(contrast(themes[theme]['bg-overlay'], dimmed)).toBeGreaterThanOrEqual(BORDER);
  });

  // The favourite mark is a graphic on every ground a card, a row or a page gives it.
  test('should keep the favourite gold at 3:1 on every ground', () => {
    for (const ground of [...SURFACES, 'bg-overlay'] as const) {
      expect(contrast(themes[theme].favorite, themes[theme][ground])).toBeGreaterThanOrEqual(
        GRAPHIC,
      );
    }
  });

  test('should use opaque six-digit hex and never pure black', () => {
    const colours = Object.values(themes[theme]);

    expect(colours).not.toContain('#000000');
    expect(colours.every(hex => /^#[0-9a-f]{6}$/.test(hex))).toBe(true);
  });
});

// The flat surface is the light theme with grey neutrals. Every light gate holds on it, the
// page and the card are one white, and the hairline is what separates them.
describe('accessibility gates: flat surface (light)', () => {
  const flat: Record<ColorToken, string> = { ...themes.light, ...surfaces.flat };
  const flatFailures = (pairs: Pair[]): string[] =>
    pairs
      .filter(
        ([foreground, background, minimum]) =>
          contrast(flat[foreground], flat[background]) < minimum,
      )
      .map(([foreground, background]) => `flat: ${foreground} on ${background}`);

  test('should pass every pair of the recipe and of the added tokens', () => {
    expect(flatFailures([...recipePairs(), ...addedPairs()])).toEqual([]);
  });

  test('should make the page and the card white, apart by a visible neutral hairline', () => {
    expect(flat['bg-page']).toBe('#ffffff');
    expect(flat['bg-surface']).toBe('#ffffff');
    expect(contrast(flat.border, flat['bg-page'])).toBeGreaterThanOrEqual(BORDER);
    expect(contrast(flat['border-strong'], flat['bg-page'])).toBeGreaterThan(
      contrast(flat.border, flat['bg-page']),
    );
  });

  test('should keep a secondary ground (well, table head, hover) apart from the card', () => {
    for (const ground of ['bg-raised', 'bg-inset', 'bg-disabled'] as const) {
      expect(deltaE(flat[ground], flat['bg-surface'])).toBeGreaterThanOrEqual(2);
    }
  });

  test('should keep the control boundary, tertiary and disabled text in their order', () => {
    for (const ground of CONTROL_GROUNDS) {
      const boundary = contrast(flat['border-control'], flat[ground]);

      expect(boundary).toBeGreaterThanOrEqual(GRAPHIC);
      expect(boundary).toBeLessThan(contrast(flat['text-3'], flat[ground]));
    }
    for (const surface of SURFACES) {
      expect(contrast(flat['text-disabled'], flat[surface])).toBeLessThan(
        contrast(flat['text-3'], flat[surface]),
      );
    }
  });

  test('should keep the favourite gold at 3:1 on every flat ground', () => {
    for (const ground of [...SURFACES, 'bg-overlay'] as const) {
      expect(contrast(flat.favorite, flat[ground])).toBeGreaterThanOrEqual(GRAPHIC);
    }
  });

  test('should report a failing flat pair in words', () => {
    expect(flatFailures([['text-disabled', 'bg-page', TEXT]])).toEqual([
      'flat: text-disabled on bg-page',
    ]);
  });
});

describe('page and surface', () => {
  // The light page is white like the card (TASARIM §7): the card's border separates them.
  test('should separate a light card from the white page by its border', () => {
    expect(themes.light['bg-page']).toBe(themes.light['bg-surface']);
    expect(contrast(themes.light.border, themes.light['bg-page'])).toBeGreaterThanOrEqual(BORDER);
  });

  // In dark the card also sits a visible step above the page.
  test('should keep the dark surface a step apart from the page', () => {
    expect(deltaE(themes.dark['bg-page'], themes.dark['bg-surface'])).toBeGreaterThanOrEqual(
      LAYER_STEP,
    );
  });
});

describe('gate helpers', () => {
  test('should report a failing pair in words', () => {
    expect(failures('light', [['text-disabled', 'bg-page', TEXT]])).toEqual([
      'light: text-disabled on bg-page is 2.36:1, needs 4.5:1',
    ]);
  });

  test('should refuse an overlay it cannot composite', () => {
    expect(() => composite('#000', '#fff')).toThrow('unexpected overlay: #000');
  });
});
