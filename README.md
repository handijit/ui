# @handijitcom/ui

Accessible React components for Han Dijit applications: the site, the staff
panel and the desktop programs. Built on SCSS Modules and drawn with the tokens
of [`@handijitcom/ui/design`](https://www.npmjs.com/package/@handijitcom/ui/design).

- **One design source.** Colours, type, radii, spacing, motion and layers come
  from `@handijitcom/ui/design` (`--hd-*`). This package holds no palette of its own.
- **Light and dark.** Both themes ship; the choice rides on `data-theme`, the
  contract `@handijitcom/ui/design` defines.
- **The router is injected.** `next/link`, `react-router`, a plain `<a>`: the
  application decides.
- **Text comes from outside, once.** The library invents no string in any
  language; user-visible strings are defined in one place, on the provider.
- **Native elements are kept.** `<dialog>`, `<input type="range">`,
  `<input type="radio">`: focus trapping, keyboard handling and screen reader
  announcements come from the browser.
- **Sub-entries.** `@handijitcom/ui/chat` (chat and tool interfaces),
  `@handijitcom/ui/charts` (dependency-free SVG charts) and
  `@handijitcom/ui/calendar` add nothing to the main bundle;
  `@handijitcom/ui/commerce` (the storefront parts), `@handijitcom/ui/format`
  (the display formatters, for server code), `@handijitcom/ui/scss` (token
  variables and mixins) and `@handijitcom/ui/design` (the design tokens:
  JavaScript API, `tokens.css`, `fonts.css`, `tokens.scss`, `tokens.json`,
  fonts and logos).

```bash
npm install @handijitcom/ui @handijitcom/utils react-bootstrap-icons
```

`react`, `react-dom`, `@handijitcom/utils` (`^1.0.0`) and `react-bootstrap-icons`
are **peer** dependencies. The design tokens ship inside the package
(`@handijitcom/ui/design`, `@handijitcom/ui/tokens.css`, see
[`docs/design.md`](./docs/design.md)): an application has exactly one copy of the
tokens, and the site, the panel and the components all read the same custom
properties.

---

## Quick start

```tsx
// Once, at the root of the application. The order matters.
import '@handijitcom/ui/tokens.css'; // the --hd-* custom properties, both themes
import '@handijitcom/ui/fonts.css'; // optional: Archivo, Inter, IBM Plex Mono
import '@handijitcom/ui/document.css'; // optional: the page baseline (see below)
import '@handijitcom/ui/styles.css';
```

`document.css` gives the page itself the `body` role (Inter, 15px), the text colour and the page
ground, so text outside a component's own role (a table cell, a note) never falls back to the
browser's serif. Its selectors are `:where(html)` and `:where(body)` (zero specificity), and it
declares no token. An application that owns the whole document without its own global stylesheet
(a desktop program's renderer) imports it; a site with its own `body` rules may leave it out.

```tsx
import { Button, Field, Input, UIVariant } from '@handijitcom/ui';

<Field label="E-posta" isRequired error={error}>
  {props => <Input {...props} type="email" value={email} onChange={onChange} />}
</Field>

<Button variant={UIVariant.PRIMARY} isLoading={isSaving} onClick={save}>
  Kaydet
</Button>;
```

The provider is **optional**: the package works with no configuration. Links
are plain `<a>` elements and labels are whatever each call passes.

`@handijitcom/ui/styles.css` carries **no tokens**. Without
`@handijitcom/ui/tokens.css` every colour resolves to nothing. `fonts.css` is
optional: load the three families your own way (`next/font`, self-hosted
`@font-face`) if you prefer, the tokens only name them.

### A subset of the CSS

An application that wants less imports `base.css` (box model, `@keyframes`,
helpers) and the `components/<Name>/style.css` files of the components it uses,
and lets its own build join them:

```scss
// styles/ui.scss: Sass inlines plain CSS files.
@use '@handijitcom/ui/base.css';
@use '@handijitcom/ui/components/Button/style.css';
@use '@handijitcom/ui/components/Chip/style.css';
```

The JavaScript modules do not import CSS. That is deliberate: under Turbopack
every client boundary's CSS landed in its own file, and the number of
render-blocking files hurt LCP more than the bytes did.

Every component also has a subpath (`@handijitcom/ui/button`, `/chip-group`,
`/combobox`, …). The main entry is a pure re-export, so a bundler reaches the
same file either way. **A subpath's default export is its component; its parts
and types are named exports**, exactly as on the main entry:

```ts
import AppShell, { AppShellNav } from '@handijitcom/ui/app-shell';
import { AppShell, AppShellNav } from '@handijitcom/ui'; // the same modules
```

This holds for `import` and `require` alike, in Node, Vitest and bundlers:
every subpath is a build entry, and `npm run build` imports each one in both
formats and fails on a missing name.

The sub-entries have their own stylesheets, imported **after** `styles.css`:
`@handijitcom/ui/chat.css`, `@handijitcom/ui/charts.css`, `@handijitcom/ui/calendar.css`.

---

## Theme

### The choice rides on `<html data-theme>`

```html
<html data-theme="dark"></html>
```

This is the contract of `@handijitcom/ui/design`, not a setting of this package:
`data-theme="light"` or `"dark"` on the root element picks the theme, and
without the attribute `prefers-color-scheme` decides. An explicit choice is
never overridden by the system setting. The attribute also works on any
element, to draw one region in the other theme.

### The flat surface: `<html data-surface="flat">`

```html
<html data-theme="light" data-surface="flat"></html>
```

A light-theme mode of `@handijitcom/ui/design` for a dense B2B interface: the page is white like
its cards, a card is separated from the page by the 1px neutral grey `border` alone, and the
secondary grounds (a table head, a well, a hovered row) are neutral light greys — every ink
neutral becomes a grey of the same role. Nothing in a component changes: the mode redeclares 13
neutral tokens (`surfaces.flat`, `SURFACE_ATTRIBUTE` in TypeScript). The dark theme ignores it; a
page without the attribute (the Han Dijit site) is unchanged. The values and the measured
contrast are in [`docs/design.md`](docs/design.md#flat-surface); the contrast gate measures every
pair of the library on it as a third theme.

### Write it before the first paint: `UiThemeScript`

```tsx
// app/layout.tsx, a server layout, inside <head>.
import { UiThemeScript } from '@handijitcom/ui';

<head>
  <UiThemeScript nonce={nonce} />
</head>;
```

It renders the boot script of `@handijitcom/ui/design` (`THEME_BOOT_SCRIPT`) as an
inline `<script>`. The script reads `localStorage["hd-theme"]` (`light` or
`dark`; anything else means "follow the system"), writes `data-theme` while the
HTML is still being parsed, and follows the system setting when it changes.
Without it a user who chose dark sees one light frame.

It is a component and not a function because a plain function exported from a
package with `'use client'` files cannot be called from a Next.js server layout.

### Content Security Policy

The boot script is the **only** element this library injects. It injects no
`<style>` element at all.

| Policy style      | What to do                                                                  |
| ----------------- | --------------------------------------------------------------------------- |
| Nonce per request | `<UiThemeScript nonce={nonce} />`                                           |
| Static hash       | add `'${THEME_BOOT_SCRIPT_HASH}'` to `script-src`; the page stays cacheable |

```ts
import { THEME_BOOT_SCRIPT_HASH } from '@handijitcom/ui'; // re-exported from @handijitcom/ui/design

const policy = `script-src 'self' '${THEME_BOOT_SCRIPT_HASH}'`;
```

`THEME_ATTRIBUTE`, `THEME_STORAGE_KEY`, `THEME_BOOT_SCRIPT` and
`THEME_BOOT_SCRIPT_HASH` are re-exports, not copies: the digest always matches
the script the installed design package ships.

Some components position or size themselves with inline `style` attributes
(popover coordinates, progress width, virtual list offsets). A nonce cannot
cover an attribute; a policy that restricts inline styles needs
`style-src-attr 'unsafe-inline'`.

### Changing the theme

```tsx
const { scheme, preference, setScheme, toggle, isReady } = useUiTheme();
```

| Field        |                                                                        |
| ------------ | ---------------------------------------------------------------------- |
| `scheme`     | the **resolved** theme, the one on screen (`light` \| `dark`)          |
| `preference` | the user's **choice** (`light` \| `dark` \| `system`)                  |
| `setScheme`  | stores the choice and applies it; `'system'` removes the stored choice |
| `toggle`     | flips between light and dark                                           |
| `isReady`    | `false` on the server and on the first client frame                    |

A three-state switch (Light / Dark / System) reads `preference`; if it read
`scheme`, "System" would show "Dark" as selected.

`setScheme` writes where the boot script reads: `localStorage["hd-theme"]`
holds `light` or `dark`, "system" removes the key, and the attribute always
carries the resolved theme. A choice made through the hook therefore survives a
reload without a flash. Wait for `isReady` before drawing the switch: the
server does not know the choice, and a guessed switch mismatched on hydration
even when the guess was right.

### Brand and product overrides

There is no theme prop. A value is changed where it is defined, as a custom
property, in the application's own stylesheet:

```css
:root {
  --hd-radius-md: 10px;
}

/* The same selector the design package uses, or the override loses on <html>. */
:root[data-theme='dark'] {
  --hd-bg-page: #0b0d12;
}
```

Change the tokens of `@handijitcom/ui/design` sparingly: the contrast of every text
and focus pair is measured against the published values.

**Links have their own colour.** `--hd-link` and `--hd-link-hover` default to
`primary-text`, so a brand whose links are not its primary colour sets only them:

```css
:root {
  --hd-link: #1f7a3d;
  --hd-link-hover: #17602f;
}

:root[data-theme='dark'] {
  --hd-link: #7fd19b;
  --hd-link-hover: #a3e0b7;
}
```

`TextLink`, `RecordLink`, links in `Prose`, `SourceList` and `Citation`, and the text that turns into a link on
hover (`Breadcrumb`, `ProductCard`, `ProductRow`, `Directory`, `Ticker`) follow it; a component's own
SCSS writes `$link` / `$link-hover`. In `tokens.json` the role is `themes.<theme>.link` and
`themes.<theme>["link-hover"]`. Keep 4.5:1 on `bg-page`, `bg-surface` and `bg-raised`.

### Overriding our CSS: `@layer ui`

All of the library's CSS is inside `@layer ui`. A layered rule **always loses**
to an unlayered one, whatever the specificity or source order:

```css
/* This is enough; no `!important`, no `.app .card .card`. */
.my-card {
  padding: 0;
}
```

Outside a layer your class and ours would compete at the same specificity, and
source order would decide the winner: that order is in your bundler's hands and
need not be the same in development and production.

### Component variables

Besides the design tokens, a few components read custom properties of their own
(`var(--ui-…, default)`) so an application can restyle one component from
`:root` without a class selector:

| Component      | Variables                                                                                                                                                                                                    |
| -------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| focus ring     | `--ui-ring-width` (2px) · `--ui-ring-offset` (2px; `-2px` pulls it inside)                                                                                                                                   |
| inputs         | `--ui-placeholder` (`text-3`)                                                                                                                                                                                |
| modal scrim    | `--ui-scrim-blur`                                                                                                                                                                                            |
| `Button`       | `--ui-button-radius` · `-weight` · `-tracking` · `-wrap` (`nowrap`)                                                                                                                                          |
| `Chip`         | `--ui-chip-bg` · `-line` · `-fg` · `-radius` · `-weight` · `-selected-bg` · `-selected-line` · `-selected-fg` · `-selected-weight`                                                                           |
| `Badge`        | `--ui-badge-font` · `-weight` · `-tracking` · `-transform` · `-radius` · `-bg` · `-line` · `-fg`                                                                                                             |
| `Stat`         | `--ui-stat-label-font/-size/-weight/-tracking/-transform` · `-value-font/-weight/-tracking` · `-unit-font/-size/-tracking/-transform` (`StatCard` reads them too)                                            |
| `Tabs`         | `--ui-tab-weight`                                                                                                                                                                                            |
| `RadioCard`    | `--ui-radio-card-line` · `-radius`                                                                                                                                                                           |
| sticky parts   | `--ui-header-height` (see below)                                                                                                                                                                             |
| overlines      | `--ui-overline-font`: the family of every overline — `Eyebrow`, section and filter leads, sticky table heads · `--ui-overline-transform` (`none`) · `--ui-overline-tracking` (`normal`): capitals are opt-in |
| `FacetSection` | `--ui-facet-clear-width` (5rem): the room the header row keeps for "Temizle"                                                                                                                                 |
| bottom bars    | `--ui-sticky-bar-height`: written by `StickyActionBar` while shown; `CompareTray` sits above it, a page can pad with it                                                                                      |
| host bar       | `--ui-bottom-bar-height` (0 by default): the application's own fixed bottom bar (a phone tab bar); `StickyActionBar` and `CompareTray` stand on it                                                           |

```css
:root {
  --ui-ring-offset: -2px;
  --ui-button-weight: 500;
  --ui-chip-radius: var(--hd-radius-pill);
  --ui-badge-font: var(--hd-font-mono);
  --ui-badge-transform: uppercase;
  --ui-overline-font: var(--hd-font-mono);
}
```

`--ui-*` is the prefix of component-private variables only. Every global value
(colour, size, radius, duration, layer) is `--hd-*`.

### Reading tokens in JavaScript

```tsx
const colors = useUiTokens(['border', 'chart-1']); // { border: '#…', 'chart-1': '#…' }
```

`useUiTokens` returns the resolved values of design tokens and follows theme
changes; it is for canvas and third-party charts that cannot read `var()`. On
the server and the first frame it returns `currentColor`. The names are
`TokenName` of `@handijitcom/ui/design`.

---

## Labels

The library cannot write "Close": it does not know the language, the tone or
the term. Spreading the same string over a hundred call sites is not right
either. Labels are given **once**, on the provider:

```tsx
<UiProvider
  labels={{
    close: 'Kapat',
    cancel: 'Vazgeç',
    submit: 'Kaydet',
    loading: 'Yükleniyor',
    required: '(zorunlu)',
    filters: 'Filtreler',
    breadcrumb: 'Konum',
    directoryJump: 'Harfe göre atla',
    selectPlaceholder: 'Seçiniz',
    newTab: '(yeni sekmede açılır)',
    locale: 'tr',
    currency: '₺',
    combobox: {
      searchPlaceholder: 'Ara…',
      emptyMessage: 'Sonuç bulunamadı',
      loadingMessage: 'Aranıyor…',
      clearLabel: 'Seçimi temizle',
    },
    pagination: { label: 'Sayfalar', previous: 'Önceki sayfa', next: 'Sonraki sayfa' },
    quantity: { label: 'Adet', decrease: 'Adeti azalt', increase: 'Adeti artır' },
    range: { min: 'En az', max: 'En çok' },
    dataTable: {
      empty: 'Kayıt bulunamadı.',
      loading: 'Yükleniyor…',
      columns: 'Sütunlar',
      moveUp: column => `${column} sütununu öne al`,
      moveDown: column => `${column} sütununu geri al`,
      edit: 'Düzenlemek için basın',
      saveFailed: 'Kaydedilemedi, yeniden deneyin.',
      unreadable: 'Bu değer okunamadı, yeniden yazın.',
      removeRow: 'Satırı kaldır',
    },
    gallery: {
      thumbnails: 'Görseller',
      thumbnail: (index, total) => `Görsel ${index} / ${total}`,
      previous: 'Önceki görsel',
      next: 'Sonraki görsel',
      fullscreen: 'Tam ekran',
      zoomIn: 'Yakınlaştır',
      zoomOut: 'Uzaklaştır',
    },
    treeSelect: { search: 'Kategori ara', empty: 'Eşleşen kategori yok', clear: 'Seçimi temizle' },
    notificationCenter: {
      trigger: unread => (unread ? `Bildirimler, ${unread} okunmamış` : 'Bildirimler'),
      title: 'Bildirimler',
      markAllRead: 'Tümünü okundu işaretle',
      markRead: 'Okundu işaretle',
      empty: 'Bildirim yok',
      unread: 'Okunmamış',
      today: 'Bugün',
      yesterday: 'Dün',
    },
    appShell: {
      skipToContent: 'İçeriğe atla',
      navigation: 'Ana menü',
      openNavigation: 'Menüyü aç',
      collapse: 'Kenar çubuğunu daralt',
      expand: 'Kenar çubuğunu genişlet',
      badge: count => `${count} yeni`,
      userMenu: 'Hesap',
      more: 'Daha fazla',
    },
    ticker: { label: 'Duyurular', pause: 'Duraklat', play: 'Oynat' },
    heroSlider: {
      label: 'Öne çıkanlar',
      roleDescription: 'slayt gösterisi',
      slideRoleDescription: 'slayt',
      slide: (index, total) => `${index} / ${total}`,
      previous: 'Önceki slayt',
      next: 'Sonraki slayt',
      pause: 'Duraklat',
      play: 'Oynat',
    },
    exportActions: {
      label: 'Dışa aktar',
      copy: 'Kopyala',
      excel: 'Excel',
      pdf: 'PDF',
      print: 'Yazdır',
    },
    bulkPaste: {
      summary: count => `${count} satır okundu`,
      invalidSummary: count => `${count} satır okunamadı`,
      line: line => `Satır ${line}`,
      missingCode: 'Kod yok',
      invalidQuantity: 'Adet okunamadı',
    },
    copyField: {
      copy: value => `${value} kopyala`,
      copied: value => `${value} kopyalandı`,
      announcement: 'Panoya kopyalandı',
    },
    calendar: {
      instructions: 'Oklarla gezinin, Enter ile açın; ⌘ ve oklarla taşıyın, ⌘ ⇧ ↑ ↓ ile kısaltıp uzatın.',
      cancelled: 'İptal',
      more: count => `+${count} daha`,
      moved: (title, when) => `${title} taşındı: ${when}`,
    },
    facets: {
      title: 'Filtreler',
      clearAll: 'Tümünü temizle',
      clear: 'Temizle',
      apply: 'Sonuçları göster',
      applyRange: 'Uygula',
      showMore: count => `${count} seçenek daha`,
      showLess: 'Daha az göster',
      search: title => `${title} içinde ara`,
      noMatch: term => `“${term}” için sonuç yok`,
      selected: count => `${count} seçili`,
    },
    appliedFilters: {
      title: 'Uygulanan filtreler',
      remove: (group, value) => `${group}: ${value} filtresini kaldır`,
      clearAll: 'Tümünü temizle',
      more: count => `+${count} filtre daha`,
    },
    filterToolbar: {
      filter: 'Filtrele',
      activeFilters: count => `${count} filtre uygulandı`,
      sort: 'Sırala',
      view: 'Görünüm',
      viewTable: 'Tablo',
      viewCards: 'Kartlar',
      density: 'Yoğunluk',
      densityComfortable: 'Rahat',
      densityCompact: 'Sıkı',
      pageSize: 'Sayfa başına',
      perPage: size => `${size} / sayfa`,
    },
    sortableList: {
      instructions: 'Boşluk ile tutun, oklarla taşıyın, Boşluk ile bırakın, Escape ile vazgeçin.',
      handle: item => `${item} öğesini taşı`,
      grabbed: (item, position, total) => `${item} tutuldu, sıra ${position} / ${total}`,
      moved: (item, position, total) => `${item}: sıra ${position} / ${total}`,
      dropped: (item, position, total) => `${item} bırakıldı, sıra ${position} / ${total}`,
      cancelled: item => `${item} taşınmadı`,
    },
    compareTray: {
      title: 'Karşılaştırma listesi',
      count: (count, max) => `${count}/${max}`,
      remove: item => `${item} ürününü karşılaştırmadan çıkar`,
      clear: 'Temizle',
      compare: count => `Karşılaştır (${count})`,
      needMore: min => `En az ${min} ürün seçin`,
    },
    productCarousel: {
      previous: title => `${title}: önceki ürünler`,
      next: title => `${title}: sonraki ürünler`,
      seeAll: 'Tümünü gör',
    },
    megaMenu: { navigation: 'Kategoriler', menu: 'Menü', seeAll: label => `Tüm ${label}` },
    product: {
      addToCart: 'Sepete ekle',
      quantity: 'Adet',
      vehicleTypes: 'Uyumlu araç tipleri',
      moreVehicleTypes: count => `${count} araç tipi daha`,
      image: 'Görsel',
      partNumber: 'Parça no',
      name: 'Ürün',
      brand: 'Marka',
      stock: 'Stok',
      price: 'Fiyat',
      access: 'Fiyat ve stok',
      action: 'Sepete ekle',
      numberType: 'Tür',
      number: 'Numara',
      inCart: count => `Sepette ${count}`,
      removeFromCart: 'Sepetten çıkar',
      added: 'Sepete eklendi',
      favorite: 'Favorilere ekle',
      listPrice: 'Liste',
      discount: 'İskonto',
      favoriteColumn: 'Favori',
    },
    dealerPrice: { vatExcluded: 'KDV hariç', vatIncluded: 'KDV dahil', list: 'Liste', breakdown: 'İskonto dökümü' },
    installments: {
      family: 'Kart',
      count: 'Taksit',
      countValue: count => `${count} taksit`,
      single: 'Tek çekim',
      monthly: 'Aylık',
      total: 'Toplam',
      best: 'En uygun',
      empty: 'Bu tutar için taksit seçeneği yok',
      loading: 'Taksitler yükleniyor',
    },
    searchField: { clear: 'Aramayı temizle', loading: 'Aranıyor…', results: count => `${count} öneri` },
    rating: {
      srLabel: (value, count) => `5 üzerinden ${value}${count ? `, ${count} değerlendirme` : ''}`,
      starCount: star => `${star} yıldız`,
      scale: { 1: 'Hiç memnun kalmadım', 2: 'Beklentimi karşılamadı', 3: 'İdare eder', 4: 'Memnun kaldım', 5: 'Çok memnun kaldım' },
    },
  }}
>
```

**Resolution order: prop → provider → development warning.** A prop wins when
given; pass one where the wording depends on the context
(`closeLabel="Daha sonra"`).

Text that belongs to **one element** never goes on the provider, because it
differs at every call site: `Modal.title`, `ConfirmDialog.confirmLabel` ("Sil":
it must repeat the action; "OK" does not say what is being confirmed),
`IconButton.label`, `Select.label`, `Combobox.label`, `Combobox.labels.placeholder`,
`TableCheckbox.label`, `ChipGroup.label`, `RatingInput.label`.

TypeScript cannot see what the provider carries at run time, so the props are
optional. With neither a prop nor a provider value the element stays unnamed
and, in development, the console says so once per key:

```
[@handijitcom/ui] Eksik metin: Modal.closeLabel. Prop olarak geçin ya da
<UiProvider labels={…}> içinde bir kez tanımlayın. Metinsiz bırakılan öğe
ekran okuyucuda adsız kalır.
```

---

## Router

```tsx
import NextLink from 'next/link';

<UiProvider linkComponent={NextLink}>…</UiProvider>;
```

A component library cannot choose the router: importing `next/link` ties the
package to Next.js, importing `react-router` breaks another application.
Router-specific props travel through `linkProps`:

```tsx
<Pagination buildHref={page => `?sayfa=${page}`} linkProps={{ scroll: false }} … />
```

### Back to the top after a page change

```tsx
<Pagination page={page} totalPages={totalPages} scrollTo="top" … />
```

It works in both modes (`buildHref` and `onPageChange`). The scroll is instant
and does **not** happen when the active page is pressed, when the click opens a
new tab (Ctrl/Cmd/middle button), or when the prop is absent. Do not pass it
for a list inside a page (reviews in a tab): it throws the reader to the top.

### Sticky header

Components that stick while the page scrolls (`DirectoryGroup`,
`DirectoryJump`, `FacetSidebar`, a sticky `FilterToolbar`, a `DataTable` with
`hasViewportCap`) read their offset from `--ui-header-height`, **0 by default**. If the application has a sticky band,
write its real height:

```tsx
useEffect(() => {
  const observer = new ResizeObserver(([entry]) =>
    document.documentElement.style.setProperty(
      '--ui-header-height',
      `${entry.contentRect.height}px`,
    ),
  );
  observer.observe(headerRef.current!);
  return () => observer.disconnect();
}, []);
```

Do not write a constant: the band grows when the search box wraps on a phone
and changes when an announcement strip appears.

---

## Component catalogue

| Group                 | Components                                                                                                                                                                                                                                                                                                                                                                                                                        |
| --------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Action                | `Button` · `IconButton` · `TextLink` · `Tooltip` · `Menu` · `ContextMenu` · `Popover`                                                                                                                                                                                                                                                                                                                                             |
| Choice                | `Chip` · `ChipGroup` · `SegmentedControl` · `Select` · `Combobox` · `TreeSelect` · `Checkbox` · `Switch` · `Radio` · `RadioCard` · `RangeSlider` · `RatingInput` · `QuantityStepper` · `TableCheckbox`                                                                                                                                                                                                                            |
| Input                 | `Input` · `PasswordInput` · `Textarea` · `TagInput` · `DateField` (+ `DateRange`) · `FileUpload` · `Field` · `ScaledInput` · `MoneyInput` · `QuantityInput` · `RateInput` · `PercentInput` · `BulkPasteInput` · `SignaturePad`                                                                                                                                                                                                    |
| Typography            | `Heading` · `Text`                                                                                                                                                                                                                                                                                                                                                                                                                |
| Layout and surface    | `PageContainer` · `PageSection` · `Card` (+ `CardMedia`, `CardOverlay`, `CardBody`, `CardFooter`) · `SummaryCard` · `Panel` (+ `PanelForm`, `PanelRow`) · `TotalsList` · `PageHeader` · `SectionHeader` · `Tile` · `Directory` (+ `DirectoryGroup`, `DirectoryRow`, `DirectoryJump`) · `Carousel` · `HeroSlider` · `Gallery` · `ScrollArea` · `Disclosure` · `Accordion` · `Tabs`                                                 |
| Feedback              | `Alert` · `Badge` · `StatusDot` · `CodeBadge` · `Kbd` · `EmptyState` · `Skeleton` (+ `SkeletonCard`, `SkeletonRows`, `SkeletonTable`) · `Spinner` · `Progress` · `Steps` · `Divider` · `Avatar` · `LogoPlate` · `Rating` · `Price` · `Stat` · `StatCard` · `CopyField` · `Breadcrumb` · `ToastHub` (+ `ToastPortal`) · `NotificationCenter`                                                                                       |
| Brand surface         | `BrandSurface` (+ `BrandBlueprint`) · `Eyebrow` · `StatStrip`                                                                                                                                                                                                                                                                                                                                                                     |
| Shell                 | `AppShell` (+ `AppShellNav`, `AppShellNavGroup`, `AppShellNavItem`; `layout="top"`) · `UserMenu` · `Ticker` · `UtilityBar` (+ `UtilityBarItem`)                                                                                                                                                                                                                                                                                   |
| Modal                 | `Modal` · `Drawer` · `BottomSheet` · `ConfirmDialog` · `PromptDialog` · `CommandPalette` · `Tour` (+ `TourMotion`)                                                                                                                                                                                                                                                                                                                |
| Data                  | `Table` (+ `TableScroller`) · `DataTable` (+ `DataTableRow`, `DataTableColumnMenu`) · `StatusCell` · `ExportActions` · `FilterBar` (+ `FilterBarField`) · `Pagination` · `Timeline`                                                                                                                                                                                                                                               |
| Storefront            | `SortableList` · `CodeText` · `BrandLockup` · `StickyActionBar`; the other storefront parts are in `/commerce`                                                                                                                                                                                                                                                                                                                    |
| Theme and hooks       | `UiProvider` · `UiThemeScript` · `useUi` · `useUiTheme` · `useUiTokens` · `useAnnounce` · `useStickToBottom` · `usePositioning` · `useVirtualList` · `useListboxNavigation` · `hasOpenSurface`                                                                                                                                                                                                                                    |
| Chat, `/chat`         | `ChatThread` · `ChatMessage` · `PromptInput` · `PromptSuggestions` · `Prose` · `CodeBlock` · `ReasoningBlock` (+ `ReasoningText`) · `ToolCall` (+ `ToolCallSection`) · `TerminalOutput` · `SourceList` · `Citation` · `MessageActions` · `AppBar` · `ActionList` (+ `ActionListItem`) · `SegmentBar` · `Legend` · `DescriptionList`                                                                                               |
| Charts, `/charts`     | `LineChart` · `AreaChart` · `BarChart` · `ComposedChart` · `PieChart` · `ScatterPlot` · `Heatmap` · `BoxPlot` · `Histogram` · `RadarChart`                                                                                                                                                                                                                                                                                        |
| Calendar, `/calendar` | `Calendar`                                                                                                                                                                                                                                                                                                                                                                                                                        |
| Application           | `FormGrid` (+ `FormGridItem`) · `FormDialog` · `ReadOnlyValue` · `RecordLink` · `MoneyText` · `StatusBadge` · `StatusTabs` · `BarList` · `RecordHeader` · `NextStepBar` · formatters (`formatMoney`, `formatNumber`, `formatPercent`, `formatDate`, `formatDateTime`, `formatPhone`, `formatPlate`, `formatIban`)                                                                                                                 |
| Commerce, `/commerce` | the storefront parts, re-exported: `ProductCard` · `ProductRow` · `productColumns` · `AddToCart` · `DealerPrice` · `StockStatus` · `VehicleTypeList` · `VehicleTypeTile` · `PartNumberList` · `SpecTable` · `InstallmentTable` · `FavoriteToggle` · `SearchField` · `LogoPlate` · `FacetSidebar` · `FacetSection` · `AppliedFilters` · `FilterToolbar` · `CompareTray` · `ProductCarousel` · `MegaMenu` · `HeroSlider` · `Ticker` |

**Overflow on a narrow screen.** `Tabs` that do not fit fade out at
the edge they continue past, with a round scroll button there under a mouse
(touch swipes; the buttons stay out of the tab order and away from screen
readers), and the selected tab is scrolled into view, on the first paint too,
by moving the strip only, never the page. A `Breadcrumb` of more than three
crumbs stays on one line at tablet-portrait width and below: the middle crumbs
fold into a "…" button that unfolds the whole trail (`expandLabel` or
`labels.breadcrumbExpand`; without one it is named by the crumbs it hides) and
the current page is cut with an ellipsis, its full text in `title`. Every crumb
link is a 44×44 px touch target whatever its label's length (an invisible
`::after`; the label clips for the ellipsis, the link does not). `Gallery`'s
arrows are round `IconButton`s centred on the image's edges, shown on hover or
focus under a mouse and always on touch.

### Variants and sizes

| `UIVariant` | Use                                                                                                 |
| ----------- | --------------------------------------------------------------------------------------------------- |
| `PRIMARY`   | the one expected action of the screen: cobalt fill                                                  |
| `ACCENT`    | the conversion action (download, try, subscribe): coral fill, only that; glows on the brand surface |
| `SECONDARY` | a neutral second action: grey border, body text                                                     |
| `OUTLINE`   | a cobalt frame: an encouraged navigation that is not the primary action                             |
| `SOFT`      | a neutral fill: a secondary action inside a card                                                    |
| `GHOST`     | no surface: toolbar and inline secondary actions, in the link colour                                |
| `DANGER`    | a destructive action                                                                                |
| `ON_BRAND`  | a second action on the brand surface (cobalt in both themes): white frame, white label              |

`UISize`: `XSMALL` 28px · `SMALL` 32px · `MEDIUM` 40px · `LARGE` 48px. Fields
are 40px with 15px text on desktop and 44px with 16px text on a narrow or touch
screen (no iOS zoom, a full touch target).

`IconButton variant`: `ghost` · `secondary` · `outline` · `solid` · `accent` ·
`danger`. `secondary` and `outline` are drawn exactly like the `Button` variants
of the same name: the neutral frame and the cobalt frame.

**Status tones** are the five roles of the design standard (TASARIM §7): `info`
(in progress, open; cobalt), `warning` (waiting; amber), `success` (done, paid;
green), `danger` (a problem, overdue; red) and `neutral` (passive, draft).
`Badge tone` takes `neutral` · `info` · `warning` · `success` · `danger`, each as
`soft`, `solid` or `outline`; `StatusBadge` and `StatusDot` take the same five;
`Alert` and `Toast` take `info` · `success` · `warning` · `danger`, each with its
icon; `Modal` takes `neutral` and the same four; `Progress` takes `brand` ·
`success` · `warning` · `danger`; a `Calendar` event takes `neutral` · `primary`
· `info` · `success` · `warning` · `danger`. The words always name the state:
colour never carries it alone.

### The number of options picks the element

| Options       | Element                                              |
| ------------- | ---------------------------------------------------- |
| ≤7            | `ChipGroup`: all on screen, one tap                  |
| 5+            | `Select`: typed in from the eighth option on         |
| Records       | `Combobox`: a list that is searched, or answered     |
| A range       | `RangeSlider` (+ a number input for the exact value) |
| A single flag | `Checkbox`                                           |

### A list that is typed in

`Combobox` is a text box with its list under it: there is no second search box
in the panel. `Select` with more than seven options is the same box; a shorter
one is a button, on which a letter opens the list at the option it starts.

- **Tab** brings the focus without opening the list; a letter or an arrow opens
  it, a press opens it with the value selected, so that typing takes its place.
- **What is found**: Turkish letters with or without their marks, the words in
  any order, a plate or a phone number without its spaces. The found part is
  drawn semibold; a screen reader hears how many rows are left.
- **Leaving the box** takes the row the arrows reached, the only row found, or
  the one written alike. Otherwise nothing is chosen for the person: the text
  stays with "Listeden seçin" under it, `onUnmatchedChange(text)` and then
  `onChange(null)` are called (a `Select` keeps its value), `FormDialog` does
  not save over it, and Escape gives the value back.
- **`onSearch`**: Tab waits for no answer. The next field takes the letters, and
  the answer settles the box when it comes; an answer to an earlier text is
  never taken for the last one's. Give `isLoading` with it.
- **`onCreate(text)`** adds a last row, "Yeni ekle: …", unless the record is
  there.
- **`text` + `onTextChange(text, event)`** make the text itself the value (a job
  described by hand, with suggestions): nothing is marked wrong, no row is taken
  unasked, Enter is the form's until the arrows reach a row, and `onChange` tells
  only that a row was taken.
- `labels.matchCount`, `labels.unmatched` and `labels.create` (a prop, or
  `UiProvider`'s `combobox`) replace the three sentences above.

```tsx
<Combobox
  {...field}
  label="Müşteri"
  options={found}
  value={customerId}
  onChange={setCustomerId}
  onSearch={setQuery}
  isLoading={isSearching}
  onCreate={openNewCustomer}
  labels={{ placeholder: 'Müşteri seçin' }}
/>
```

In a test the value is the box's own: `toHaveValue('Ayşe Yılmaz')`, never its
text; type in `getByRole('combobox')`, pick with `getByRole('option')`.

### Dropdown or bottom sheet

`Select` and `Combobox` open a **dropdown anchored to the trigger** on every
screen except a narrow touch one, where they open a **bottom sheet** (with a
search box of its own; a free `text` keeps the dropdown). The rule
is one media query, exported as `SHEET_MEDIA_QUERY`:
`(max-width: 640px) and (pointer: coarse)`. A narrow desktop window, an
Electron window included, keeps the dropdown.

### Form fields

Every field component speaks `Field`'s contract, so a form library binds them
the same way: spread `FieldChildProps` (`id`, `aria-invalid`,
`aria-describedby`, `required`) on the control and the label, error and hint
are linked for a screen reader.

```tsx
<Field id="plan" label="Plan" hint="İstediğiniz zaman değiştirebilirsiniz" error={error}>
  {props => (
    <SegmentedControl {...props} label="Plan" options={PLANS} value={plan} onChange={setPlan} />
  )}
</Field>
```

- **`Field`** takes an `id` (the control's; the messages take `<id>-error` and
  `<id>-hint`) and a `ReactNode` label.
- **`Checkbox`, `Switch`, `Radio`** take `error`: the message under the label,
  `aria-invalid` and the link. A passed `aria-describedby` is **merged** with
  the error and the hint, each id once.
- **Composites** take the four props of `FieldChildProps`. Where they land:

| Component          | `id`                         | `aria-invalid` · `aria-describedby` | `required`                 |
| ------------------ | ---------------------------- | ----------------------------------- | -------------------------- |
| `QuantityStepper`  | the number box               | the number box                      | `aria-required`            |
| `SegmentedControl` | the `radiogroup`             | the `radiogroup`                    | `aria-required`            |
| `ChipGroup`        | the group                    | the group                           | single choice only         |
| `RangeSlider`      | the low thumb (`<id>-high`)  | both thumbs                         | — (always holds a value)   |
| `RatingInput`      | the `<fieldset>`             | the `<fieldset>`                    | native, on the five radios |
| `DateRange`        | the start field (`<id>-end`) | both fields                         | native, on both fields     |

- **`Select`** holds `null` (the placeholder shows) and, with **`Combobox`**,
  takes `onBlur` (focus left the whole control: moving into its own list is not
  a blur; a text that leaving settles is settled first) and a `ref` to the box.
- **Read-only**: `isReadOnly` on `Select`, `Combobox`, `QuantityStepper`,
  `SegmentedControl`, `ChipGroup`, `RangeSlider`, `RatingInput`, `DateRange`
  and `TagInput`. The value stays focusable and readable (`aria-readonly` where
  the role has it); nothing changes it.
- **`SegmentedControl` and `ChipGroup`** take a group-wide `isDisabled`.
- **`TagInput`** takes `value` like every other field (the deprecated `values`
  still works) and `duplicateLabel` for the "already added" announcement (or
  `labels.tagInput.duplicate`; without either it reads "`<value>` zaten ekli").
- **`Button align="start"`** (4.34), with `isFullWidth`: a row of a list. The label starts at the start edge and wraps,
  `endIcon` (a count, an arrow) stays whole at the end edge.
- **`Button`** has no default `type`: inside a `<form>` a button without one
  submits, as in HTML. Write `type="button"` for every other button in a form.

### Notices, shortcuts and focus

**Where the notices stand.** `ToastPortal` (and `ToastHub`) draw the notices in
the window's bottom corner at the end of the line, at **every** width, on the
page and over an open dialog. An `inset` of CSS lengths lifts them over a bar of
the application:

```tsx
<ToastPortal inset={{ bottom: 'var(--app-status-bar-height)' }} />
```

The stack never goes to a side, to the middle or to the top. When a button, a
link or a field is under it, or the title bar or the footer of a dialog, it goes
up the same edge over it, at most to the middle of the window.

**What stays and what goes.** A `toast.success` without an `action` takes the
place of the one before it, and any notice the place of one with the same `key`
("Geri alındı." of the "Silindi." it answers); where it lies over a control or a row all the same,
it stays 2.5 seconds instead of 4. A notice with an `action` ("Geri al") is
never dropped for another one: three are drawn, an older one comes back when
there is room. Errors keep their time, and a pointer over a notice stops it. In a list
whose buttons fill the window's end from top to bottom there is no clear place:
a notice with "Geri al" lies over one or two rows for its 15 seconds, until it is
closed or the list is scrolled.

**Which surfaces own the keyboard.** `hasOpenSurface()` is true while a
surface that takes the keyboard is open: a modal dialog (`Modal`, `Drawer`,
`BottomSheet`, `ConfirmDialog`, `PromptDialog`), the `CommandPalette`, an open
`Popover`. A visible toast and an open tooltip do **not** count: they still
close on `Escape` (newest first), but ⌘K and the application's shortcuts keep
working while they are on screen.

```ts
// An application shortcut (⌘S, ⌘N, F2…)
if (hasOpenSurface()) return;
// A page-level Escape listener: a toast or a tooltip takes that key first
if (event.defaultPrevented || hasOpenSurface({ includeTransient: true })) return;
```

**Opening focus.** `Modal`, `Drawer` and `Popover` focus, in this order, the
element of `initialFocus` (a ref inside the surface), the element marked
`data-ui-autofocus`, or the first focusable element (the close button skipped).
React's `autoFocus` does not work inside them: it runs before the dialog is
shown, and the browser ignores focus on a hidden element. In a `Modal` or a
`Drawer` a first text field keeps the focus on a desktop; only on a touch
screen does the dialog take it instead (no on-screen keyboard nobody asked
for; `BottomSheet` always does). Closing gives the focus back
to the element that opened the surface. A `Popover` gives its first focus once
it is placed (it is hidden until then), and Tab at either edge leaves it for a
real stop: past the last element to the one after the trigger, before the
first back to the trigger; it closes in both cases.

**Field heights.** `Combobox` takes `size="sm"`: at each size `Combobox`,
`Select` and `Input` are one height (40px and 32px). The placeholder of an
`isTechnical` input is drawn in the body font: it is an instruction, not code,
and in monospace it would be cut short in a narrow scan field.

### Number fields: scaled integers

`ScaledInput`, `MoneyInput`, `QuantityInput`, `RateInput` and `PercentInput`
take and give a **scaled integer**, never a float: the integer types of the
data contract. `123450` with two decimal places is "1.234,50".

| Field           | Value                    | Scale                        | At rest             |
| --------------- | ------------------------ | ---------------------------- | ------------------- |
| `MoneyInput`    | `Kurus` (the minor unit) | `minorDigits` (TRY 2, JPY 0) | "1.234,50 TL"       |
| `QuantityInput` | `Qty4`                   | 4; `unitDigits` may be typed | "2,5 kg"            |
| `RateInput`     | `Rate6`                  | 6                            | "34,1235"           |
| `PercentInput`  | `Pct2`                   | 2                            | "%12,5"             |
| `ScaledInput`   | any (`Price4`, `Ppm`)    | `scaleDigits`                | `minFractionDigits` |

```tsx
<Field label="Tutar" error={errors.amount}>
  {props => (
    <MoneyInput {...props} value={amount} onChange={setAmount} minorDigits={2} currency="TL" />
  )}
</Field>
<QuantityInput aria-label="Miktar" value={qty} onChange={setQty} unitDigits={3} unit="kg" />
<PercentInput aria-label="KDV" value={vat} onChange={setVat} />
```

- **`onChange` on every keystroke that changes the meaning**: the integer, or
  `null` while the field is empty or holds a number still being typed ("-",
  "1.250.0"). Left with such a text, the field keeps it and marks itself
  `aria-invalid`.
- **The grammar is the data contract's**: the comma is the
  decimal point; with a comma, dots only group by three; without one, "1.250"
  is a thousand two hundred and fifty, "0.250" and "12.5" are decimals (the dot
  key of a number pad). Spaces and signs around the number are dropped, so a
  pasted "1.234,56 TL" reads; a letter inside it does not.
- **A digit or a sign is never left out.** One decimal too many
  (`unitDigits={0}` takes none), a minus when `min` is 0 or more (the default),
  a value past `max` or past the safe integers: the text stays as typed, the
  field gives `null` and is `aria-invalid` when left. Nothing is rounded; zeros past
  the decimals say nothing ("1.500,00" in whole units is 1500). Only a
  letter is refused, the text staying as it was.
- **`FormDialog` does not save over such a text**: the field takes the focus and
  the form says `labels.dataTable.unreadable`. A form of your own asks
  `focusFirstUnreadable(root)` before it saves.
- **At rest grouped, while focused plain and selected** ("1234,50"), so typing
  replaces it. A value under a positive `min` is no value either: it stays as typed.
- `Field`'s contract (`id`, `aria-invalid`, `aria-describedby`, `required`),
  `ref`, `size`, `prefix`/`suffix`, `disabled` and `readOnly` pass to the
  input. Right-aligned, tabular figures.
- The scale is never guessed: `minorDigits` comes from the caller's currency table,
  `unitDigits` from the unit. Display elsewhere goes through the formatters
  (`formatMoney`, `formatNumber`, `formatPercent`; `@handijitcom/ui/format` on
  the server); `Price` stays a display of an already formatted text.
- **`Price` writes the lira sign first**, as `@handijitcom/tr` `formatLira`
  does: `<Price value="2.649,57" currency="₺" />` reads "₺2.649,57", a negative
  "−₺0,05" (the typographic minus), no space. Any other symbol or code stays
  after the amount ("2.649,57 TL" style). `currencyPosition="prefix" | "suffix"`
  overrides the default either way.
- **`Price`'s discount badge is green**: `discountTone` (a `BadgeTone`, default
  `success`), as in `@handijitcom/ui-native`; red is for a problem only (TASARIM §7).
  `DealerPrice`'s discount badges are green too.

### Parts portal components

Dense data and ordering screens: every one is its own subpath
(`@handijitcom/ui/gallery`, `/tree-select`, `/notification-center`,
`/bulk-paste-input`, `/data-table-column-menu`) and works the same in Next and
Electron.

**`DataTable` data mode.** Pass `rows` and a `render` per column instead of
children; then, all opt-in:

```tsx
<DataTable
  label="Parçalar"
  columns={[
    { key: 'code', label: 'Kod', isAlwaysVisible: true, render: part => part.code },
    { key: 'name', label: 'Ad', render: part => part.name },
  ]}
  rows={parts}
  getRowKey={part => part.code}
  columnState={columns} // { order: string[]; hidden: string[] }, or uncontrolled
  onColumnStateChange={setColumns} // persist it per user
  columnMenu={<DataTableColumnMenu />} // visibility checkboxes + move up / down
  density="compact" // or 'comfortable' (default)
  onRowActivate={openPart} // ↑ ↓ Home End move, Enter (or a click) activates; a promise keeps the row busy
  isVirtualized // only the rows in view; fixed `rowHeight` (36 / 48 px)
  hasViewportCap
/>
```

A virtualized table scrolls in its own box (`hasViewportCap`, or
`--ui-data-table-max-height`, 480px by default) with a sticky header; its rows
are `rowHeight` tall and its cells do not wrap. Children mode is unchanged and
ignores these props.

**A table wider than its box** scrolls sideways; no column is hidden. In data mode its first column stays in place, with
the selection box before it, and an arrow on the heading row shows that there is more. Nothing is asked of the columns:
order them by importance. `isSticky: false` on the first column lets it scroll, `isSticky` on another one takes its
place. The columns of buttons that end a row (`srLabel` alone) stay at the end edge (4.34, `isSticky: false` turns it
off), before the first column where both would take more than half of the box. A program whose lists keep each row to one line says so once, and a column of long text asks for its lines:

```tsx
<UiProvider labels={LABELS} hasOneLineCells>
  …
</UiProvider>;

const columns: DataTableColumn<Job>[] = [
  { key: 'customer', label: 'Müşteri', render: job => job.customer },
  {
    key: 'left',
    label: 'Kalan borç',
    isMoney: true,
    render: job => <MoneyText kurus={job.left} isOwed />,
  },
  { key: 'note', label: 'Açıklama', isWrapped: true, render: job => job.note },
];
```

**`DataTableColumnMenu`** (`@handijitcom/ui/data-table-column-menu`) is the
column menu, a component of its own so that a table without one does not bundle
`Popover`, `Checkbox` and `IconButton`. Pass it as `columnMenu`; it is drawn in a toolbar above the
table and edits that table's `columnState`, controlled or not. Its texts come
from `UiLabels.dataTable` (`columns`, `moveUp`, `moveDown`) or its `labels`
prop. Outside a data-mode `DataTable` it draws nothing.

```tsx
import DataTable from '@handijitcom/ui/data-table';
import DataTableColumnMenu from '@handijitcom/ui/data-table-column-menu';

<DataTable
  columns={columns}
  rows={parts}
  columnMenu={<DataTableColumnMenu labels={{ columns: 'Görünüm' }} />}
/>;
```

**Editable cells and new rows** (`@handijitcom/ui/table-cells`, 4.24) — what a person enters by hand is
edited in its own cell; there is no "Düzenle" window for it. Give the column an `edit`: `textCell`,
`numberCell`, `moneyCell`, `dateCell`, `selectCell`, `searchCell` or `checkCell`. A table without them
does not bundle them.

```tsx
import { moneyCell, searchCell, useDraftRows } from '@handijitcom/ui/table-cells';

const columns: DataTableColumn<Line>[] = [
  {
    key: 'part',
    label: 'Parça',
    render: line => line.partName,
    edit: searchCell({
      value: line => line.partId,
      valueLabel: line => line.partName, // `options` need not hold the row's own value
      options: found,
      onSearch: find, // with `isLoading`, on until the answer is in `options`
      isLoading,
      labels: { placeholder: 'Parça seçin' },
      freeLabel: 'Yazdığınız gibi eklenir', // optional; `option` is then `null`
      isClearable: false, // `true`: a cross saves `null`
      onSave: (line, id, option) => savePart(line, id, option),
      set: (line, id, option) => ({ ...line, partId: id, partName: option?.label ?? '' }),
    }),
  },
  {
    key: 'price',
    label: 'Birim fiyat',
    isMoney: true,
    render: line => formatMoney(line.price),
    edit: moneyCell({
      minorDigits: 2,
      currency: 'TL',
      value: line => line.price,
      canEdit: line => !line.isInvoiced, // a closed cell is only read
      onSave: async (line, price) => save(line.id, { price }), // a sentence = why not
      set: (line, price) => ({ ...line, price }), // needed in a new row only
    }),
  },
  { key: 'total', label: 'Tutar', isMoney: true, readOnly: 'computed', render: total },
  { key: 'actions', srLabel: 'İşlemler', render: remove },
];

const drafts = useDraftRows<Line>({
  blank: () => ({ ...EMPTY_LINE }),
  missing: line => (line.partName ? null : 'Parçayı seçin.'),
  onSave: line => addLine(line), // resolve once `rows` holds it
});

<Button onClick={drafts.add}>Parça ekle</Button>
<DataTable columns={columns} rows={lines} draftRows={drafts} getRowKey={line => line.id} />
```

| In a cell      |                                                                                   |
| -------------- | --------------------------------------------------------------------------------- |
| Press          | the field opens over the cell with its value selected; a list opens by itself     |
| Enter, leaving | saves; an unchanged value is not saved                                            |
| Escape         | drops what was typed; the dialog around the table stays open                      |
| Tab, Shift+Tab | saves and opens the next, the previous editable cell                              |
| A choice       | saves; after `searchCell` the next cell opens, in a new row its next empty figure |

- No row grows and no column widens while a cell is open. The value shows at once while it is saved;
  a refused one stays in the open field with the sentence beside it. A save that throws gives
  `UiLabels.dataTable.saveFailed`.
- `onSave` writes its own cell's value only: another cell of the row may be on its way.
- `render` of an editable column draws text, not a link or a button. The record's name or plate is a
  link in a column of its own; a press on a cell that is not edited opens the row (`onRowActivate`).
- A column that is not edited says why: `readOnly` is `computed`, `final` (an issued invoice, a
  printed document, a till movement), `log` or `page` (the record's name, a list of rows). The heading carries it as `data-ui-edit`; a column of
  numbers that says neither is marked `missing`.
- A cell whose row holds a value (`value`) that `render` does not name carries `data-ui-cell-unsaid`: it reads as empty
  though it is not. `@handijitcom/qa` finds it on every screen.
- **Nothing may be written now** (a license that ran out): `<UiProvider readOnlyReason="…">` (4.33) closes the editable
  cells of every table at once. They read as plain cells with the sentence as their `title`, a press opens the row, a
  `checkCell` is a closed box, `drafts.add` opens no row and one already typed into stays to be read. An editor written by
  hand is covered too (`DataTableCellEdit.drawReadOnly` where `render` does not say the value). A table that writes nothing
  itself keeps its cells with `isAlwaysEditable`, on `DataTable` and, for new rows, on `useDraftRows`.
- **New rows**: each press of the caller's button adds an empty row and opens its first cell. A row is
  saved once, by itself, when it is left complete; one nobody typed into is never saved. The button
  stands ABOVE the table: under it, it would move down with every row and hide behind an open list.
  The button that takes a new row away is drawn in the column of buttons (`srLabel` only).
  `drafts.hasUnsaved` says whether leaving the page loses something. `useDraftRows` reads its texts
  from the provider, so call it under `UiProvider`.

**`Gallery`** — main image, thumbnails, a hover zoom under a mouse, a
full-screen view (← → Home End, Escape, swipe, click to zoom).
`renderImage` is the platform adapter; pass its `className` through:

```tsx
<Gallery
  label="Ürün görselleri"
  images={[{ src, alt: 'Fren balatası, ön', thumbnailSrc, width: 800, height: 800 }]}
  renderImage={({ src, alt, className, variant, width, height }) => (
    <Image
      src={src}
      alt={alt}
      className={className}
      width={width}
      height={height}
      sizes={variant === 'thumbnail' ? '64px' : '(max-width: 768px) 100vw, 50vw'}
    />
  )}
/>
```

`ratio` sets the main image's box, width to height: `1.6` or `'16 / 10'`
(the two forms `GalleryRatio` accepts). It is square (`1`) when omitted and the
image is drawn `contain` inside it; the placeholder of an empty gallery takes the
same box. `thumbnailRatio` sets the thumbnails' box: they keep their 64px height
and widen by it (`'16 / 10'` → 102.4px), drawn `cover`. It follows `ratio` when
omitted, so screenshots need one prop:

```tsx
<Gallery label="Ekran görüntüleri" images={screenshots} ratio="16 / 10" />
```

| Prop             | Type           | Default         | Description                                  |
| ---------------- | -------------- | --------------- | -------------------------------------------- |
| `ratio`          | `GalleryRatio` | `1`             | the main image's (and the placeholder's) box |
| `thumbnailRatio` | `GalleryRatio` | `ratio`, or `1` | the thumbnails' box; the height stays 64px   |

The props write `--ui-gallery-ratio` and `--ui-gallery-thumb-ratio` on the
gallery's root (an inline `style`, see the CSP note); an omitted prop writes
nothing, so a ratio set on those variables in a stylesheet keeps working.

**`TreeSelect`** — an inline ARIA tree: `isMultiple`, `value` / `onChange`,
`expanded` / `onExpandedChange` (optional), `hasSearch` (matches stay with
their ancestors, which open). Each node is selected on its own; what a
parent's selection means is the caller's.

`isDropdown` makes it a form field: the trigger of `Select` /
`Combobox` (same sizes and states; the selected node's path, "Fren › Balata",
or the chosen labels when multiple) opens the tree in a popover whose search
box takes the focus; ↓ moves into the tree, Enter chooses and closes (single),
Escape closes, the focus returns to the trigger. Trigger props: `placeholder`,
`size` (`sm` / `md`), `icon`, `isClearable` (`labels.clear`), `isDisabled`,
`id`, `required`, `aria-invalid`, `aria-describedby`, `onBlur` — it takes
`Field`'s props and the `--ui-picker-*` widths of a `FilterToolbar`.

```tsx
<Field label="Kategori" error={errors.category}>
  {field => (
    <TreeSelect
      {...field}
      isDropdown
      hasSearch
      isClearable
      label="Kategori"
      placeholder="Kategori yok"
      nodes={categoryNodes}
      value={categoryId}
      onChange={setCategoryId}
    />
  )}
</Field>
```

**`NotificationCenter`** — bell with an unread badge and a panel grouped by
day (today, yesterday, then the date in `labels.locale`). Presentational:
`items`, `onItemSelect`, `onMarkRead`, `onMarkAllRead`, optional `isOpen` /
`onOpenChange`, `formatDay` / `formatTime`, and `unreadCount` when
`items` holds only the latest page: the true count drives the badge, the
bell's label and "mark all read".

**`BulkPasteInput`** and **`parseBulkPaste(text, { defaultQuantity, isMergingDuplicates })`**
— rows `{ code, quantity, line }` and invalid lines `{ line, text, reason }`
from a spreadsheet copy (tabs), `;`, `,` or space separated lines, or one
code per line. Quantities follow the data contract's grammar ("1.250" is
1250, "2,00" is 2, "1,5" is refused). The parser is a plain function: on the
server import it from `@handijitcom/ui`, not from the client subpath.

### Application shell

`AppShell` (`@handijitcom/ui/app-shell`) is the frame of a signed-in panel or
desktop program: a 260px sidebar of 44px rows that collapses to a 64px icon
rail, a sticky 72px top bar and the content. Below the tablet width the sidebar becomes a
`Drawer` opened by a menu button. It is presentational and router-agnostic:
links go through `UiProvider`'s `linkComponent` (Next's `Link`, an Electron
router link), the current page comes from `currentPath`.

