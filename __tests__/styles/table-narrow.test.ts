/**
 * @jest-environment node
 */
/* dart2js Sass fails under jsdom; compiling needs no DOM. */
import { join } from 'node:path';

import { compile } from 'sass';

const ROOT = join(__dirname, '..', '..');

const css = compile(join(ROOT, 'src/components/Table/index.module.scss'), {
  loadPaths: [join(ROOT, 'src/styles')],
}).css;

/** The declarations of every plain rule whose selector list (spaces normalised) matches `selector`. */
const declarationsOf = (selector: RegExp): string =>
  [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)]
    .filter(([, sel]) => selector.test(sel.replace(/\s+/g, ' ').trim()))
    .map(([, , declarations]) => declarations)
    .join('');

/*
 * Table on a narrow screen (4.7.6): at 390px a `width: 100%` table squeezed every column to its
 * longest word, and names, totals and states wrapped word by word into tall columns (Hayrat Dolap's
 * orders and marketplace lists). A cell keeps a readable minimum, so the table grows past its box
 * and `TableScroller` scrolls it; a column's name stays on one line.
 */
describe('a table on a narrow screen', () => {
  it('gives every cell a minimum width through the hook', () => {
    const cells = declarationsOf(/^\.table th, \.table td$/);
    expect(cells).toMatch(/min-inline-size: var\(--ui-table-cell-min-width, 7rem\)/);
  });

  it('lets a cell holding only a row checkbox keep its own width', () => {
    const control = declarationsOf(/^\.table :is\(th, td\):has\(> input:only-child\)$/);
    expect(control).toMatch(/min-inline-size: 0/);
  });

  it('up to tablet portrait, sizes columns to their content and wraps long text at a cap', () => {
    const media = [
      ...css.matchAll(/@media \(max-width: (\d+)px\)\s*\{((?:[^{}]*\{[^{}]*\})*)[^{}]*\}/g),
    ].filter(([, width]) => Number(width) >= 768);
    const rules = media.flatMap(([, , body]) => [...body.matchAll(/([^{}]+)\{([^{}]*)\}/g)]);
    const of = (selector: RegExp) =>
      rules
        .filter(([, sel]) => selector.test(sel.trim()))
        .map(([, , declarations]) => declarations)
        .join('');

    const table = of(/^\.table:not\(\.table--spec\)$/);
    expect(table).toMatch(/width: max-content/);
    expect(table).toMatch(/min-width: 100%/);
    const cell = of(/^\.table:not\(\.table--spec\) td$/);
    expect(cell).toMatch(/max-inline-size: var\(--ui-table-cell-max-width, 20rem\)/);
    expect(cell).toMatch(/overflow-wrap: break-word/);
  });

  it('keeps a column name on one line', () => {
    expect(declarationsOf(/^\.table thead th$/)).toMatch(/white-space: nowrap/);
  });

  it('scrolls inside the scroller, never crops', () => {
    const scroller = declarationsOf(/^\.scroller$/);
    expect(scroller).toMatch(/overflow: auto/);
    expect(scroller).toMatch(/min-width: 0/);
    expect(declarationsOf(/^\.table$/)).not.toMatch(/table-layout: fixed/);
  });
});
