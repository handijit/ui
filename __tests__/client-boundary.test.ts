/**
 * @jest-environment node
 */
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';

import StatusTabs from '@/components/StatusTabs';

/*
 * İSTEMCİ SINIRI — DOSYA BAŞINA (6.0).
 *
 * 5.x paketin tamamına tek bir `'use client'` yazıyordu; 6.0'da yönerge dosya başına çıktıya iner
 * (`vite.modules.ts`). O yüzden kural artık derlemeyle değil BURADA korunur:
 * - Kanca (`useX(`), tarayıcı API'si (`window`, `document`, `navigator`, `createPortal`) ya da
 *   kendi içinde tanımladığı bir olay işleyicisi olan bileşen `'use client'` TAŞIR — yoksa sunucu
 *   bileşeni olarak çizilir ve React ilk kancada düşer.
 * - Hiçbirini kullanmayan bileşen yönerge TAŞIMAZ — taşısaydı tüketicinin sunucu bileşeninde her
 *   `Button` bir hidrasyon sınırı olurdu (ölçüldü: ana sayfada 37 düğme + 121 çip, 420–548 istemci
 *   referansı; handijit.com, Kasım 2026).
 * - Sunucuda çizilebilen bileşen, istemci bileşenine (`UiLink`, `Spinner`) İŞLEV PROP'U
 *   geçirmez: RSC serileştirmesi işlevi taşıyamaz. Statik olarak yakalanabilen biçim `onX={…}`
 *   özniteliğidir; `{...rest}` yayımı tüketicinin sorumluluğundadır (sunucudan işlev gelemez).
 */
const ROOT = join(__dirname, '..');
const COMPONENTS = join(ROOT, 'src/components');

