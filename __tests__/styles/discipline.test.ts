/**
 * @jest-environment node
 */
/* dart2js Sass fails under jsdom; compiling needs no DOM. */
import { join } from 'node:path';

import { compile } from 'sass';

const ROOT = join(__dirname, '..', '..');

/** The declarations of every top-level rule of a compiled stylesheet, by selector. */
const rulesOf = (path: string): Map<string, string> => {
  const css = compile(join(ROOT, path), { loadPaths: [join(ROOT, 'src/styles')] })
    .css.replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/@(?:media|supports)[^{]*\{(?:[^{}]*\{[^{}]*\})*[^{}]*\}/g, '');
  const rules = new Map<string, string>();
  for (const [, raw, body] of css.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
    const selectors = raw.trim().replace(/\s+/g, ' ');
    rules.set(selectors, `${rules.get(selectors) ?? ''}${body}`);
  }
  return rules;
};

const rule = (rules: Map<string, string>, selector: string): string => {
  const body = rules.get(selector);
  if (body === undefined) throw new Error(`${selector} not compiled`);
  return body;
};

describe('a notice and what the person opens over it (4.34.2)', () => {
  it('lies over a dialog and under a list, a menu or a popover', () => {
    const under = /z-index: calc\(var\(--hd-z-popover\) - 1\)/;
    expect(rule(rulesOf('src/components/Toast/index.module.scss'), '.hub')).toMatch(under);
    for (const name of ['Select', 'Combobox', 'Menu', 'Popover']) {
      const css = [...rulesOf(`src/components/${name}/index.module.scss`).values()].join('');
      expect(css).toMatch(/z-index: var\(--hd-z-popover\)/);
    }
  });
});

/*
 * 3.7 — the design-system discipline the parts portal's review asked for: one active-navigation
 * mark, labels as written, text that never overflows, a mega menu as wide as its content and a
 * facet row with one hover. These are the compiled rules, so a refactor cannot quietly undo them.
 */
describe('one active-navigation mark (3.7)', () => {
  const tabs = rulesOf('src/components/Tabs/index.module.scss');
  const menu = rulesOf('src/components/MegaMenu/index.module.scss');
  const shell = rulesOf('src/components/AppShell/index.module.scss');

  it('draws the tab line straight, 2px, on the rule under the strip', () => {
    const line = rule(tabs, '.tabs__tab::after');

    expect(line).toMatch(/height: 2px/);
    expect(line).toMatch(/border-radius: 0/);
    expect(line).toMatch(/inset-block-end: 0/);
    expect(rule(tabs, '.tabs__tab--active::after')).toMatch(
      /background-color: var\(--hd-primary\)/,
    );
    // The scroll row's 12px bottom padding put the line 12px above the rule (the portal's screenshot).
    expect(rule(tabs, '.tabs__list')).toMatch(/padding-block: 0/);
    expect(rule(tabs, '.tabs__list')).toMatch(/margin-block-end: -1px/);
  });

  it('gives a category the same line, not an inset shadow that follows the rounded corners', () => {
    expect(rule(menu, '.top')).not.toMatch(/box-shadow/);
    expect(rule(menu, '.top--active')).not.toMatch(/box-shadow/);
    expect(rule(menu, '.top::after')).toMatch(/height: 2px/);
    expect(rule(menu, '.top--active::after')).toMatch(/background-color: var\(--hd-primary\)/);
  });

  // 4.0, the approved canvas: the side navigation's current item is the soft cobalt fill with
  // cobalt semibold text, and no bar (a tab keeps its line).
  it('marks the side navigation with the soft cobalt fill, no bar', () => {
    expect(rule(shell, '.nav__item--active')).toMatch(/background-color: var\(--hd-primary-soft\)/);
    expect(rule(shell, '.nav__item--active')).toMatch(/color: var\(--hd-primary-text\)/);
    expect([...shell.keys()].some(selector => selector.includes('.nav__item--active::after'))).toBe(
      false,
    );
  });

  it('shares one surface between the strip and the panel of a card', () => {
    expect(rule(tabs, '.tabs--card')).toMatch(/background-color: var\(--hd-bg-surface\)/);
    expect(rule(tabs, '.tabs--card')).toMatch(/border: 1px solid var\(--hd-border\)/);
    expect(rule(tabs, '.tabs--card .tabs__panel')).toMatch(/padding: var\(--hd-space-5\)/);
  });
});

