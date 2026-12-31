/**
 * @jest-environment node
 */
/* dart2js Sass fails under jsdom; compiling needs no DOM. */
import { compile } from 'sass';

const css = compile('src/components/Textarea/index.module.scss').css;

/** The last height a rule of this selector alone asks for, outside a media query. */
const minHeightOf = (selector: string): string | undefined =>
  [...css.matchAll(new RegExp(`^\\${selector} \\{([^}]*)\\}`, 'gm'))]
    .map(([, body]) => /min-height: ([^;]+);/.exec(body ?? '')?.[1])
    .filter(Boolean)
    .at(-1);

/* A field that grows with its text starts as high as its rows: a floor of four lines made two rows look like four. */
it('starts an auto-sized field at its rows, never lower than a tap target', () => {
  expect(minHeightOf('.textarea')).toBe('96px');
  expect(minHeightOf('.textarea--autoSize')).toBe('44px');
});

/* The frameless field (the chat's) has no floor at all: its rule stands after the auto-sized one. */
it('leaves a frameless auto-sized field without a floor', () => {
  expect(minHeightOf('.textarea--bare')).toBe('0');
  expect(css.indexOf('.textarea--bare {')).toBeGreaterThan(css.indexOf('.textarea--autoSize {'));
});