```tsx
<AppShell
  brand={<Logo />}
  navigation={
    <AppShellNav
      currentPath={pathname} // the longest matching href is the current page
      sections={[
        {
          id: 'main',
          items: [{ id: 'orders', label: 'Siparişler', href: '/orders', icon: <Cart />, badge: 3 }],
        },
        {
          id: 'stock',
          label: 'Stok',
          items: [
            {
              id: 'depot',
              label: 'Depo',
              icon: <Box />,
              items: [{ id: 'transfers', label: 'Transferler', href: '/stock/transfers' }],
            },
          ],
        },
      ]}
    />
  }
  title={<Breadcrumb items={crumbs} />}
  search={<Input type="search" aria-label="Ara" />}
  actions={
    <>
      <NotificationCenter items={notices} />
      <UserMenu name={user.name} meta={user.role} items={accountItems} />
    </>
  }
  isCollapsed={isCollapsed} // or uncontrolled with isDefaultCollapsed
  onCollapsedChange={setCollapsed} // persist it yourself
>
  {children}
</AppShell>
```

- **Accessibility.** A skip link (it focuses `<main>` without touching the
  address, so a hash router is safe), the `header`, `nav` and `main`
  landmarks, `aria-current="page"` on the current link, groups as
  `aria-expanded` buttons. On the icon rail the labels stay for screen
  readers; a group clicked there expands the sidebar. Counts are read through
  `labels.appShell.badge`.