describe('labels as written (3.7)', () => {
  it.each([
    ['Table', 'src/components/Table/index.module.scss', '.table--sticky-head thead th'],
    ['MegaMenu', 'src/components/MegaMenu/index.module.scss', '.column__title'],
    ['SectionHeader', 'src/components/SectionHeader/index.module.scss', '.header__overline'],
  ])('%s writes its lead without forced capitals or wide tracking', (_name, path, selector) => {
    const rules = rulesOf(path);
    const body = [...rules.entries()].find(([key]) => key.startsWith(selector))?.[1] ?? '';

    expect(body).toMatch(/text-transform: var\(--ui-overline-transform, none\)/);
    expect(body).toMatch(/letter-spacing: var\(--ui-overline-tracking, normal\)/);
    expect(body).toMatch(/font-size: var\(--hd-type-small-size\)/);
  });

  /*
   * 4.10: a KPI's label and context wrap — "BEKLEYEN ALAC…" and "%92 düşüş · geçen ayın …" lost the
   * figure's meaning (TASARIM §1) — and no part of the card is wider than it: on a 412px phone the
   * context's nowrap text and the unpositioned screen-reader text widened the page to 494px.
   */
  it('wraps a KPI label and context, never cut, in the body family by default', () => {
    const sheet = rulesOf('src/components/StatCard/index.module.scss');
    const label = rule(sheet, '.statCard__label');
    const description = rule(sheet, '.statCard__description');

    for (const text of [label, description]) {
      expect(text).not.toMatch(/white-space: nowrap|text-overflow|overflow: hidden/);
      expect(text).toMatch(/min-width: 0/);
    }
    expect(rule(sheet, '.statCard')).toMatch(/position: relative/);
    expect(rule(sheet, '.statCard')).toMatch(/min-width: 0/);
    expect(rule(sheet, '.statCard')).toMatch(/overflow-wrap: anywhere/);
    expect(rule(sheet, '.statCard__foot')).toMatch(/flex-wrap: wrap/);
    expect(rule(sheet, '.statCard__value')).not.toMatch(/margin-top: auto/);
    expect(label).toMatch(/text-transform: var\(--ui-stat-label-transform, none\)/);
    expect(label).toMatch(/font-family: var\(--ui-stat-label-font, var\(--hd-font-body\)\)/);
  });

  /*
   * 4.10.1: in a row of KPI cards the values share one baseline. 4.10 anchored value and context to
   * the card's bottom, so a card whose context was one line shorter drew its value lower than its
   * neighbours (handijit-web: "0 TL" in Gelirler, "Bedel" on a project). The card now spans three
   * rows of its grid and shares them: label row, value row, context row.
   */
  it('lines the values of a KPI row up on the grid rows, not on the card bottom', () => {
    const sheet = rulesOf('src/components/StatCard/index.module.scss');
    const card = rule(sheet, '.statCard');

    expect(card).toMatch(/display: grid/);
    expect(card).toMatch(/grid-row: span 3/);
    expect(card).toMatch(/grid-template-rows: subgrid/);
    expect(card).not.toMatch(/justify-content: (space-between|flex-end)/);
    expect(rule(sheet, '.statCard--noFoot')).toMatch(/grid-row: span 2/);
    for (const part of ['.statCard__head', '.statCard__value', '.statCard__foot']) {
      expect(rule(sheet, part)).not.toMatch(/margin-(top|block-start): auto/);
    }
  });
});

