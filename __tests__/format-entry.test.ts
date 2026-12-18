import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const ROOT = join(__dirname, '..');

/**
 * `@handijitcom/ui/format` (4.11) is loaded by server code under the `react-server` condition, where React has no
 * `createContext`: the module behind it may import nothing at all, so a helper can never drag React or a component in.
 */
describe('@handijitcom/ui/format', () => {
  const source = readFileSync(join(ROOT, 'src/helpers/format.helper.ts'), 'utf8');

  it('imports no module', () => {
    expect(source).not.toMatch(/^\s*import\s(?!type\b)/m);
    expect(source).not.toMatch(/\brequire\(/);
  });

  it('is exported as its own subpath', () => {
    const exports = JSON.parse(readFileSync(join(ROOT, 'package.json'), 'utf8')).exports as Record<
      string,
      unknown
    >;
    expect(exports['./format']).toEqual({
      import: {
        types: './build/helpers/format.helper.d.ts',
        default: './build/helpers/format.helper.js',
      },
      require: {
        types: './build/helpers/format.helper.d.cts',
        default: './build/helpers/format.helper.cjs',
      },
    });
  });
});
