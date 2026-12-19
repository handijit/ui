#!/usr/bin/env node
/**
 * GENEL API NOBETCISI — her girisin disa aktarim kumesini kendi taban cizgisiyle karsilastirir.
 *
 * - `@handijitcom/ui`      → `build/index.d.ts`             ↔ `scripts/api-baseline.txt`
 * - `@handijitcom/ui/chat` → `build/types/chat/index.d.ts`  ↔ `scripts/api-baseline.chat.txt`
 * - `@handijitcom/ui/charts` → `build/types/charts/index.d.ts` ↔ `scripts/api-baseline.charts.txt`
 * - `@handijitcom/ui/calendar` → `build/types/calendar/index.d.ts` ↔ `scripts/api-baseline.calendar.txt`
 * - `@handijitcom/ui/commerce` → `build/types/commerce/index.d.ts` ↔ `scripts/api-baseline.commerce.txt`
 * - `@handijitcom/ui/scss`   → `build/scss/*.scss` (`$degisken`, `@mixin`) ↔ `scripts/api-baseline.scss.txt`
 *
 * ⚠ Grep deseni `export { … }` DEGIL (ana giris icin). vite-plugin-dts her bildirimi tek tek
 * `export declare …` olarak yaziyor ve dosyanin sonunda yalnizca BOS bir `export { }` birakiyor.
 * Alt girislerin tipleri ise dosya basina (`tsc`) ve cephe dosyasi `export { … } from` satirlari
 * tasiyor — ana giris ve alt girisler iki desen.
 * ⚠ Cephe `export type { … } from` da yazabilir (grafik girisi): ilk desen yalnizca `export { … }`
 * okuyordu ve tip adlarini SESSIZCE atliyordu — taban cizgisi 22 yerine 17 ad sayiyordu.
 * ⚠ Sifir eslesmede acikca duser: olcemedigi seyi yesil gecmez.
 */

import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';

const ROOT = new URL('..', import.meta.url).pathname;

const DECLARED_NAME =
  /^export declare (?:const|type|function|class|interface|enum) ([A-Za-z0-9_$]+)/gm;
const REEXPORT_BLOCK = /^export (?:type )?\{([^}]*)\} from /gm;

/** `export { default as X, type Y, Z } from` → `X`, `Y`, `Z`. */
const reexportedNames = source =>
  [...source.matchAll(REEXPORT_BLOCK)].flatMap(match =>
    match[1]
      .split(',')
      .map(part => part.trim().replace(/^type\s+/, ''))
      .filter(Boolean)
      .map(part => (part.includes(' as ') ? part.split(' as ')[1].trim() : part)),
  );

/**
 * SCSS API: `_index` yalnızca iletir; adlar kopyalanan modüllerde. Üst düzey `$ad:` ve `@mixin ad`
 * — `_` ile başlayan (Sass'ta modüle özel) adlar sözleşme değil.
 */
const scssNames = (_source, file) =>
  readdirSync(dirname(file))
    .filter(name => name.endsWith('.scss'))
    .flatMap(name => {
      const text = readFileSync(join(dirname(file), name), 'utf8');
      return [
        ...[...text.matchAll(/^\$([a-z][\w-]*)\s*:/gm)].map(match => `$${match[1]}`),
        ...[...text.matchAll(/^@mixin ([a-z][\w-]*)/gm)].map(match => `@mixin ${match[1]}`),
      ];
    });