describe('text never overflows (3.7)', () => {
  const heading = rulesOf('src/components/Heading/index.module.scss');
  const text = rulesOf('src/components/Text/index.module.scss');

  it.each([
    ['Heading', heading, '.heading--clamp-2'],
    ['Text', text, '.text--clamp-2'],
  ])('%s clamps to two lines with an ellipsis', (_name, rules, selector) => {
    const body = rule(rules, selector);

    expect(body).toMatch(/-webkit-line-clamp: 2/);
    expect(body).toMatch(/overflow: hidden/);
    expect(body).toMatch(/min-width: 0/);
  });

  it.each([
    ['Heading', heading, '.heading--clamp-1'],
    ['Text', text, '.text--clamp-1'],
  ])('%s cuts a single line with an ellipsis', (_name, rules, selector) => {
    const body = rule(rules, selector);

    expect(body).toMatch(/white-space: nowrap/);
    expect(body).toMatch(/text-overflow: ellipsis/);
  });

  it('sets interface headings in the 600 title roles, never the wide marketing ones', () => {
    expect(rule(heading, '.heading--xl')).toMatch(/var\(--hd-type-title-1-size\)/);
    expect(rule(heading, '.heading--lg')).toMatch(/var\(--hd-type-title-2-size\)/);
    expect(rule(heading, '.heading--xs')).toMatch(/var\(--hd-type-title-5-weight\)/);
    expect(rule(rulesOf('src/components/PageHeader/index.module.scss'), '.header__title')).toMatch(
      /var\(--hd-type-title-1-size\)/,
    );
  });

  it('writes figures in tabular digits', () => {
    expect(rule(text, '.text--numeric')).toMatch(/font-variant-numeric: tabular-nums lining-nums/);
    expect(rule(text, '.text--numeric')).toMatch(/white-space: nowrap/);
  });
});

describe('a mega menu as wide as its content (3.7)', () => {
  const menu = rulesOf('src/components/MegaMenu/index.module.scss');

  it('sizes the panel to its columns and hangs it under its category', () => {
    const panel = rule(menu, '.panel');

    expect(panel).toMatch(/width: max-content/);
    expect(panel).toMatch(/max-width: 100%/);
    expect(panel).toMatch(/inset-inline-start: var\(--ui-mega-offset, 0\)/);
    expect(panel).not.toMatch(/inset-inline: 0/);
    expect(panel).toMatch(/box-shadow: var\(--hd-shadow-2\)/);
  });

  it('lays out one bounded column per group and never an empty one', () => {
    const columns = rule(menu, '.panel__columns');

    expect(columns).toMatch(/repeat\(var\(--ui-mega-columns, 1\), minmax\(12rem, 15rem\)\)/);
    expect(columns).not.toMatch(/auto-fill/);
    expect(rule(menu, '.column--split .column__list')).toMatch(
      /column-count: var\(--ui-mega-columns, 1\)/,
    );
  });

  it('writes a link count like every other count', () => {
    const count = rule(menu, '.link__count');

    expect(count).toMatch(/margin-inline-start: auto/);
    expect(count).toMatch(/color: var\(--hd-text-2\)/);
    expect(count).toMatch(/font-variant-numeric: tabular-nums/);
  });
});

describe('a facet row with one hover (3.7)', () => {
  const facet = rulesOf('src/components/FacetSection/index.module.scss');

  it('takes the fill, padding and offset off the control inside an option', () => {
    expect(rule(facet, '.option .option__control')).toMatch(/background: none/);
    expect(rule(facet, '.option .option__control')).toMatch(/margin: 0/);
    expect(rule(facet, '.option .option__control:hover')).toMatch(/background: none/);
  });

  it('writes counts without a pill', () => {
    for (const selector of ['.option__count', '.facet__badge']) {
      const body = rule(facet, selector);

      expect(body).not.toMatch(/border-radius/);
      expect(body).not.toMatch(/background-color/);
      expect(body).toMatch(/font-variant-numeric: tabular-nums/);
    }
  });

  it('keeps room for "clear" at the end of the header row', () => {
    expect(rule(facet, '.facet--clearable > details > summary')).toMatch(
      /padding-inline-end: calc\(var\(--hd-space-2\) \+ var\(--ui-facet-clear-width, 4.5rem\)\)/,
    );
    expect(rule(facet, '.facet__clear')).toMatch(/position: absolute/);
  });
});