- **Parts.** `AppShellNavItem` and `AppShellNavGroup` also compose by hand
  (`<AppShellNav><AppShellNavItem … isActive /></AppShellNav>`); outside the
  shell nothing is collapsed. A link in the drawer closes it, the brand link
  too.
- **Sidebar.** The column runs the page's full height; inside it the brand,
  the links and the toggle are a sticky, viewport-tall box (`100dvh`) whose
  links scroll on their own. A brand link of an icon and a name
  (`<TextLink href="/"><Icon />Name</TextLink>`) gets a gap between the two.
- **Lengths on `<html>`.** `--app-sidebar-width` (260px, 64px collapsed, 0
  below the tablet width; plain CSS) for the notices:
  `<ToastPortal inset={{ inlineStart: 'var(--app-sidebar-width)' }} />`; and
  `--ui-header-height`, the top bar's measured height, so sticky components
  stop below it.
- Labels: `appShell.skipToContent`, `navigation`, `openNavigation`,
  `collapse`, `expand`, `badge`, `userMenu`, `more` (provider or the
  `labels` prop).

#### Top layout

`layout="top"` draws the same shell as a portal: a thin dark utility strip, a
header row (brand, a search that takes the free width, actions), a horizontal
menu row, an optional full-width announcement row, then the full-width content.
`layout="side"` is the default.

