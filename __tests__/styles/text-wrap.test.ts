/**
 * @jest-environment node
 */
/* dart2js Sass fails under jsdom; compiling needs no DOM. */
import { readdirSync } from 'node:fs';
import { join, resolve } from 'node:path';

import { compile } from 'sass';

const ROOT = resolve(__dirname, '../..');
const sheets = readdirSync(join(ROOT, 'src'), { recursive: true, encoding: 'utf8' }).filter(file =>
  file.endsWith('.module.scss'),
);

/*
 * `white-space` and `text-wrap` both write `text-wrap-mode`: a rule with the two keeps whichever comes last, and
 * `nowrap` then `text-wrap: balance` wraps again ("Tahsil / et" on a narrow Button). A rule that sets
 * `white-space` balances its lines with `text-wrap-style`.
 */
describe('a rule that sets `white-space` never writes the `text-wrap` shorthand', () => {
  it.each(sheets)('%s', file => {
    const { css } = compile(join(ROOT, 'src', file), { loadPaths: [join(ROOT, 'src/styles')] });
    const bodies = [...css.replace(/\/\*[\s\S]*?\*\//g, '').matchAll(/\{([^{}]*)\}/g)];

    expect(
      bodies
        .map(([, body]) => body)
        .filter(body => /(^|;)\s*white-space:/.test(body) && /(^|;)\s*text-wrap:/.test(body)),
    ).toEqual([]);
  });
});
