/**
 * @jest-environment node
 */
/* dart2js Sass fails under jsdom; compiling needs no DOM. */
import { join, resolve } from 'node:path';

import { compile } from 'sass';

const ROOT = resolve(__dirname, '../..');

/** Every declaration of the rules whose selector list holds `selector`, at-rules flattened. */
const declarationsOf = (path: string, selector: string): Record<string, string> => {
  const css = compile(join(ROOT, path), { loadPaths: [join(ROOT, 'src/styles')] }).css.replace(
    /\/\*[\s\S]*?\*\//g,
    '',
  );

  return Object.assign(
    {},
    ...[...css.matchAll(/([^{}@]+)\{([^{}]*)\}/g)]
      .filter(([, selectors]) => selectors.split(',').some(item => item.trim() === selector))
      .map(([, , body]) =>
        Object.fromEntries(
          body
            .split(';')
            .map(declaration => declaration.split(':').map(part => part.trim()))
            .filter(([property, value]) => property && value)
            .map(([property, ...value]) => [property, value.join(':')]),
        ),
      ),
  );
};

/*
 * 4.12, handijit-web's program page: the site keeps its own fixed tab bar on a phone. The bottom
 * bars stand on it through `--ui-bottom-bar-height`, which is 0 when the application writes nothing,
 * so a page without such a bar draws exactly as before.
 */
describe('bottom bars stand on the application’s own bottom bar', () => {
  it('StickyActionBar: lifted by --ui-bottom-bar-height and hidden below it', () => {
    const bar = declarationsOf('src/components/StickyActionBar/index.module.scss', '.bar');

    expect(bar.position).toBe('fixed');
    expect(bar.bottom).toBe('var(--ui-bottom-bar-height, 0px)');
    expect(bar.translate).toBe(
      '0 calc(100% + var(--hd-space-4) + var(--ui-bottom-bar-height, 0px))',
    );
  });

  it('StickyActionBar stacked: a phone stacks the actions as full-width rows', () => {
    const inner = declarationsOf(
      'src/components/StickyActionBar/index.module.scss',
      '.bar--stacked .bar__inner',
    );
    const actions = declarationsOf(
      'src/components/StickyActionBar/index.module.scss',
      '.bar--stacked .bar__actions',
    );

    expect(inner['flex-direction']).toBe('column');
    expect(inner['align-items']).toBe('stretch');
    expect(actions.display).toBe('grid');
    expect(actions['margin-inline-start']).toBe('0');
  });

  it('CompareTray: above both the application’s bar and the sticky action bar', () => {
    const tray = declarationsOf('src/components/CompareTray/index.module.scss', '.tray');

    expect(tray.bottom).toBe(
      'calc(var(--ui-bottom-bar-height, 0px) + var(--ui-sticky-bar-height, 0px))',
    );
  });
});

describe('Gallery ratios (4.12)', () => {
  const path = 'src/components/Gallery/index.module.scss';

  it('the stage and the placeholder are square unless --ui-gallery-ratio says otherwise', () => {
    expect(declarationsOf(path, '.stage__open')['aspect-ratio']).toBe('var(--ui-gallery-ratio, 1)');
    expect(declarationsOf(path, '.stage--empty')['aspect-ratio']).toBe(
      'var(--ui-gallery-ratio, 1)',
    );
  });

  it('a thumbnail keeps its 64px height and widens by --ui-gallery-thumb-ratio', () => {
    const thumb = declarationsOf(path, '.thumb');

    expect(thumb.height).toBe('var(--ui-gallery-thumb, 64px)');
    expect(thumb.width).toBe(
      'calc(var(--ui-gallery-thumb, 64px) * (var(--ui-gallery-thumb-ratio, 1)))',
    );
  });
});