```tsx
<AppShell
  layout="top"
  brand={<BrandLockup … />}
  search={<SearchField label="Search" … />}
  actions={<UserMenu … />}
  utilityBar={{ start: <span>Mon–Fri 09:00–18:00</span>, end: <TextLink href="/help">Help</TextLink> }}
  announcement={<Ticker label="Notice" items={notices} />}
  navigation={<AppShellNav sections={sections} currentPath={pathname} />}
  navItemLayout="stacked" // icon above the label (default) or "inline"
>
  {children}
</AppShell>
```

- **Same data.** `AppShellNav`'s `sections` draw as one row: each entry an
  item (icon above the label, or inline), an entry with `items` a button that
  opens its links in a dropdown (`Popover`: click, Enter, Space or ↓ open it and
  focus the first link; ↑/↓/Home/End move inside; Escape, a click outside, Tab
  past the end or a followed link close it). ←/→/Home/End move along the row.
  Section titles are not drawn in the row. The current link has
  `aria-current="page"`; a group that holds it has `aria-current="true"` and
  the same underline. Hand-composed `AppShellNavItem` / `AppShellNavGroup`
  rows work in the row too (after the sections, never moved into "More").
- **Overflow.** Entries that do not fit move, from the end, into a "More"
  dropdown (`labels.appShell.more`), marked when it holds the current page.
  The widths are read from a hidden copy of the row and watched with a
  `ResizeObserver`; the arithmetic is `countFittingItems` (unit tested). Without
  a measurement (server render, first paint) every entry is drawn.
- **Narrow windows.** At the tablet width and below the menu row is hidden and
  the menu button opens the side layout's `Drawer` with the vertical
  navigation (section titles, collapsible groups).
- **Stickiness.** Above the tablet width the menu row sticks to the top; the
  utility strip and the header row scroll away. Below it the header row
  sticks (the strip scrolls out above it). `--ui-header-height` is the
  measured height of whichever band sticks, so sticky components
  (`DirectoryGroup`, a capped `DataTable`) stop under it; `--app-sidebar-width`
  is `0` at every width.
