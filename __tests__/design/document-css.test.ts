/** @jest-environment node */
import renderDocumentCss from '@/design/generators/document-css';
import renderTokensCss from '@/design/generators/tokens-css';

describe('document.css', () => {
  const css = renderDocumentCss();

  test('should give the page the body role, the text colour and the page ground', () => {
    expect(css).toContain('font-family: var(--hd-font-body);');
    expect(css).toContain('font-size: var(--hd-type-body-size);');
    expect(css).toContain('line-height: var(--hd-type-body-line-height);');
    expect(css).toContain('color: var(--hd-text);');
    expect(css).toContain('background: var(--hd-bg-page);');
    expect(css).toMatch(/:where\(body\) \{\n {2}margin: 0;\n\}/);
  });

  test('should never outrank a component: every selector has zero specificity', () => {
    const selectors = [...css.matchAll(/^([^\s/}][^{]*)\{/gm)].map(([, selector]) =>
      (selector as string).trim(),
    );
    expect(selectors).toEqual([':where(html)', ':where(body)']);
  });

  test('should read only tokens tokens.css declares, and declare none', () => {
    const declared = new Set(renderTokensCss().match(/--hd-[\w-]+(?=:)/g));
    const read = css.match(/--hd-[\w-]+/g) ?? [];
    expect(read.length).toBeGreaterThan(0);
    expect(read.filter(name => !declared.has(name))).toEqual([]);
    expect(css).not.toMatch(/--hd-[\w-]+:/);
  });
});
