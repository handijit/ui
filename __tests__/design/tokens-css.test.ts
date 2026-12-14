/** @jest-environment node */
import { staticGroups, themedGroups } from '@/design/generators/declarations';
import renderTokensCss from '@/design/generators/tokens-css';
import effects from '@/design/tokens/effects';
import surfaces from '@/design/tokens/surfaces';
import themes from '@/design/tokens/themes';

type Rule = { selector: string; body: string; media: string | null };

/** Splits the stylesheet into its rules; the generator emits at most one level of nesting. */
const parseRules = (css: string): Rule[] => {
  const rules: Rule[] = [];
  const pattern = /(@media [^{]+|[^{}@/]+)\{((?:[^{}]|\{[^{}]*\})*)\}/g;

  for (const [, head, body] of css.matchAll(pattern)) {
    const prelude = (head as string).trim().replace(/\s+/g, ' ');
    if (prelude.startsWith('@media')) {
      for (const nested of parseRules(body as string)) {
        rules.push({ ...nested, media: prelude });
      }
    } else {
      rules.push({ selector: prelude, body: body as string, media: null });
    }
  }

  return rules;
};

const declarations = (body: string): Record<string, string> =>
  Object.fromEntries(
    [...body.matchAll(/^\s*([\w-]+):\s*(.+);$/gm)].map(([, property, value]) => [
      property as string,
      value as string,
    ]),
  );

const css = renderTokensCss();
const withoutComments = css.replace(/\/\*[^]*?\*\//g, '');
const rules = parseRules(withoutComments);
const find = (selector: string, media: string | null = null): Rule => {
  const rule = rules.find(
    candidate => candidate.selector === selector && candidate.media === media,
  );
  if (rule === undefined) throw new Error(`no rule for ${selector}`);
  return rule;
};

const STATIC_NAMES = staticGroups().flatMap(({ declarations: list }) =>
  list.map(([name]) => `--hd-${name}`),
);
const THEMED_NAMES = themedGroups('light').flatMap(({ declarations: list }) =>
  list.map(([name]) => `--hd-${name}`),
);

const FLAT_SELECTOR = ':root[data-surface="flat"], :root[data-surface="flat"] [data-theme="light"]';
const FLAT_PRINT_SELECTOR =
  ':root[data-surface="flat"]:not([data-theme="light"]), :root[data-surface="flat"] [data-theme="dark"]';

describe('tokens.css', () => {
  test('should consist of exactly the nine documented rules', () => {
    expect(
      rules.map(({ selector, media }) => (media === null ? selector : `${media} { ${selector} }`)),
    ).toEqual([
      ':root',
      ':root, [data-theme="light"]',
      // 3.25: the application density, body text at 14px.
      '[data-density="app"]',
      FLAT_SELECTOR,
      '@media (prefers-color-scheme: dark) { :root:not([data-theme="light"]) }',
      ':root[data-theme="dark"], [data-theme="dark"]',
      '@media print { :root:not([data-theme="light"]), [data-theme="dark"] }',
      `@media print { ${FLAT_PRINT_SELECTOR} }`,
      '@media (prefers-reduced-motion: reduce) { :root }',
    ]);
  });

  test('should declare every theme-independent token once on :root', () => {
    const root = declarations(find(':root').body);

    expect(Object.keys(root)).toEqual(STATIC_NAMES);
    expect(STATIC_NAMES).toHaveLength(183);
    expect(root['--hd-cobalt-600']).toBe('#2661fa');
    expect(root['--hd-ink-0']).toBe('#ffffff');
    expect(root['--hd-space-4']).toBe('1rem');
    expect(root['--hd-space-0']).toBe('0rem');
    expect(root['--hd-radius-md']).toBe('14px');
    expect(root['--hd-radius-pill']).toBe('999px');
    expect(root['--hd-type-body-size']).toBe('0.9375rem');
    expect(root['--hd-type-body-line-height']).toBe('1.55');
    expect(root['--hd-type-h1-stretch']).toBe('110%');
    expect(root['--hd-type-body-letter-spacing']).toBe('0em');
    expect(root['--hd-font-weight-semibold']).toBe('600');
    expect(root['--hd-duration-fast']).toBe('120ms');
    expect(root['--hd-ease-standard']).toBe('cubic-bezier(0.2, 0, 0, 1)');
    expect(root['--hd-z-modal']).toBe('1200');
    expect(root['--hd-font-mono']).toMatch(/^"IBM Plex Mono", ui-monospace, /);
  });

  test('should keep theme-dependent values out of the static block', () => {
    const root = find(':root').body;

    // A custom property resolves var() where it is declared, so a themed value referenced
    // from :root would freeze to the root theme inside a nested theme island.
    expect(root).not.toMatch(/var\(/);
    expect(root).not.toMatch(/color-scheme/);
    for (const name of THEMED_NAMES) {
      expect(root).not.toContain(`${name}:`);
    }
  });

  test.each([
    ['light', ':root, [data-theme="light"]', null],
    ['dark', ':root[data-theme="dark"], [data-theme="dark"]', null],
    ['dark', ':root:not([data-theme="light"])', '@media (prefers-color-scheme: dark)'],
  ] as const)('should declare the full %s theme under %s', (theme, selector, media) => {
    const block = declarations(find(selector, media).body);

    expect(Object.keys(block)).toEqual(['color-scheme', ...THEMED_NAMES]);
    expect(block['color-scheme']).toBe(theme);
    for (const [token, value] of Object.entries({
      ...themes[theme],
      ...effects[theme],
    })) {
      expect(block[`--hd-${token}`]).toBe(value);
    }
  });

  test('should give the explicit dark rule priority over the light default', () => {
    // Same specificity as `[data-theme="light"]`, so source order decides for islands.
    expect(css.indexOf('[data-theme="dark"] {')).toBeGreaterThan(
      css.indexOf('[data-theme="light"] {'),
    );
  });

  describe('print', () => {
    const PRINT_MEDIA = '@media print';
    const PRINT_SELECTOR = ':root:not([data-theme="light"]), [data-theme="dark"]';

    test('should map every themed token to its light value on paper', () => {
      const block = declarations(find(PRINT_SELECTOR, PRINT_MEDIA).body);
      const light = { ...themes.light, ...effects.light };

      expect(Object.keys(block)).toEqual(['color-scheme', ...THEMED_NAMES]);
      expect(block['color-scheme']).toBe('light');
      expect(Object.keys(light)).toHaveLength(THEMED_NAMES.length);
      for (const [token, value] of Object.entries(light)) {
        expect(block[`--hd-${token}`]).toBe(value);
      }
      // The dark palette really differs, so the block is not a no-op.
      expect(block['--hd-text']).not.toBe(themes.dark.text);
      expect(block['--hd-bg-page']).not.toBe(themes.dark['bg-page']);
    });

    test('should cover every rule that can turn a theme dark, later and as specific', () => {
      const darkRules = rules.filter(({ body }) => /color-scheme: dark/.test(body));
      const printRule = find(PRINT_SELECTOR, PRINT_MEDIA);

      expect(darkRules.map(({ selector }) => selector)).toEqual([
        ':root:not([data-theme="light"])',
        ':root[data-theme="dark"], [data-theme="dark"]',
      ]);
      // `:root:not([data-theme="light"])` (0,2,0) also matches `:root[data-theme="dark"]` (0,2,0);
      // `[data-theme="dark"]` (0,1,0) matches every dark island. Source order then decides.
      expect(rules.indexOf(printRule)).toBeGreaterThan(
        Math.max(...darkRules.map(rule => rules.indexOf(rule))),
      );
    });
  });

  describe('flat surface (3.10)', () => {
    test('should redeclare the neutrals of the light theme, and only them', () => {
      for (const [selector, media] of [
        [FLAT_SELECTOR, null],
        [FLAT_PRINT_SELECTOR, '@media print'],
      ] as const) {
        const block = declarations(find(selector, media).body);

        expect(block).toEqual(
          Object.fromEntries(
            Object.entries(surfaces.flat).map(([token, hex]) => [`--hd-${token}`, hex]),
          ),
        );
      }
    });

    test('should come after the light rule and before every dark rule', () => {
      const flat = rules.indexOf(find(FLAT_SELECTOR));
      const darkRules = rules.filter(({ body }) => /color-scheme: dark/.test(body));

      expect(flat).toBeGreaterThan(rules.indexOf(find(':root, [data-theme="light"]')));
      expect(flat).toBeLessThan(Math.min(...darkRules.map(rule => rules.indexOf(rule))));
    });

    test('should keep paper flat under a flat root, after the light print rule', () => {
      const print = find(':root:not([data-theme="light"]), [data-theme="dark"]', '@media print');

      expect(rules.indexOf(find(FLAT_PRINT_SELECTOR, '@media print'))).toBeGreaterThan(
        rules.indexOf(print),
      );
    });
  });

  test('should shorten every duration for reduced motion without zeroing it', () => {
    const reduced = declarations(find(':root', '@media (prefers-reduced-motion: reduce)').body);

    expect(reduced).toEqual({
      '--hd-duration-fast': '0.01ms',
      '--hd-duration-base': '0.01ms',
      '--hd-duration-slow': '0.01ms',
    });
  });

  test('should set the body size to 14px under the application density (3.25)', () => {
    expect(declarations(find('[data-density="app"]').body)).toEqual({
      '--hd-type-body-size': '0.875rem',
    });
  });

  test('should not emit breakpoints, which var() cannot feed to a media query', () => {
    expect(css).not.toMatch(/--hd-breakpoint/);
  });

  test('should name every custom property with the hd prefix', () => {
    const properties = [...withoutComments.matchAll(/^\s*(--[\w-]+):/gm)].map(
      ([, property]) => property as string,
    );

    expect(properties).toHaveLength(183 + 4 * 75 + 2 * 13 + 3 + 1);
    expect(properties.every(property => property.startsWith('--hd-'))).toBe(true);
  });

  test('should end with a single newline and carry no tabs', () => {
    expect(css.endsWith('}\n')).toBe(true);
    expect(css.endsWith('\n\n')).toBe(false);
    expect(css).not.toContain('\t');
  });

  test('should fail loudly when asked for a rule that does not exist', () => {
    expect(() => find('.missing')).toThrow('no rule for .missing');
  });
});