const ENTRIES = [
  {
    name: '@handijitcom/ui',
    declarationFile: join(ROOT, 'build', 'index.d.ts'),
    baselineFile: join(ROOT, 'scripts', 'api-baseline.txt'),
    /*
     * 6.0: ana girişin tipleri de dosya başına (`preserveModules`); cephe `export { … } from`
     * satırlarından ibaret. Toplanmış (`export declare`) biçim alt girişlerle aynı desene indi.
     */
    read: source => [
      ...reexportedNames(source),
      ...[...source.matchAll(DECLARED_NAME)].map(match => match[1]),
    ],
  },
  {
    name: '@handijitcom/ui/chat',
    declarationFile: join(ROOT, 'build', 'types', 'chat', 'index.d.ts'),
    baselineFile: join(ROOT, 'scripts', 'api-baseline.chat.txt'),
    read: reexportedNames,
  },
  {
    name: '@handijitcom/ui/charts',
    declarationFile: join(ROOT, 'build', 'types', 'charts', 'index.d.ts'),
    baselineFile: join(ROOT, 'scripts', 'api-baseline.charts.txt'),
    read: reexportedNames,
  },
  {
    name: '@handijitcom/ui/calendar',
    declarationFile: join(ROOT, 'build', 'types', 'calendar', 'index.d.ts'),
    baselineFile: join(ROOT, 'scripts', 'api-baseline.calendar.txt'),
    read: reexportedNames,
  },
  {
    name: '@handijitcom/ui/commerce',
    declarationFile: join(ROOT, 'build', 'types', 'commerce', 'index.d.ts'),
    baselineFile: join(ROOT, 'scripts', 'api-baseline.commerce.txt'),
    read: reexportedNames,
  },
  {
    name: '@handijitcom/ui/scss',
    declarationFile: join(ROOT, 'build', 'scss', '_index.scss'),
    baselineFile: join(ROOT, 'scripts', 'api-baseline.scss.txt'),
    read: scssNames,
  },
];

/** @returns {string[]} alfabetik, tekil disa aktarim adlari */
const readExportedNames = entry => {
  if (!existsSync(entry.declarationFile)) {
    console.error(`✗ ${entry.declarationFile} yok. Once \`npm run build\` calistir.`);
    process.exit(1);
  }

  const names = entry.read(readFileSync(entry.declarationFile, 'utf8'), entry.declarationFile);

  if (names.length === 0) {
    console.error(
      `✗ ${entry.name}: hicbir disa aktarim bulunamadi — desen bayat olabilir, olcum yesil kalmamali.`,
    );
    process.exit(1);
  }

  return [...new Set(names)].sort();
};

const isUpdate = process.argv.includes('--update');
let hasDrift = false;

for (const entry of ENTRIES) {
  const currentNames = readExportedNames(entry);

  if (isUpdate) {
    writeFileSync(entry.baselineFile, `${currentNames.join('\n')}\n`, 'utf8');
    console.log(`✓ ${entry.name}: taban cizgisi tazelendi — ${currentNames.length} ad.`);
    continue;
  }

  if (!existsSync(entry.baselineFile)) {
    console.error(
      `✗ ${entry.name}: taban cizgisi yok. \`node scripts/check-api.mjs --update\` calistir.`,
    );
    process.exit(1);
  }

  const baselineNames = readFileSync(entry.baselineFile, 'utf8').split('\n').filter(Boolean);
  const removed = baselineNames.filter(name => !currentNames.includes(name));
  const added = currentNames.filter(name => !baselineNames.includes(name));

  if (removed.length === 0 && added.length === 0) {
    console.log(`✓ ${entry.name}: genel API degismedi — ${currentNames.length} ad.`);
    continue;
  }

  hasDrift = true;
  console.error(`\n✗ ${entry.name}: genel API taban cizgisinden AYRISTI.\n`);
  for (const name of removed) console.error(`   − ${name}  (KIRICI: tuketici bu adi kaybeder)`);
  for (const name of added) console.error(`   + ${name}  (yeni SURUM TAAHHUDU)`);
}

if (hasDrift) {
  console.error(
    '\n   Disa verilen her ad bir sozlesmedir. Degisiklik BILINCLIYSE: ' +
      "`node scripts/check-api.mjs --update` ve degisikligi CHANGELOG.md'ye yaz.\n",
  );
  process.exit(1);
}
