/**
 * @jest-environment node
 */
/* dart2js Sass fails under jsdom; compiling needs no DOM. */
import { join } from 'node:path';

import { compile } from 'sass';

const ROOT = join(__dirname, '..', '..');

/**
 * The declarations of every top-level rule of a compiled stylesheet, by selector; a rule of several
 * selectors counts for each.
 */
const rulesOf = (path: string): Map<string, string> => {
  const css = compile(join(ROOT, path), { loadPaths: [join(ROOT, 'src/styles')] })
    .css.replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/@(?:media|supports)[^{]*\{(?:[^{}]*\{[^{}]*\})*[^{}]*\}/g, '');
  const rules = new Map<string, string>();
  for (const [, selectors, body] of css.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
    for (const selector of selectors.split(',').map(part => part.trim())) {
      rules.set(selector, `${rules.get(selector) ?? ''}${body}`);
    }
  }
  return rules;
};

/*
 * FilterToolbar (3.4.1): the toolbar's `width: auto` on its selects lost to the select's own
 * `width: 100%`, which came later in the stylesheet, and each select spread over the whole row; the
 * row did not wrap on a narrow screen. The width is now a custom property the picker reads, so the
 * order of the stylesheets no longer decides it, and the app's own pickers in the slot get it too.
 */
describe('pickers in a FilterToolbar', () => {
  const toolbar = rulesOf('src/components/FilterToolbar/index.module.scss');

  it.each([
    ['Select', 'src/components/Select/index.module.scss', '.select'],
    ['Combobox', 'src/components/Combobox/index.module.scss', '.combobox'],
  ])('%s fills a form column unless a row gives it a width', (_name, path, selector) => {
    const root = rulesOf(path).get(selector) ?? '';

    expect(root).toMatch(/width: var\(--ui-picker-width, 100%\)/);
    expect(root).toMatch(/min-width: var\(--ui-picker-min-width, auto\)/);
    expect(root).toMatch(/max-width: var\(--ui-picker-max-width, none\)/);
  });

  it('sizes its pickers to their value within bounds', () => {
    const controls = toolbar.get('.toolbar__controls') ?? '';

    expect(controls).toMatch(/--ui-picker-width: auto/);
    expect(controls).toMatch(/--ui-picker-min-width: 140px/);
    expect(controls).toMatch(/--ui-picker-max-width: 240px/);
  });

  it('wraps the row and the controls instead of overflowing a narrow screen', () => {
    expect(toolbar.get('.toolbar')).toMatch(/flex-wrap: wrap/);

    const controls = toolbar.get('.toolbar__controls') ?? '';
    expect(controls).toMatch(/flex-wrap: wrap/);
    expect(controls).toMatch(/min-width: 0/);
    expect(controls).not.toMatch(/flex-shrink: 0/);
  });

  it('no longer sets a width on the select that the select overrides', () => {
    expect(toolbar.has('.toolbar__select')).toBe(false);
  });
});

/*
 * Popover (3.4.1, STF-17): a child with a width of its own — the portal's 360px category panel in
 * the 360px surface with its padding — stuck out past the edge, its search field with it.
 */
describe('a Popover contains its content', () => {
  it('caps every child at the width of the surface', () => {
    expect(rulesOf('src/components/Popover/index.module.scss').get('.popover > *')).toMatch(
      /max-width: 100%/,
    );
  });
});

/*
 * The month (4.22.2): given less height than its weeks need, the grid was cut at the pane's edge and
 * the last weeks could not be reached. It scrolls, and the weekday names stay over it.
 */
describe('the month of a Calendar in a short pane', () => {
  const calendar = rulesOf('src/calendar/Calendar/index.module.scss');

  it('scrolls its weeks under the weekday names', () => {
    expect(calendar.get('.month')).toMatch(/overflow: auto/);
    expect(calendar.get('.weekdays')).toMatch(/position: sticky/);
    expect(calendar.get('.cells')).toMatch(/flex: 1 0 auto/);
  });
});
