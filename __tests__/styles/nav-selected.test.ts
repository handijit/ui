/**
 * @jest-environment node
 */
/* dart2js Sass fails under jsdom; compiling needs no DOM. */
import { join, resolve } from 'node:path';

import { compile } from 'sass';

const ROOT = resolve(__dirname, '../..');

/** The compiled rules of AppShell, with their selectors as written (module classes kept). */
const rules = (): { selectors: string[]; body: string }[] =>
  [
    ...compile(join(ROOT, 'src/components/AppShell/index.module.scss'), {
      loadPaths: [join(ROOT, 'src/styles')],
    })
      .css.replace(/\/\*[\s\S]*?\*\//g, '')
      .matchAll(/([^{}@]+)\{([^{}]*)\}/g),
  ].map(([, selectors, body]) => ({
    selectors: selectors.split(',').map(selector => selector.trim()),
    body,
  }));

const backgroundOf = (selector: string): string | undefined =>
  rules()
    .filter(rule => rule.selectors.includes(selector))
    .map(rule => /background-color:\s*([^;]+)/.exec(rule.body)?.[1]?.trim())
    .filter(Boolean)
    .at(-1);

describe('the selected sidebar item (4.3.1)', () => {
  test('keeps the soft primary fill while hovered, pressed or focused', () => {
    const rest = backgroundOf('.nav__item--active');
    expect(rest).toBeDefined();
    for (const state of [
      '.nav__item--active:hover:not(:disabled):not([aria-disabled=true])',
      '.nav__item--active:active:not(:disabled):not([aria-disabled=true])',
      '.nav__item--active:focus-visible',
    ])
      expect(backgroundOf(state)).toBe(rest);
  });

  test("a tour's target is filled like the chosen item, also one that opens no page (4.23)", () => {
    expect(backgroundOf('.nav__item[data-ui-tour-target]')).toBe(
      backgroundOf('.nav__item--active'),
    );
  });

  test('outranks the interactive surface: the same selectors, written after it', () => {
    const all = rules();
    const surfaceHover = all.findIndex(rule =>
      rule.selectors.includes('.nav__item:hover:not(:disabled):not([aria-disabled=true])'),
    );
    const selectedHover = all.findIndex(rule =>
      rule.selectors.includes('.nav__item--active:hover:not(:disabled):not([aria-disabled=true])'),
    );
    expect(surfaceHover).toBeGreaterThanOrEqual(0);
    expect(selectedHover).toBeGreaterThan(surfaceHover);
  });
});
