/**
 * @jest-environment node
 */
/* dart2js Sass fails under jsdom; compiling needs no DOM. */
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';

import { compile } from 'sass';

const ROOT = resolve(__dirname, '../..');

type Rule = { selectors: string[]; declarations: Record<string, string> };

/** Every rule of a compiled stylesheet, at-rules flattened (a rule inside `@media` counts too). */
const rulesOf = (path: string): Rule[] => {
  const css = compile(join(ROOT, path), { loadPaths: [join(ROOT, 'src/styles')] }).css.replace(
    /\/\*[\s\S]*?\*\//g,
    '',
  );

  return [...css.matchAll(/([^{}@]+)\{([^{}]*)\}/g)].map(([, selectors, body]) => ({
    selectors: selectors.split(',').map(selector => selector.trim()),
    declarations: Object.fromEntries(
      body
        .split(';')
        .map(declaration => declaration.split(':').map(part => part.trim()))
        .filter(([property, value]) => property && value)
        .map(([property, ...value]) => [property, value.join(':')]),
    ),
  }));
};

const declarationsOf = (rules: Rule[], selector: string): Record<string, string> =>
  Object.assign(
    {},
    ...rules.filter(rule => rule.selectors.includes(selector)).map(rule => rule.declarations),
  );

/** Rules that set `position` with the given class as their only class (specificity 0,1,0). */
const singleClassPositions = (rules: Rule[], className: string): string[] =>
  rules
    .filter(rule => rule.declarations.position !== undefined)
    .flatMap(rule => rule.selectors)
    .filter(selector => selector === `.${className}`);

/*
 * AN ICONBUTTON PLACED OVER SOMETHING NEEDS TWO CLASSES. `.iconButton` writes `position: relative`
 * (its `tap-target`) at one class and comes later in `styles.css` than `Gallery` and `Tabs`, so a
 * one-class `position: absolute` loses there. 3.2.0's gallery arrows fell into the flow under the
 * image and were drawn squeezed into a pill at its bottom-left corner.
 */
describe('IconButtons laid over content win over `.iconButton`', () => {
  it('Gallery: the arrows sit over the stage and the viewer at two classes', () => {
    const rules = rulesOf('src/components/Gallery/index.module.scss');

    expect(singleClassPositions(rules, 'arrow')).toEqual([]);
    expect(declarationsOf(rules, '.stage .arrow')).toMatchObject({
      position: 'absolute',
      'inset-block-start': '50%',
      translate: '0 -50%',
    });
    expect(declarationsOf(rules, '.viewer .arrow').position).toBe('fixed');
  });

  it('Gallery: the arrows show on hover or focus inside the stage', () => {
    const rules = rulesOf('src/components/Gallery/index.module.scss');

    expect(declarationsOf(rules, '.stage .arrow').opacity).toBe('0');
    expect(declarationsOf(rules, '.stage:hover .arrow').opacity).toBe('1');
    expect(declarationsOf(rules, '.stage:focus-within .arrow').opacity).toBe('1');
  });

  it('Tabs and StatusTabs: the scroll buttons sit over their strip at two classes', () => {
    const rules = rulesOf('src/components/ScrollStrip/index.module.scss');

    expect(singleClassPositions(rules, 'scrollStrip__button')).toEqual([]);
    expect(declarationsOf(rules, '.scrollStrip > .scrollStrip__button').position).toBe('absolute');
    expect(declarationsOf(rules, '.scrollStrip__list')['mask-image']).toContain(
      '--ui-strip-fade-end',
    );
  });
});

describe('AppShell sidebar (3.2.1)', () => {
  const rules = rulesOf('src/components/AppShell/index.module.scss');

  it('the column paints the background down the page; it is neither sticky nor viewport-tall', () => {
    const column = declarationsOf(rules, '.shell__sidebar');

    expect(column['background-color']).toBeDefined();
    expect(column['border-inline-end']).toBeDefined();
    expect(column.position).toBeUndefined();
    expect(column.height).toBeUndefined();
  });

  it('the inner box is sticky at the top and as tall as the viewport', () => {
    expect(declarationsOf(rules, '.shell__sidebar-inner')).toMatchObject({
      position: 'sticky',
      'inset-block-start': '0',
      height: '100dvh',
    });
  });

  it('the brand link lines its icon and name up a gap apart', () => {
    expect(declarationsOf(rules, '.shell__brand :where(a)')).toMatchObject({
      display: 'inline-flex',
      gap: 'var(--hd-space-2)',
    });
  });
});

describe('Breadcrumb never scrolls sideways (3.2.1)', () => {
  it('no rule makes the trail a scroll container', () => {
    const rules = rulesOf('src/components/Breadcrumb/index.module.scss');

    expect(rules.filter(rule => /auto|scroll/.test(rule.declarations['overflow-x'] ?? ''))).toEqual(
      [],
    );
    expect(declarationsOf(rules, '.breadcrumb__current')['text-overflow']).toBe('ellipsis');
  });
});

describe('a Breadcrumb link is a 44×44 touch target', () => {
  it('gives every link a 44×44 hit area whatever its label, and never clips it', () => {
    const rules = rulesOf('src/components/Breadcrumb/index.module.scss');
    const link = declarationsOf(rules, '.breadcrumb__link');
    const area = declarationsOf(rules, '.breadcrumb__link::after');

    expect(link.position).toBe('relative');
    expect(link.overflow).toBeUndefined();
    expect(area.width).toBe('max(100%, 44px)');
    expect(area.height).toBe('max(100%, 44px)');
    /* The label, not the link, clips for the ellipsis. */
    expect(declarationsOf(rules, '.breadcrumb__label')['text-overflow']).toBe('ellipsis');
  });
});

