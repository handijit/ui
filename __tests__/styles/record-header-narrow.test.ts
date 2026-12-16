/**
 * @jest-environment node
 */
/* dart2js Sass fails under jsdom; compiling needs no DOM. */
import { join } from 'node:path';

import { compile } from 'sass';

const ROOT = join(__dirname, '..', '..');

const cssOf = (path: string): string =>
  compile(join(ROOT, path), { loadPaths: [join(ROOT, 'src/styles')] }).css;

/** The declarations of the rules inside `@media (max-width: …)` blocks, by selector prefix. */
const narrowRule = (css: string, selector: RegExp): string => {
  const media = [
    ...css.matchAll(/@media \(max-width: (\d+)px\)\s*\{((?:[^{}]*\{[^{}]*\})*)[^{}]*\}/g),
  ];
  return media
    .filter(([, width]) => Number(width) >= 768)
    .flatMap(([, , body]) => [...body.matchAll(/([^{}]+)\{([^{}]*)\}/g)])
    .filter(([, sel]) => selector.test(sel))
    .map(([, , declarations]) => declarations)
    .join('');
};

/*
 * RecordHeader (4.7.4): at 390px the way back, the identity and the actions stood in one row; the
 * actions took the width, the title was squeezed to nothing and the buttons ran past the card. On a
 * narrow screen the row stacks, and NextStepBar's buttons wrap onto lines of their own.
 */
describe('a record header on a narrow screen', () => {
  const header = cssOf('src/components/RecordHeader/index.module.scss');

  it('stacks the way back, the identity and the actions up to tablet portrait', () => {
    const row = narrowRule(header, /\.header__row/);
    expect(row).toMatch(/flex-direction: column/);
    expect(row).toMatch(/align-items: stretch/);
    expect(narrowRule(header, /\.header__actions/)).toMatch(/min-width: 0/);
  });

  it("wraps NextStepBar's buttons instead of running past their box", () => {
    const bar = cssOf('src/components/NextStepBar/index.module.scss');
    const buttons = /\.bar__buttons[^{]*\{([^}]*)\}/.exec(bar)?.[1] ?? '';
    expect(buttons).toMatch(/flex-wrap: wrap/);
    expect(buttons).toMatch(/justify-content: flex-end/);
  });
});
