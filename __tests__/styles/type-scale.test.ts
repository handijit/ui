/**
 * @jest-environment node
 */
/* dart2js Sass fails under jsdom; compiling needs no DOM. */
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

import { compile } from 'sass';

const ROOT = join(__dirname, '..', '..');
const ENTRIES = ['components', 'chat', 'charts', 'calendar'];

/*
 * 3.9.1 — THE TYPE SCALE IS 12 · 13 · 15 · 18 · 22 · 28 · 32 px AT 400 · 500 · 600. The parts
 * portal's storefront audit measured components off it (a 14px button label, a 700 price, a 30px
 * "lg", a browser-bold table head). Every `font-size` and `font-weight` a compiled stylesheet
 * writes is read here and must be a role of the scale, a relative value that follows its parent
 * (`inherit`, `1em`), the text-entry floor, an icon glyph size, or an entry of `ALLOWED` below
 * with its reason.
 */

/** Size roles on the scale: caption 12, small / code 13, body 15, h4 / title-4 18, h3 / title-3 22, title-2 28, title-1 32, title-5 15. */
const SIZE = /^var\(--hd-type-(caption|small|code|body|h4|h3|title-[1-5])-size\)$/;
/** The three weights, and the role weights that are among them. */
const WEIGHT =
  /^var\(--hd-(font-weight-(regular|medium|semibold)|type-(caption|small|code|body|title-[1-5])-weight)\)$/;
/** Glyph sizes of icons (`$icon-xs` … `$icon-xl`): an svg's `1em`, never text. */
const ICON = new Set(['14px', '16px', '18px', '20px', '24px']);
/** Follows the surrounding text; the iOS text-entry floor (a field never under 16px). */
const RELATIVE = new Set(['inherit', '1em', 'max(16px, var(--hd-type-body-size))']);

/** `component|declaration` → why it is intentional. */
const ALLOWED: Record<string, string> = {
  'Modal|font-size: calc(var(--hd-type-h4-size) + 0.125rem)':
    "4.0, the approved canvas: a dialog's title is the display face at 20px, between the top bar's 22 and a section's 18",
  'CodeText|font-size: 0.9375em':
    'mono optical step: IBM Plex Mono reads larger than Inter at the same size, so an inline code sits a step below the text around it',
  'Prose|font-size: 0.88em': 'the same optical step for inline code in running chat prose',
  'Prose|font-size: var(--hd-type-lead-size)':
    'chat answers are long-form reading text (17px lead)',
  'ChatMessage|font-size: var(--hd-type-lead-size)': 'the reading size of a chat message',
  'Chip|font-size: 0.92em': "an icon glyph scaled to its chip's label",
  'Badge|font-size: 0.95em': "an icon glyph scaled to its badge's label",
  'Button|font-size: 1.05em': "the spinner glyph scaled to its button's label",
  'BrandLockup|font-size: calc(var(--ui-lockup-mark) * 0.5)':
    'a monogram logo tile, sized by its mark',
  'BrandLockup|font-weight: var(--hd-font-weight-bold)': 'the monogram of a logo tile, not text',
  'Heatmap|font-size: 11px': 'SVG axis ticks of a chart',
  'RadarChart|font-size: 11px': 'SVG axis ticks of a chart',
  'RadarChart|font-size: 12px': 'SVG axis labels of a chart',
};

/** A hook (`var(--ui-…, fallback)`) is judged by its fallback: the library's own value. */
const fallbackOf = (value: string): string => {
  const hook = /^var\(--ui-[\w-]+,\s*(.+)\)$/.exec(value);
  return hook ? fallbackOf(hook[1]) : value;
};

const isOnScale = (property: string, value: string): boolean => {
  const own = fallbackOf(value);
  if (RELATIVE.has(own)) return true;
  if (property === 'font-weight') return WEIGHT.test(own);

  return SIZE.test(own) || ICON.has(own);
};

const stylesheets = ENTRIES.flatMap(entry =>
  readdirSync(join(ROOT, 'src', entry))
    .map(name => ({ name, path: join(ROOT, 'src', entry, name, 'index.module.scss') }))
    .filter(({ path }) => existsSync(path)),
);

const declarationsOf = (path: string): string[] => {
  const css = compile(path, { loadPaths: [join(ROOT, 'src/styles')] }).css.replace(
    /\/\*[\s\S]*?\*\//g,
    '',
  );
  return [...css.matchAll(/(font-size|font-weight):\s*([^;}]+)[;}]/g)].map(
    ([, property, value]) => `${property}: ${value.trim()}`,
  );
};

describe('the type scale (3.9.1)', () => {
  const used = new Set<string>();
  const offenders = stylesheets.flatMap(({ name, path }) =>
    declarationsOf(path).flatMap(declaration => {
      const key = `${name}|${declaration}`;
      const [property, value] = declaration.split(/:\s*/) as [string, string];
      if (key in ALLOWED) {
        used.add(key);
        return [];
      }
      return isOnScale(property, value) ? [] : [key];
    }),
  );

  it('writes every font size and weight from the scale', () => {
    expect(offenders).toEqual([]);
  });

  it('keeps no stale allowance', () => {
    expect(Object.keys(ALLOWED).filter(key => !used.has(key))).toEqual([]);
  });

  it('sizes icons through `$icon-*`, never a literal on a component', () => {
    const literal = stylesheets
      .filter(({ path }) => path.includes('/components/'))
      .filter(({ path }) => /font-size:\s*[\d.]+(px|rem)/.test(readFileSync(path, 'utf8')))
      .map(({ name }) => name);

    expect(literal).toEqual([]);
  });

  it('judges a hook by its fallback and rejects what is off the scale', () => {
    expect(isOnScale('font-weight', 'var(--ui-x, var(--hd-font-weight-semibold))')).toBe(true);
    expect(isOnScale('font-weight', 'var(--hd-font-weight-bold)')).toBe(false);
    expect(isOnScale('font-size', 'var(--hd-type-h2-size)')).toBe(false);
    expect(
      isOnScale('font-size', 'calc((var(--hd-type-small-size) + var(--hd-type-body-size)) / 2)'),
    ).toBe(false);
    expect(isOnScale('font-size', '0.75em')).toBe(false);
  });
});
