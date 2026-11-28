/**
 * @jest-environment node
 */
/* dart2js Sass fails under jsdom; compiling needs no DOM. */
import { readdirSync } from 'node:fs';
import { join } from 'node:path';

import { compile } from 'sass';

const ROOT = join(__dirname, '..', '..');

const stylesheets = (directory: string): string[] =>
  readdirSync(directory, { withFileTypes: true }).flatMap(entry => {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) return stylesheets(path);
    return entry.name.endsWith('.module.scss') ? [path] : [];
  });

/** Every rule of a compiled stylesheet, at-rules flattened. */
const rulesOf = (path: string): { selector: string; body: string }[] => {
  const css = compile(path, { loadPaths: [join(ROOT, 'src/styles')] }).css.replace(
    /\/\*[\s\S]*?\*\//g,
    '',
  );
  return [...css.matchAll(/([^{}@]+)\{([^{}]*)\}/g)].map(([, selector, body]) => ({
    selector: selector.trim(),
    body,
  }));
};

/*
 * X-03 (3.6.1): a box that clips for an ellipsis inside a 1em line box cut the marks above Turkish
 * capitals and below the baseline — "Ödeme bekleniyor" read "Odeme", "İptal edildi" read "Iptal".
 * In a stylesheet that sets `line-height: 1`, every ellipsis box sets its own line height or makes
 * room with block padding.
 */
describe('clipped labels keep the marks of Ö Ü İ Ç Ş Ğ', () => {
  const files = ['src/components', 'src/chat', 'src/charts', 'src/calendar'].flatMap(directory =>
    stylesheets(join(ROOT, directory)),
  );

  it('finds the stylesheets', () => {
    expect(files.length).toBeGreaterThan(50);
  });

  it.each(files.map(path => [path.slice(ROOT.length + 1), path]))('%s', (_name, path) => {
    const rules = rulesOf(path);
    if (!rules.some(rule => /line-height: 1;/.test(rule.body))) return;

    const cramped = rules
      .filter(rule => /text-overflow: ellipsis/.test(rule.body))
      .filter(rule => !/line-height:/.test(rule.body) && !/padding-block: 0\.25em/.test(rule.body))
      .map(rule => rule.selector);

    expect(cramped).toEqual([]);
  });

  it('gives the Chip label room above and below without growing the chip', () => {
    const label = rulesOf(join(ROOT, 'src/components/Chip/index.module.scss')).find(
      rule => rule.selector === '.chip__label',
    );

    expect(label?.body).toMatch(/overflow: hidden/);
    expect(label?.body).toMatch(/text-overflow: ellipsis/);
    expect(label?.body).toMatch(/padding-block: 0\.25em/);
    expect(label?.body).toMatch(/margin-block: -0\.25em/);
  });
});
