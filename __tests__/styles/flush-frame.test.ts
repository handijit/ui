/**
 * @jest-environment node
 */
/* dart2js Sass fails under jsdom; compiling needs no DOM. */
import { join } from 'node:path';

import { compile } from 'sass';

const ROOT = join(__dirname, '..', '..');

/** Every rule of a compiled stylesheet as `selector { body }`, whitespace folded. */
const rulesOf = (path: string): string[] =>
  compile(join(ROOT, path), { loadPaths: [join(ROOT, 'src/styles')] })
    .css.replace(/\/\*[\s\S]*?\*\//g, '')
    .split('}')
    .map(rule => rule.replace(/\s+/g, ' ').trim())
    .filter(Boolean);

/** The body of the rule whose selector list holds `selector`. */
const body = (rules: string[], selector: string): string => {
  const found = rules.find(rule => (rule.split(' {')[0] as string).split(', ').includes(selector));
  if (!found) throw new Error(`${selector} not compiled`);
  return found.slice(found.indexOf('{') + 1);
};

const FRAMELESS = /border: 0; border-radius: 0; background-color: transparent;/;

/*
 * 3.12 — no border inside a border. `Panel isFlush` and `Card` write `data-ui-flush`; a framed
 * table box directly inside drops its own frame. These are the compiled rules, so a refactor of the
 * table, the scroller or the skeleton cannot quietly bring the nested frame back.
 */
describe('a table directly in a flush container drops its frame (3.12)', () => {
  const table = rulesOf('src/components/DataTable/index.module.scss');

  it('DataTable: the scroll box without the menu and with it', () => {
    expect(body(table, ':where([data-ui-flush]) > .scrollFrame > .wrapper')).toMatch(FRAMELESS);
    expect(body(table, ':where([data-ui-flush]) > .frame > .scrollFrame > .wrapper')).toMatch(
      FRAMELESS,
    );
    expect(body(table, ':where([data-ui-flush]) > .frame > .toolbar')).toMatch(/padding:/);
  });

  it('DataTable hasFrame={false}: the same box, the shades at the edge, the last divider gone', () => {
    expect(body(table, '.scrollFrame--frameless > .wrapper')).toMatch(FRAMELESS);
    expect(body(table, '.scrollFrame--frameless > .shade')).toMatch(/inset-block: 0/);
    expect(
      body(table, '.scrollFrame--frameless > .wrapper .table tbody tr:last-child > td'),
    ).toMatch(/border-bottom: 0/);
  });

  it('keeps the head rule and the row dividers of a frameless table', () => {
    const head = rulesOf('src/components/DataTable/index.module.scss').find(rule =>
      /^\.table th, \.table td \{/.test(rule),
    );

    expect(head).toMatch(/border-bottom: 1px solid var\(--hd-border\)/);
  });

  it('TableScroller and the skeleton shapes follow the same rule', () => {
    expect(
      body(
        rulesOf('src/components/Table/index.module.scss'),
        ':where([data-ui-flush]) > .scroller--frame',
      ),
    ).toMatch(FRAMELESS);
    const skeleton = rulesOf('src/components/Skeleton/index.module.scss');
    expect(body(skeleton, ':where([data-ui-flush]) > .table')).toMatch(FRAMELESS);
    expect(body(skeleton, ':where([data-ui-flush]) > .productRows')).toMatch(FRAMELESS);
  });

  it('frames nothing else: SpecTable, PartNumberList, TotalsList and InstallmentTable draw no outer frame', () => {
    for (const component of ['SpecTable', 'PartNumberList', 'TotalsList', 'InstallmentTable']) {
      const rules = rulesOf(`src/components/${component}/index.module.scss`);
      const framed = rules.filter(rule => /border: 1px solid[^;]*;[^}]*border-radius/.test(rule));

      expect({ component, framed }).toEqual({ component, framed: [] });
    }
  });
});
