import neutral from '../helpers/neutral.helper';
import oklchToHex from '../modules/oklch-to-hex';
import type { Theme, Themes } from '../types';
import hues from './hues';
import scales from './scales';

const { cobalt, coral, danger, ink, success, warning } = scales;

const WHITE = '#ffffff';

/** Dark theme neutrals: ink's own night steps, never pure black. */
const night = {
  inset: neutral(0.135, 0.026),
  page: neutral(0.165, 0.03),
  surface: neutral(0.205, 0.034),
  raised: neutral(0.245, 0.037),
  overlay: neutral(0.285, 0.04),
  border: neutral(0.315, 0.038),
  borderStrong: neutral(0.42, 0.042),
  // Bound by the overlay, the lightest ground a control sits on: 3.1:1 there.
  borderControl: neutral(0.56, 0.04),
  text: neutral(0.965, 0.008),
  textTwo: neutral(0.81, 0.022),
  textThree: neutral(0.68, 0.03),
  // Sits between the strong border and tertiary text: readable, clearly inactive.
  textDisabled: neutral(0.46, 0.036),
};

/** Dark-theme tinted fills and hairlines of the cobalt family (primary and info share them). */
const cobaltNight = {
  soft: oklchToHex({ l: 0.27, c: 0.085, h: 265 }),
  softHover: oklchToHex({ l: 0.31, c: 0.1, h: 265 }),
  line: oklchToHex({ l: 0.4, c: 0.13, h: 265 }),
};

/**
 * The brand surface is the cobalt `primary` in both themes, with white (`on-primary`) on it.
 * Its one deeper step (the gradient's foot, the strip of facts) comes from the cobalt scale:
 * the light theme's pressed primary, 10.05:1 under white.
 */
const brandSurface = {
  // 4.1: its own pair, cobalt with white in both themes, since the dark theme's primary is lighter.
  'brand-surface': cobalt[600],
  'on-brand-surface': WHITE,
  'brand-surface-deep': cobalt[800],
} as const;

/**
 * The link colour (4.6): its own role so a brand can draw links in another colour than its primary
 * (`--hd-link`, `--hd-link-hover` in the application's stylesheet). By default it is `primary-text`
 * at rest and on hover, so nothing changes until a brand overrides it; the hover keeps the
 * underline as its signal.
 */
const link = (text: string) => ({ link: text, 'link-hover': text }) as const;

/**
 * The conversion colour and its white label, identical in both themes (TASARIM §7). The fill is one
 * step under coral 500 on the coral hue: white on it is 3.99:1, a deliberate exception to 4.5:1 for
 * the conversion label only (gated at 3.9:1); a darker coral on this hue turns red and meets the
 * destructive red. Hover and pressed darken further and pass 4.5:1.
 */
const accent = {
  accent: oklchToHex({ l: 0.62, c: 0.2, h: hues.coral }),
  'accent-hover': oklchToHex({ l: 0.58, c: 0.2, h: hues.coral }),
  'accent-active': oklchToHex({ l: 0.56, c: 0.2, h: hues.coral }),
  'on-accent': WHITE,
} as const;

/**
 * Light-theme boundary of interactive controls. It sits between ink 400 and 500 because
 * no step of the scale lands in that range: 400 is 2.4:1 on a surface, 500 is 5:1. Bound by
 * the inset ground, the darkest one a control sits on: 3.08:1 there.
 */
const lightBorderControl = neutral(0.63, 0.029);

/**
 * Light tertiary text (3.7): one step darker than ink 500 so it keeps 4.5:1 on the darker page
 * (4.71:1) and now also in the well (4.62:1); ink 500 would be 4.43:1 on the page.
 */
const lightTextThree = neutral(0.53, 0.032);

/**
 * The favourite mark (3.10): the one gold of the palette, tied to one role (a favourited product's
 * filled star or heart, `FavoriteToggle`). It is a graphic, so it is gated at 3:1 on every ground it
 * sits on: light 3.32:1 on the page and 3.73:1 on white, dark 3.85:1 on the overlay. It never
 * carries text and never fills a surface.
 */
const FAVORITE_HUE = 73;
const favorite = {
  light: oklchToHex({ l: 0.62, c: 0.135, h: FAVORITE_HUE }),
  dark: oklchToHex({ l: 0.83, c: 0.16, h: FAVORITE_HUE + 12 }),
};

/**
 * The success (green) and warning (amber) families (3.25, TASARIM §7). The light tint and its text
 * are the design kit's badge colours as drawn; the hairline, the solid fill and the dark theme are
 * built on the family's hue. Every pair is gated like `danger` and `info` (text 4.5:1 on its tint
 * and on every surface, white on the solid fill).
 */
type SolidPair = { solid: string; onSolid: string };

const statusFamily = (
  h: number,
  tint: { bg: string; fg: string },
  solid: { light: SolidPair; dark: SolidPair },
) => ({
  light: { bg: tint.bg, fg: tint.fg, line: oklchToHex({ l: 0.86, c: 0.07, h }), ...solid.light },
  dark: {
    bg: oklchToHex({ l: 0.26, c: 0.05, h }),
    fg: oklchToHex({ l: 0.84, c: 0.11, h }),
    line: oklchToHex({ l: 0.4, c: 0.08, h }),
    ...solid.dark,
  },
});

/*
 * Dark success fill: green 700 is 2.84:1 on the dark surface (a fill must be 3:1 there), and white
 * on the lighter green 500 is 3.10:1, so the dark fill is green 500 with ink on it (6.08:1).
 */
