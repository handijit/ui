/**
 * BOYUT BÜTÇESİ.
 * ⚠ KURAL: bütçe **yeşile boyamak için** yükseltilmez.
 * ⚠ 38 → 42 kB (2026-08-15). Gerekçe: 38 kB, paket **~22 kB**ken konmuştu ve README hâlâ o eski
 * sayıyı yazıyordu (düzeltildi).
 * ⚠ 42 → 43 kB (2026-10-10). Ölçüm 42,05 kB: 5.1 bileşenleri (`Disclosure`, `StatusDot`, `Kbd`)
 * girişi tam sınıra getirmişti, `UiThemeScript` (5.2 — sunucu düzeninde çizilen tema betiği,
 * `themeBootScript()`in yerine) 49 B aştırdı. Sohbet ve grafikler bu bütçe yüzünden AYRI girişte;
 * ana girişe bundan sonra eklenen her bileşen önce alt girişe aday mı diye sorulur.
 */
export default [
  {
    name: 'ESM cephe (tüm paket, bileşen başına modüllerden paketlenir)',
    path: 'build/index.js',
    /*
     * ⚠ 43 → 44 kB (2026-11-07, 6.0). Ölçüm 43,29 kB: dosya başına `'use client'` ve CSS içe aktarım
     * satırları, bağlantı düğmesinin `inert` sınıfı. Tüketici bunu indirmez (yalnızca ulaşılan
     * modüller); asıl koruma aşağıdaki tek bileşen ölçümleri — 6.0'da `Button` 5,12 → 1,33 kB.
     * ⚠ 44 → 46 kB (2026-11-27, 2.0 of @handijitcom/ui). Measured 45.44 kB: the brand band (`Band`
     * with `BandBlueprint` 1.3 kB, `StatStrip` 0.4 kB, `Eyebrow` 0.3 kB alone; 3.0 renamed them
     * `BrandSurface` / `BrandBlueprint`, 45.45 kB). Asked first whether
     * they belong in a sub-entry: no. A sub-entry is ONE client bundle (`'use client'` banner),
     * while `Eyebrow` and `StatStrip` are drawn on the server and the band is the shop window's own
     * surface; per-component modules keep its cost to the page that draws it (measured below).
     * ⚠ 46 → 54 kB (2026-11-27, 3.1). Measured 52.84 kB (+7.39): `Gallery`, `TreeSelect`,
     * `NotificationCenter`, `BulkPasteInput` and the `DataTable` column menu / keyboard rows /
     * virtualization, asked for by the parts portal as subpaths of their own like every other
     * component (not a bundled sub-entry: two of them are drawn next to server components on the
     * product page). No consumer downloads this figure; each pays for its import, measured below.
     * ⚠ 54 → 53.5 kB (2026-11-27, 3.1). Measured 52.97 kB after the column menu moved out of
     * `DataTable` into `DataTableColumnMenu` (+0.13 kB: the module and its context); tightened to
     * just above the measurement.
     * ⚠ 53.5 → 56 kB (2026-11-28, 3.2). Measured 55.54 kB (+2.57): `AppShell` with its navigation
     * parts and `UserMenu`, the frame every signed-in panel was writing for itself. Own subpaths
     * (`/app-shell`, `/user-menu`); a page pays its import, measured below.
     * ⚠ 56 → 57 kB (2026-11-28, 3.2.1). Measured 56.59 kB (+1.05): the portal's defects — `Tabs`'
     * edge fade, scroll buttons and strip-only scrolling, `Breadcrumb`'s fold into "…", `Price`'s
     * currency placement, the case opt-outs, the drawer's brand link.
     * ⚠ 57 → 58 kB (2026-11-28, 3.3.0). Measured 57.06 kB on CI (56.95 locally): `TotalsList`
     * and `usePrinting` (the virtualized table's print path) join the root entry. Own subpath
     * `/totals-list`; a page that imports only it pays 358 B.
     * ⚠ 58 → 67 kB (2026-11-28, 3.4.0). Measured 66.03 kB (+8.97): eleven commerce components
     * (`FacetSidebar`, `FacetSection`, `AppliedFilters`, `FilterToolbar`, `SortableList`,
     * `CodeText`, `BrandLockup`, `StickyActionBar`, `CompareTray`, `ProductCarousel`, `MegaMenu`)
     * and the options of five others. Each on its own subpath, measured one by one below; no page
     * downloads this figure.
     * ⚠ 67 → 68 kB (2026-11-28, 3.5.0). Measured 67.14 kB (+1.13): `TreeSelect`'s dropdown mode
     * (a field trigger over a `Popover`, asked for by the parts portal, STF-17) and the 3.4.1
     * `Combobox` focus fix. No page downloads this figure; `TreeSelect` alone is measured below.
     * ⚠ 68 → 69.5 kB (2026-11-29, 3.7.0). Measured 69.27 kB (+1.2): the design-system round of
     * the parts portal's review — `Heading`, `Text`, `StatCard` (with the shared `StatDelta`),
     * `Tabs`' card look, every-panel rendering and hash sync, `MegaMenu`'s content-width panel
     * and counts, `Alert`'s inline look. Each new component is measured alone below.
     * ⚠ 69.5 → 72.5 kB (2026-11-29, 3.8.0). Measured 72.39 kB (+3.1): the B2B product parts —
     * `ProductCard`, `ProductRow` with `productColumns`, `StockStatus`, `VehicleTypeList`,
     * `AddToCart`, `SpecTable`, `PartNumberList`, `StatusCell`. A product grid pays 2.26 kB for
     * `ProductCard`, a product table 2.27 kB for `productColumns` (measured below).
     * ⚠ 72.5 → 73 kB (2026-11-29, 3.8.0): CI measured 72.57 kB (72.39 locally), the same CI/local
     * gap as 3.3.0.
     * ⚠ 73 → 74.8 kB (2026-11-29, 3.9.0). Measured 74.28 kB locally (+1.3): `SearchField`, the
     * storefront search (3.26 kB alone, measured below); room for the usual ~0.2 kB CI gap.
     * ⚠ 74.8 → 81.4 kB (2026-11-29, 3.10.0). Measured 80.94 kB locally (+6.7): the parts
     * portal's round 2 — `DealerPrice` (4.78 kB alone, with `Price`, `Tooltip`, `Disclosure`),
     * `InstallmentTable` (8.41 kB with `Select`), `VehicleTypeTile` (3.28 kB with `Tooltip`),
     * `FavoriteToggle`, `PageContainer`/`PageSection`, four skeleton shapes, `AddToCart`'s cart
     * state and `DataTable`'s sticky edges and scroll shadows. Each on its own subpath and
     * measured below; no page downloads this figure. Room for the ~0.2 kB CI gap.
     * ⚠ 81.4 → 86.9 kB (2026-12-05, 3.14.0). Measured 86.47 kB locally (+5.26): `AppShell
     * layout="top"` (its menu row on `Popover`, +4.15 kB on the shell's import), `Ticker`
     * (2.18 kB alone), `HeroSlider` (2.83 kB), `ExportActions` (2.28 kB), measured below.
     * ⚠ 86.9 → 87.3 kB (2026-12-05, 3.15.0). Measured 86.94 kB: `UtilityBar` and its item
     * (0.89 kB alone, mostly the link adapter it shares), measured below.
     * ⚠ 87.3 → 90.3 kB (2026-12-05, 3.17.0). Measured 89.92 kB: `Tour` and its geometry helper
     * (5.11 kB alone with `Button` and the focus stack), measured below.
     * ⚠ 90.3 → 91 kB (2026-12-05, 3.19.0). Measured 90.62 kB: `MegaMenu.hasOverflowMenu` (the
     * measuring copy, the "More" item and its list), measured below; room for the CI gap.
     * ⚠ 91 → 92.5 kB (2026-12-13, 3.21.0). Measured 92.05 kB: `SignaturePad` (with `Button` and
     * `useUiTokens`, measured below); room for the CI gap.
     * ⚠ 92.5 → 95.4 kB (2026-12-15, 3.25.0). Measured 94.94 kB: the design standard's parts —
     * `FormDialog` (with `Modal`, `ConfirmDialog`), `NextStepBar` (with `Menu`), `StatusTabs`,
     * `RecordHeader`, `FormGrid`, `ReadOnlyValue`, `StatusBadge`, the formatters and the reasoned
     * `Button`; each on its own subpath. Room for the CI gap.
     * ⚠ 95.4 → 95.9 kB (2026-12-15, 3.27.0). Linux measured 95.41 kB: `MoneyText`, the money
     * column and the QA markers (3.26), `FormDialog`'s field count (3.27).
     * ⚠ 95.9 → 96.4 kB (2026-12-15, 4.5): Linux measured 95.95 kB: `NextStepBar`'s visible print
     * (4.4), `RecordLink` and `ReadOnlyValue onOpen` (4.5).
     * ⚠ 96.4 → 97.8 kB (2026-12-16, 4.7): measured 97.09 kB: `TourMotion`'s four loops and the
     * tour's screens (`onEnter`, the wait, the marks qa reads); room for the Linux gap.
     * ⚠ 97.8 → 98.4 kB (2026-12-16, 4.7.4): Linux over by 22 B: `TourMotion`'s scenes (4.7.3, a
     * drawing per variant) and `RecordHeader` stacking (4.7.4).
     * ⚠ 98.4 → 98.9 kB (2026-12-18, 4.8.0): measured 98.42 kB: the Enter rule's helper, `FormDialog`'s
     * Ctrl+Enter and focus, `FileUpload`'s thumbnails with their tag chips; room for the Linux gap.
     * ⚠ 98.9 → 99.8 kB (2026-12-18, 4.9.0): measured 99.25 kB: `BarList`, `StatusTabs`' link
     * mode, `StatCard`'s link, `formatMoney`'s whole units and sign; room for the Linux gap.
     */
    limit: '99.8 kB',
    gzip: true,
  },
  {
    name: 'styles.css (TAM paket — 6.0: CJS ve paketleyicisiz kullanım için)',
    path: 'build/styles.css',
    /* ⚠ 24 → 25 kB (2026-11-07, 6.0). Ölçüm 24,22 kB: bileşen değişkenlerinin `var(…, varsayılan)` biçimi + `Select sm` dokunma alanı. */
    /* ⚠ 25 → 27 kB (2026-11-27, 3.1). Measured 25.59 kB: the four 3.1 stylesheets and the DataTable additions. */
    /* ⚠ 27 → 26 kB (2026-11-27, 3.1). Measured 25.59 kB again after the menu split; tightened. */
    /* ⚠ 26 → 27.5 kB (2026-11-28, 3.2). Measured 27.18 kB: the AppShell and UserMenu sheets. */
    /* ⚠ 27.5 → 28 kB (2026-11-28, 3.2.1). Measured 27.86 kB: Tabs' fade and scroll buttons, the folding Breadcrumb, Gallery's hover arrows. */
    /* ⚠ 28 → 28.5 kB (2026-11-28, 3.3.0). Measured 28.22 kB: the `@media print` rules (shell, overlays, toasts, tables) and the TotalsList sheet. */
    /* ⚠ 28.5 → 33 kB (2026-11-28, 3.4.0). Measured 32.61 kB: the eleven commerce sheets (MegaMenu 1.55, CompareTray 1.07, FacetSection 1.01 kB gzipped alone) and the table, gallery, steps and carousel options. An app that imports per-component CSS pays only its own. */
    /* ⚠ 33 → 33.5 kB (2026-11-28, 3.5.0). Measured 33.26 kB: the `TreeSelect` dropdown trigger and clear button (the rules of the `Combobox` trigger) and the 3.4.1 picker widths. */
    /* ⚠ 33.5 → 35 kB (2026-11-29, 3.7.0). Measured 34.88 kB: the `Heading`, `Text` and `StatCard` sheets, the `Tabs` card look and line, the mega menu's columns and feature block, the one active-navigation mark on three navigations. */
    /* ⚠ 35 → 37 kB (2026-11-29, 3.8.0). Measured 36.68 kB: the eight sheets of the B2B product parts (card, row and table columns, stock, types, add to cart, spec and part-number tables, status cell). */
    /* ⚠ 37 → 37.5 kB (2026-11-29, 3.9.0). Measured 37.33 kB: the `SearchField` sheet (field, panel, groups, options). */
    /* ⚠ 37.5 → 41.4 kB (2026-11-29, 3.10.0). Measured 41.04 kB: six new sheets (price anatomy, instalments, favourite, vehicle tile, page container and section), the B2B skeleton shapes, `DataTable`'s sticky edges and shades, `StatStrip`'s card, the cart state of `AddToCart`. An app that imports per-component CSS pays only its own. */
    /* ⚠ 41.4 → 41.7 kB (2026-11-29, 3.12.0). Measured 41.40 kB: the flush-container rules (a table's frame dropped inside `Panel isFlush` / `Card`, `hasFrame={false}`), 3.11's `FacetOption.media` and `Drawer` `xl`; room for the CI gap. */
    /* ⚠ 41.7 → 43.9 kB (2026-12-05, 3.14.0). Measured 43.63 kB: the top layout's rules in the AppShell sheet (+0.59), the `Ticker` (0.76) and `HeroSlider` (1.1) sheets, `ExportActions`' row. */
    /* ⚠ 43.9 → 44.3 kB (2026-12-05, 3.15.0). Measured 43.98 kB: the `UtilityBar` sheet (contained column, tones, wrapping, items) replaces the shell's strip rules. */
    /* ⚠ 44.3 → 44.9 kB (2026-12-05, 3.17.0). Measured 44.63 kB: the `Tour` sheet (0.99 kB alone). */
    /* ⚠ 44.9 → 45.3 kB (2026-12-13, 3.21.0). Measured 45.03 kB: the `SignaturePad` sheet (pad, hint, buttons, states). */
    /* ⚠ 45.3 → 46.4 kB (2026-12-15, 3.25.0). Measured 46.14 kB: the seven sheets of the design standard's parts, the density rules, the reasoned button's bubble, the status tints. */
    /* ⚠ 46.4 → 46.9 kB (2026-12-15, 4.0.0). Measured 46.51 kB: the canvas's status roles in every status component, the segmented status tabs, the sidebar and dialog changes. */
    /* ⚠ 46.9 → 47.2 kB (2026-12-15, 4.6.0). Measured 46.91 kB: the filled `SearchField`, `Price`'s five discount tones, the link role in the link-like sheets; room for the CI gap. */
    /* ⚠ 47.2 → 48.0 kB (2026-12-16, 4.7.0). Measured 47.47 kB: `TourMotion`'s loops and the tour's motion body. */
    /* ⚠ 48.0 → 48.4 kB (2026-12-18, 4.8.0). Measured 48.12 kB: `FileUpload`'s thumbnail grid, picture and remove button. */
    /* ⚠ 48.4 → 48.8 kB (2026-12-18, 4.9.0). Measured 48.48 kB: `BarList`'s sheet and `StatCard`'s link; room for the CI gap. */
    limit: '48.8 kB',
    gzip: true,
  },
  {
    /*
     * 6.0: bileşen modülleri `base.css`i (token'lar, sıfırlama, @keyframes) ve kendi `style.css`ini
     * içe aktarır; yalnızca `Button` kullanan sayfaya inen CSS budur. İlk ölçüm 2026-11-07.
     */
    name: 'base.css (token + taban)',
    path: 'build/base.css',
    limit: '4 kB',
    gzip: true,
  },
  {
    name: 'yalnızca Button CSS (components/Button/style.css)',
    path: 'build/components/Button/style.css',
    /* 4.0: the medium weight of the quieter variants (1.61 kB). */ limit: '1.7 kB',
    gzip: true,
  },
  /* ASIL koruma: tuketici bunlari cekiyor. */
  {
    name: 'yalnızca Button (ağaç sarsma)',
    path: 'build/index.js',
    import: '{ Button }',
    limit: '5.2 kB',
    gzip: true,
  },
  /*
   * SOHBET GİRİŞİ — ana girişten AYRI ölçülür ve ana giriş içinde SAYILMAZ (`@handijitcom/ui`
   * dışsal: tüketici onu zaten indiriyor). Bütçe ilk ölçümden konur, yeşile boyamak için büyümez.
   */
  {
    name: 'chat girişi (tümü)',
    path: 'build/chat.js',
    ignore: ['@handijitcom/ui'],
    /*
     * İlk ölçüm (2026-10-10, 20 bileşen): 6,29 kB. ⚠ 8 → 13 kB (2026-10-10): `CodeBlock`ın
     * yerleşik vurgulayıcısı (30+ dil, 4,93 kB) ve biçimlendiricisi (0,43 kB) girişi 11,74 kB'a
     * taşıdı. Bedeli YALNIZCA `CodeBlock` alan öder — aşağıdaki iki ağaç sarsma ölçümü bunu tutar.
     * Karşılaştırma: tüketicinin tembel yüklediği Shiki bunun onlarca katı.
     */
    limit: '13 kB',
    gzip: true,
  },
  {
    name: 'yalnızca ChatThread (ağaç sarsma — vurgulayıcı SIZMAZ)',
    path: 'build/chat.js',
    import: '{ ChatThread }',
    ignore: ['@handijitcom/ui'],
    /* İlk ölçüm: 1,03 kB. Vurgulayıcı modül düzeyinde bir çağrıyla ayakta kalırsa buraya biner. */
    limit: '1.3 kB',
    gzip: true,
  },
  {
    name: 'yalnızca CodeBlock (vurgulayıcı + biçimlendirici)',
    path: 'build/chat.js',
    import: '{ CodeBlock }',
    ignore: ['@handijitcom/ui'],
    /* İlk ölçüm: 6,22 kB. Yeni bir dil buradan geçer. */
    limit: '7 kB',
    gzip: true,
  },
  {
    name: 'chat.css',
    path: 'build/chat.css',
    /* İlk ölçüm (2026-10-10): 3,90 kB. */
    limit: '5 kB',
    gzip: true,
  },
  /* GRAFİK GİRİŞİ — sohbet girişiyle aynı kural: ayrı ölçülür, ana girişte sayılmaz. */
  {
    name: 'charts girişi (tümü)',
    path: 'build/charts.js',
    ignore: ['@handijitcom/ui'],
    /* İlk ölçüm (2026-10-10, 10 grafik): 14,02 kB. */
    limit: '16 kB',
    gzip: true,
  },
  {
    name: 'yalnızca LineChart (ağaç sarsma)',
    path: 'build/charts.js',
    import: '{ LineChart }',
    ignore: ['@handijitcom/ui'],
    /* İlk ölçüm: 7,19 kB — ortak çekirdek (çerçeve, kartezyen geometri, eksenler) dahil. */
    limit: '8.5 kB',
    gzip: true,
  },
  {
    name: 'charts.css',
    path: 'build/charts.css',
    /* İlk ölçüm: 1,55 kB. */
    limit: '2 kB',
    gzip: true,
  },
  /* TAKVİM GİRİŞİ (2.4) — sohbet ve grafik girişleriyle aynı kural: ayrı ölçülür, ana girişte sayılmaz. */
  {
    name: 'calendar girişi (tümü)',
    path: 'build/calendar.js',
    ignore: ['@handijitcom/ui'],
    /* İlk ölçüm (2026-11-13, `Calendar` + çekirdek): 5,92 kB. */
    limit: '7 kB',
    gzip: true,
  },
  {
    name: 'calendar.css',
    path: 'build/calendar.css',
    /* İlk ölçüm: 2,05 kB. */
    limit: '2.5 kB',
    gzip: true,
  },
  {
    /* 2.4: the fixed-scale fields pull `ScaledInput` and `Input`, never the calendar. */
    name: 'yalnızca MoneyInput (ağaç sarsma)',
    path: 'build/index.js',
    import: '{ MoneyInput }',
    /* İlk ölçüm: 2,02 kB (`Input` + `ScaledInput` + okuyucu). Ana giriş 41,31 → 42,55 kB (44 kB bütçe). */
    limit: '2.5 kB',
    gzip: true,
  },
  {
    /* The brand surface pulls only its recipe numbers from the design entry, never the palette. */
    name: 'only BrandSurface (tree shaking)',
    path: 'build/index.js',
    import: '{ BrandSurface, BrandBlueprint }',
    /* First measurement (2026-11-27): 1.4 kB. */
    limit: '1.8 kB',
    gzip: true,
  },
  {
    name: 'only BrandSurface CSS (components/BrandSurface/style.css)',
    path: 'build/components/BrandSurface/style.css',
    /* First measurement (2026-11-27): 0.78 kB. */
    limit: '1 kB',
    gzip: true,
  },
  /*
   * 3.1 — the parts portal's components. Each is its own module and subpath; what a page pays is the
   * component it imports (measured below), never the four together. First measurements 2026-11-27.
   */
  {
    name: 'only DataTable (3.1: column state, keyboard rows, virtualization; no column menu)',
    path: 'build/index.js',
    import: '{ DataTable }',
    /*
     * First measurement: 6.53 kB, when the column menu lived inside and pulled `Popover`,
     * `Checkbox` and `IconButton` into every table. The menu is now `DataTableColumnMenu`, passed
     * in as `columnMenu`: 2.85 kB.
     * ⚠ 3 → 3.3 kB (2026-11-28, 3.3.0). Measured 3.15 kB: printing — `usePrinting` (a virtualized
     * table renders every row while printing) and the table's `@media print` rules in its sheet.
     */
    /* ⚠ 3.3 → 4.6 kB (2026-11-29, 3.10.0). Measured 4.33 kB: sticky start and end columns with measured offsets, the scroll-edge shadows (a scroll listener and a ResizeObserver), `defaultColumnState`, the loading rows and the wider row-click guard, all asked for by the parts portal's catalogue table. */
    limit: '4.6 kB',
    gzip: true,
  },
  {
    name: 'only Heading and Text (3.7.0)',
    path: 'build/index.js',
    import: '{ Heading, Text }',
    /* First measurement: 1.02 kB, with the class-name and clamp helpers. */
    limit: '1.2 kB',
    gzip: true,
  },
  {
    name: 'only StatCard (3.7.0)',
    path: 'build/index.js',
    import: '{ StatCard }',
    /* First measurement: 973 B, with `StatDelta` and the provider's labels. */
    limit: '1.2 kB',
    gzip: true,
  },
  {
    name: 'only ProductCard (3.8.0)',
    path: 'build/index.js',
    import: '{ ProductCard }',
    /* First measurement: 2.26 kB, with `CodeText`'s copy button, `Heading`, `VehicleTypeList`. */
    /* ⚠ 2.5 → 5.7 kB (2026-11-29, 3.10.0). Measured 5.38 kB: `VehicleTypeList` can draw `VehicleTypeTile`s, whose details are a `Tooltip`. A product grid already draws `StockStatus` (its warehouse breakdown is the same `Tooltip`): `ProductCard` with `StockStatus` is 5.69 kB (measured below), the tooltip paid once. */
    limit: '5.7 kB',
    gzip: true,
  },
  {
    name: 'only productColumns (3.8.0)',
    path: 'build/index.js',
    import: '{ productColumns }',
    /* First measurement: 2.27 kB, the cells' parts without `DataTable` itself. */
    /* ⚠ 2.5 → 6.1 kB (2026-11-29, 3.10.0). Measured 5.76 kB: the image preview beside the thumbnail and the vehicle tiles share `Tooltip`, which the table's stock cells (`StockStatus`) already bring; the sticky and title metadata of the columns. */
    limit: '6.1 kB',
    gzip: true,
  },
  {
    name: 'only SearchField (3.9.0)',
    path: 'build/index.js',
    import: '{ SearchField }',
    /* First measurement: 3.26 kB, with `IconButton`, `Kbd`, `Spinner` and the link. */
    limit: '3.5 kB',
    gzip: true,
  },
  {
    name: 'only DealerPrice (3.10.0)',
    path: 'build/index.js',
    import: '{ DealerPrice }',
    /* First measurement: 4.78 kB, with `Price`, `Tooltip` (the breakdown at sm / md) and `Disclosure` (at lg). */
    limit: '5 kB',
    gzip: true,
  },
  {
    name: 'only InstallmentTable (3.10.0)',
    path: 'build/index.js',
    import: '{ InstallmentTable }',
    /* First measurement: 8.41 kB, with `Select` (the narrow family selector), `Price` and `Skeleton`. */
    limit: '8.7 kB',
    gzip: true,
  },
  {
    name: 'only FavoriteToggle (3.10.0)',
    path: 'build/index.js',
    import: '{ FavoriteToggle }',
    /* First measurement: 1.04 kB, with `IconButton`. */
    limit: '1.3 kB',
    gzip: true,
  },
  {
    name: 'only VehicleTypeTile (3.10.0)',
    path: 'build/index.js',
    import: '{ VehicleTypeTile }',
    /* First measurement: 3.28 kB, with `Tooltip` and the link. */
    limit: '3.5 kB',
    gzip: true,
  },
  {
    name: 'only AddToCart (3.10.0)',
    path: 'build/index.js',
    import: '{ AddToCart }',
    /* First measurement: 3.43 kB, with `QuantityStepper`, `Button` and `IconButton` (the remove button). */
    limit: '3.7 kB',
    gzip: true,
  },
  {
    name: 'PageContainer with PageSection (3.10.0)',
    path: 'build/index.js',
    import: '{ PageContainer, PageSection }',
    /* First measurement: 0.91 kB, with `SectionHeader`. */
    limit: '1.2 kB',
    gzip: true,
  },
  {
    name: 'only StockStatus (3.10.0 reference: the tooltip every product card already draws)',
    path: 'build/index.js',
    import: '{ StockStatus }',
    /* First measurement: 2.97 kB, with `Tooltip`; kept as the reference of the shared tooltip. */
    limit: '3.2 kB',
    gzip: true,
  },
  {
    name: 'ProductCard with StockStatus (3.10.0: what a product grid draws)',
    path: 'build/index.js',
    import: '{ ProductCard, StockStatus }',
    /* First measurement: 5.69 kB — what a product grid pays for a card with its stock line. */
    limit: '6 kB',
    gzip: true,
  },
  {
    name: 'only TotalsList (3.3.0)',
    path: 'build/index.js',
    import: '{ TotalsList }',
    limit: '500 B',
    gzip: true,
  },
  {
    name: 'DataTable with DataTableColumnMenu',
    path: 'build/index.js',
    import: '{ DataTable, DataTableColumnMenu }',
    /* First measurement: 6.66 kB — what a table with the menu pays (6.53 kB before the split). */
    /* ⚠ 7 → 7.3 kB (2026-11-28, 3.4.0). Measured 7.04 kB: column `align` / `isNumeric` classes (the table alone 3.25 kB, under its 3.3 kB). */
    /* ⚠ 7.3 → 8.4 kB (2026-11-29, 3.10.0). Measured 8.14 kB: the table's 3.10 additions (above) and the menu's column titles. */
    limit: '8.4 kB',
    gzip: true,
  },
  {
    name: 'only Gallery (tree shaking)',
    path: 'build/index.js',
    import: '{ Gallery }',
    /* First measurement: 3.38 kB. */
    limit: '4 kB',
    gzip: true,
  },
  {
    name: 'only TreeSelect (tree shaking)',
    path: 'build/index.js',
    import: '{ TreeSelect }',
    /* First measurement: 2.61 kB. */
    /*
     * ⚠ 3.2 → 6.8 kB (2026-11-28, 3.5.0). Measured 6.24 kB: the dropdown mode (`isDropdown`) draws
     * the tree in a `Popover` — positioning, the portal and a dialog's top layer, the focus helpers
     * and Escape — the code a caller composing `Popover` + `TreeSelect` already paid (the parts
     * portal's category picker did). One module per component: the inline tree pays it too.
     */
    limit: '6.8 kB',
    gzip: true,
  },
  {
    name: 'only NotificationCenter (tree shaking)',
    path: 'build/index.js',
    import: '{ NotificationCenter }',
    /* First measurement: 5.71 kB (`Popover`, `Button`, `IconButton`). */
    limit: '6.5 kB',
    gzip: true,
  },
  {
    name: 'only BulkPasteInput (tree shaking)',
    path: 'build/index.js',
    import: '{ BulkPasteInput }',
    /* First measurement: 2.04 kB (`Textarea` + the parser). */
    limit: '2.5 kB',
    gzip: true,
  },
  {
    /* The parser alone: a server action pays for no React component. */
    name: 'only parseBulkPaste (tree shaking)',
    path: 'build/index.js',
    import: '{ parseBulkPaste }',
    /* First measurement: 0.52 kB. */
    limit: '0.7 kB',
    gzip: true,
  },
  /*
   * 3.2: the panel frame. A panel imports the shell with its navigation and usually the account
   * menu; each figure is what that import pays (the drawer and `IconButton` come with the shell).
   */
  {
    name: 'AppShell with its navigation (3.2)',
    path: 'build/index.js',
    import: '{ AppShell, AppShellNav }',
    /* First measurement (2026-11-28): 5.43 kB — `Drawer`, `IconButton` and the link adapter. */
    /*
     * ⚠ 6 → 10 kB (2026-12-05, 3.14). Measured 9.73 kB (+4.15): `layout="top"`'s menu row —
     * its dropdowns are `Popover` (positioning, portal, focus return, Escape) and the overflow
     * measuring. The navigation picks its drawing at render time from the shell's context, so a
     * side-layout panel imports it too; a separate entry would split one data model in two.
     * ⚠ 10 → 10.4 kB (2026-12-05, 3.15). Measured 10.12 kB: the strip is `UtilityBar` now.
     */
    limit: '10.4 kB',
    gzip: true,
  },
  {
    name: 'only UserMenu (3.2: Menu + Avatar)',
    path: 'build/index.js',
    import: '{ UserMenu }',
    /* First measurement (2026-11-28): 3.9 kB. */
    limit: '4.5 kB',
    gzip: true,
  },
  /* 3.14: the top layout's pieces, each its own subpath. */
  {
    name: 'only Ticker (3.14: Badge, IconButton)',
    path: 'build/index.js',
    import: '{ Ticker }',
    /* First measurement (2026-12-05): 2.18 kB. */
    limit: '2.5 kB',
    gzip: true,
  },
  {
    name: 'only HeroSlider (3.14: IconButton, link adapter)',
    path: 'build/index.js',
    import: '{ HeroSlider }',
    /* First measurement (2026-12-05): 2.83 kB. */
    limit: '3.2 kB',
    gzip: true,
  },
  {
    name: 'only ExportActions (3.14: Button, IconButton, Spinner)',
    path: 'build/index.js',
    import: '{ ExportActions }',
    /* First measurement (2026-12-05): 2.28 kB. */
    limit: '2.6 kB',
    gzip: true,
  },
  {
    name: 'only Ticker CSS (components/Ticker/style.css)',
    path: 'build/components/Ticker/style.css',
    /* First measurement (2026-12-05): 763 B. */
    limit: '0.9 kB',
    gzip: true,
  },
  {
    name: 'only HeroSlider CSS (components/HeroSlider/style.css)',
    path: 'build/components/HeroSlider/style.css',
    /* First measurement (2026-12-05): 1.1 kB. */
    limit: '1.3 kB',
    gzip: true,
  },
  {
    name: 'only UtilityBar (3.15: link adapter)',
    path: 'build/index.js',
    import: '{ UtilityBar, UtilityBarItem }',
    /* First measurement (2026-12-05): 887 B. */
    limit: '1.1 kB',
    gzip: true,
  },
  {
    name: 'only UtilityBar CSS (components/UtilityBar/style.css)',
    path: 'build/components/UtilityBar/style.css',
    /* First measurement (2026-12-05): 758 B. */
    limit: '0.9 kB',
    gzip: true,
  },
  {
    name: 'only LogoPlate (3.16)',
    path: 'build/index.js',
    import: '{ LogoPlate }',
    /* First measurement (2026-12-05): 404 B. */
    limit: '0.6 kB',
    gzip: true,
  },
  {
    name: 'only LogoPlate CSS (components/LogoPlate/style.css)',
    path: 'build/components/LogoPlate/style.css',
    /* First measurement (2026-12-05): 398 B. */
    limit: '0.5 kB',
    gzip: true,
  },
  {
    name: 'only Tour (3.17: Button, focus stack)',
    path: 'build/index.js',
    import: '{ Tour }',
    /* First measurement (2026-12-05): 5.11 kB.
     * ⚠ 5.6 → 5.9 kB (2026-12-16, 4.7.5): 5.603 kB with the tour's screens (4.7) and the shared
     * chunk `TourMotion`'s words (4.7.5) land in; room for the Linux gap. */
    limit: '5.9 kB',
    gzip: true,
  },
  {
    name: 'only Tour CSS (components/Tour/style.css)',
    path: 'build/components/Tour/style.css',
    /* First measurement (2026-12-05): 999 B. */
    limit: '1.2 kB',
    gzip: true,
  },
  {
    name: 'only AppShell CSS (components/AppShell/style.css)',
    path: 'build/components/AppShell/style.css',
    /* First measurement (2026-11-28): 2.05 kB. */
    /* ⚠ 2.5 → 3 kB (2026-12-05, 3.14). Measured 2.84 kB: the top layout's strip, header row, menu row and items. */
    limit: '3 kB',
    gzip: true,
  },
  /*
   * 3.4 — the commerce building blocks, each its own module and subpath. First measurements
   * 2026-11-28; each limit sits just above what the import measured.
   */
  {
    name: 'FacetSidebar with FacetSection (3.4: Drawer, Disclosure, Checkbox, Radio, MoneyInput)',
    path: 'build/index.js',
    import: '{ FacetSidebar, FacetSection }',
    /* First measurement: 9.33 kB. */
    limit: '10 kB',
    gzip: true,
  },
  {
    name: 'only AppliedFilters (3.4)',
    path: 'build/index.js',
    import: '{ AppliedFilters }',
    /* First measurement: 2.54 kB: `Chip` and `Button`. */
    limit: '2.9 kB',
    gzip: true,
  },
  {
    name: 'only FilterToolbar (3.4: Select, SegmentedControl, Skeleton)',
    path: 'build/index.js',
    import: '{ FilterToolbar }',
    /* First measurement: 8.57 kB: `Select` with its sheet mode, `SegmentedControl`. */
    limit: '9.2 kB',
    gzip: true,
  },
  {
    name: 'only SortableList (3.4)',
    path: 'build/index.js',
    import: '{ SortableList }',
    /* First measurement: 2.12 kB. */
    limit: '2.5 kB',
    gzip: true,
  },
  {
    name: 'only CodeText (3.4)',
    path: 'build/index.js',
    import: '{ CodeText }',
    /* First measurement: 1.09 kB with the copy button. */
    limit: '1.3 kB',
    gzip: true,
  },
  {
    name: 'only BrandLockup (3.4)',
    path: 'build/index.js',
    import: '{ BrandLockup }',
    /* First measurement: 647 B. ⚠ 800 → 900 B (2026-11-30, 3.13.0): 817 B with `isWordmark` and
     * `logoDark` (a client's word mark and its negative file). */
    limit: '900 B',
    gzip: true,
  },
  {
    name: 'only StickyActionBar (3.4)',
    path: 'build/index.js',
    import: '{ StickyActionBar }',
    /* First measurement: 779 B. */
    limit: '950 B',
    gzip: true,
  },
  {
    name: 'only CompareTray (3.4)',
    path: 'build/index.js',
    import: '{ CompareTray }',
    /* First measurement: 2.6 kB. */
    limit: '3 kB',
    gzip: true,
  },
  {
    name: 'only ProductCarousel (3.4: Carousel, SectionHeader)',
    path: 'build/index.js',
    import: '{ ProductCarousel }',
    /* First measurement: 3.79 kB. */
    limit: '4.3 kB',
    gzip: true,
  },
  {
    name: 'only SignaturePad (3.21: Button, useUiTokens)',
    path: 'build/index.js',
    import: '{ SignaturePad }',
    /* First measurement: 3.34 kB, most of it `Button` (1.33) and `useUiTokens`. */
    limit: '3.6 kB',
    gzip: true,
  },
  {
    name: 'only MegaMenu (3.4: Drawer, Disclosure)',
    path: 'build/index.js',
    import: '{ MegaMenu }',
    /* First measurement: 5.24 kB: `Drawer` and `Disclosure` for the narrow screen. */
    /* ⚠ 5.8 → 6.6 kB (2026-12-05, 3.19.0). Measured 6.32 kB: `hasOverflowMenu` (the measuring copy, "More" and its list, `countFittingItems`). */
    limit: '6.6 kB',
    gzip: true,
  },
  {
    name: 'yalnızca Badge (ağaç sarsma)',
    path: 'build/index.js',
    import: '{ Badge }',
    limit: '4.5 kB',
    gzip: true,
  },
];
