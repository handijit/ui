/**
 * @jest-environment node
 */
/* dart2js Sass fails under jsdom; compiling needs no DOM. */
import { join } from 'node:path';

import { compile } from 'sass';

const ROOT = join(__dirname, '..', '..');

const css = compile(join(ROOT, 'src/components/BulkPasteInput/index.module.scss'), {
  loadPaths: [join(ROOT, 'src/styles')],
}).css;

/*
 * iOS Safari zooms into a focused field smaller than 16px and never zooms back. The code size of the
 * paste field overrode the size `input-base` sets on a phone, so it was 13px there.
 */
describe('the paste field on a narrow or touch screen', () => {
  it.each(['max-width', 'pointer: coarse'])('is at least 16px under a %s query', query => {
    const rule = [...css.matchAll(/@media ([^{]+)\{\s*\.field textarea \{([^}]*)\}/g)].find(
      ([, condition]) => condition.includes(query),
    );
    expect(rule?.[2]).toMatch(/font-size: max\(16px, /);
  });
});