const successFamily = statusFamily(
  hues.success,
  { bg: '#e6f6ec', fg: '#11623a' },
  {
    light: { solid: success[700], onSolid: WHITE },
    dark: { solid: success[500], onSolid: ink[950] },
  },
);
const warningFamily = statusFamily(
  hues.warning,
  { bg: '#fff3e0', fg: '#8a4b00' },
  {
    light: { solid: warning[600], onSolid: WHITE },
    dark: { solid: warning[600], onSolid: WHITE },
  },
);

const statusTokens = (theme: 'light' | 'dark') =>
  ({
    'success-bg': successFamily[theme].bg,
    'success-fg': successFamily[theme].fg,
    'success-line': successFamily[theme].line,
    'success-solid': successFamily[theme].solid,
    'success-on-solid': successFamily[theme].onSolid,
    'warning-bg': warningFamily[theme].bg,
    'warning-fg': warningFamily[theme].fg,
    'warning-line': warningFamily[theme].line,
    'warning-solid': warningFamily[theme].solid,
    'warning-on-solid': warningFamily[theme].onSolid,
  }) as const;

const light: Theme = {
  // 4.0: the approved canvas's grounds — the page is ink 50 (#f4f6fb), a raised fill (a table
  // head, a dialog's footer) ink 25.
  'bg-page': ink[50],
  'bg-surface': ink[0],
  'bg-raised': ink[25],
  'bg-inset': ink[100],
  'bg-overlay': ink[0],
  'bg-disabled': ink[100],
  border: ink[200],
  'border-strong': ink[300],
  'border-control': lightBorderControl,
  text: ink[950],
  'text-2': ink[600],
  'text-3': lightTextThree,
  'text-disabled': ink[400],
  primary: cobalt[600],
  'primary-hover': cobalt[700],
  'primary-active': cobalt[800],
  'on-primary': WHITE,
  'primary-soft': cobalt[50],
  'primary-soft-hover': cobalt[100],
  'primary-line': cobalt[200],
  'primary-text': cobalt[700],
  ...link(cobalt[700]),
  ...accent,
  'accent-soft': coral[50],
  'accent-text': coral[700],
  focus: cobalt[500],
  'selection-bg': cobalt[200],
  // 4.0: the approved canvas's light red (its badge, its error text and its delete button).
  'danger-bg': '#fde8e8',
  'danger-fg': '#a1211b',
  'danger-line': danger[200],
  'danger-solid': '#c2362e',
  'danger-on-solid': WHITE,
  'info-bg': cobalt[50],
  'info-fg': cobalt[700],
  'info-line': cobalt[200],
  'info-solid': cobalt[600],
  'info-on-solid': WHITE,
  ...statusTokens('light'),
  // The neutral status role (3.25): passive, closed, draft. The ink tint and its text.
  'neutral-bg': ink[100],
  'neutral-fg': ink[700],
  // Series are tints of the three brand colours only (cobalt, coral, ink): the six steps at
  // least 3:1 on every light ground that lie furthest apart (17.9 ΔE at the closest pair).
  'chart-1': cobalt[600],
  'chart-2': coral[600],
  'chart-3': ink[500],
  'chart-4': cobalt[900],
  'chart-5': coral[800],
  'chart-6': ink[950],
  ...brandSurface,
  favorite: favorite.light,
};

const dark: Theme = {
  'bg-page': night.page,
  'bg-surface': night.surface,
  'bg-raised': night.raised,
  'bg-inset': night.inset,
  'bg-overlay': night.overlay,
  'bg-disabled': night.raised,
  border: night.border,
  'border-strong': night.borderStrong,
  'border-control': night.borderControl,
  text: night.text,
  'text-2': night.textTwo,
  'text-3': night.textThree,
  'text-disabled': night.textDisabled,
  // 4.1 (the approved canvas, Koyu): the dark theme's cobalt is #4d7dff. White on it is 3.7:1,
  // below AA, so the text on it is the night's deepest ground (5.1:1); hover and press lighten,
  // keeping that pair above 4.5:1.
  primary: '#4d7dff',
  'primary-hover': '#6690ff',
  'primary-active': '#7fa2ff',
  'on-primary': night.inset,
  'primary-soft': cobaltNight.soft,
  'primary-soft-hover': cobaltNight.softHover,
  'primary-line': cobaltNight.line,
  'primary-text': cobalt[300],
  ...link(cobalt[300]),
  ...accent,
  'accent-soft': oklchToHex({ l: 0.27, c: 0.06, h: hues.coral }),
  'accent-text': coral[300],
  focus: cobalt[400],
  'selection-bg': cobaltNight.line,
  'danger-bg': oklchToHex({ l: 0.26, c: 0.065, h: hues.danger }),
  'danger-fg': danger[300],
  'danger-line': oklchToHex({ l: 0.39, c: 0.11, h: hues.danger }),
  'danger-solid': danger[600],
  'danger-on-solid': WHITE,
  'info-bg': cobaltNight.soft,
  'info-fg': cobalt[300],
  'info-line': cobaltNight.line,
  'info-solid': cobalt[600],
  'info-on-solid': WHITE,
  ...statusTokens('dark'),
  'neutral-bg': night.raised,
  'neutral-fg': night.textTwo,
  // The same search on the dark grounds: 20.2 ΔE at the closest pair, every step 3.24:1 or more.
  'chart-1': cobalt[400],
  'chart-2': coral[400],
  'chart-3': ink[0],
  'chart-4': cobalt[600],
  'chart-5': coral[600],
  'chart-6': ink[500],
  ...brandSurface,
  favorite: favorite.dark,
};

/**
 * Semantic colours per theme. Every value is an opaque `#rrggbb`, so it can be handed to
 * anything that takes a colour (an Electron window background, a canvas, a chart library).
 */
const themes: Themes = { light, dark };

export default themes;
