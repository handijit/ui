/**
 * @jest-environment node
 */
/* dart2js Sass fails under jsdom; compiling needs no DOM. */
import { resolve } from 'node:path';

import { compile } from 'sass';

const ROOT = resolve(__dirname, '../..');

/*
 * 4.18.10: a passive button's reason, laid out in the button while nobody saw it, made a table whose rows end
 * with that button scroll sideways, and the table's edge cut it. (Seen in a browser; jsdom lays nothing out.)
 */
describe('the bubble of a Button with `disabledReason`', () => {
  const { css } = compile(resolve(ROOT, 'src/components/Button/index.module.scss'), {
    loadPaths: [resolve(ROOT, 'src/styles')],
  });
  const rule = (selector: string): string =>
    new RegExp(`(?:^|\\n)[^{}]*${selector}[^{}]*\\{([^}]*)\\}`).exec(css)?.[1] ?? '';

  it('exists only under the pointer and on keyboard focus', () => {
    expect(rule('button--reasoned::before')).not.toContain('content:');
    expect(rule('button--reasoned:hover::before')).toContain('content: attr(data-reason)');
    expect(rule('button--reasoned:focus-visible::before')).toContain('content: attr(data-reason)');
  });

  it('stands on the window, tied to its own button', () => {
    expect(rule('button--reasoned')).toMatch(/anchor-name: (--[\w-]+);\s*anchor-scope: \1;/);
    expect(rule('button--reasoned::before')).toMatch(/position: fixed;\s*position-anchor: --/);
  });
});
