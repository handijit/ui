/**
 * @jest-environment node
 */
/* dart2js Sass fails under jsdom; compiling needs no DOM. */
import { join } from 'node:path';

import { compile } from 'sass';

import themes from '@/design/tokens/themes';

const ROOT = join(__dirname, '..', '..');

const css = (path: string): string =>
  compile(join(ROOT, path), { loadPaths: [join(ROOT, 'src/styles')] }).css.replace(/\s+/g, ' ');

/*
 * 4.6 — a link has its own colour role (`link`, `link-hover`), so a brand can draw links in another
 * colour than its primary (Hayrat Dolap: green links, an orange primary). By default the role is
 * `primary-text`, so the default look does not change.
 */
describe('the link role (4.6)', () => {
  it.each(['light', 'dark'] as const)('defaults to primary-text in the %s theme', name => {
    expect(themes[name].link).toBe(themes[name]['primary-text']);
    expect(themes[name]['link-hover']).toBe(themes[name]['primary-text']);
  });

  it.each([
    'src/components/TextLink/index.module.scss',
    'src/components/RecordLink/index.module.scss',
    'src/chat/Prose/index.module.scss',
    'src/chat/SourceList/index.module.scss',
  ])('draws %s with the link role, never primary-text', path => {
    const compiled = css(path);
    expect(compiled).toContain('var(--hd-link)');
    expect(compiled).toContain('var(--hd-link-hover)');
    expect(compiled).not.toContain('var(--hd-primary-text)');
  });

  it.each([
    'src/components/Breadcrumb/index.module.scss',
    'src/components/ProductCard/index.module.scss',
    'src/components/ProductRow/index.module.scss',
    'src/components/Directory/index.module.scss',
    'src/components/Ticker/index.module.scss',
  ])('turns the text of %s into a link with link-hover', path => {
    expect(css(path)).toContain('var(--hd-link-hover)');
  });
});

describe('the filled SearchField (4.6)', () => {
  const compiled = css('src/components/SearchField/index.module.scss');

  it('sits on the well without a visible edge and leaves it on focus, with the focus border', () => {
    expect(compiled).toMatch(
      /\.search--filled \.search__input \{ background-color: var\(--hd-bg-inset\)/,
    );
    expect(compiled).toMatch(
      /\.search--filled \.search__input:not\(\[aria-invalid=true\]\) \{ border-color: transparent;/,
    );
    expect(compiled).toMatch(
      /\.search--filled \.search__input:focus \{ background-color: var\(--hd-bg-surface\);/,
    );
    expect(compiled).toMatch(
      /\.search--filled \.search__input:focus:not\(\[aria-invalid=true\]\) \{ border-color: var\(--ui-ring-color, var\(--hd-focus\)\);/,
    );
  });
});

describe('the discount badge (4.6, TASARIM §7)', () => {
  it('is no longer red in Price or DealerPrice by default', () => {
    expect(css('src/components/Price/index.module.scss')).toMatch(
      /\.price__discount--success \{ color: var\(--hd-success-on-solid\); background-color: var\(--hd-success-solid\);/,
    );
    const dealer = css('src/components/DealerPrice/index.module.scss');
    expect(dealer).not.toContain('--hd-danger');
    expect(dealer).toContain('var(--hd-success-solid)');
  });
});
