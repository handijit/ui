/**
 * @jest-environment node
 */
/* dart2js Sass fails under jsdom; compiling needs no DOM. */
import { join, resolve } from 'node:path';

import { compile } from 'sass';

const ROOT = resolve(__dirname, '../..');

const declarationsOf = (file: string, selector: string): Record<string, string> => {
  const css = compile(join(ROOT, file), { loadPaths: [join(ROOT, 'src/styles')] }).css.replace(
    /\/\*[\s\S]*?\*\//g,
    '',
  );
  const found: Record<string, string> = {};
  for (const [, selectors, body] of css.matchAll(/([^{}@]+)\{([^{}]*)\}/g))
    if (selectors.split(',').some(item => item.trim() === selector))
      for (const declaration of body.split(';')) {
        const [property, ...value] = declaration.split(':');
        if (property?.trim() && value.length > 0) found[property.trim()] = value.join(':').trim();
      }
  return found;
};

const SHELL = 'src/components/AppShell/index.module.scss';

describe('the side shell is exactly the window (4.3.2)', () => {
  test('the shell is the window and clips; nothing scrolls the document', () => {
    expect(declarationsOf(SHELL, '.shell')).toMatchObject({
      height: '100dvh',
      overflow: 'hidden',
      position: 'relative',
    });
    expect(declarationsOf(SHELL, '.shell')['min-height']).not.toBe('100dvh');
  });

  test('only the content pane scrolls, and it holds its absolute children', () => {
    expect(declarationsOf(SHELL, '.shell__frame')).toMatchObject({ 'min-height': '0' });
    expect(declarationsOf(SHELL, '.shell__content')).toMatchObject({
      position: 'relative',
      overflow: 'auto',
      'min-height': '0',
      flex: '1',
    });
  });

  test("a web page's top-menu frame keeps the document's scroll", () => {
    expect(declarationsOf(SHELL, '.shell--top')).toMatchObject({
      height: 'auto',
      overflow: 'visible',
      'min-height': '100dvh',
    });
    expect(declarationsOf(SHELL, '.shell--top .shell__content')).toMatchObject({
      overflow: 'visible',
    });
  });

  test('a switch holds its visually hidden input', () => {
    expect(declarationsOf('src/components/Switch/index.module.scss', '.switch')).toMatchObject({
      position: 'relative',
    });
  });
});