- **Utility strip.** Drawn with [`UtilityBar`](#utility-bar): a
  `data-theme="dark"` island, so links and buttons in it draw the dark theme's
  tokens in both themes. Drawn only when `start` or `end` is given; fill it with
  `UtilityBarItem`s. `title`, `sidebarFooter` and the collapse props do not
  apply.
- **Menu button.** Shown at the tablet width and below only, in both layouts.
- **Accessibility.** The skip link, `header`, `nav` and `main` landmarks as in
  the side layout. Print hides the strip, the header, the menu row and the
  announcement.

### Ticker, hero slider and export buttons

Three generic pieces a top-layout page composes; every text comes from
`UiProvider` labels (or the `labels` prop).

**`Ticker`** (`@handijitcom/ui/ticker`) — a strip of short notices that
scrolls without end, for an announcement row.

```tsx
<Ticker
  label="Notice" // a Badge at the start; it also names the region
  tone="danger" // a Badge tone: neutral · info · warning · success · danger
  speed={60} // pixels a second
  interval={5000} // reduced motion: ms per notice
  items={[
    { id: 'hours', label: 'Opening hours change next week', href: '/news/hours' },
    { id: 'help', label: 'New help pages are online' },
  ]}
/>
```

- Pauses under the pointer, while a notice has the focus, and with its
  pause/play button (WCAG 2.2.2). The duration is the list's measured width
  over `speed`, so a long and a short text move at the same pace; it does not
  move before it is measured.
- `prefers-reduced-motion`: no scrolling; one notice at a time, the next after
  `interval`, still pausable; Tab reaches every notice and shows it.
- The notices are one list for a screen reader (the moving copy is
  `aria-hidden` with its links out of the tab order); nothing is announced as
  they pass. No items: nothing is drawn. Labels: `ticker.label` (the region's
  name without a badge), `pause`, `play`.

**`HeroSlider`** (`@handijitcom/ui/hero-slider`) — wide slides at the top of a
page.

```tsx
<HeroSlider
  label="Highlights"
  aspectRatio={{ base: '4 / 3', md: '21 / 9' }} // per breakpoint, filled upward
  interval={6000}
  slides={[
    {
      id: 'new',
      image: {
        src: '/hero/new-wide.jpg',
        narrowSrc: '/hero/new-narrow.jpg',
        alt: '',
        width: 1600,
        height: 600,
      },
      href: '/new',
      content: <Heading level={2}>New this season</Heading>, // overlay; its links stay clickable
    },
  ]}
/>
```

- Each slide is a `<picture>`: `narrowSrc` up to 640px, `src` above, `alt` on
  the `<img>`. The first image loads eagerly, the others lazily.
- `content` takes the theme's text colour and the picture does not change with
  the theme: give the text the colour its picture needs.
- Arrows, dots, ←/→ (turned round in a right-to-left page) and a swipe. A
  swipe never follows the slide's link.
- Autoplay (`isAutoplay`, on by default) with a pause button; it also holds
  still under the pointer, while a slide has the focus, off screen
  (`IntersectionObserver`), in a hidden tab and with `prefers-reduced-motion`
  (no autoplay, no pause button). A slide chosen by hand gets its whole
  interval. The rule is `shouldAutoplay` (unit tested).
- APG carousel pattern: a region with `aria-roledescription`, each slide a
  named group, only the current slide reachable (the others `inert`), and the
  change announced (`aria-live="polite"`) only while it does not play.
- Not built on `Carousel`: that is a rail of several cards whose state is read
  from its scroll position; a hero shows one slide whose index a timer drives,
  with the controls over the picture. Labels: `heroSlider.label`,
  `roleDescription`, `slideRoleDescription`, `slide`, `previous`, `next`,
  `pause`, `play`.

**`ExportActions`** (`@handijitcom/ui/export-actions`) — a table's Copy,
Excel, PDF and Print buttons. UI only: it makes no file.

```tsx
<ExportActions
  onCopy={copyRows}
  onExcel={() => api.downloadSheet(filters)} // a promise keeps this button busy
  onPrint={() => window.print()}
  size="sm" // or "md"; isIconOnly for icons with accessible names
/>
```

- Only the callbacks given draw a button, always in the order Copy, Excel,
  PDF, Print, in a named `group`. A callback that returns a promise keeps its
  own button busy (spinner, `aria-busy`, disabled) until it settles; the others
  stay usable. A rejected promise only ends the wait — report the error from
  the callback. `isDisabled` disables them all. Labels: `exportActions.label`,
  `copy`, `excel`, `pdf`, `print`.

### Utility bar

**`UtilityBar`** (`@handijitcom/ui/utility-bar`) — the thin strip above a
header: contact lines, short links, a language or theme switch. `AppShell
layout="top"` draws its `utilityBar` with it; a page without the shell (a
public site's header) uses it on its own instead of re-creating its colours.

```tsx
import UtilityBar, { UtilityBarItem } from '@handijitcom/ui/utility-bar';

<UtilityBar
  isContained // line up with a PageContainer; containerSize="wide" to match one
  start={
    <>
      <UtilityBarItem icon={<Telephone />}>+00 000 000 00 00</UtilityBarItem>
      <UtilityBarItem icon={<Clock />} hideBelow="mobile">
        Mon–Fri 09:00–18:00
      </UtilityBarItem>
    </>
  }
  end={<UtilityBarItem href="/help">Help</UtilityBarItem>}
/>;
```

| Prop            | Default   | What it does                                                                                 |
| --------------- | --------- | -------------------------------------------------------------------------------------------- |
| `start`, `end`  | —         | The two slots, at the row's ends. Without either the strip draws nothing.                    |
| `tone`          | `dark`    | `dark`: a `data-theme="dark"` island in both themes. `page`: the page's theme, a quiet well. |
| `isContained`   | `false`   | The content sits in a centred column with `PageContainer`'s width and side padding.          |
| `containerSize` | `default` | The column's width when contained: `PageContainer`'s `narrow` · `default` · `wide` · `full`. |
| `isWrapping`    | `false`   | Slots and items take more lines on a narrow screen instead of one row.                       |

- **`UtilityBarItem`** — an optional decorative `icon` and a short text; with
  `href` it is a link through `UiProvider`'s link component (`linkProps` for
  the router). `hideBelow="tablet"` (1024px) or `"mobile"` (640px) drops it at
  that width and below.
- **Narrow screens.** One row by default: hide what is secondary with
  `hideBelow`, or let it wrap with `isWrapping`. Items never break inside;
  a long text is cut with an ellipsis.
- Server-safe (no `'use client'`), takes a `ref` on its root. A dark strip
  keeps its colours from the dark theme's tokens, so it needs no app CSS.
- An app that imports per-component CSS adds
  `components/UtilityBar/style.css` (also for `AppShell`'s strip).

### Guided tour

**`Tour`** (`@handijitcom/ui/tour`) — an onboarding walkthrough: the page is
dimmed, a spotlight is cut around one element at a time and a card beside it
explains it (title, text, "2 / 7", back, next — finish on the last step — and
skip). Controlled and free of any router: the app decides when it opens and
remembers that it was seen.

```tsx
import Tour, { type TourStep } from '@handijitcom/ui/tour';

const steps: TourStep[] = [
  {
    id: 'search',
    target: '[data-tour="search"]',
    title: 'Search',
    content: 'Find by name or code.',
  },
  {
    id: 'menu',
    target: () => menuRef.current,
    title: 'Menu',
    content: 'Every page.',
    placement: 'left',
  },
  { id: 'done', target: null, title: 'Ready', content: 'Replay it from the account menu.' },
];

<Tour steps={steps} isOpen={isOpen} onClose={reason => setIsOpen(false)} />;
```

| Prop                        | Default | What it does                                                                               |
| --------------------------- | ------- | ------------------------------------------------------------------------------------------ |
| `steps`                     | —       | The stops, in order (fields below).                                                        |
| `isOpen`                    | —       | The tour is on screen.                                                                     |
| `stepIndex`, `onStepChange` | —       | Controlled step. Without `stepIndex` the tour keeps its own, from `defaultStepIndex`.      |
| `defaultStepIndex`          | `0`     | Where an uncontrolled tour starts each time it opens.                                      |
| `onClose(reason, index)`    | —       | `finish` (last step's button), `skip` (the skip button) or `escape`. The caller closes it. |
| `labels`                    | —       | `next`, `back`, `finish`, `skip`, `progress(current, total)`; else `UiProvider`'s `tour`.  |

| Step field            | Default  | What it does                                                                                  |
| --------------------- | -------- | --------------------------------------------------------------------------------------------- |
| `id`                  | —        | Stable key; the card is drawn anew per step, so a screen reader reads it.                     |
| `target`              | —        | A CSS selector, a function returning the element, or `null` for a centred card.               |
| `title`, `content`    | —        | The card's heading (it names the dialog) and its text.                                        |
| `placement`           | `bottom` | The preferred side; the card turns to the opposite or another side when it does not fit.      |
| `spotlightPadding`    | `8`      | Room between the target and the hole's edge, px.                                              |
| `isTargetInteractive` | `false`  | The target stays clickable through the hole; elsewhere the page is blocked.                   |
| `actionLabel`         | —        | This step's forward button text.                                                              |
| `onEnter`             | —        | Brings the step's screen up (a route); its target is then waited for (`TOUR_TARGET_WAIT_MS`). |
| `animation`           | —        | A short loop beside the text (`TourMotion`): what the user does here.                         |

- **A missing target is skipped.** A step whose element is not in the page or
  is hidden (`checkVisibility`) is passed over in the direction of travel and
  left out of the count; `onStepChange` hears of the move. With no step on
  screen the tour draws nothing. If the element leaves the page while its step
  is open, the step is resolved again.
- **Into view.** The target is scrolled into the part of the screen below a
  sticky header (`--ui-header-height`, written by `AppShell`), and from under
  a sticky bar that lies over it, unless it sits in a fixed or sticky layer; the spotlight and the card follow scrolling,
  resizing and the target's own size. Smooth scrolling and the fade turn off
  with `prefers-reduced-motion`.
- **Phone width** (≤ `MOBILE_BREAKPOINT`): the card docks at the bottom edge,
  at the top when the target is in the lower half of the screen.
- **Keyboard and focus.** Focus moves to the card's forward button on every
  step and returns where it was when the tour closes; `Tab` stays in the card,
  `←`/`→` step (mirrored in a right-to-left page), `Escape` closes with
  `escape` and takes part in the overlay stack (`hasOpenSurface()` is `true`
  while it is open). The card is a `role="dialog"` named by its title and
  described by its text; `aria-modal` unless the target is interactive.
- The layer sits at the modal level above sticky headers; a menu the target
  opens is portalled above it. Hidden in print. An app that imports
  per-component CSS adds `components/Tour/style.css`.

### Logo plate

**`LogoPlate`** (`@handijitcom/ui/logo-plate`) — a third-party image (a
logo, a partner's mark) on a plate that stays light in both themes, so a dark
mark keeps reading on a dark page. The plate is a `data-theme="light"` island:
its white ground and hairline come from the light theme's tokens whatever the
page's theme. The image is drawn whole and never filtered or recoloured.

```tsx
import LogoPlate from '@handijitcom/ui/logo-plate';

<LogoPlate src="/logos/partner.svg" alt="Partner" title="Partner" size="md" />;
```

| Prop                  | Default         | What it does                                                                   |
| --------------------- | --------------- | ------------------------------------------------------------------------------ |
| `src`, `alt`          | — (required)    | The image and its text. `alt=""` only when a visible text next to it names it. |
| `size`                | `sm`            | Image height `sm` 20px (a table row) · `md` 28px (a card) · `lg` 40px.         |
| `align`               | `start`         | `center` centres the plate in its block (`margin-inline: auto`).               |
| `title`               | —               | The native tooltip on hover.                                                   |
| `loading`, `decoding` | `lazy`, `async` | Passed to the `<img>`.                                                         |

- The image keeps its proportions up to a maximum width (96 · 128 · 176px)
  with `object-fit: contain`; the plate wraps it with a small inline padding.
- The image's box is two custom properties of the plate, `--ui-logo-plate-height`
  (the image's height) and `--ui-logo-plate-max-width`. An app sets them through
  `className` to draw a logo at a size it computes: logos of different
  proportions in a row or a grid, each covering the same area in plates of one
  fixed size.
- No image, no plate: what stands without `src` (a name, a dash) is the app's.
- Server-safe (no `'use client'`). An app that imports per-component CSS adds
  `components/LogoPlate/style.css`.

### Application parts of the design standard

The parts every Han Dijit program and panel builds its screens from (the design standard,
TASARIM §3–§9; the page templates around them are `@handijitcom/app-kit`'s).

| Part                                             | What it is                                                                  | Rule it carries                                                                                                                                                                                                                                                                                                                                                                   |
| ------------------------------------------------ | --------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `FormGrid` + `FormGridItem span={3\|4\|6\|12}`   | the form grid: 12 columns, 16px gaps, label above and error below (`Field`) | reads its own width (container query): under 520px every field is a row, under 1100px a field takes at least half, wider the spans hold. No width limit (`PanelForm` keeps its 68ch column; a new form is a `FormGrid`)                                                                                                                                                           |
| `FormDialog`                                     | a form in a dialog                                                          | width from the fields it holds (cells with a control: ≤ 4 → 480px, else 640px; `size="document"` → 1040px for a table of lines; > 7 warns in development), sticky title and footer, `[Vazgeç] [primary]`, Escape closes, a backdrop click does not, unsaved changes ask first (`isDirty`, `labels.formDialog`; with `discardSave` the main button of the question saves the form) |
| `ReadOnlyValue`                                  | label + value as plain text                                                 | never a box or a disabled field; empty reads "–"; not counted as a field                                                                                                                                                                                                                                                                                                          |
| `StatusBadge tone`                               | the state of a record                                                       | five roles: `info` · `warning` · `success` · `danger` · `neutral`; the name is always written                                                                                                                                                                                                                                                                                     |
| `StatusTabs`                                     | a list's counted status tabs                                                | every tab shows its count; arrows move and select; with `href` on every tab (server-safe) or `buildHref`, links in a `nav` with `aria-current`                                                                                                                                                                                                                                    |
| `RecordHeader`                                   | a record page's head                                                        | human identity, status, one line of facts, the stage bar (`stages`, `currentStageId`), actions; sticky                                                                                                                                                                                                                                                                            |
| `TourMotion`                                     | a tour step's loop (TASARIM §11)                                            | click, drag, type, print; silent, 2–6 s, still with reduced motion; `TourStep.animation` puts it beside the text, `TourStep.onEnter` brings a step's screen up                                                                                                                                                                                                                    |
| `RecordLink`                                     | a reference to another record (TASARIM §6)                                  | looks like a link, opens that record's page (`onOpen`); `ReadOnlyValue onOpen` draws its value as one                                                                                                                                                                                                                                                                             |
| `NextStepBar`                                    | the record's one next step                                                  | one primary whose label follows the state + the ⋯ menu (`labels.moreActions`), destructive items last; print (and `secondary`, two at most) visible beside the step                                                                                                                                                                                                               |
| `Button disabledReason`                          | a passive button that says why                                              | stays focusable (`aria-disabled`), the reason is its description and its hover/focus bubble; never clicks, never submits                                                                                                                                                                                                                                                          |
| `MenuItem.disabledReason`                        | a passive menu item that says why                                           | `Menu`, `ContextMenu`, `UserMenu` and `NextStepBar`: the reason stands under the label and is its description; the arrows reach the item, a click does nothing. A menu whose items are all passive opens too                                                                                                                                                                      |
| `EmptyState headingLevel`                        | an empty or failed state's title as a heading                               | `2`, `3` or `4` where the title names a section or the whole page (an error page); without it the title is plain text under the page's own heading. The look is the same                                                                                                                                                                                                          |
| `Modal size` `compact` · `standard` · `document` | 480 · 640 · 1040px                                                          | the design standard's dialog set beside the general `sm` · `md` · `lg` · `xl`. `isBackdropDismissable={false}` keeps a form open on a stray click                                                                                                                                                                                                                                 |

```tsx
<FormDialog
  isOpen={open}
  onClose={close}
  title="Müşteri ekle"
  submitLabel="Kaydet"
  onSubmit={save}
  isDirty={dirty}
>
  <FormGrid>
    <FormGridItem span={6}>
      <Field label="Ad soyad" isRequired>
        {p => <Input {...p} />}
      </Field>
    </FormGridItem>
    <FormGridItem span={4}>
      <Field label="Telefon">{p => <Input {...p} />}</Field>
    </FormGridItem>
    <FormGridItem span={12}>
      <Field label="Not">{p => <Textarea {...p} />}</Field>
    </FormGridItem>
  </FormGrid>
</FormDialog>
```

**Density.** `<html data-density="app">` (desktop programs and panels): body, table cells and field
text 14px (design's `tokens.css`), the medium primary button 44px, a `Table` row 52px. Controls
keep 40px. Without the attribute nothing changes.

**QA markers.** `data-qa-kind="money"` marks an amount (`MoneyText`, `Price`, an `isMoney` cell)
and `data-qa-native` a control that opens an operating-system dialog (the file picker, print), for
`@handijitcom/qa`.

**Formats** (one source for the screen, documents and exports):

| Function                               | In                                       | Out                                           |
| -------------------------------------- | ---------------------------------------- | --------------------------------------------- |
| `formatMoney(kurus, currency = 'TL')`  | integer kuruş (`number`/`bigint`)        | `1.234,56 TL`                                 |
| `formatNumber(value, maxDecimals = 2)` | number                                   | `1.234` · `12,5`                              |
| `formatPercent(value)`                 | number                                   | `%18`                                         |
| `formatDate(value)`                    | `YYYY-MM-DD`, ISO time, `Date`, epoch ms | `14.12.2026` (instants on their Istanbul day) |
| `formatDateTime(value)`                | ISO time, `Date`, epoch ms               | `14.12.2026 09:30`                            |
| `formatPhone(value)`                   | any Turkish writing                      | `0532 900 00 00`                              |
| `formatPlate(value)`                   | any writing                              | `34 ABC 123`                                  |
| `formatIban(value)`                    | IBAN                                     | `TR12 0006 4000 0011 2345 6789 01`            |

An empty value reads `EMPTY_VALUE` ("–"); a value that does not parse is shown as given.

**Status colours.** The five state roles (TASARIM §7) are the `info`, `success`, `warning` and
`danger` families (`-bg -fg -line -solid -on-solid`) and the `neutral-bg/-fg` role, contrast-gated in
both themes. In SCSS: `@include tint(info | success | warning | danger | status-neutral)`.

**`@handijitcom/ui/commerce`.** The storefront and parts-catalogue components, re-exported by the
package name (no second copy, no stylesheet of its own). They are also exported, deprecated, from the root;
a program or a panel does not import them.

### Signature pad

`SignaturePad` (`@handijitcom/ui/signature-pad`) takes a signature with a
mouse, a pen or a finger (Pointer Events on a `<canvas>`, no library) and
hands it on as a PNG at a set size: a delivery or a work order signed on a
tablet or a phone.

```tsx
const pad = useRef<SignaturePadHandle>(null);

<SignaturePad
  ref={pad}
  width={600}
  height={200}
  labels={{
    label: 'Signature',
    hint: 'Sign with a mouse, a pen or a finger.',
    clear: 'Clear',
    undo: 'Undo',
  }}
  onChange={setStrokes}
/>;

const png = await pad.current?.toBlob(); // Blob | null (empty pad)
const url = pad.current?.toDataURL({ background: '#fff' }); // string | null
```

- **Strokes in the exported pixels.** `value` / `defaultValue` / `onChange`
  carry `SignatureStroke[]` (points in `width` × `height` pixels), so the pad
  scales with its box (CSS, `aspect-ratio`) and the export does not depend on
  the screen. A tap is a dot.
- **Buttons:** undo takes the last stroke back, clear wipes the pad;
  both are native buttons (Tab, Enter, Space) and are off while the pad is
  empty. The ref has `toBlob`, `toDataURL`, `isEmpty`, `clear`, `undo`.
- **Ink:** the screen follows the theme (`text`, read through
  `useUiTokens`); the export draws `exportInk` (default the light theme's
  `text`) on a transparent ground, or on `background`.
- **States:** `isDisabled` keeps the buttons, switched off; `isReadOnly`
  shows the signature without buttons; nothing draws in either. `id`,
  `aria-invalid`, `aria-describedby` land on the group (`Field`'s contract).
- **Accessibility:** a `group` and an `img`, both named by `labels.label`; an empty
  pad is described by the hint. A signature cannot be drawn with keys: the
  buttons are the keyboard's part.
- **Texts:** `labels` is required (`label`, `hint`, `clear`, `undo`): the
  library writes no text of its own.

### Totals

`TotalsList` (`@handijitcom/ui/totals-list`) is the "label → amount" list of a
cart, an order or an invoice. `SummaryCard` is a link card and the chat
entry's `DescriptionList` puts each value right after its label, so neither
lines amounts up. `TotalsList` is a native `<dl>`: labels at the start,
amounts at the end in tabular figures (the digits of every row sit under each
other), and an `isTotal` row emphasized below a divider. Its items have
`DescriptionList`'s shape (`term`, `description`), so a switch is the import
and one flag.

```tsx
<Panel title="Sipariş özeti" footer={<Button>Siparişi ver</Button>}>
  <TotalsList
    items={[
      { term: 'Liste toplamı', description: <Price value="12.480,00" size="sm" /> },
      { term: 'İskonto', description: <Price value="-1.248,00" size="sm" /> },
      {
        term: 'Kargo',
        description: (
          <Badge tone="info" variant="soft">
            Ücretsiz
          </Badge>
        ),
      },
      { term: 'KDV (%20)', description: <Price value="2.246,40" size="sm" /> },
      { term: 'Genel toplam', description: <Price value="13.478,40" size="lg" />, isTotal: true },
    ]}
  />
</Panel>
```

- **Amounts.** Any node: a `Price` (a negative value keeps its minus in front
  of the sign, "−₺1.248,00"), plain text, or an inline `Badge`. Amounts do not
  wrap; a long label wraps at the start.
- **Grand total.** `isTotal` sets the row in body size and semibold below a
  rule. Give its `Price` a larger `size` for more weight; usually one row has it.
- A row never breaks across two printed pages.

### Interface typography and discipline

The rules an interface built from these components keeps:

- **Layers you can see.** In light the page is white like its cards and a card separates by its 1px
  border; in dark the page sits a gated step under the surface, plus the border. Inside a
  card a note is `<Alert variant="inline">` — the tint without its frame, no border inside a border.
  Shadows are for layers only: `shadow-2` menus and popovers, `shadow-3` dialogs; a card has none at
  rest.
- **One type scale.** `Heading` and `Text`; a page writes no raw `<h1>`–`<h6>` or sized `<p>`.
- **Labels as written.** Overlines, table heads and group titles are 13px semibold in `text-2`,
  never forced capitals (`--ui-overline-transform` turns capitals back on for a brand that wants
  them). Mono is for part numbers, stock codes and order numbers only (`<Text variant="code">`).
- **One active-navigation mark.** A 2px straight `primary` line: under a tab or a category, at the
  start of a side-navigation item (`nav-indicator` in the SCSS API).
- **Counts look the same everywhere.** Secondary tabular figures at the end of the row, no pill:
  facet options, facet headers, mega-menu links (`count-text`). A tab's count is a 20px chip on the
  label's scale.
- **Text never overflows.** Titles clamp at two lines, cells and labels at one, with an ellipsis and
  the full text in `title` (`maxLines` on `Heading` / `Text`; `line-clamp` and `text-truncate` in
  SCSS).
- **Figures line up.** Tabular digits on every number; `Price` writes a negative amount with the true
  minus, "−₺1.229,00"; `size="inherit"` makes a price take its slot's size.

```tsx
<Heading level={1} size="lg" maxLines={2}>Ön far (sol) – Stralis / S-Way / Trakker</Heading>
<Heading level={2}>Teknik özellikler</Heading>          {/* 22px */}
<Heading level={3} size="xs">Teslimat adresi</Heading>  {/* 15px, a block in a card */}

<Text variant="label">Satış birimi</Text>               {/* 13px medium, text-2 */}
<Text>Adet</Text>                                        {/* 15px body */}
<Text variant="code">428959612</Text>                   {/* mono: codes only */}
<Text variant="small" maxLines={1}>Karadeniz Oto Yedek Parça Ltd. Şti.</Text>
```

| `Heading` `size` |  px | role      | default for                                |
| ---------------- | --: | --------- | ------------------------------------------ |
| `xl`             |  32 | `title-1` | `level={1}` — the page title               |
| `lg`             |  28 | `title-2` | — a product title (`level={1} size="lg"`)  |
| `md`             |  22 | `title-3` | `level={2}` — a section                    |
| `sm`             |  18 | `title-4` | `level={3}`                                |
| `xs`             |  15 | `title-5` | `level={4}`–`6` — a block inside a surface |

`Text` `variant`: `body` 15 · `small` 13 · `caption` 12 · `label` 13 medium `text-2` · `numeric`
15 tabular, one line · `code` 13 mono. `weight`: `regular` · `medium` · `semibold`. `tone`:
`default` · `secondary` · `tertiary` · `success` (green) · `danger` · `inherit`. `as` picks the
element (`p` for `body` / `small`, `span` otherwise; `label` with `htmlFor`, `time` with `dateTime`).

**KPIs: `StatCard`.** The one key-figure pattern: the label with its icon at the end, a one-line
22px value in tabular figures (18px `size="sm"`), then the change and its context. The label and
the context wrap, never cut. In a grid the card spans three of the grid's rows (`subgrid`), so every
value of a row sits on one baseline whatever the label or context length. `Stat`'s `card` variant
draws a `StatCard`; `plain` and `inline` keep their layouts.

```tsx
<StatCard
  label="Bugünkü sipariş tutarı"
  value={<Price value="212.058,87" size="inherit" />}
  delta="%12"
  trend="up"
  description="düne göre"
  icon={<Cash />}
/>
<StatCard label="Vadesi geçen bayi" value="2" tone="danger" />
```

**Tabs.** `variant="card"` puts the strip and the panel on one surface (a product page's details);
`size="lg"` is 15px tabs. `isEveryPanelRendered` keeps every panel in the HTML (hidden but one) for
search engines and in-page find; `isHashSynced` keeps the selected tab in `#<id>`.

```tsx
<Tabs
  variant="card"
  size="lg"
  isEveryPanelRendered
  isHashSynced
  items={[
    {
      id: 'ozellikler',
      label: 'Teknik özellikler',
      content: <SpecTable caption="Teknik özellikler" items={specs} />,
    },
    {
      id: 'numaralar',
      label: 'Parça numaraları',
      count: 4,
      content: <PartNumberList caption="Parça numaraları" items={numbers} />,
    },
  ]}
/>
```

**Mega menu.** The panel is as wide as its content and hangs under its category: one column per
group (up to three), a lone long group split into them, never an empty column; a link takes a
`count`; the `feature` sits on a sunken block beside the columns.

**Facets.** "Temizle" sits in the section's header row; radio and checkbox rows are the same row
with one flat hover; counts and the selection count are plain secondary figures.

**Summaries.** `TotalsList` for money totals; `DescriptionList` (`/chat`) takes
`valueAlign="end"` to set values against the end edge in tabular figures.

### Storefront search

`SearchField` is a header's search: a search field (icon, clear button, never a caret) in a GET
`<form role="search">` that works without JavaScript — Enter loads `action?name=query` — with
grouped suggestions in a raised panel (`shadow-2`) as wide as the field. It is a combobox: ↑/↓ move
through every group (`aria-activedescendant`), Enter opens the active suggestion or submits the
query, Escape closes the panel and then clears the field, a press outside or leaving it closes.
Group labels use the label text style; the matched part of each label is set in semibold
(`highlight`, the typed query by default; Turkish case rules). The component does not fetch: the
app answers `onQueryChange` (debounced by `debounceMs`) with `groups` and `isLoading`.

`variant="filled"` draws a borderless field on the well's grey (`bg-inset`) instead of the
bordered one (`outline`, the default). On focus it turns to the surface with the focus border and
halo, so the focus is as visible as on the bordered field; the magnifier and the placeholder name
it at rest.

```tsx
<SearchField
  label="Parça ara"
  action="/arama"
  placeholder="Parça no, ürün, kategori, araç tipi"
  defaultQuery={q}
  onQueryChange={setQuery}
  debounceMs={200}
  groups={[
    {
      id: 'numbers',
      label: 'Parça numaraları',
      items: [
        { id: '1', label: '428959612', description: 'Ön far (sol)', href: '/parca/on-far-sol' },
      ],
    },
    { id: 'products', label: 'Ürünler', items: products.map(toItem) },
  ]}
  isLoading={isLoading}
  emptyMessage="Sonuç yok"
  footer={<TextLink href={`/arama?q=${encodeURIComponent(query)}`}>Tüm sonuçları gör</TextLink>}
  hasShortcut
  size="lg"
/>
```

### B2B product parts

A parts catalogue's product in a grid, a list and a table, from the same parts — so a stock state, a
price and the add-to-cart row look the same everywhere. Texts come from `labels.product`.

| Part              | What it is                                                                                                                             |
| ----------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| `ProductCard`     | a grid card: 4:3 image (`contain`), brand + badges, name (2 lines), copyable part number, types, foot                                  |
| `ProductRow`      | the same product on one line outside a table (equivalents, a phone cart): 40px image … add to cart; `note` a muted line under the name |
| `productColumns`  | the same columns for `DataTable`; with `signIn` stock and price merge into one visitor column                                          |
| `StockStatus`     | `available` (green, filled dot) · `limited` (amber, ring) · `unavailable` (red, filled dot) + words; warehouse tooltip                 |
| `VehicleTypeList` | compatible types on one line: the first `max` (2), then "+N", the whole list in the tooltip                                            |
| `AddToCart`       | the quantity box and the button on one row; `onAdd(quantity)`; `size="sm"` in a row                                                    |
| `SpecTable`       | key → value specifications in two aligned columns, hairlines, no zebra                                                                 |
| `PartNumberList`  | kind · brand · number (mono, copy button) in a table                                                                                   |
| `StatusCell`      | the status rule: one primary badge per cell, any second state an icon with its words in a tooltip                                      |

Every card of a grid row is as tall as the row and its foot (stock, price, add to cart) sits at the
bottom; the name keeps two lines of room, so part numbers, prices and buttons line up across the row.

```tsx
<ProductCard
  name="Ön far (sol) – Stralis / S-Way / Trakker"
  href="/parca/on-far-sol"
  partNumber="428959612"
  image={<Image src={src} alt="" fill />}
  brand="IVECO"
  badges={<Badge tone="info" variant="soft">Orijinal</Badge>}
  vehicleTypes={['Stralis', 'S-Way', 'Trakker']}
  stock={<StockStatus tone="available" label="Stokta (24)" breakdown={warehouses} />}
  price={<Price value="1.229,00" listValue="1.450,00" discountPercent={15} />}
  // a visitor: no `price`, the prompt instead
  signIn={<TextLink href="/giris?sonra=/parca/on-far-sol">Fiyat için giriş yapın</TextLink>}
  action={<AddToCart productName="Ön far (sol)" onAdd={quantity => add(id, quantity)} />}
/>

<DataTable
  label="Ürünler"
  rows={items}
  getRowKey={item => item.id}
  columns={productColumns({
    product: item => ({ name: item.name, href: item.href, partNumber: item.code, image: item.thumb,
      brand: item.brand, vehicleTypes: item.types, stock: <StockStatus … />, price: <Price … /> }),
    signIn: isVisitor ? item => <TextLink href={signInHref(item)}>Giriş yapın</TextLink> : undefined,
    action: item => <AddToCart size="sm" productName={item.name} onAdd={q => add(item.id, q)} />,
  })}
/>

<SpecTable caption="Teknik özellikler" items={[{ label: 'Gerilim', value: '24 V' }]} />
<PartNumberList caption="Parça numaraları" items={[{ id: '1', type: 'OEM', brand: 'IVECO', number: '428959612' }]} />
<StatusCell
  status={<Badge tone="info">Onay bekliyor</Badge>}
  flags={[{ id: 'limit', icon: <ExclamationTriangle />, label: 'Limit aşımı', tone: 'danger' }]}
/>
```

### Dealer prices, instalments and the catalogue page

One price anatomy, card instalments, the favourite, vehicle pictures, the cart state, a wider table
and the page layout. Texts come from `labels.product`, `labels.dealerPrice` and
`labels.installments`.

| Part                                                                                        | What it is                                                                                                                                                                                                                                                        |
| ------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `DealerPrice`                                                                               | net (excl. VAT) first, VAT-included net under it, list price (excl. / incl.) struck, discount percent and amount badges, the breakdown in a tooltip (`sm`, `md`) or an expandable section (`lg`); `sm` is the two-line table cell; `signIn` is the visitor's slot |
| `InstallmentTable`                                                                          | card family × instalment count, monthly over total, the lowest total of a count marked "best"; a family selector in a narrow container; loading and empty states                                                                                                  |
| `FavoriteToggle`                                                                            | outline mark at rest, filled gold (`favorite`, the palette's one gold) when active; a toggle button (`aria-pressed`), heart or star                                                                                                                               |
| `VehicleTypeTile`                                                                           | a transparent PNG in a white rounded 3:2 box in both themes, `xs` 48 · `sm` 72 · `md` 112 · `lg` 160px or `fill`; your `details` in its tooltip                                                                                                                   |
| `VehicleTypeList variant="tile"`                                                            | the compatible types as tiles of one size, then "+N"                                                                                                                                                                                                              |
| `AddToCart`                                                                                 | `size` `sm` / `md` / `lg`, box and button equally tall, never narrower than its content; `quantityInCart` ("Sepette 3"), `onUpdate` (the box edits the cart), `onRemove`; a short confirmation when the cart grows (none with reduced motion)                     |
| `StatStrip variant="card"`                                                                  | the strip on its own card; labels one line with an ellipsis; `hint` is a second, smaller line                                                                                                                                                                     |
| `DataTable`                                                                                 | `sticky: 'start' \| 'end'` (several of each, measured offsets), scroll-edge shadows, `defaultColumnState`, `skeletonRows`, column `title` for the menu, `data-ui-row-ignore`                                                                                      |
| `productColumns`                                                                            | image and part number stick to the start, the action to the end; `listPrice`, `discount`, `favorite` columns; `preview` (a larger image beside the thumbnail)                                                                                                     |
| `ProductCard` / `ProductRow`                                                                | `favorite` and `compare` slots                                                                                                                                                                                                                                    |
| `SkeletonProductCard` · `SkeletonProductRow` · `SkeletonProductDetail` · `SkeletonStatCard` | loading shapes measured on the parts they stand for                                                                                                                                                                                                               |
| `PageContainer` · `PageSection`                                                             | the content width (`narrow` 880 · `default` 1280 · `wide` 1536 · `full`), the side padding (24 / 16px) and one spacing rule between and inside sections                                                                                                           |

```tsx
<html data-surface="flat">…

<DealerPrice
  size="lg"
  net="1.221,80"
  netWithVat="1.466,16"
  list="1.490,00"
  listWithVat="1.788,00"
  discountPercent={18}
  discountAmount="268,20"
  breakdown={[{ label: 'Bayi grubu', value: '%10' }, { label: 'Kampanya', value: '%8' }]}
/>
<DealerPrice signIn={<TextLink href="/giris">Fiyat ve stok için giriş yapın</TextLink>} listWithVat="1.788,00" />

<InstallmentTable
  label="Taksit seçenekleri"
  families={[{ key: 'bonus', name: 'Bonus', options: [{ count: 3, monthly: '498,49', total: '1.495,48' }] }]}
  isLoading={preview.status === 'loading'}
/>

<AddToCart
  size="lg"
  productName={product.name}
  quantityInCart={line?.quantity ?? 0}
  onAdd={quantity => cart.add(product.id, quantity)}
  onUpdate={quantity => cart.set(product.id, quantity)}
  onRemove={() => cart.remove(product.id)}
/>

<FavoriteToggle isActive={isFavorite} onChange={setFavorite} productName={product.name} />

<VehicleTypeTile
  name="Daily Şasi"
  src="/araclar/daily-sasi.png"
  size="fill"
  details={[
    { label: 'Segment', value: 'Hafif ticari' },
    { label: 'Modeller', value: '35S – 72C' },
    { label: 'Motorlar', value: 'F1A, F1C' },
    { label: 'Yıllar', value: '2014–2024' },
    { label: 'Ürün', value: '412' },
  ]}
/>

<StatStrip
  variant="card"
  items={[{ value: <Price value="1.043.647,00" size="inherit" />, label: 'Kullanılabilir limit', hint: 'Limit ₺1.200.000,00' }]}
/>

<DataTable
  rows={items}
  columns={productColumns({
    product: toRow, // { …, price: <DealerPrice size="sm" align="end" … />, preview: <img src={large} alt="" /> }
    listPrice: item => <s><Price value={item.list} size="inherit" /></s>,
    discount: item => <Badge tone="success" variant="solid">%{item.discount}</Badge>,
    favorite: item => <FavoriteToggle size="sm" isActive={item.isFavorite} onChange={…} productName={item.name} />,
    action: item => <AddToCart size="sm" quantityInCart={item.inCart} onAdd={…} />,
  })}
  columnMenu={<DataTableColumnMenu />}
  columnState={saved}
  onColumnStateChange={save}
  isLoading={isLoading}
  skeletonRows={10}
  onRowActivate={openQuickView}
/>

<PageContainer as="main" size="wide">
  <PageHeader title="Katalog" />
  <PageSection title="Ürünler">…</PageSection>
</PageContainer>
```

- **Row click and inner controls.** A click on a link, a button, a field, a quantity box, a toggle
  or anything inside `data-ui-row-ignore` never activates the row; neither does a click that ends
  a text selection (copying a part number).
- **No border inside a border:** a `DataTable` (or `TableScroller`) directly in `Panel isFlush`
  or a `Card` drops its own frame — the container is the frame. Elsewhere pass
  `hasFrame={false}`: `<Panel title="Kalemler" isFlush><DataTable … /></Panel>` needs nothing,
  `<div className="my-framed-box"><DataTable hasFrame={false} … /></div>` asks for it.
- **Quick view:** `Drawer size="xl"` is 960px wide (the window's width below that).
- **Facet pictures:** `FacetOption.media` puts a picture before an option's label —
  `options={types.map(type => ({ value: type.slug, label: type.name, count: type.count, media:
<VehicleTypeTile name={type.name} src={type.imageUrl} size="xs" /> }))}`; the count stays at the
  end, the control centres on the row.
- **The add-to-cart column is never cut.** `AddToCart size="sm"` is exactly its content's width
  (`inline-size` and `min-inline-size: max-content`, nothing in it flexes), so a table
  column widens to the box and the button instead of clipping them; `productColumns` keeps the
  action column on one line and sticks it to the end edge.

### Commerce building blocks

A storefront's catalogue, product page and header. Each component has its own
subpath (`/facet-sidebar`, `/facet-section`, `/applied-filters`,
`/filter-toolbar`, `/sortable-list`, `/code-text`, `/brand-lockup`,
`/sticky-action-bar`, `/compare-tray`, `/product-carousel`, `/mega-menu`); a
page pays for what it imports. None of them reads the URL: the app holds the
filter state (usually in the query string) and passes values and callbacks.
Links go through the provider's `linkComponent`, texts through `labels`.

**Filters: `FacetSidebar` + `FacetSection`.** The column sticks below the
header (`--ui-header-height`) and scrolls inside itself; at tablet width and
below it is hidden and the same sections open in a `Drawer` with clear and
apply buttons. A section is a plain `Disclosure` with a selection badge; it
opens by itself while it holds a selection.

```tsx
<FacetSidebar
  activeCount={active}
  onClearAll={clearAll}
  isDrawerOpen={isFiltersOpen}
  onDrawerClose={closeFilters}
  applyLabel={`${formatNumber(total)} ürünü göster`}
>
  <FacetSection title="Kategori" mode="link" options={categories} selected={[category]} />
  <FacetSection
    title="Marka"
    options={brands}
    selected={brandIds}
    onChange={setBrands}
    onClear={clearBrands}
  />
  <FacetSection
    title="Kalite"
    mode="radio"
    options={qualities}
    selected={[quality]}
    onChange={([q]) => setQuality(q)}
  />
  <FacetSection
    title="Fiyat"
    mode="range"
    currency="TL"
    range={price}
    onRangeChange={setPrice}
    onClear={clearPrice}
  />
  <FacetSection title="Aracım" selectedCount={vehicle ? 1 : 0}>
    <VehiclePicker />
  </FacetSection>
</FacetSidebar>
```

- **Modes.** `checkbox` (many values, the default), `radio` (one), `link` (a
  category tree: the current one is `aria-current="page"`), `range` (two
  `MoneyInput`s in minor units, applied by the button or Enter, never per
  keystroke), or your own `children`.
- **Long lists.** After `visibleCount` options (6) a "show more" button
  unfolds the rest; a selected option is never folded away. Above
  `searchThreshold` options (10) a search field filters the list without case
  or accents. An option with `count: 0` that is not selected is disabled: it
  leads to an empty page.

**`AppliedFilters`.** One removable chip per applied value, "Marka: Bosch",
each named "Marka: Bosch filtresini kaldır"; `extraCount` names the filters a
chip cannot ("+2 filtre daha"). Draws nothing when nothing is applied. After a
removal, focus moves to the chip that took its place, so a keyboard user can
keep removing.

```tsx
<AppliedFilters
  filters={applied.map(filter => ({
    key: filter.key,
    group: filter.group,
    label: filter.label,
    onRemove: () => remove(filter.key),
  }))}
  onClearAll={clearAll}
/>
```

**`FilterToolbar`.** The bar above a result list. Each control appears when
its props are given: the narrow-screen "filter" button with its badge
(`onFilterClick`, `activeFilterCount`), the count (`count`, a skeleton while
`isCountLoading`, never a misleading "0"), the view switch (`view`: `table` /
`cards`), density (`comfortable` / `compact`, which matches
`DataTable.density`), page size and sort. `children` adds your own controls;
`isSticky` keeps it below the header.

```tsx
<FilterToolbar
  count={
    <>
      <strong>{formatNumber(total)}</strong> ürün
    </>
  }
  onFilterClick={openFilters}
  activeFilterCount={active}
  sortOptions={SORT_OPTIONS}
  sortValue={sort}
  onSortChange={setSort}
  view={view}
  onViewChange={setView}
  pageSizeOptions={[24, 48, 96]}
  pageSize={size}
  onPageSizeChange={setSize}
/>
```

**`SortableList`.** Reordering by pointer drag or keyboard, with no library:
each item gets a handle (`renderItem`'s `handle`); Space grabs, the arrows (and
Home/End) move, Space drops, Escape puts the order back, and every step is
announced. `onReorder` receives the new order once, on the drop. `moveTo(0)`
moves an item at once, which is how an image becomes the cover. `layout="grid"`
lays tiles in a wrapping grid (`--ui-sortable-tile`, 120px).

```tsx
<SortableList
  label="Ürün görselleri"
  layout="grid"
  items={images}
  getKey={image => image.id}
  getLabel={image => image.alt}
  onReorder={setImages}
  renderItem={(image, { handle, index, moveTo }) => (
    <Card>
      <CardMedia src={image.url} alt={image.alt} />
      <CardFooter>
        {handle}
        {index === 0 ? (
          <Badge tone="info">Kapak</Badge>
        ) : (
          <Button variant={UIVariant.GHOST} size={UISize.SMALL} onClick={() => moveTo(0)}>
            Kapak yap
          </Button>
        )}
      </CardFooter>
    </Card>
  )}
/>
```

**`CodeText`.** A calm inline code for a part, OEM or order number: the mono
family a step below the text around it, tabular figures, no surface (the heavy
ink badge is `CodeBadge`). One click selects the whole code; `isCopyable`
adds a copy button with `labels.copyField`'s texts. Without `isCopyable` it is
a server component.

```tsx
<p>
  OEM: <CodeText code="1K0 615 301 AA" isMuted isCopyable />
</p>
```

**`BrandLockup`.** A client's mark for an app's header or footer: the logo
(decorative, the name is written next to it) or a cobalt tile with the
initial, the name, an optional tagline, `size` `sm` / `md` / `lg`. With `href`
it is the home link.

```tsx
<BrandLockup
  name="Yıldız Oto"
  tagline="Yedek parça"
  href="/"
  logo={<img src="/logo.svg" alt="" />}
/>
```

A logo that writes the name itself (a word mark) takes `isWordmark`:
the mark keeps the proportions its `width` and `height` give it instead of the
square slot, and the name is not drawn next to it but stays the
lockup's accessible name (and the link's). `logoDark` is the client's negative
logo file for the dark theme: it follows `data-theme` (the root's or an
island's) and the system setting like the tokens, and paper always prints
`logo`. Never recolour a client's logo with CSS; pass both official files.

```tsx
<BrandLockup
  name="Yıldız Oto"
  href="/"
  isWordmark
  logo={<img src="/logo-black.svg" alt="" width={96} height={33} />}
  logoDark={<img src="/logo-white.svg" alt="" width={96} height={33} />}
/>
```

**`StickyActionBar`.** Keeps the page's main action in reach: an
edge-to-edge bar on a phone, a docked bar centred at the bottom on a wider
screen. It appears once its target (`targetRef` or `targetId`, the buy box) has
been scrolled **past**, not while it is still below the fold, and is inert and
hidden from screen readers otherwise. An `IntersectionObserver` watches the
target; on the server or without one the bar stays hidden (`isVisible`
controls it by hand). While shown it writes its height to
`--ui-sticky-bar-height`.

```tsx
<StickyActionBar
  label="Sepete ekle"
  targetRef={buyBoxRef}
  info={
    <>
      <strong>{name}</strong>
      <Price value={price} size="sm" />
    </>
  }
>
  <Button variant={UIVariant.ACCENT} onClick={addToCart}>
    Sepete ekle
  </Button>
</StickyActionBar>
```

**Stacked on a phone.** `variant="stacked"` keeps the row on a wider screen;
on a phone the actions take the bar's full width under the info, each child a
full-width row: a wide main action over its channels (pass the channels as one
row of their own). `inline` (default) keeps one row everywhere.

```tsx
<StickyActionBar label="Kurulum talebi" isVisible variant="stacked">
  <Button variant={UIVariant.ACCENT}>Program kurulumu talep edin</Button>
  <div className="channels">{/* WhatsApp · Arayın */}</div>
</StickyActionBar>
```

**Above the application's own bottom bar.** The bar sits on the bottom
edge. When the application has a fixed bottom bar of its own (a tab bar on a
phone), it writes that bar's height to `--ui-bottom-bar-height` on `<html>`, and
the sticky bar stands on it, slides out below it, and `CompareTray` stands on
both. Unset, it is 0 and nothing moves. Measure the bar like the sticky header,
and write 0 (or remove the property) where the bar is not drawn:

```tsx
useEffect(() => {
  const observer = new ResizeObserver(([entry]) =>
    document.documentElement.style.setProperty(
      '--ui-bottom-bar-height',
      `${entry.borderBoxSize[0].blockSize}px`,
    ),
  );
  observer.observe(tabBarRef.current!);
  return () => {
    observer.disconnect();
    document.documentElement.style.removeProperty('--ui-bottom-bar-height');
  };
}, []);
```

A bar hidden by `display: none` (e.g. above the phone width) measures 0, so the
sticky bar returns to the edge by itself. To keep the bar shown whatever the
scroll, pass `isVisible` without a target. The application's bar keeps its own
height and stacking; the sticky bar never covers it.

**`CompareTray`.** The items picked for comparison, fixed to the bottom edge
(above the sticky bar when it is shown): removable name chips, "2/4", clear,
and compare as a link (`compareHref`) or an action (`onCompare`). Below
`minItems` (2) the button is disabled and says why. Draws nothing when empty.

```tsx
<CompareTray
  max={4}
  items={picked}
  onRemove={unpick}
  onClear={clear}
  compareHref={`/karsilastir?urunler=${ids}`}
/>
```

**`ProductCarousel`.** A showcase rail ("Çok satanlar") on `Carousel`: a
section heading with "see all", arrows that page the rail, snap, responsive
card counts (`itemsPerView`, default `{ base: 1.5, sm: 2.5, md: 3, lg: 4, xl: 5 }`
— the fraction lets the next card peek), and ←/→/Home/End moving focus from
card to card. Draws nothing without cards. `Carousel` takes the same
`itemsPerView` and a `header`.

```tsx
<ProductCarousel
  title="Çok satanlar"
  description="Son 30 gün"
  seeAllHref="/arama?siralama=cok-satan"
>
  {products.map(product => (
    <ProductCard key={product.id} product={product} />
  ))}
</ProductCarousel>
```

**`MegaMenu`.** The header's category navigation: top-level categories, and
under each a panel of sub-category columns (icons or thumbnails, a
description line, a `feature` slot for a campaign card, "Tüm …" to the
category page). It is a disclosure navigation, not an ARIA menu: the links are
links and Tab walks them; ←/→/Home/End move along the bar, ↓ opens a panel and
enters it, Escape closes it back on its button, and a resting mouse pointer
opens it (touch does not). At tablet width and below the bar is hidden and the
app's menu button opens a `Drawer` (`isDrawerOpen`) where each category is a
section that opens in place.

```tsx
<MegaMenu items={categories} isDrawerOpen={isMenuOpen} onDrawerClose={closeMenu} />
```

`hasOverflowMenu` keeps the bar on one row. The items that do not fit
move, from the end, into a "More" dropdown (`labels.megaMenu.more`) that lists
them as the drawer does: a link, or a section that opens in place. The widths
are measured on a hidden copy of the bar and watched with a `ResizeObserver`;
"More" is on the bar's keys (←/→, ↓ enters it, Escape returns) and carries the
active mark when the current page is inside it. Without the prop the items
wrap to a second line.

**More options.**

| Component     | Option                                                                                                                                                       |
| ------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `DataTable`   | `DataTableColumn.align` (`start` / `end` / `center`) and `isNumeric` (end-aligned, tabular figures, no wrap); the header's sort button follows the alignment |
| `Gallery`     | `placeholder` (drawn in the image's place when there is no image) and `hasCounter` ("2 / 5" on the main image)                                               |
| `Steps`       | `mobileLayout="row"`: a checkout's steps stay on one line on a phone, only the current label written (the others are still read)                             |
| `Table`       | `variant="spec"`: technical specifications — `th scope="row"` keys in the secondary colour, values in mono tabular figures                                   |
| `AppShellNav` | `onClick` on an item without `href`: an action row ("Çıkış yap") with the link rows' metrics, for an account sidebar                                         |
| `Carousel`    | `itemsPerView` and `header` (see `ProductCarousel`)                                                                                                          |
| overlines     | `--ui-overline-font` sets the family of every overline at once                                                                                               |

### Printing

The paper holds the page, not the screen's controls. Nothing to call: the
rules are in each component's stylesheet under `@media print`.

| Component                                                   | On paper                                                                                                                                                                                                |
| ----------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `AppShell`                                                  | the sidebar, the top bar and the skip link are hidden; the content takes the full width without the frame's padding                                                                                     |
| `Drawer` · `Modal` · `BottomSheet` · `Popover` · `ToastHub` | never printed, open or not (so the dialogs built on `Modal` too)                                                                                                                                        |
| `DataTable`                                                 | every row; no scroll box, cap or sticky header/column; the header repeats on each page; rows never break across pages; no column menu or bulk bar; no sort arrows, and no column marked `isPrintHidden` |
| `ExportActions`                                             | hidden: copying, saving and printing are screen actions                                                                                                                                                 |
| `Heading` · `EmptyState`                                    | on a `BrandSurface` they are white on screen (`on-brand-surface`, the surface's only text colour) and ink on paper                                                                                      |
| `Table`                                                     | no scroll box or sticky head; the header repeats; rows never break across pages                                                                                                                         |
| `TotalsList`                                                | rows never break across pages                                                                                                                                                                           |
| every theme (`tokens.css`)                                  | light, whatever `data-theme` or the system says: a dark page printed with Ctrl/Cmd+P is dark text on white paper, with no print button of its own                                                       |
| `BrandSurface`                                              | no cobalt fill or imagery: a framed region with ink text; `Eyebrow`, the `ON_BRAND` button and a `brand` `StatStrip` on it print in page colours                                                        |

**A virtualized `DataTable` renders all of its rows while printing.** On
`beforeprint` (or when the `print` media query starts to match) it turns its
row window off and renders synchronously, so the pages are laid out with
every row; `afterprint` brings the window back. Two
limits: a very long list makes a long render before the print dialog (it is
what the paper needs), and a headless PDF renderer that switches to print
media without firing `beforeprint` (e.g. `page.pdf()` in some setups) prints
the window only, without the blank spacers. Dispatch the event first:
`await page.evaluate(() => window.dispatchEvent(new Event('beforeprint')))`,
or render that table without `isVirtualized`.

### TypeScript resolution

The declarations resolve under every `moduleResolution`: `bundler`, `node16`
and `nodenext` (from ES modules and from CommonJS; the `require` condition has
`.d.cts` files). `npm run check:types` compiles a `nodenext` consumer against
the build with `skipLibCheck` off.

---

## Decisions the system carries

**Cobalt, coral, ink and the status hues.** Cobalt is the primary action, the
link, the selection, the focus ring and the brand surface; coral is the
conversion button (`UIVariant.ACCENT` on `Button`, `variant="accent"` on
`IconButton`) and appears nowhere else but the dot of the brand mark and code
strings; ink (`#091122`) and its lightness steps are every neutral. A state uses
the five status roles of the design standard (TASARIM §7): `info` (cobalt),
`success` (green), `warning` (amber), `danger` (red) and `neutral`; green and
amber mark states only, never a fill of the interface. The one gold is a
favourited product's mark. A design test fails on any other hue, and
`colour-footprint.test.ts` fails when a coral, brand-surface, gold, green or
amber token appears in a component outside its allow-list.

**The brand surface.** `BrandSurface` is the cobalt surface of a hero, a
closing call, a sign-in side or a footer: `brand-surface` with white
(`on-brand-surface`) on it, the same in both themes, needing no edge on either
page:

```tsx
import {
  BrandBlueprint,
  BrandSurface,
  Button,
  Eyebrow,
  StatStrip,
  UIVariant,
} from '@handijitcom/ui';
import { logos } from '@handijitcom/ui/design';

<BrandSurface
  aria-labelledby="cta-title"
  glow="both" // soft white sheens: 'start' · 'end' · 'both' (default) · 'none'
  dots="end" // the faded white dot grid: 'start' · 'end' (default) · 'both' · 'none'
  artwork={<BrandBlueprint shape={logos.mark} />} // decorative, from the tablet width up
  footer={<StatStrip variant="brand" items={[{ value: '2 saat', label: 'yanıt süresi' }]} />}
>
  <Eyebrow>Teklif</Eyebrow>
  <h2 id="cta-title">
    Projenizi konuşalım<span className="full-stop">.</span>{' '}
    {/* .full-stop: color var(--hd-accent) */}
  </h2>
  <Button variant={UIVariant.ACCENT}>Teklif alın</Button>
  <Button variant={UIVariant.ON_BRAND}>WhatsApp</Button>
</BrandSurface>;
```

- The gradient (cobalt into `brand-surface-deep`), sheens, dot grid and
  blueprint are **inline SVG**, `aria-hidden`, with ids from `useId`; nothing is
  a CSS gradient. The component renders on the server. In forced colours the
  imagery is dropped and the surface is a framed region.
- **Text on it is white only**: white on cobalt is 5.03:1, and white at 92% is
  already 4.50:1, so there is no secondary text colour; use size and weight.
  The white sheen stays at 6% so that white text over it is still 4.58:1.
- Inside it every focus ring is white: `BrandSurface` sets the `--ui-ring-color`
  hook that `$focus` reads. `Eyebrow` and the `ACCENT` button read the surface
  from `data-ui-brand-surface` (an application's own surface may carry it too).
- **Coral once per view as an action:** the surface's one action is the
  `ACCENT` button, which glows softly there (`brand-surface-accent-glow`) and
  nowhere else; coral on cobalt is 1.26:1, so its white label (3.99:1) identifies it.
  A second action is `ON_BRAND`. The coral full stop and the mark's dot are the
  brand's punctuation. Opacity lives only in the surface's imagery.
- `StatStrip` (`page` or `brand`) is a list of value and label facts with thin
  dividers; `Eyebrow` is the mono capital label with its rules (`start` or
  `center`). The text is set in capitals by CSS, so give the page a `lang`.
- **A brand or a proper name is never capitalised by CSS.** Under
  `lang="tr"` the browser writes "Mann-Filter" as "MANN-FİLTER". Capitals stay
  the default; for a name pass `isUppercase={false}` to
  `Eyebrow`, `isEyebrowUppercase={false}` to `PageHeader`,
  `isOverlineUppercase={false}` to `SectionHeader`; in your own SCSS include
  the mixin `ui.overline-as-written` after `ui.overline`.

**One `PRIMARY` per screen.** `UIVariant` is a hierarchy of emphasis: two
filled buttons side by side and neither stands out.

**Status is a tint, an action is a fill or a border.** `Alert` and the soft
`Badge` sit on tinted grounds; when that distinction blurs, users try to click
status labels.

**Colour never carries meaning alone** (WCAG 1.4.1). Every state is also told
by a text, an icon or a mark: each `Alert` tone has its own icon, the required
star of `Field` has a readable text next to it.

**Icons come from `react-bootstrap-icons`, in the filled version.** A thin
outline disappears on a tint at small sizes. Where no filled twin exists (`X`,
`Check`, `Plus`, `Dash`) the heavy `*Lg` version is used, and `Caret*Fill`
instead of a chevron. Content icons (a category mark, a logo) always come from
outside as a `ReactNode` prop.

**Icon size is separate from text size.** The scale is its own set of values
(`$icon-xs` … `$icon-xl`: 14/16/18/20/24px); every box that carries an icon
takes its size from there.

**"Could not load" and "empty" are different states.** `DataTable` never draws
the empty message while `error` is set.

**A native element beats an imitation.** `<dialog>`, `<input type="range">`,
`<input type="radio">` are kept. The one exception is `<select>`: its list
cannot be styled and its mobile wheel looks like nothing else in the
application.

**A touch target is at least 44×44px** (WCAG 2.5.8). The visual box may be
smaller; an invisible overlay keeps the area.

**Motion uses the design durations** (`fast` 120ms, `base` 200ms, `slow`
320ms for a sheet) and every animation honours `prefers-reduced-motion`.

**The focus ring is `:focus-visible`**, 2px of cobalt with a 2px offset.

---

## Next.js App Router

The package draws the `'use client'` boundary **inside itself, per file**:
components without hooks render as server components and send no JavaScript
(`Alert`, `Badge`, `BarList`, `BrandLockup`, `BrandSurface`, `Button`, `Card`,
`Chip`, `CodeText`, `Divider`, `EmptyState`, `Eyebrow`, `FormGrid`, `Heading`,
`IconButton`, `Kbd`, `LogoPlate`, `MoneyInput`, `MoneyText`, `PageContainer`,
`PageHeader`, `PageSection`, `Panel`, `PercentInput`, `ProductCard`,
`ProductRow`, `Progress`, `QuantityInput`, `RateInput`, `ReadOnlyValue`,
`RecordHeader`, `SectionHeader`, `Skeleton`, `SpecTable`, `Stat`, `StatCard`,
`StatStrip`, `StatusBadge`, `StatusCell`, `StatusDot`, `StockStatus`,
`SummaryCard`, `Text`, `TextLink`, `Tile`, `TotalsList`, `UtilityBar`,
`VehicleTypeTile`); the interactive ones carry their own directive. No thin `Client*` wrappers are
needed, and `UIVariant` / `UISize` can be imported on the server.

```ts
// next.config.ts: the main entry is pure, so imports short-circuit to the component file.
const nextConfig = {
  experimental: { optimizePackageImports: ['@handijitcom/ui'] },
};
```

```tsx
// app/layout.tsx, a server component
import '@handijitcom/ui/tokens.css';
import '@handijitcom/ui/fonts.css';
import '@handijitcom/ui/styles.css';
import '@handijitcom/ui/chat.css'; // only if /chat is used
import '@handijitcom/ui/charts.css'; // only if /charts is used
import { UiProvider, UiThemeScript } from '@handijitcom/ui';
import NextLink from 'next/link';

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="tr" suppressHydrationWarning>
      <head>
        <UiThemeScript />
      </head>
      <body>
        <UiProvider linkComponent={NextLink}>{children}</UiProvider>
      </body>
    </html>
  );
}
```

`suppressHydrationWarning`: the boot script adds an attribute to `<html>` that
the server did not write; the warning is silenced for that element only.

## Electron

The same stylesheet imports in the renderer entry, `document.css` included (the
renderer has no global stylesheet of its own), and the boot script in
the HTML shell. With the usual strict policy of a packaged program, allow the
script by hash (`THEME_BOOT_SCRIPT_HASH`), and keep `style-src-attr
'unsafe-inline'` for the positioned components (and for `ToastPortal`'s
`inset`). With a mouse or a trackpad `Select` and `Combobox` open dropdowns
whatever the window width. A window with a sidebar gives `ToastPortal` an
`inset` (see "Notices, shortcuts and focus").

---

## Chat components: `@handijitcom/ui/chat`

A separate entry for chat and tool interfaces; it adds nothing to the main
bundle or to `styles.css`.

```tsx
import '@handijitcom/ui/styles.css';
import '@handijitcom/ui/chat.css'; // AFTER styles.css

import { ChatMessage, ChatThread, PromptInput } from '@handijitcom/ui/chat';

<ChatThread
  isStreaming={isStreaming}
  dock={
    <PromptInput
      value={draft}
      onChange={setDraft}
      onSubmit={send}
      onStop={stop}
      isBusy={isStreaming}
      placeholder="Mesajınızı yazın…"
    />
  }
>
  {messages.map(message => (
    <ChatMessage key={message.id} author={message.author}>
      {message.content}
    </ChatMessage>
  ))}
</ChatThread>;
```

Labels come from the same provider, under `labels.chat`:

```tsx
<UiProvider
  labels={{
    chat: {
      thread: 'Sohbet',
      send: 'Gönder',
      stop: 'Durdur',
      scrollToLatest: 'En yeniye in',
      replyReady: 'Yanıt hazır',
      messageActions: 'Mesaj eylemleri',
      sources: 'Kaynaklar',
      citation: index => `Kaynak ${index}`,
      stderr: 'hata çıktısı',
      toolStatus: { running: 'çalışıyor', ok: 'tamamlandı', error: 'hata', aborted: 'durduruldu', interrupted: 'kesildi' },
      codeCopy: language => `${language} kodunu kopyala`,
      codeCopied: 'Kod kopyalandı',
    },
  }}
>
```

`CodeBlock` highlights and formats the code itself, with no dependency:

```tsx
<CodeBlock language="json" code={JSON.stringify(payload)} />
```

JSON is re-indented with two spaces (values are kept as text: large numbers are
not rounded) and blank lines at the edges are dropped; other languages keep
their indentation. 26 grammars are built in, under 56 names (TypeScript and
JavaScript with JSX, JSON, shell, Python, Ruby, YAML, TOML, CSS with SCSS and
Less, HTML, XML, SVG and Vue templates, Markdown, SQL, diff, GraphQL,
Dockerfile, C, C++, C#, Java, Kotlin, Swift, Go, Rust, PHP); an unknown
language is drawn plain. The token colours are design tokens (keyword `primary-text`,
string and number `accent-text`, type `text` at medium weight), so they
follow the theme and stay inside the measured text pairs. For Shiki-grade
accuracy pass pre-highlighted HTML as `html` (its safety is yours).

Markdown parsing stays in the application: `Prose` is a typography container
only.

## Charts: `@handijitcom/ui/charts`

Ten SVG charts with no dependency (drawing, scales and statistics live in the
library).

```tsx
import '@handijitcom/ui/styles.css';
import '@handijitcom/ui/charts.css'; // AFTER styles.css

import { BarChart, LineChart, PieChart } from '@handijitcom/ui/charts';

<LineChart
  label="Aylık gelir ve gider"
  description="Gelir ekimde zirve yaptı"
  xKey="month"
  data={[
    { month: 'Oca', revenue: 120, cost: 90 },
    { month: 'Şub', revenue: 180, cost: null }, // null = no data: the line BREAKS
  ]}
  series={[
    { key: 'revenue', label: 'Gelir' },
    { key: 'cost', label: 'Gider', format: value => `${value} ₺` },
  ]}
/>;
```

| Chart                     | When                                                            |
| ------------------------- | --------------------------------------------------------------- |
| `LineChart` · `AreaChart` | a trend over time; `AreaChart isStacked` for parts of a total   |
| `BarChart`                | comparing categories; `orientation="horizontal"` for long names |
| `ComposedChart`           | bars and a line; a different unit on `axis: 'right'`            |
| `PieChart`                | at most six parts of a whole (`variant="donut"` by default)     |
| `ScatterPlot`             | the relation of two variables; a bubble with `size`             |
| `Heatmap`                 | density on two categorical axes (day × hour)                    |
| `BoxPlot` · `Histogram`   | distribution: comparing groups · the shape of one variable      |
| `RadarChart`              | a few series on one set of axes, all on the SAME scale          |

Every chart is a single tab stop: arrows walk the items (each is announced),
`Home` / `End` go to the ends, `Escape` clears the highlight. A screen reader
also reads the chart as a hidden **data table**. Width is measured from the
container (or fixed with `width`); numbers are formatted with `labels.locale`.
Colours come from the data series of the design (`tone`: `chart-1` … `chart-6`,
`muted`).

## Calendar: `@handijitcom/ui/calendar`

The base of a scheduling screen: a **time grid** (days as
columns, the drawn hours as rows; with `resources` a column per teacher, room
or technician under every day), a **month** of day cells or a **timeline**
(resources as rows, days as columns). A separate entry, so the main entry does
not carry it.

```tsx
import '@handijitcom/ui/styles.css';
import '@handijitcom/ui/calendar.css'; // AFTER styles.css

import { Calendar, type CalendarEvent } from '@handijitcom/ui/calendar';

<Calendar
  label="Ders planı"
  days={week} // [{ date: '2026-11-09', label: 'Pazartesi 9 Kasım', shortLabel: 'Pzt 9', isToday, isOff }]
  resources={rooms} // optional: [{ id: 'r1', label: 'Derslik 1', detail: '7 / 8', tone: 'warning' }]
  bands={[{ label: 'Sabah', start: '08:00', end: '12:00' }]} // optional
  events={lessons} // [{ id, title, start: '2026-11-09T09:00', end: '2026-11-09T10:30', resourceId, tone, isCancelled, isLocked, isAllDay, isTimeInBody }]
  startTime="08:00"
  endTime="22:00"
  slotMinutes={15}
  onEventChange={change => (conflicts(change) ? toast(why(change)) : save(change))}
  onEventOpen={id => openLesson(id)}
  onSlotSelect={slot => newLesson(slot)}
  onExternalDrop={({ data, start, resourceId }) => assign(data, start, resourceId)}
  renderEvent={lesson => `${lesson.title} · ${fill(lesson)}`}
/>;
```

- **Times are the data contract's wall clock** (`YYYY-MM-DDTHH:MM`, the firm's
  time zone) and **days come from the caller**: the calendar converts no time
  zone and does no day arithmetic (that is the caller's). The month takes
  its 35 or 42 `days` (`isOutside` for the neighbouring months), `weekdays`,
  `maxEventsPerDay` (3; the rest behind "+N" → `onDaySelect`) and
  `selectedDate`.
- **Controlled.** A drop, a stretch or a keyboard move calls `onEventChange`
  with `{ id, start, end, resourceId, fromResourceId }`; the move stands when `events` carries
  it. A refused move (a conflict) is simply not applied: say why in a toast.
  Without `onEventChange` the calendar only shows and opens. An event on two
  resources comes twice, with one `id` and each `resourceId`; `id` and
  `fromResourceId` say which copy moved.
- **Pointer.** Drag the body to move (snapped to `slotMinutes`, into another
  column), the bottom edge to stretch; a preview shows where it lands, `Escape`
  gives up. An `isLocked` event is drawn but not moved, nor is a multi-day one
  outside the timeline. An `isAllDay` event (a due date) has no time in the month.
  `onExternalDrop` takes a drop from outside (an unassigned job), with its
  `text/plain` drag data.
- **Keyboard.** One event is in the tab order; ← ↑ → ↓ go to the neighbouring
  event, Enter opens it, ⌘/Ctrl + arrows move it one slot or one column (month:
  a day or a week), ⌘/Ctrl ⇧ ↑ ↓ shorten or lengthen it. The new place is
  announced (`labels.calendar.moved`) and the focus follows the event.
- **Resource headers and bands.** A resource's `detail` is a second
  header line and its `tone` tints the header (for example `warning` at 80%
  of the day's capacity — the percentage goes in `detail`, colour is never
  alone); `renderResource` draws the header instead. `bands` (`CalendarBand`:
  `{ label, start, end }`, `HH:MM`) draws named stretches of the day ("Sabah",
  "Öğle", "Akşam") as a labelled strip beside the hours and a shaded stretch
  across the columns, under the events; clipped to the drawn hours, they catch
  no click or drop. The band labels are visual only (the hours column is
  `aria-hidden`); every event's name already carries its time.
- **Background stretches.** An event with `isBackground` (preparation, waiting,
  maintenance) is hatched under the others with its title and read with its
  time. It is never focused, opened or moved, takes no lane beside an event it
  overlaps, and the slot under it is still selected and dropped on: whether a
  booking may stand there is the caller's rule. `neutral` unless it has a
  `tone`; the month does not draw it.
- **Colour is never alone**: `tone` tints an event; a cancelled one is struck
  through _and_ read as `labels.calendar.cancelled`; today is underlined and
  `aria-current="date"`.
- **Budgets**, measured in jsdom (`__tests__/calendar/performance.test.tsx`):
  a week of 500 lessons draws in ~40–100 ms (budget 300 ms); a day of 20
  technicians and 200 jobs in ~16–30 ms (budget 500 ms). No virtualisation of
  these two: the grid is bounded by its days and hours. The timeline's is below.
- Sizes are component variables: `--ui-calendar-hour-height` (3rem),
  `--ui-calendar-column-min` (7rem), `--ui-calendar-gutter` (3.5rem; 4.75rem
  with `bands`).

### Timeline: resources over days

`view="timeline"` draws vehicles, rooms or cages as rows and a week, two weeks
or a month of days as columns; an event is one bar from its start to its end.

```tsx
<Calendar
  label="Kiralama takvimi"
  view="timeline"
  days={twoWeeks} // consecutive days, as many as the range has
  resources={fleet} // [{ id: 'v1', label: '34 ABC 123', detail: 'Fiat Egea', group: 'Ekonomi' }]
  events={rentals} // [{ id, title, start: '2026-11-05T14:00', end: '2026-11-09T11:00', resourceId }]
  onEventChange={change => move(change)}
  onEventOpen={id => openRental(id)}
  onSlotSelect={slot => newRental(slot)} // { start: '2026-11-10T00:00', end: '2026-11-11T00:00', resourceId }
/>
```

- **Bars stand by the hour**: a car back at 10:00 and out again at 14:00 shows
  both on one lane of that day. A bar is drawn at least half a day long;
  overlapping ones go under each other and the row grows. An event that begins
  before or ends after the drawn days has that end open and moves with its
  whole length.
- **Rows** stand under the heading of their `group`, the groups in the order
  they first appear; `detail`, `tone` and `renderResource` as in the time grid.
  An event without a drawn resource is not drawn. The days stay on top and the
  resources on the left; today is a line down the rows.
- **Moves are whole days** and keep the times of day: drag to another day or
  row, drag the bar's end to stretch it. Keyboard: ← → along the row, ↑ ↓ to
  the next row with a bar, ⌘/Ctrl ← → a day, ⌘/Ctrl ↑ ↓ a row, ⌘/Ctrl ⇧ ← →
  shorter or longer. `labels.calendar.timelineInstructions` reads these keys;
  without it `instructions` is read.
- **A click on an empty day** (`onSlotSelect`) and a drop from outside are for
  the pointer; the keyboard way is the application's own "new" button.
- `bands`, `startTime`, `endTime`, `slotMinutes`, `weekdays` and
  `maxEventsPerDay` belong to the other views.
- **Virtualised rows**: only those near the visible ones are in the document
  (and the row of the event in the tab order). The box is at most
  `--ui-calendar-timeline-height` (75dvh) tall and scrolls inside. 300 rows ×
  31 days with 1,800 events reach the first paint in 18–45 ms in Chromium
  (71–80 ms with the CPU slowed four times); the test holds the budget of 300 ms
  in jsdom.
- Sizes: `--ui-calendar-resource-width` (10rem, at most 30vw),
  `--ui-calendar-column-min` (2.5rem here).

## SCSS API: `@handijitcom/ui/scss`

Variables and mixins for the application's own stylesheets. The variables are
`var(--hd-…)` references, so the theme turns at run time; the module emits no
rules.

```scss
@use '@handijitcom/ui/scss' as ui;

.panel {
  padding: ui.$space-4;
  border: 1px solid ui.$border;
  border-radius: ui.$radius-md;

  @include ui.type(small);
  @include ui.focus-ring;

  @media (max-width: ui.$breakpoint-md) {
    padding: ui.$space-3;
  }
}
```

**The values are custom properties, so SCSS arithmetic does not work.**
`$space-8 - $space-2` compiles to `var(--a)-var(--b)` without an error and the
browser drops the declaration. Write the calculation in `calc()`:

```scss
padding-inline-start: calc(#{ui.$space-8} - #{ui.$space-2});
margin-inline: calc(-1 * #{ui.$space-2});
```

Sass colour functions do not work either; mix in CSS:
`color-mix(in srgb, #{ui.$primary} 20%, transparent)`.

Next.js (Turbopack and webpack) resolves the package `exports`. For a compiler
that cannot, add `node_modules/@handijitcom/ui/build/scss` to `loadPaths` and
write `@use 'index' as ui`. An application that needs only the tokens can use
`@handijitcom/ui/tokens.scss` directly.

---

## Development

```bash
nvm use            # .nvmrc → 24
npm install
npm run verify     # contrast → typecheck → lint → coverage → build → types → API → animations → size
npm run playground # component gallery → http://localhost:5273
```

| Command                  |                                                                                                                                            |
| ------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------ |
| `npm run build`          | `build/`: the design tokens, the main entry, `chat`, `charts`, `calendar`, `commerce` (ESM + CJS + `.d.ts` / `.d.cts` + CSS), `build/scss` |
| `npm run test`           | Jest + Testing Library + `jest-axe`                                                                                                        |
| `npm run test:coverage`  | coverage gate over all of `src/`: lines 89 · statements 86 · functions 80 · branches 75                                                    |
| `npm run check:contrast` | WCAG contrast of the pairs the components draw: light, dark and the flat surface                                                           |
| `npm run check:api`      | public API guard: the exports of the main entry, `chat`, `charts`, `calendar`, `commerce` and the SCSS module against their baselines      |
| `npm run check:types`    | the built declarations as a `nodenext` consumer sees them, ESM and CJS, `skipLibCheck` off                                                 |
| `npm run size`           | bundle budget (`size-limit`)                                                                                                               |
| `npm run exports`        | writes the `exports` map of `package.json` (`check:exports` verifies; last step of `build`)                                                |
| `npm run lint`           | ESLint (TypeScript) + stylelint (SCSS)                                                                                                     |
| `npm run format:check`   | Prettier over `src`, `playground`, `__tests__`                                                                                             |
| `npm run typecheck`      | `tsc --noEmit`                                                                                                                             |
| `npm run test:visual`    | visual regression (Playwright); NOT part of `verify`, see below                                                                            |
| `npm run test:device`    | iOS (WebKit) and Android (Chromium) behaviour guards                                                                                       |

### What the guards protect

- **Design contract** (`__tests__/styles/design-contract.test.ts`): every
  `--hd-*` name in the compiled stylesheets, the SCSS aliases and the
  TypeScript sources exists in the tokens of `src/design`; breakpoints
  and layers match it; no stylesheet declares an `--hd-*` property or carries
  a literal colour.
- **Colour footprint** (`colour-footprint.test.ts`): coral, brand-surface,
  gold (`favorite`) and the green / amber status tokens are used only by the
  components on a justified allow-list, and role names outside the palette
  (turquoise, band, slate) are refused. A design test fails on any hue outside cobalt, coral,
  ink, the status hues (red, green, amber) and the favourite's gold.
- **Contrast**: text ≥ 4.5:1, icons and the focus ring ≥ 3:1, measured on the
  values of the installed design package for every pair a component draws.
- **Accessibility scan** (`__tests__/components/a11y.test.tsx`): every exported
  component in each meaningful state. A new component missing from the ledger
  fails the test.
- **Keyboard contract**: the key matrix is in each component's JSDoc; its guard
  is `keyboard.test.tsx`.
- **Control sizes** (`control-size.test.tsx`): `Input`, `DateField`,
  `DateRange` and `Select` take their size from one mixin, and a text field
  never drops below 16px on a narrow or touch screen.
- **Public API**: the exports of each entry are compared with a baseline. A
  dropped name is **breaking** and surfaces as a build error at the consumer's
  next install. For a deliberate change: `npm run build`, then
  `node scripts/check-api.mjs --update`, and a line in the CHANGELOG.
- **Bundle size**: budgets in `.size-limit.js` for the main entry, `styles.css`,
  each sub-entry and single imports (`Button` alone, `DataTable` alone and with
  `DataTableColumnMenu` …). When `size-limit` turns red, measure what was added
  before raising a limit.
- **Sub-entry boundary**: `chat`, `charts`, `calendar` and `commerce` import the
  main entry by PACKAGE NAME only (`subentry-boundary.test.ts`); a relative
  path would bundle a second copy of the provider context and the modal stack.
- **No fading with opacity**: any `opacity` other than `0` / `1` fails
  (`passive-opacity.test.ts`); a disabled state is drawn with tokens.
- **Focus ring and motion scale**: stylelint rejects `outline` outside the
  `focus-ring` mixin and raw durations in component SCSS.

### Device guards: `npm run test:device`

```bash
npm run test:device:install   # WebKit and Chromium binaries (once)
npm run test:device           # ios (iPhone 14 · WebKit) + android (Pixel 7 · Chromium)
```

Layout and paint bugs of a phone (a collapsed sheet body, a bottom bar under
the keyboard) are invisible on a desktop and can only be measured in a real
layout engine. This run compares
numbers (height, overflow, focus, computed style), not pixels, so it needs no
reference files.

**Visual regression is not part of `verify`**: screenshots depend on the
platform (font rasterisation), and a reference made on macOS fails on the
ubuntu CI runner. References are stored per platform under
`__tests__/e2e/__screenshots__/{platform}/`.

> When refreshing references write `--update-snapshots=all`, not the bare
> flag: the bare flag writes only **missing** files and leaves mismatching ones
> in place while the run reports success.

### Releasing

Every push to `master` runs `.github/workflows/publish.yml`: it checks the formatting,
runs `npm run verify`, and publishes with the `NPM_ACCESS_TOKEN` repository
secret and npm provenance **when `package.json` carries a version that is not
on npm yet**; otherwise it skips. A published version gets a `vX.Y.Z` tag and a
GitHub Release whose notes are that version's section of `CHANGELOG.md`, so the
section must exist before the push.

## Design contract

Which element to use when, the surface ladder, colour roles, typography roles,
accessibility thresholds and the motion scale are in **`CLAUDE.md`**. That file
is normative for applications that use the library too. The visual language
itself (palette, type, logo) belongs to `@handijitcom/ui/design`.

<!-- handijit:about:start -->

## About Han Dijit

`@handijitcom/ui` is built and maintained by **[Han Dijit](https://www.handijit.com)**, a software company serving businesses across Türkiye: web, e-commerce, mobile, artificial intelligence, cyber security and enterprise software projects.

[www.handijit.com](https://www.handijit.com) · [All Han Dijit packages on npm](https://www.npmjs.com/org/handijitcom)
<!-- handijit:about:end -->

## License

MIT
