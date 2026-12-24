/**
 * @jest-environment node
 */
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const SRC = join(__dirname, '..', '..', 'src');

/** Each rule that scrolls, with what stands in it. */
const scrollers = readdirSync(SRC, { recursive: true, encoding: 'utf8' })
  .filter(path => path.endsWith('index.module.scss'))
  .flatMap(path => {
    const lines = readFileSync(join(SRC, path), 'utf8').split('\n');
    return lines.flatMap((line, at) => {
      const scrolls = /^( *)overflow(?:-[xy])?: (?:auto|scroll);/.exec(line);
      if (!scrolls) return [];
      const own = (text: string): boolean => text.startsWith(scrolls[1]);
      let from = at;
      while (from > 0 && (lines[from - 1] === '' || own(lines[from - 1]))) from -= 1;
      let to = at;
      while (to < lines.length && (lines[to] === '' || own(lines[to]))) to += 1;
      return [
        { name: `${path}:${lines[from - 1].trim()}`, rule: lines.slice(from, to).join('\n') },
      ];
    });
  });

/** Its base rule (`.scrollArea`) carries the scrollbar for its three directions. */
const BY_BASE = /ScrollArea/;

/* On Windows a scroller without it shows the system's wide grey bar beside ui's thin one. */
describe('every scroller of ui', () => {
  it('draws the thin scrollbar, or hides it', () => {
    expect(scrollers.length).toBeGreaterThan(20);
    expect(
      scrollers
        .filter(({ name, rule }) => !BY_BASE.test(name) && !/(custom|hide)-scrollbar/.test(rule))
        .map(({ name }) => name),
    ).toEqual([]);
  });
});
