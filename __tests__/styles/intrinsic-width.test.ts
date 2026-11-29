/**
 * @jest-environment node
 */
/* dart2js Sass fails under jsdom; compiling needs no DOM. */
import { join } from 'node:path';

import { compile } from 'sass';

const ROOT = join(__dirname, '..', '..');

const css = (path: string): string =>
  compile(join(ROOT, path), { loadPaths: [join(ROOT, 'src/styles')] }).css.replace(/\s+/g, ' ');

const rule = (sheet: string, selector: string): string => {
  const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const match = new RegExp(`(?:^|[}\\s])${escaped} \\{([^}]*)\\}`).exec(sheet);
  if (!match) throw new Error(`${selector} not compiled`);
  return match[1] as string;
};

/*
 * 3.11 — a product table measured `AddToCart size="sm"` at ~204px of min-content and drew it at
 * 233px, so its sticky action cell cut "Sepete ekle". The compiled rules that make the control's
 * min-content, max-content and drawn width one number, and the cell never narrower than it.
 */
describe('AddToCart reports its true width (3.11)', () => {
  const add = css('src/components/AddToCart/index.module.scss');
  const row = css('src/components/ProductRow/index.module.scss');

  it('makes a table row exactly as wide as its content', () => {
    expect(rule(add, '.add--sm')).toMatch(/inline-size: max-content/);
    expect(rule(add, '.add--sm')).toMatch(/min-inline-size: max-content/);
    expect(rule(add, '.add--sm')).toMatch(/flex-wrap: nowrap/);
  });

  it('never lets the box, the button or the status flex', () => {
    expect(rule(add, '.add__stepper')).toMatch(/flex: none/);
    expect(rule(add, '.add__stepper')).toMatch(/inline-size: max-content/);
    expect(rule(add, '.add--sm .add__button, .add--sm .add__status')).toMatch(/flex: none/);
  });

  it('keeps the action column on one line with no width or clip of its own', () => {
    const action = rule(row, '.column__action');

    expect(row).toMatch(/\.column__action \{[^}]*\}/);
    expect(action).not.toMatch(/max-width|overflow|text-overflow/);
    expect(row).toMatch(
      /\.column__action \{ white-space: nowrap; \}|\.column__action \{[^}]*white-space: nowrap/,
    );
  });
});