describe('capitals can be turned off (3.2.1)', () => {
  it.each([
    ['src/components/Eyebrow/index.module.scss', '.eyebrow--as-written'],
    ['src/components/PageHeader/index.module.scss', '.header__eyebrow--as-written'],
    ['src/components/SectionHeader/index.module.scss', '.header__overline--as-written'],
  ])('%s %s', (path, selector) => {
    expect(declarationsOf(rulesOf(path), selector)['text-transform']).toBe('none');
  });
});

/** Every `.tsx` under `src`, with the stylesheet it imports as `styles` (its folder's module). */
const sourcesWithSheets = (): { file: string; sheet: string }[] =>
  readdirSync(join(ROOT, 'src'), { recursive: true, encoding: 'utf8' })
    .filter(file => file.endsWith('.tsx'))
    .map(file => ({ file, sheet: join(dirname(file), 'index.module.scss') }))
    .filter(({ file, sheet }) => {
      const source = readFileSync(join(ROOT, 'src', file), 'utf8');
      return source.includes("from './index.module.scss'") && existsSync(join(ROOT, 'src', sheet));
    });

/** The classes a file hands to an `IconButton` (`className={styles.x}` / `styles['x']` inside the tag). */
const iconButtonClasses = (source: string): string[] =>
  [...source.matchAll(/<IconButton\b/g)].flatMap(({ index }) => {
    /* The tag ends at the first `>` outside braces: its props hold JSX (`icon={<List />}`). */
    let depth = 0;
    let end = index + '<IconButton'.length;
    for (; end < source.length; end += 1) {
      const char = source[end];
      if (char === '{') depth += 1;
      else if (char === '}') depth -= 1;
      else if (char === '>' && depth === 0) break;
    }
    const tag = source.slice(index, end);
    const className = /className=\{/.exec(tag);
    if (!className) return [];

    let close = className.index + 'className={'.length;
    for (let open = 1; open > 0; close += 1) {
      if (tag[close] === '{') open += 1;
      else if (tag[close] === '}') open -= 1;
    }
    const value = tag.slice(className.index, close);
    return [...value.matchAll(/styles(?:\.([\w-]+)|\['([\w-]+)'\])/g)].map(
      ([, dotted, quoted]) => dotted ?? quoted,
    );
  });

/*
 * A CLASS GIVEN TO AN ICONBUTTON CHANGES ITS BOX AT TWO CLASSES. `.iconButton` writes `display` and
 * `position` at one class and comes later in `styles.css` (or anywhere, when an app imports the
 * component sheets one by one), so a one-class `display: none` / `position: absolute` loses.
 * 3.14's top layout kept its drawer button on wide screens: `.shell__menu-button { display: none }`.
 */
describe('a class given to an IconButton changes its `display` or `position` only at two classes', () => {
  const cases = sourcesWithSheets().flatMap(({ file, sheet }) => {
    const classes = iconButtonClasses(readFileSync(join(ROOT, 'src', file), 'utf8'));
    return classes.length ? [[file, sheet, classes] as const] : [];
  });

  it('finds the IconButtons that take a class (the scan itself works)', () => {
    expect(cases.map(([file]) => file)).toEqual(
      expect.arrayContaining([
        join('components', 'AppShell', 'index.tsx'),
        join('components', 'Gallery', 'index.tsx'),
      ]),
    );
  });

  it.each(cases)('%s', (_file, sheet, classes) => {
    const rules = rulesOf(join('src', sheet));
    /* Repeating `.iconButton`'s own values is harmless; a different one is a fight it may win. */
    const offenders = rules
      .filter(
        ({ declarations: { display, position } }) =>
          (display !== undefined && display !== 'inline-flex') ||
          (position !== undefined && position !== 'relative'),
      )
      .flatMap(rule => rule.selectors)
      .filter(selector => classes.some(name => selector === `.${name}`));

    expect(offenders).toEqual([]);
  });

  it('AppShell: the menu button hides above the tablet width at two classes', () => {
    const rules = rulesOf('src/components/AppShell/index.module.scss');
    const hide = rules.filter(rule => rule.selectors.includes('.shell .shell__menu-button'));

    expect(hide.map(rule => rule.declarations.display)).toEqual(['none', 'inline-flex']);
  });
});

describe('UtilityBar (3.15)', () => {
  const rules = rulesOf('src/components/UtilityBar/index.module.scss');
  const page = rulesOf('src/components/PageContainer/index.module.scss');

  it('a contained strip is exactly as wide as the PageContainer of the same size', () => {
    for (const size of ['narrow', 'default', 'wide', 'full'])
      expect(declarationsOf(rules, `.bar__inner--${size}`)['max-width']).toBe(
        declarationsOf(page, `.container--${size}`)['max-width'],
      );
    expect(declarationsOf(rules, '.bar__inner--contained')['padding-left']).toBe(
      declarationsOf(page, '.container')['padding-left'],
    );
  });

  it('an item hides below its width', () => {
    expect(declarationsOf(rules, '.item--hide-below-tablet').display).toBe('none');
    expect(declarationsOf(rules, '.item--hide-below-mobile').display).toBe('none');
  });

  it('the shell no longer draws a strip of its own', () => {
    const shell = rulesOf('src/components/AppShell/index.module.scss');

    expect(shell.flatMap(rule => rule.selectors).filter(s => s.includes('utility'))).toEqual([]);
  });
});