const DIRECTIVE = /^\s*(['"])use client\1;?/;
/*
 * `useId` is the one hook a server component may call (React's `react-server` build exports it), so
 * it alone does not decide the directive: `BrandSurface` drops it (no JavaScript for a decorative surface),
 * the form controls (`Checkbox`, `Radio`, `Switch`) keep it. `SERVER_SAFE` below fixes the choice.
 */
const HOOK = /\buse(?!Id\()[A-Z]\w*\(/;
const SERVER_HOOK = /\buseId\(/;
const BROWSER = /\b(createPortal|window|document|navigator|localStorage|matchMedia)\b/;
const INLINE_HANDLER = /\bon[A-Z]\w*=\{\s*(?:\(|function\b|\w+\s*=>)/;

const strip = (source: string): string =>
  source.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');

const components = readdirSync(COMPONENTS, { withFileTypes: true })
  .filter(entry => entry.isDirectory())
  .map(entry => entry.name)
  .sort((a, b) => a.localeCompare(b));

const sourceOf = (name: string): string =>
  strip(readFileSync(join(COMPONENTS, name, 'index.tsx'), 'utf8'));

const needsClient = (source: string): boolean =>
  HOOK.test(source) || BROWSER.test(source) || INLINE_HANDLER.test(source);

/*
 * SUNUCUDA ÇİZİLEBİLENLER — açık liste: bir bileşene kanca eklemek onu bu listeden düşürür ve bu
 * test kırar; düşüş bilinçliyse liste güncellenir ve CHANGELOG'a yazılır (tüketici için davranış
 * değişikliği: bileşen yeniden istemci sınırı olur).
 */
const SERVER_SAFE = [
  'Alert',
  'Badge',
  /* 4.9: a ranked list of bars; its links are the provider's link component. */
  'BarList',
  /* 3.4: a client's brand mark; its link is the provider's link component. */
  'BrandLockup',
  /* `useId` runs on the server; the brand surface sends no JavaScript (2.0.1, renamed in 3.0). */
  'BrandSurface',
  'Button',
  'Card',
  'Chip',
  /* 3.4: only the copyable form is a client module (`CodeTextCopy`). */
  'CodeText',
  'Divider',
  'EmptyState',
  'Eyebrow',
  /* 3.25: the design standard's static parts; `RecordHeader` draws the stages and a `StatusBadge`. */
  'FormGrid',
  /* 3.7: the typography components carry no state. */
  'Heading',
  'IconButton',
  'Kbd',
  /* 3.16: an image on a light plate. */
  'LogoPlate',
  /* 2.4: the four fixed-scale fields only fix props of `ScaledInput`, the client module. */
  'MoneyInput',
  /* 3.26: an amount as text. */
  'MoneyText',
  /* 3.10: the page's width and section spacing; `useId` names a section on the server too. */
  'PageContainer',
  'PageHeader',
  'PageSection',
  'Panel',
  'PercentInput',
  /* 3.8: the product parts; only their copy buttons, tooltips and add-to-cart are client modules. */
  'ProductCard',
  'ProductRow',
  'Progress',
  'QuantityInput',
  'RateInput',
  'ReadOnlyValue',
  'RecordHeader',
  'SectionHeader',
  'Skeleton',
  'SpecTable',
  /* 3.7: `Stat` draws its card through `StatCard`; only the change (`StatDelta`) reads labels. */
  'Stat',
  'StatCard',
  'StatStrip',
  'StatusBadge',
  'StatusCell',
  'StatusDot',
  'StockStatus',
  'SummaryCard',
  'Text',
  'TextLink',
  'Tile',
  'TotalsList',
  /* 3.15: a strip of two slots; its link item is the provider's link component. */
  'UtilityBar',
  /* 3.10: a picture in a white box; only its tooltip is a client module. */
  'VehicleTypeTile',
];

describe("'use client' dosya başına", () => {
  it.each(components)('%s: yönerge kullanımına göre var ya da yok', name => {
    const source = sourceOf(name);
    const hasDirective = DIRECTIVE.test(source);

    const expected = needsClient(source) || (SERVER_HOOK.test(source) && hasDirective);

    expect({ name, hasDirective }).toEqual({ name, hasDirective: expected });
  });

  it('sunucuda çizilebilen küme sabit', () => {
    const serverSafe = components.filter(name => !DIRECTIVE.test(sourceOf(name)));

    expect(serverSafe).toEqual(SERVER_SAFE);
  });

  it.each(SERVER_SAFE)('%s istemci bileşenine satır içi işlev geçirmez', name => {
    const source = sourceOf(name);
    const handlers = [...source.matchAll(/\bon[A-Z]\w*=\{([^}]*)\}/g)]
      .map(match => match[1].trim())
      .filter(value => /^(\(|function\b|\w+\s*=>)/.test(value));

    expect(handlers).toEqual([]);
  });

  it('kancalar ve tema bağlamı istemci modülleri', () => {
    const files = [
      ...readdirSync(join(ROOT, 'src/hooks')).map(file => join('src/hooks', file)),
      'src/theme/context.ts',
      'src/theme/UiProvider.tsx',
    ];
    const offenders = files.filter(
      file => !DIRECTIVE.test(strip(readFileSync(join(ROOT, file), 'utf8'))),
    );

    expect(offenders).toEqual([]);
  });

  it('cephe (`index.ts`) yalnızca yeniden dışa aktarım taşır — `optimizePackageImports` için saf', () => {
    const statements = strip(readFileSync(join(ROOT, 'src/index.ts'), 'utf8'))
      .split('\n')
      .map(line => line.trim())
      .filter(Boolean)
      .filter(
        line => !line.startsWith('export') && !line.startsWith('}') && !/^[\w,\s]+$/.test(line),
      )
      .filter(line => !/^(type\s+)?\w+,?$/.test(line) && !line.startsWith('from '));

    expect(statements).toEqual([]);
  });
});

/*
 * 4.10: handijit-web's Gelirler and Raporlar render their status tabs in a server component, which
 * crashed on `buildHref` — a function cannot cross into a client component. The props a server
 * passes survive RSC serialisation (here: a JSON round trip) and still draw the link tabs.
 */
describe('StatusTabs from a server component (4.10)', () => {
  it('draws link tabs from serialisable props alone', () => {
    const props = JSON.parse(
      JSON.stringify({
        ariaLabel: 'Rapor türleri',
        activeId: 'sales',
        linkProps: { scroll: false },
        items: [
          { id: 'sales', label: 'Satış', count: 3, href: '/panel/raporlar?tur=satis' },
          { id: 'all', label: 'Tümü', count: null, href: '/panel/raporlar' },
        ],
      }),
    ) as Parameters<typeof StatusTabs>[0];

    const html = renderToStaticMarkup(createElement(StatusTabs, props));

    expect(html).toMatch(/^<div class="[^"]*"><nav class="[^"]*" aria-label="Rapor türleri"/);
    expect(html).toContain('href="/panel/raporlar?tur=satis" aria-current="page"');
    expect(html).toContain('href="/panel/raporlar"');
  });
});