describe('a note inside a card (3.7)', () => {
  it('drops the frame of an inline alert and keeps its fill', () => {
    const inline = rule(rulesOf('src/components/Alert/index.module.scss'), '.alert--inline');

    expect(inline).toMatch(/border-color: transparent/);
    expect(inline).toMatch(/padding: var\(--hd-space-3\)/);
  });
});

describe('B2B product parts (3.8)', () => {
  const card = rulesOf('src/components/ProductCard/index.module.scss');
  const row = rulesOf('src/components/ProductRow/index.module.scss');

  it('makes every card of a grid row as tall as the row, its foot at the bottom', () => {
    expect(rule(card, '.card')).toMatch(/height: 100%/);
    expect(rule(card, '.card__body')).toMatch(/flex: 1/);
    expect(rule(card, '.card__foot')).toMatch(/margin-top: auto/);
  });

  it('keeps the image ratio fixed and the photo whole', () => {
    expect(rule(card, '.card__media')).toMatch(/aspect-ratio: 4 ?\/ ?3/);
    expect(rule(card, '.card__media > img, .card__media > picture, .card__media > svg')).toMatch(
      /object-fit: contain/,
    );
  });

  it('keeps two lines of room for the name, so part numbers line up', () => {
    expect(rule(card, '.card__name')).toMatch(/min-height: (calc\(2 \* 1lh\)|2lh)/);
  });

  it('writes a row name on one line with an ellipsis and a 40px image', () => {
    expect(rule(row, '.identity__name')).toMatch(/text-overflow: ellipsis/);
    expect(rule(row, '.thumb')).toMatch(/width: 40px/);
    expect(rule(row, '.thumb')).toMatch(/height: 40px/);
  });

  it('keeps vehicle types on one line', () => {
    const types = rulesOf('src/components/VehicleTypeList/index.module.scss');

    expect(rule(types, '.types')).toMatch(/overflow: hidden/);
    expect(rule(types, '.types__item, .types__more')).toMatch(/white-space: nowrap/);
  });

  it('writes a spec table without zebra rows', () => {
    const spec = rulesOf('src/components/SpecTable/index.module.scss');

    expect([...spec.keys()].some(key => key.includes('nth-child'))).toBe(false);
    expect(rule(spec, '.spec__label')).toMatch(/width: 40%/);
  });
});

describe('SearchField (3.9)', () => {
  const search = rulesOf('src/components/SearchField/index.module.scss');

  it('is a search field, not a select: no caret, the browser cross hidden for our clear button', () => {
    expect([...search.keys()].some(key => /caret|chevron|arrow/i.test(key))).toBe(false);
    expect(
      rule(
        search,
        '.search__input::-webkit-search-cancel-button, .search__input::-webkit-search-decoration',
      ),
    ).toMatch(/appearance: none/);
  });

  it('raises the panel as a menu, as wide as the field and never too narrow on a phone', () => {
    const panel = rule(search, '.panel');

    expect(panel).toMatch(/box-shadow: var\(--hd-shadow-2\)/);
    expect(panel).toMatch(/background-color: var\(--hd-bg-overlay\)/);
    expect(panel).toMatch(/width: 100%/);
    expect(panel).toMatch(/min-width: min\(20rem/);
  });

  it('labels groups in the label style and marks the match by weight', () => {
    expect(rule(search, '.group__label')).toMatch(
      /text-transform: var\(--ui-overline-transform, none\)/,
    );
    expect(rule(search, '.option__mark')).toMatch(/font-weight: var\(--hd-font-weight-semibold\)/);
  });
});
