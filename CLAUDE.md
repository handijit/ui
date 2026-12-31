# @handijitcom/ui

Accessible React components of Han Dijit and the design tokens they are drawn with
(`@handijitcom/ui/design`). React 19 · TypeScript strict · SCSS Modules · Vite · Node 24.

This file is the contract of the library: which token a component draws with, the rules the guards
enforce, and what breaks when the code is changed carelessly. It is normative for the applications
that use the library; their documents record only what deviates from it.

- **Han Dijit's design and usage standard** (`instructions/handijit/TASARIM.md`, cited "TASARIM §n")
  is binding: where a default of this library differs from it, or from the design canvas it names,
  the library is fixed.
- **`docs/design.md`**: `@handijitcom/ui/design`, every token and its value in both themes, the theme
  model, the flat surface, fonts, logos, the TypeScript API. Its tables are tested against
  `src/design`.
- **`README.md`**: installation, theme, labels, router, the component catalogue with props, the use of
  each sub-entry.
- **`CHANGELOG.md`**: release history and migrations.

## Entries

- `@handijitcom/ui` (`src/index.ts`): components, hooks, helpers, `UISize`, `UIVariant`, `UiProvider`,
  `UiThemeScript`. `@handijitcom/ui/<kebab-name>`: one component (`/button`, `/chip-group`).
- `/styles.css`: all component CSS in one file; `/base.css` + `/components/<Name>/style.css`: the base
  and one file per component.
- `/chat` + `/chat.css` (`src/chat`): chat and tool interface components. `/charts` + `/charts.css`
  (`src/charts`): ten dependency-free SVG charts. `/calendar` + `/calendar.css` (`src/calendar`):
  `Calendar`.
- `/commerce` (`src/commerce/index.ts`): the storefront and parts-catalogue components; a program or a
  panel does not import it.
- `/format` (`src/helpers/format.helper.ts`): the display format helpers, importing nothing, for
  `react-server` code.
- `/design`, `/tokens.css`, `/fonts.css`, `/document.css`, `/tokens.scss`, `/tokens.json`, `/fonts/*`,
  `/logos/*` (`src/design`): the design tokens.
- `/scss` (`src/styles/_index.scss`): token aliases and mixins for a consumer's SCSS ("SCSS API").
- Peer dependencies: `react` and `react-dom` (≥ 18), `@handijitcom/utils` (^1), `react-bootstrap-icons`.

## Source layout and principles

- A component is `src/components/<Name>/index.tsx` + `index.module.scss`; the sub-entries are laid out
  the same way. The component's own public types (`BadgeTone`, `TabItem`) stay in its file: the
  contract stays next to the component.
- Shared types in `src/types/*.type.ts`, enums in `src/enums/*.enum.ts`, constants in
  `src/constants/*.constants.ts`, functions used in more than one place in `src/helpers/*.helper.ts`,
  hooks in `src/hooks/`, the provider, theme script and context in `src/theme/`, token aliases, mixins
  and base styles in `src/styles/` (`_variables.scss`, `_mixins.scss`, `base.scss`).
- A type or constant moved out of a component file is re-exported from the component (`Combobox`
  re-exports `types/combobox.type.ts`): no import path changes.
- KISS; DRY (a rule lives in one place); one reason to change per file; positioning and accessibility
  logic in `hooks/`, drawing in the component, colour and every scale in design; a new look is a new
  variant, not an `if` in the body; no prop without a caller (every prop is an API commitment); props
  and token objects are never mutated.

## Build

- `npm run build`: the design package (`build:design`: Rollup with `scripts/design`, then
  `verify-build.mjs` compares the built formats) → the main entry (`vite.config.ts`) → the sub-entries
  (`vite.{chat,charts,calendar,commerce}.config.ts` through `vite.subentry.ts`) → per-file declarations
  (`tsconfig.subentries.json`, `scripts/build-declarations.mjs`: Node-resolvable specifiers, `.d.cts`
  twins for `require`) → `build/scss` (`scripts/build-scss.mjs`) → `build-exports.mjs --check`.
- The main entry is built with Rollup `preserveModules`: one module and one `style.css` per component.
  `vite.modules.ts` writes `'use client'` back onto the output of each module whose source carries it,
  and inlines each CSS module's class map into its importer.
- The JavaScript never imports CSS and the facade has no side effects (Next's `optimizePackageImports`
  treats it as pure); the consumer chooses `styles.css` or `base.css` plus the per-component files.
- The `exports` map of `package.json` is generated (`npm run exports`) and never edited by hand; a
  component's sub-path is the kebab case of its folder.
- In the repository the package names resolve to the sources: `paths` in `tsconfig.json`,
  `moduleNameMapper` in `jest.config.mjs`, the playground's alias.
- `tsconfig.json` keeps `target: ES2023`: the esbuild of Vite 5.4 (0.21) does not recognise `es2024` in
  a tsconfig and silently falls back to its default. ES2025 APIs come from `lib: ESNext`.

## Verify, hooks, release

- `npm run verify`: `check:contrast` → `typecheck` → `lint` (ESLint, stylelint) → `test:coverage` →
  `build` → `check:types` (the built declarations as a `nodenext` consumer, ESM and CJS, `skipLibCheck`
  off) → `check:api` → `check:animations` (every animation name in the compiled CSS has a
  `@keyframes`) → `size-limit`.
- Coverage: a global floor (lines 89 · statements 86 · functions 80 · branches 75, about two points under
  the measured values) and a list of paths held at 100% in `jest.config.mjs`; a new file under such a
  path starts at 100%.
- `.githooks/pre-commit` (installed by `prepare`): Prettier, ESLint and stylelint on the staged files,
  then the whole Jest suite when `src` or `__tests__` changed. A missing tool or a Node older than
  `.nvmrc` stops the commit; the hook is never skipped, and a broken hook is fixed.
- `ci.yml` runs `format:check` and `verify` on pull requests. `publish.yml` runs on every push to
  `master`: when the `package.json` version is not on npm it needs the `## [x.y.z]` section of
  `CHANGELOG.md`, runs `format:check` and `verify`, installs the packed tarball (ESM and CJS), publishes
  with provenance (`NPM_ACCESS_TOKEN`), tags `vX.Y.Z` and creates the GitHub Release from that section.
  A version already on npm is skipped. A documentation-only change needs no version.
- Before the push of a version that touches a component's SCSS or markup, run
  `npx playwright test steady --project=desktop-behavior`: nothing on the screen moves by itself, and
  choosing an item moves none of its neighbours. `verify` cannot see it (jsdom has no layout); a red one
  stops the release.
- The version number follows semver as `instructions/technologies/NPM_PACKAGE.md` §15 defines it; a
  dropped name is a major.
- Not in `verify` (screenshots depend on the platform; run by hand after a visual change):
  `npm run test:visual` (`desktop` 1280×900 and `mobile` Pixel 7; references per platform under
  `__tests__/e2e/__screenshots__/`), `npm run test:device` (`ios` iPhone 14 WebKit, `android` Pixel 7
  Chromium: geometry, overflow, focus, computed style) and
  `npx playwright test --project=desktop-behavior` (`anchored-panel.spec.ts`,
  `scroll-containment.spec.ts`, `steady.spec.ts`). Refresh references with `--update-snapshots=all`; a difference under
  `maxDiffPixelRatio` 0.002 is not rewritten by `=changed`, so a small deliberate change deletes the
  section's reference and runs `=missing`.
- `npm run playground` is the component gallery (http://localhost:5273; `?solo=<Name>` draws one
  section). Every exported component has a gallery scenario and an axe scan.
- Sass compiled in Jest needs `/** @jest-environment node */` (dart2js Sass fails under jsdom). jsdom has
  no layout, no `visibility` and no canvas (`jest.setup.ts` stubs `getContext` to null): positioning,
  focus into a hidden surface and computed sizes are measured with Playwright.

## Guards

- `scripts/check-contrast.mjs`: the pairs the components draw ("Contrast gate").
  `scripts/check-api.mjs` with `scripts/api-baseline*.txt`: the exported names of every entry ("API
  commitments"). `.size-limit.js`: budgets of the main entry, `styles.css`, each sub-entry and single
  imports; only a full `verify` runs it. stylelint: no raw `ms` / `s` duration and no `outline` outside
  `focus-ring` in component SCSS.
- `__tests__/styles/` compiles the SCSS and holds the drawing rules: `design-contract.test.ts` (every
  `--hd-*` name in a stylesheet, an alias or TypeScript exists in `src/design`; no stylesheet declares
  an `--hd-*` property, a palette or a literal colour; breakpoints and layers are design's),
  `colour-footprint.test.ts` (coral, the brand surface, `favorite` and the success / warning hues only
  in the components of its allow-list, each with its reason; a stale allowance fails; removed role
  names cannot come back), `control-boundary.test.ts` (`border-control` only on the form controls it
  lists), `button-pairs.test.ts`, `passive-opacity.test.ts` (no `opacity` other than `0` / `1`),
  `tap-targets.test.ts` (the listed small controls carry `tap-target`; a new interactive component
  joins the list), `type-scale.test.ts`, `overlay-controls.test.ts` (the two-class rule),
  `scroll-containment.test.ts`, `scss-api.test.ts`, `dead-mixins.test.ts`, and the component layout
  rules named in the titles of the other files.
- `__tests__/`: `api-consistency.test.ts` (prop names; every `@deprecated` prop is listed under
  "Deprecated props"), `client-boundary.test.ts` (`'use client'` exactly where needed, the fixed
  server-drawable list), `subentry-boundary.test.ts`, `format-entry.test.ts`, `gallery-coverage.test.ts`
  and `components/a11y.test.tsx` (every exported component has a gallery scenario and an axe scan of
  each meaningful state), `components/keyboard.test.tsx` (the key matrix written in each component's
  JSDoc), `i18n/no-hardcoded-strings.test.ts` (no string literal in `src` carries one of the Turkish
  words it lists), `public-hygiene.test.ts` (this repository is public: the tracked files hold no
  `.claude/`, no absolute path of one machine and no name of a project that is not public),
  `__tests__/design/` (the tokens, their gates and the tables of `docs/design.md`).
- `__tests__/e2e/*.spec.ts` (Playwright, by hand): anchored panels, bottom sheets, scroll containment,
  the top layer, mobile layout, visual references.

## API commitments

- Every name an entry exports is a version commitment. `npm run check:api` compares the exports of the
  main entry, `chat`, `charts`, `calendar`, `commerce` and the SCSS module with
  `scripts/api-baseline*.txt` and fails on any difference. A deliberate change: `npm run build`,
  `node scripts/check-api.mjs --update`, and the change in `CHANGELOG.md`. Consumers depend on a caret
  range: a name dropped in a minor breaks their next install.
- Prop names (`api-consistency.test.ts`, every entry): a boolean starts with `is` / `has` (native names
  such as `disabled`, `required`, `open` excepted), an event with `on`; one name each for size, tone and
  variant (`sizing`, `scale`, `color`, `intent`, `kind`, `appearance` are refused); `className` and
  `testId`, no aliases.
- A renamed prop or a changed behaviour keeps the old path working, marks it `@deprecated` in its JSDoc
  and lists it under "Deprecated props"; when both are given, the new prop wins.
- A hook enters `src/index.ts` only with a caller outside the library (`useUiTokens`,
  `useStickToBottom`, `useVirtualList`, `hasOpenSurface`). `useDismissOnEscape`, `useAsyncSearch`,
  `pushModal` and `isTopModal` stay internal.
- The variant unions that feed a class name (`AlertTone`, `BadgeTone`, `BadgeVariant`, `ChipSize`,
  `CardMediaFit`, `ConfirmKind`, `IconButtonVariant`, `ModalTone`, `StatTrend`, `TimelineStatus`,
  `ToastTone`, `PositionSide`, `PositionAlign`, `UiColorScheme`) stay string unions: consumers pass plain
  strings (`<Badge tone="success">`) and an enum would stop those calls compiling. The
  wire-value-to-enum rule is for values that mirror a backend.
- A component module ends with
  `export default /*#__PURE__*/ memo(/*#__PURE__*/ named(Component, 'Component')) as typeof Component;`.
  A module-level call without `/*#__PURE__*/`, or a `displayName` assignment, is a side effect that keeps
  the whole dependency chain alive in a consumer's bundle (`size-limit` catches it).
- A budget in `.size-limit.js` is never raised to turn the gate green: measure what was added first. A
  new component is first asked whether it belongs in a sub-entry.

## Element choice

- **A choice or an action:** `Select` / `Menu`. A `listbox` says "one of n is selected", a `menu`
  "menu, 3 items"; actions in a listbox promise a lasting choice.
- **From a button or a right click:** `Menu` / `ContextMenu`, one surface (keyboard, focus, outside
  click); `ContextMenu` opens at the pointer and takes a header outside `role="menu"`.
- **How many options:** ≤ 7 `ChipGroup` or `SegmentedControl`, 5 and more `Select` (typed in from the
  eighth on), records of a server or of a long list `Combobox`, one flag `Checkbox`.
- **A filter or a view:** `ChipGroup` / `SegmentedControl`. A second press on a chip clears it; a
  segmented control has no "none".
- **Panels or a switch:** `Tabs` / `SegmentedControl`. `Tabs` binds a panel through `aria-controls`.
- **A form choice or a setting:** `Checkbox` / `Switch`. A checkbox is submitted, a switch applies at
  once, and a screen reader says which.
- **A known list or free values:** `Combobox` / `TagInput`.
- **An explanation or an action:** `Tooltip` / `Popover`. A tooltip is `pointer-events: none`: a link
  in it cannot be reached.
- **A narrow screen or a wide one:** `BottomSheet` / `Drawer`, a screen decision, not a preference.
- **Waiting for a decision:** `Modal` / `Popover`; a popover is not modal and does not trap the user.
  Dialog, drawer, page or wizard: TASARIM §4.
- **Steps or events:** `Steps` / `Timeline`. A step cannot fail, an event can.
- **Is the end known:** `Progress` / `Spinner`.
- **One section or a list of sections:** `Disclosure` / `Accordion`; `Accordion` draws each section as a
  `Disclosure`.
- **A record's state or a label:** `StatusBadge` (the state on its role's tint, TASARIM §7) / `Badge`
  (a count, a label such as "Yeni"). `StatusDot` carries a lasting state (connected, running) by name:
  `label` is required and visually hidden.
- **Empty, or failed to load:** `EmptyState` · `tone="error"`. Reading a network error as "no records
  left" leads to a wrong decision.
- **A row list, selection or action:** `ActionListItem isSelected` (`aria-pressed`, a lasting state) /
  `ActionListItem`.
- **Suggestions, choice or action:** `ChipGroup` (a reversible choice) / `PromptSuggestions` (an action,
  `onPick`).
- **Parts of a whole or a time line:** `SegmentBar` with `value` / with `from` + `to`, one image
  (`role="img"`); a full axis is a chart (`/charts`, "Sub-entries").
- **A count or a quantity:** `QuantityStepper` (whole units, two buttons) / `QuantityInput` (a `Qty4`
  that writes the unit's digits).
- **An amount shown or entered:** `MoneyText` (a storefront price: `Price`) / `MoneyInput`. The display
  writes formatted text, the field takes and gives a scaled integer; no float travels in either.
- **A calendar or a time line:** `/calendar` `Calendar` (work placed on hours and moved) / `Timeline` (an
  order of events).

## Design contract

### Colour

- The library declares no colour and decides no value: the palette, both themes and every value are
  design's (`docs/design.md`), loaded once by the application (`@handijitcom/ui/tokens.css`).
  `styles.css` and `base.css` declare no token. What the library decides is which token a component
  draws with.
- `src/styles/_variables.scss` is a list of aliases (`$primary: var(--hd-primary)`). A component writes
  the alias, never `var(--hd-…)` by hand and never a literal colour.
- `--ui-*` custom properties are component hooks (`--ui-button-radius`, `--ui-ring-color`,
  `--ui-header-height`, `--ui-bottom-bar-height` …) and animation names; none is a colour scale.
- A brand override is the application's: a `--hd-*` declaration in its own stylesheet
  (`:root[data-theme='dark']` for the dark value). The library declares none and takes no client palette
  (TASARIM §13).
- `data-theme` on any element re-themes its subtree (design re-declares the tokens on every theme
  selector). A component sets it only to be an island: `UtilityBar` (dark unless `tone="page"`),
  `LogoPlate` (light).

Who draws with what:

- **Cobalt** (`primary*`, `focus`, `link*`): primary action, link, selection, focus, progress;
  everywhere the interface colour is needed.
- **Coral** (`accent*`, `on-accent`): the conversion action (download, try, buy): `Button` `ACCENT`,
  `IconButton variant="accent"`; besides, the dot of `BrandBlueprint` and code strings in `CodeBlock`
  (`accent-text`).
- **Brand surface** (`brand-surface`, `on-brand-surface`, `brand-surface-*`): the brand's cobalt surface,
  the same in both themes: `BrandSurface` and what sits on it (`Button` `ON_BRAND` and the glow of
  `ACCENT`, `Eyebrow`, `StatStrip variant="brand"`, `EmptyState`'s disc).
- **Inverse** (`$inverse-*`, ink steps): a dark technical surface, the same in both themes:
  `TerminalOutput`, `CodeBadge`.
- **Status** (`info`, `success`, `warning`, `danger` × `-bg -fg -line -solid -on-solid`; `neutral-bg`,
  `neutral-fg`): a state (meanings: TASARIM §7), never an action. Drawn through `tint()` and the status
  components; `$success-*` / `$warning-*` are written directly only by the components of the footprint
  allow-list. `danger-solid` is also the destructive button.
- **`favorite`**: the one gold, a favourited product's filled mark (a 3:1 graphic); `FavoriteToggle`
  only.
- **Series** (`chart-1…6`): chart series, legend squares, category dots (`/charts`, `Legend`,
  `SegmentBar`); over three series, a legend plus direct labels, markers or dashes.
- **Neutrals** (`bg-*`, `border`, `border-strong`, `border-control`, `text`, `text-2`, `text-3`,
  `text-disabled`): everything else. `border-control` is the resting edge of a form control and
  nothing else.

Rules:

- A saturated fill is clickable. A state is a tint (`@include tint($tone)`: soft fill, matching line,
  readable text); an action is filled or framed. `Badge variant="solid"` is the one filled label (a
  count, a discount).
- One `PRIMARY` per view; `ACCENT` is the conversion action and nothing else (TASARIM §8).
- A price stays in the text colour (`Price`): the old price is struck through in `text-3`; the
  discount is a small solid badge in `discountTone`, `success` by default (`DealerPrice` follows).
- Selection is cobalt, a state is a tint with an icon or a text, a link is text: they differ by shape,
  never by hue alone (WCAG 1.4.1).

### Surfaces and elevation

| Component                                                       | Surface                 | Elevation                                                       |
| --------------------------------------------------------------- | ----------------------- | --------------------------------------------------------------- |
| `Card`, `Panel` (`card`, `panel` mixins)                        | `bg-surface` + `border` | none at rest                                                    |
| `Tile`, `SummaryCard`, a clickable `Card` or `StatCard`         | `bg-surface` + `border` | hover: up 2px, `shadow-2`, `border-strong`; pressed: `shadow-1` |
| `Popover`, `Menu`, `Tooltip`, select lists, `Toast`, `MegaMenu` | `bg-overlay`            | `shadow-2`                                                      |
| `Modal`, `Drawer`, `BottomSheet`, `CommandPalette`              | `bg-overlay`            | `shadow-3`                                                      |

- Depth is the border between page and surface (in dark also a colour step; the light page is white like
  its cards); a shadow says "this floats".
  `shadow-1` is the contact shadow of a small raised element: a switch thumb, the selected segment or
  status tab, a sticky toolbar, a pressed card.
- A floating layer sits on `bg-overlay`, never on `bg-surface`: in dark a shadow does not read, and
  `bg-overlay` is the step lighter than `bg-surface`.
- Known limit: a control filled with `bg-surface` (a field, a `SECONDARY` button) inside a dark dialog is
  darker than the dialog and reads as a well. There is no "surface on overlay" token and none is
  invented here.
- No frame inside a frame: a note inside a card is `Alert variant="inline"`. `Card` and `Panel isFlush`
  (on its body) write `data-ui-flush`; a framed table box directly inside (`DataTable`, `TableScroller`,
  the table skeletons) drops its frame through `@include inside-flush` (`:where([data-ui-flush]) > &`).
  `DataTable hasFrame={false}` is the explicit form.
- The flat surface (`<html data-surface="flat">`, light theme): the page is white like its cards and a
  card is separated by its `border` alone. A component draws the same tokens in both modes and never
  asks which one is on.
- Layers between components are design's `$z-*` (dropdown, overlay, modal, popover, toast, tooltip). A
  plain number is only local stacking inside a component's own stacking context.

### Radius

`radius-xs`: small marks and rows inside a surface (a menu item, a checkbox box, inline code).
`radius-sm`: controls (`Button`, `IconButton`, fields, `Chip`), and `Card` / `Panel` on a phone.
`radius-box`: a box inside a card or the sidebar. `radius-md`: `Card`, `Panel`, `Popover`, tables.
`radius-lg`: `Modal`, a bottom sheet's top corners, `BrandSurface`. `radius-pill`: `Button shape="pill"`,
the `Switch` track, `Badge`, progress bars. Values: `docs/design.md`. Two nested surfaces never share a
radius: inner = outer − padding, applied by hand (no mixin computes it).

### State layers

One rule set, `interactive-surface()`:

- **hover:** a veil of the text colour over the resting fill (`$state-hover`, 8%);
- **pressed:** the veil deepens (`$state-pressed`, 14%) and the element moves down 1px;
- **selected:** cobalt, never by fill alone: `primary-soft` + a cobalt line (`primary-line`; `primary`
  on `Chip`) + the label in `primary-text`. The mark of a control or of progress (checked `Checkbox`,
  `Radio`, `Switch`, the `Tabs` line, `Progress`, `Spinner`, `RangeSlider`, `Steps`, the current page)
  fills `primary`;
- **disabled:** the fill withdraws. A field: `passive-surface()` (`bg-raised`, `border`, `text-3`). A
  filled control (`Button`, `IconButton`, `Switch`): `bg-disabled` + `text-disabled`. A disabled
  selection drops cobalt for a `text-3` mark.

Further:

- The veil reads on every surface in both themes (it darkens a light surface and lightens a dark one);
  a fixed step colour reads only on the surface it was chosen for. A row with its own fill passes its
  three colours to the mixin.
- Rising surfaces (`Card`, `Tile`, `SummaryCard`) lift instead of changing fill; never a row, a menu
  item or a button.
- Fading with `opacity` is forbidden: it fades the text too and drops its contrast unmeasured. An alpha
  is a design value only in the brand surface's imagery.
- Forced colours turn tokens into system colours: `passive-text()` / `passive-surface()` write
  `GrayText`. A system colour is not inherited, so every child that writes its own colour asks for
  `GrayText` itself; native `:disabled` elements are covered by `base.scss`.
- `DataTable`'s resting sort arrow is not passive (the column can be sorted): `text-3` at rest, `text`
  when hovered or sorted, `GrayText` at rest in forced colours.

### Form controls

The resting edge of a form control is `border-control` (3:1 on every surface and on `bg-disabled`, WCAG
1.4.11), never `border` or `border-strong`: the edge is all that marks an empty control. The focus
border with its halo and the invalid `danger-solid` read against it. Buttons (`SECONDARY`, `IconButton`,
`Chip`, `Pagination`), separators, cards and table rules keep `border` / `border-strong`.

- `input-base` (`Input`, `PasswordInput`, `Textarea`, `Select`, `Combobox`, `DateField`, `TagInput`): the
  1px edge; hover mixes the edge 40% towards `text` (`color-mix`); disabled `passive-surface()`.
- `choice-control` (`Checkbox`, `Radio`, `TableCheckbox`): the edge; hover `text-2`; disabled
  `bg-disabled` + `border-strong`.
- `Switch`: the off track (the thumb is `bg-surface`); disabled `bg-disabled` + a `border-strong` line.
- `QuantityStepper`, `SegmentedControl`: the outer frame (inner separators stay `border`).
- `RadioCard`: the indicator circle (the card outline stays `border`; hover `border-strong`).
- `FileUpload` (the drop zone), `SignaturePad` (the pad), `PromptInput` (the box).

Sizes: `UISize` XSMALL 28 · SMALL 32 · MEDIUM 40 · LARGE 48 px; under `data-density="app"` the screen's
`PRIMARY` MEDIUM button is 44px. A field is 40px with `body` text on a desktop pointer and 44px with
`max(16px, body)` text on a narrow or touch screen (iOS Safari zooms into a smaller focused field and
never zooms back). `size="sm"` (`input-sm`) is 32px, so a SMALL button, a select and a field share one
toolbar line; a text entry keeps ≥ 16px on a narrow or touch screen. `sm` is for desktop toolbars: an
`<input>` has no pseudo-element, so it cannot complete the 44px target. Guard:
`components/control-size.test.tsx`.

### Buttons

| `UIVariant` | Drawn with                                                        | For                                                     |
| ----------- | ----------------------------------------------------------------- | ------------------------------------------------------- |
| `PRIMARY`   | `primary` fill, `on-primary` label                                | the primary action of the view                          |
| `ACCENT`    | `accent` fill, `on-accent` label                                  | the conversion action; glows on the brand surface       |
| `SECONDARY` | `bg-surface` + `border-strong`, text colour                       | the neutral second action ("Vazgeç")                    |
| `OUTLINE`   | cobalt frame, `primary-text`                                      | an encouraged navigation that is not the primary action |
| `SOFT`      | `bg-raised` fill                                                  | a secondary action inside a card                        |
| `GHOST`     | no surface, `primary-text`                                        | toolbar and inline secondary actions                    |
| `DANGER`    | `danger-solid` fill                                               | a destructive action (the confirmation of a delete)     |
| `ON_BRAND`  | `on-brand-surface` frame and label, `brand-surface-deep` on hover | the second action on the brand surface                  |

`IconButton variant`: `ghost` (default) · `secondary` · `outline` · `solid` · `accent` · `danger`;
`secondary` and `outline` equal `SECONDARY` and `OUTLINE` value for value in every state
(`button-pairs.test.ts`). The library's own chrome (the arrows of `Pagination` and `Carousel`, "scroll
to latest" of `ChatThread`) is `secondary`. Usage (one primary, labels, `danger` only on the
destructive path): TASARIM §8.

### Brand surface

`BrandSurface` is the brand's moment (a hero, a closing call, a sign-in side, a footer, an Open Graph
image), once or twice a page; never a card style or a section background.

- Fill `brand-surface`, text and rings `on-brand-surface`: the same cobalt and white in both themes. The
  gradient into `brand-surface-deep`, the white sheen (`glow`), the dot grid (`dots`) and the `artwork`
  slot (`BrandBlueprint`, hidden below the tablet width) are an inline SVG under the content,
  `aria-hidden`, never a CSS gradient (a consumer's e2e rejects computed gradients). SVG ids come from
  `useId`; the component renders on the server.
- Text on it is `on-brand-surface` only, with no secondary text colour (size and weight carry the
  hierarchy); the glow stays a sheen so that white text over it keeps 4.5:1.
- Its one action is `Button` `ACCENT` (glowing with `brand-surface-accent-glow`, there only); a second
  action is `ON_BRAND`, which hovers to `brand-surface-deep`, never to a white veil.
- `BrandSurface` writes `data-ui-brand-surface` and sets `--ui-ring-color`; `Heading`, `Eyebrow`,
  `EmptyState` and the `ACCENT` button read the attribute through `:where(…)` (no specificity). An
  application's own surface may carry it.
- Nothing on it moves. Forced colours hide the imagery and frame the region in `CanvasText`; print drops
  the fill and prints a framed region in ink.
- `Eyebrow`: mono capitals with rules (`start`, `center`); the capitals come from CSS, so the page needs
  `lang`, and a proper name passes `isUppercase={false}`. `StatStrip`: `page` (default), `card`,
  `brand`.
- Hooks: `--ui-brand-surface-radius`, `--ui-brand-surface-padding`, `--ui-brand-surface-artwork-width`,
  `--ui-eyebrow-tracking`.

### Link and focus

- A link draws the `link` role (`$link`, hovered `$link-hover`), `primary-text` by default; a brand whose
  links are not its primary colour overrides `--hd-link` / `--hd-link-hover` only. A link-like component
  writes `$link`, never `$primary-text` (`link-role.test.ts`).
- In running text (`Prose`, `Alert`, `Toast`, `SourceList`) a link is underlined; `TextLink` stands alone
  with its arrow and underlines on hover. A `TextLink` with `target="_blank"` reads a hidden
  `labels.newTab` and always carries `rel="noopener noreferrer"`; the note is the client part
  `TextLink/NewTabNote.tsx`, so `TextLink` stays server-drawable.
- The focus ring is `focus-ring()`: `focus` (cobalt), 2px, offset 2px, on `:focus-visible` only (a ring
  on a mouse click reads as a bug). Width and offset are hooks (`--ui-ring-width`, `--ui-ring-offset`);
  `$focus` reads `--ui-ring-color`.
- In a well (`bg-inset`) the ring is `$focus-inset` (`primary-text`): `focus` is under 3:1 on the light
  well. `CodeBlock` and anything else inside `bg-inset` passes `$focus-inset` to `focus-ring()`.
- A text field shows focus on its border plus a 3px halo (`$focus-halo`), an invalid field the same in
  red (`$danger-halo`). `outline: none` is written only where another indicator is drawn.

### Status tints

`@include tint($tone)`: `danger`, `info`, `success`, `warning`, `status-neutral`, `ink`, `neutral`; an
unknown tone is a compile error. A status-bearing component draws the five roles by meaning (TASARIM
§7): `StatusBadge`, `Badge`, `StatusDot`, `Alert`, `Toast`, `Modal`, `Calendar` events; `Progress` takes
`brand`, `success`, `warning`, `danger`. A domain state is the application's wording on a generic tone,
never a new colour. A tint's line is advisory: the text and the icon carry the meaning, and forcing 3:1
on the line would turn every badge into a framed label.

### Contrast gate

`scripts/check-contrast.mjs` (first step of `verify`) measures the pairs the components actually draw,
with the token values read from `src/design`, in light, dark and the light flat surface: text ≥ 4.5:1
(WCAG 1.4.3); focus ring, icons and state-carrying graphics ≥ 3:1 (WCAG 1.4.11). One recorded exception
(TASARIM §7): the white label on the resting coral (`on-accent` on `accent`, 3.99:1) is gated at
3.9:1; its hover and pressed fills pass 4.5:1. A pairing a component
starts to use is added there. A failing pair is fixed by drawing with another token, never with a
one-off colour and never by editing a value. `UI_CONTRAST_VERBOSE=1 npm run check:contrast` prints every
number. Advisory pairs (measured, printed, never failing):

- `text-disabled` on `bg-disabled`: the label of a disabled `Button` / `IconButton`; WCAG 1.4.3 exempts
  disabled controls. A disabled field (`passive-surface()`) stays readable.
- `focus` on `bg-inset`: under 3:1 in light, hence `$focus-inset`.
- `text-3` on `bg-inset`: tertiary text is not written in a well; `CodeBlock` comments use `text-2`.
- `primary`, `danger-solid`, `info-solid` on `bg-overlay`: in dark a bare status icon in that colour on a
  menu or dialog is under 3:1; a filled control is never the only carrier. The fix belongs to design,
  not to a local colour.
- `border`, `border-strong` on surfaces: hairlines; a card is separated by its border and its fill, a
  form control by `border-control`.
- `accent` on the brand surface and on `brand-surface-deep`: the coral button is identified by its label,
  never by its edge.

### Typography

- The roles and their values are design's (`docs/design.md`, "Typography tokens"); a component takes a
  whole role, never a size. `@include type($role)` writes family, size, weight, stretch, line height and
  tracking; `@include heading($role)` adds the text colour. An unknown role is a compile error.
- An interface uses the title roles: `title-1` page title (`page-title`, `Heading size="xl"`), `title-2`
  product or record title (`lg`), `title-3` section (`SectionHeader`, `md`), `title-4` dialog, empty
  state, card (`sm`), `title-5` a block inside a surface (`xs`). `display` and `h1`–`h4` are for
  marketing pages. `Heading` chooses level and size apart; `Text` draws running text, labels and figures
  (`body`, `small`, `caption`, `label`, `numeric`, `code`). Density values: TASARIM §6.
- A block title inside a surface is `block-title` (body size, semibold), never a heading role.
- A label is written as given (`Text variant="label"`); `overline` sets no capitals unless
  `--ui-overline-transform` / `--ui-overline-tracking` ask for them, and `overline-as-written` keeps a
  proper name as written.
- Mono is for codes (part, stock and order numbers: `Text variant="code"`, `CodeText`). Figures are
  tabular wherever they are compared; `Price`, `MoneyText` and `formatMoney` write the true minus
  (U+2212).
- The scale is closed (`type-scale.test.ts`): every compiled size and weight is a role, one of the three
  weights (regular, medium, semibold; a title role brings its own), an icon glyph size (`$icon-xs` …
  `$icon-xl`), a relative value, the text-entry floor or an `ALLOWED` entry with its reason.
- Overflow: titles clamp at two lines, cells, chips and labels at one, with an ellipsis and the full text
  in `title` (`maxLines`, `line-clamp`, `text-truncate`); a KPI label and its context wrap, never cut. A
  flex item that lays out text has `min-width: 0`. A box that clips a one-line label keeps room for the
  marks of Ö Ü İ Ç Ş Ğ (`diacritics.test.ts`).
- Icons come from `react-bootstrap-icons`, filled (`*Lg` where no filled twin exists), sized from the
  icon scale apart from the text size. Content icons (a category mark, a logo) come in as a `ReactNode`
  prop.

### Motion

- Durations and easing are design's: `$duration-fast` (hover, focus, colour, border, press),
  `$duration-base` (dialog, drawer, bottom sheet, `Disclosure`, `Progress`, `Toast`), `$duration-slow` (a
  long slide); `$ease-standard` for every transition. A component never writes a raw duration
  (stylelint); a missing step is added to design. A transition over 200ms reads as lag.
- Loop durations are the library's own and stay apart from the scale: `$duration-spin` 700ms,
  `$duration-shimmer` 1400ms, `$duration-pulse` 1600ms (`StatusDot`'s pulse is a fading halo around the
  dot; the dot itself stays solid).
- Entry and exit are symmetric: `surface-transition` (`@starting-style` +
  `transition-behavior: allow-discrete`); `::backdrop` has its own `backdrop-transition`
  (`dialog::backdrop[open]` never matches). An `animation` cannot delay `display: none`.
- Every animation honours `prefers-reduced-motion`; `tokens.css` collapses the durations, and code that
  animates from JavaScript checks the media query itself (`useReducedMotion`).

### Accessibility

- Thresholds: text 4.5:1; icons, the focus ring and a control's boundary 3:1; hairlines and passive fills
  advisory (WCAG 1.4.11 covers the visual information needed to identify a state).
- Colour never carries meaning alone (1.4.1): every state also has an icon, a shape or a text (the
  `Switch` thumb's position, the three marks of `Steps`, `Timeline`'s tick and cross, `Stat`'s arrow
  with its read text, `StatusDot`'s hidden name).
- A touch target is at least 44×44 (2.5.8): `@include tap-target` enlarges the hit area, not the box.
  Measured exceptions: `Calendar`'s short events, its month day number and "+N" (an event's height is
  its duration, every pointer action has a keyboard way, and a 44px `::after` would cover the cell's
  first event); `size="sm"` fields.
- A text entry on a narrow or touch screen never drops under 16px (`$font-size-control`);
  `e2e/mobile.spec.ts` measures the computed size over the whole gallery.
- Focus shows on `:focus-visible` and is never removed.
- A scrollable region is reachable by keyboard (2.1.1): `ScrollArea` measures its overflow and writes
  `tabindex` only when it scrolls.
- The library writes no text. Accessible names come from the `labels` contract: a prop, else
  `UiProvider labels`; an empty string is a deliberate choice that silences a text; a missing text warns
  in development (`resolveLabel`). The one fallback is `TagInput`'s duplicate announcement: without
  `duplicateLabel` and `labels.tagInput.duplicate` it reads "`<value>` zaten ekli". `SignaturePad` takes
  its texts as the required `labels` prop.
- Native elements are kept: `<dialog>`, `<input type="range|radio|checkbox|date|file">`, `<details>`. An
  imitation needs a measured defect, written in the component's JSDoc. The one imitation is `Select`
  (trigger or typed box + listbox: a native list cannot be styled or marked); a raw `<select>` is not written
  anywhere else. Number fields are text inputs, never `<input type="number">` (a float value, the
  Turkish comma refused under an English system locale, the wheel changing an amount).

## Implementation rules

- **Anchored surfaces are portalled.** `Menu`, `Popover`, `Tooltip`, `Combobox` and `Select` take
  viewport coordinates from `usePositioning` (`position: fixed` + `top` / `left`) and their container
  from `usePortalSurface` (`helpers/portal.helper.ts`): `document.body`, or the nearest open
  `<dialog>`; a modal dialog is in the top layer, so the surface joins it (`popover="manual"` +
  `showPopover()`). A `transform`, `filter`, `perspective`, `will-change` or `contain` ancestor becomes
  the containing block of a fixed descendant: an unportalled surface shifts by the ancestor's offset and
  is clipped by its `overflow`.
  - An outside-click check looks at both refs, the root and the portalled panel; with the root alone a
    `mousedown` in the panel closes it before the option's click (`Combobox.portal.test.tsx`).
  - A panel's width is `PositioningState.anchorWidth` (measured by `usePositioning`'s
    `ResizeObserver`), never a DOM read during render.
  - A surface is `visibility: hidden` until measured: its first focus waits for `isPositioned`, once per
    opening. Focusing the hidden surface fails silently in a browser while jsdom passes
    (`anchored-panel.spec.ts`).
  - `usePositioning` takes any `{ getBoundingClientRect }` anchor (a 0×0 point for `ContextMenu`); its
    `ResizeObserver` watches real elements only.
- **`tap-target` writes `position: relative`.** Include it first in a rule; a `position` the rule needs
  (`absolute`) comes after it, or it is silently overridden at equal specificity.
- **Two-class rule.** A rule that positions or displays another component's root (a class handed to an
  `IconButton`) carries at least two classes (`.stage .arrow`): the root's one-class rule can come later
  in `styles.css` and win. `overlay-controls.test.ts` scans every `<IconButton className={styles.x}>`.
- **A scroll container is a containing block.** Every rule with `overflow: auto | scroll` also writes
  `position` (`relative` when static): a visually hidden label (`position: absolute`) inside an
  unpositioned scroller escapes its clipping and stretches the scroll height of every ancestor. Clipping
  boxes (`overflow: hidden`) are out of scope; the fix is on the container, not in `visually-hidden`.
- **A table without a height of its own does not scroll up and down.** The tap area (`tap-target`) of a
  small control in the last row reaches under the table; the table keeps it (`contain: paint`), the box
  stays `overflow: auto`. A table capped or virtual is left alone.
- **Escape and the surface stack** (`helpers/focus.helper.ts`). Every surface consumes `Escape` in one
  order; `useDismissOnEscape` marks the consumed key with `preventDefault`. A page-level `Escape`
  listener asks `event.defaultPrevented || hasOpenSurface()`. `Toast` and `Tooltip` are transient
  entries: `hasOpenSurface()` counts keyboard owners only, `hasOpenSurface({ includeTransient: true })`
  counts them too. `<dialog>` surfaces close through `cancel` after the key event.
- **Dialogs.** `focusDialogContent` focuses `initialFocus` → `[data-ui-autofocus]` → the first meaningful
  element (React `autoFocus` runs before `showModal()`). The guard against an automatic on-screen
  keyboard runs on a touch-primary device only (`TOUCH_MEDIA_QUERY`) and never after an explicit
  `initialFocus`; `BottomSheet` always guards. On close the dialog closes first, then focus returns.
- **`Popover` focus.** Tab past its last element goes to the element after the trigger, Shift+Tab past
  the first to the trigger (it closes and notifies once); focus returns to the trigger only when it fell
  to `<body>` or was inside.
- **`Select` / `Combobox`** open a bottom sheet only on a narrow screen with a coarse pointer
  (`SHEET_MEDIA_QUERY`), a dropdown everywhere else. React focus events bubble through the portal: focus
  moving between trigger and panel is not a blur.
- **Server components.** A component with a hook other than `useId`, a browser API or an inline handler
  carries `'use client'`; any other carries none and is server-drawable. The server-drawable set is a
  fixed list in `client-boundary.test.ts`: losing a member is deliberate and goes into the CHANGELOG
  (the component becomes a client boundary again). A server-drawable component passes no function prop
  to a client component: a link `Button` / `IconButton` creates none, and a passive link is
  `aria-disabled` + `tabIndex={-1}` + `pointer-events: none`. `Button disabledReason` stays
  server-drawable (`type="button"` with no handler; the bubble is `::before`, the tap target `::after`).
- **`Button` has no default `type`**: inside a `<form>` it submits (the HTML default consumers rely on); a
  non-submitting button passes `type="button"`.
- **A canvas cannot read `var()`:** `useUiTokens` gives resolved token values and refreshes them when the
  theme changes.

## Component rules

- **`Pagination`:** `scrollTo="top"` scrolls the window instantly (never smoothly) after a page change,
  in both modes; never for the current page, a modified or non-primary click, or a `linkProps.onClick`
  that called `preventDefault` (the consumer's handler runs first, chained). The arrows follow the
  numbers' mode; an arrow at a boundary is a disabled button.
- **`Card`:** `fit` is `cover` (fills and crops), `contain` (default) or `inset` (contains at 85%,
  centred).
- **`Carousel`:** fixed columns of `itemWidth`; a short rail aligns to the start (no `fr`, no `minmax`:
  `Carousel.track.test.ts`). A responsive width comes from the consumer's media query through
  `--ui-carousel-item`; the inline default is `--ui-carousel-item-default`.
- **`Tooltip`:** `side` is a preference, flipped when it does not fit; `isPointerOnly` only for a copy of
  something already reachable (no tab stop on an `aria-hidden` image).
- **`Input`:** measures its prefix and suffix into `--ui-input-prefix-width` /
  `--ui-input-suffix-width` (`icon-md` before measuring); `prefix={0}` draws nothing; the native numeric
  `size` attribute is not in the types (`size` is the size name). **`Combobox`:** the box is the
  search field (no second one in the panel); caret, icon, spinner and the 24px clear button stand over it in
  `.combobox__box` (without a caret, a free text, the clear button stands at the edge), and the clear button is no tab
  stop. Leaving settles the text (`leave`): the one row it means, else
  it stays, marked `data-ui-unreadable`; nothing holds Tab, and an answer that comes later calls no focus back
  (`e2e/typed-choices.spec.ts`). With `text` it settles nothing. A marked row carries its whole name in `aria-label`.
  **`Select`** is a `Combobox` over `READ_MAX` (7) options.
- **`Field` and the form controls:** `id` names the messages `<id>-error`, `<id>-hint`;
  `aria-describedby` merges error, hint and passed ids, each once (`helpers/aria.helper.ts` `idList`);
  composites take `FieldChildProps` (README "Form fields"); `isReadOnly` (`aria-readonly`); a group-wide
  `isDisabled`.
- **`Spinner`, `Progress`, `Alert`:** `Spinner label=""` is decorative (`aria-hidden`, no role; a loading
  `Button` keeps `aria-busy`). `Progress` needs `label` or `aria-labelledby`. `Alert`'s action sits in
  the body and wraps under the text once the text would be narrower than `$alert-text-min`; its text takes the
  box's whole width, and an amount in it keeps its currency (`keepAmounts`).
- **Number fields:** `ScaledInput`, `MoneyInput` (`minorDigits`), `QuantityInput` (`Qty4`, `unitDigits`),
  `RateInput` (`Rate6`), `PercentInput` (`Pct2`): a safe integer or `null` in and out. The grammar is the
  data contract's (`helpers/scaled-number.helper.ts`, `constants/scale.constants.ts`, pinned by a vector
  table): a letter is refused, while
  a text of digits and signs that is no number the field takes ("-", "1.250.0", "12,5,5", past `max`) stays as typed
  and is `null` (`data-ui-unreadable`); a digit or a sign is never dropped in silence.
  The prop is `scaleDigits`. The four fixed-scale fields are server-drawable wrappers of the client
  `ScaledInput`.
- **`ToastHub` / `ToastPortal`:** the stack has one place, the window's bottom corner at the end of the line, at
  every width, on the page and over a dialog; `inset` (`--ui-toast-inset-*`) lifts it over a bar along the bottom.
  It never goes to a side, to the middle or to the top. `useClearPlace` moves it up the same edge over the controls
  under it (of the page, or of the open dialog with its whole `header` and `footer`), at most to the middle of the
  window; with no room it lies over the fewest, never over a dialog's bar while there is another place. A stack that
  stands clear is not moved by a notice that comes or goes. A notice takes the place of the one with the same `key`,
  a plain success of the one before it; that one stays 2.5 s instead of 4 over a control or a table's cell. A notice
  with an `action` is never dropped for another (three are drawn, an older one waits), and errors and actions keep
  their own time. `ToastPortal` waits for the mount. Measured in `e2e/notices.spec.ts`.
- **`CommandPalette`:** `onSelect` runs after the `<dialog>` has closed and focus has returned; `hotkey`
  (`'mod+k'`) + `onOpen` open and close it, and do nothing while another modal surface is open.
- **`Menu` items:** a passive item carries `disabledReason` (`aria-disabled`, reached by the arrows); a menu
  whose items are all passive still opens, focus on its first item.
- **`ContextMenu`:** shares `MenuSurface` with `Menu`; opens below-right of the point, flipped and clamped
  to the viewport; a `<span hidden>` finds the nearest open `<dialog>` as portal target; the `header`
  sits outside `role="menu"`, linked by `aria-describedby`; focus returns to the element focused before
  opening. The caller calls `preventDefault()` on `contextmenu`, passes
  `point = { x: clientX, y: clientY }` and ignores events bubbling from the portalled menu
  (`event.currentTarget.contains(event.target)`).
- **`SearchField`:** a search, never a select (icon, clear button, no caret). A GET form first (Enter
  without a chosen suggestion submits `name=query` to `action`, before hydration too), a combobox second
  (the input keeps focus; suggestions are `role="option"` links driven by `aria-activedescendant`).
  Escape closes, a second Escape clears; a match is marked by weight. `variant="filled"`: `bg-inset` with
  a transparent border, `bg-surface` + focus border and halo on focus. No request of its own beyond
  `debounceMs`.
- **`ProductCard`, `ProductRow`, `productColumns`:** one product in three layouts from the same parts
  (`StockStatus`, `VehicleTypeList`, `CodeText`, `AddToCart`): equal heights with aligned feet; a visitor
  sees the same layout with a sign-in prompt for the price; the name is the link (the image repeats it
  for the pointer only); stock is colour, shape and words, its breakdown a tooltip; add to cart is
  `PRIMARY`; one state per table cell, a second is `StatusCell`'s icon.
- **`DealerPrice`:** net excluding VAT leads, VAT included under it, the list price struck in `text-3`,
  the percent the one solid badge, the amount a tint; `sm` is two lines (list price and discount have
  their own columns).
- **`AddToCart`:** one control (`--ui-stepper-height` equals the button); in the cart with `onUpdate`
  the button becomes a status (info tint); the confirmation is one 4% swell (`ui-confirm`, transform
  only) plus a status sentence. `size="sm"`: min-content, max-content and drawn width are one number
  (`intrinsic-width.test.ts`).
- **`FacetSection`:** reserves the room of "clear" whenever `onClear` is given, so the header never
  moves; `FacetOption.media` is decorative.
- **`DataTable`:** in data mode the first column, with the selection box before it, stays in place once the table is
  wider than its box (`countLead`): never by default over half of the box, never beside a column that asks for the start
  edge, and `isSticky: false` turns it off. Cells wrap unless the provider says `hasOneLineCells`; `isWrapped` is the
  column's exception. The arrows on the heading row are `aria-hidden`: the box itself is the keyboard's
  (`e2e/wide-table.spec.ts`). At the start of the scroll the edge cuts no column: `fitColumns` widens the ones in sight
  through `--ui-data-table-fit` on their heading cells, the last with room for the arrow. Sticky start and end columns stack by measured header widths; their shadow is a
  `box-shadow` shown only while content is hidden on that side; a sticky cell paints its own ground. A
  row click ignores ARIA widgets, `summary`, `[data-ui-row-ignore]` and a click that ends a text
  selection. The empty message never shows while `error` is set. A row whose press, or an item of the
  `Menu` in it (`row-context.ts`), answered a promise is `aria-busy` and takes no press until it settles.
- **`Table`:** a cell keeps `--ui-table-cell-min-width`; up to tablet portrait the table is `max-content`
  wide and wraps a cell at `--ui-table-cell-max-width`, so a phone scrolls it in `TableScroller`.
- **`VehicleTypeTile`, `LogoPlate`:** a picture cut for white stands on `$media-white` (the scale's
  white) in both themes. `LogoPlate` is a `data-theme="light"` island and never filters its image
  (`filter`, `mix-blend-mode`, `opacity`).
- **`AppShell`:** side layout: the shell is the window and only the content pane scrolls
  (`shell-window.test.ts`); the menu's rows are 36px in a window lower than 800px, and a rule marks rows left under its edge; `isCollapsible`. `layout="top"`: `AppShellNav` draws `TopNav` from the same
  data (a group is a `Popover` of links, not an ARIA menu); overflow is measured on a hidden mirror row
  (`countFittingItems`); below the tablet width the side drawer opens; the `<header>` sticks with the
  measured utility strip as negative offset (`--app-utility-height`). `--ui-header-height` is the sticky
  band's height. **`UtilityBar`** is the one strip, a `data-theme="dark"` island unless `tone="page"`,
  server-drawable; `isContained` copies `PageContainer`'s widths.
- **`MegaMenu`:** `hasOverflowMenu` measures a hidden mirror inside a clipped box; the bar is
  `overflow-x: clip`, never `hidden` (that would cut the hanging panels); "More" reuses the drawer's
  list.
- **`Ticker`, `HeroSlider`:** `Ticker` moves with CSS (`ui-marquee`, two copies, the copy `aria-hidden`
  with links at `tabindex=-1`) and rotates on a timer under reduced motion. `HeroSlider` is one slide per
  view on a timer (paused by its button, hover, focus inside, off-screen, a hidden tab, reduced motion),
  not a `Carousel` option.
- **`Gallery`, `StickyActionBar`, `CompareTray`:** `ratio` / `thumbnailRatio` (`GalleryRatio`) write
  `--ui-gallery-ratio` / `--ui-gallery-thumb-ratio`, nothing when omitted. The bottom bars stand on
  `--ui-bottom-bar-height` (the host's own fixed bar, 0 by default).
- **`StatusTabs`, `StatCard`:** `StatusTabs` is in link mode without `onChange`, and a tab may carry its
  own `href` (a server component cannot pass `buildHref`). `StatCard`'s label and context wrap; nothing
  inside is wider than the card; values of a row share one baseline.
- **`NextStepBar`, `RecordLink`:** print (`isPrintAction`) and `secondary` actions are visible buttons,
  at most `VISIBLE_SECONDARY_MAX`, print first; the rest go to "more actions" (`splitActions`). Every
  reference is a link: `RecordLink`, `ReadOnlyValue onOpen` (TASARIM §6).
- **`FormGrid`, `FormDialog`:** `FormGrid` owns the form layout and reads its own width (container query:
  one field a row under 520px, at least half a row under 1100px). `FormDialog` takes its width from the
  count of the innermost `[data-ui-form-cell]` cells holding a control (else `[data-ui-form-field]`).
  `isMainActionKey`, `focusFirstInvalid`, `isOneLineField` are the one definition of "Enter runs the
  main action"; `FORM_DISCARD_TEST_ID` marks the discard question for qa and
  `FORM_DISCARD_CONFIRM_TEST_ID` the button of it that closes without saving. With `labels.formDialog.discardSave`
  the main button, which has the first focus, saves the form (or keeps editing while the save is disabled); it never
  throws away what was typed. Its submit is heard on the form itself and stops there, and a `FormDialog` inside another one is drawn
  into that one's `<dialog>`, beside its form: a form in a form saves neither or both.
- **Density:** `[data-density="app"]` is a token mode of `tokens.css` plus the `$density-app` selector
  (`:where(…)`) where a component changes a height; no stylesheet of the library declares a custom
  property for it.
- **QA markers** are contracts of `@handijitcom/qa`: `data-qa-kind="money"` (`MoneyText`, `Price`, money
  cells of `DataTable`), `data-qa-native` (`FileUpload`, the print button of `ExportActions`),
  `data-tour-*` (`Tour`).
- **`Tour`, `TourMotion`:** the spotlight is one box with a 200vmax `$scrim` shadow; transparent blocks
  stop the pointer (one over the screen, or four around an interactive target); presence is read after
  render (`checkVisibility`), and a missing step is skipped and left out of the count; the card is keyed
  by the step `id`; the spotlight follows its target when the page changes around it. `TourMotion` moves `<g>` groups only (a CSS transform on a shape replaces its
  `transform` attribute), uses no SVG ids, draws one scene per variant and stops every animated class
  under `.motion--still` and reduced motion.
- **`SignaturePad`:** strokes live in the exported image's pixels (backing store `width` × `height`,
  scaled by CSS); the screen ink is `text` (`useUiTokens`), the export ink `exportInk`, the light
  theme's `text` read from a `data-theme="light"` probe at export time; the canvas is `role="img"`, and
  the keyboard's part is the two native buttons.
- **`FileUpload`, `Disclosure`:** a file with `previewUrl` is a thumbnail with optional tag chips. A
  `Disclosure` header's hover is inset (transparent border, `background-clip: padding-box`, a radius
  concentric with the frame).

## Sub-entries

- **Boundary** (`subentry-boundary.test.ts`): a sub-entry takes everything of the main entry by the
  package name (`@handijitcom/ui`, external in its build). Relative imports reach only stateless helpers
  (`class-name`, `component`, `label`, `text`), types, constants, SCSS and the entry's own files; the
  `@/` alias is refused (it stays unresolved in the per-file declarations). No sub-entry imports another
  and the main entry imports none. A relative import into the main entry builds green and bundles a
  second copy: a second `theme/context` (the provider's labels and router go missing), a second
  `focus.helper` (the modal stack splits and `Escape` closes the wrong surface), a component's CSS
  twice.
- Each sub-entry is one bundle (`vite.subentry.ts`; `chat`, `charts` and `calendar` with a
  `'use client'` banner, `commerce` without), with its own API baseline and budget. Its declarations come
  per file from `tsconfig.subentries.json`.

### `/chat`

- **`ChatThread`:** sticks to the end, "scroll to latest", a bottom dock. Streamed tokens are not read
  (no `aria-live`, not `role="log"`); one sentence when a reply is done (`labels.chat.replyReady`).
- **`ChatMessage`** (`author`): the user's bubble is `bg-raised`; actions show on hover and on
  `:focus-within`, by colour.
- **`PromptInput`:** Enter sends, Shift+Enter breaks the line, Enter during IME composition does not
  send; Escape stops the stream unless a surface is open; send is `IconButton variant="solid"`.
- **`PromptSuggestions`:** a grid of actions (`onPick`), not a choice. **`Prose`:** typography only;
  parsing (markdown, KaTeX) is the consumer's.
- **`ReasoningBlock`** + `ReasoningText`: open while the turn runs, closed when it ends, unless the user
  toggled it. **`ToolCall`** + `ToolCallSection`: a status dot plus a read text
  (`labels.chat.toolStatus`); running is a neutral pulse.
- **`TerminalOutput`:** `inverse-*`, sticks to the end; stderr carries a hidden prefix
  (`labels.chat.stderr`).
- **`SourceList`** + `Citation`: a citation's name is `labels.chat.citation(n)`. **`MessageActions`:**
  `role="toolbar"` (arrows, Home, End).
- **`AppBar`** writes its height to `--ui-header-height`. **`ActionList`** is virtual with `rowHeight`
  (`aria-posinset`, `aria-setsize`).
- **`SegmentBar`** is one image whose name reads every part; **`Legend`** and **`DescriptionList`** take
  `tone`.
- **`CodeBlock`** highlights and formats by itself, with no dependency:
  - One combined regular expression per language, one pass, built on first use. No lookbehind (Safari
    before 16.4 throws while building the expression); `/` is a regular expression or a division by
    context; a property access is never a keyword; a Rust lifetime opens no string; an unclosed comment
    or string runs to the end (a streaming block keeps its colours on the right side). Output is
    `<span>` + class. An unknown language and a text over `HIGHLIGHT_LIMIT` (20 000 characters) stay
    plain.
  - JSON is re-indented over the text, never through `JSON.parse` + `stringify` (that rounds integers
    over 2^53, decodes escapes and drops duplicate keys); invalid JSON is left as it is. Edge blank lines
    are trimmed; other languages keep their indentation. The copied text is the shown text.
  - `html` (for example Shiki's output) replaces the built-in path; its safety and its colours
    (`--shiki-light` / `--shiki-dark` through `light-dark()`) are the caller's, and `code` is then copied
    as given.
  - Colours are tokens measured on `bg-inset`: keyword, tag, diff header `primary-text`; string, regular
    expression, number, literal, constant `accent-text`; call, property, attribute, variable `text`;
    type, class, JSX component `text` at medium weight; comment (italic) and punctuation `text-2`; diff
    `+` / `-` lines `primary-text` / `danger-fg`.

### `/charts`

Ten charts; scales, statistics and paths are pure functions in `src/charts/core/`. Which one:

- `LineChart` a trend / `AreaChart` parts of a total (an area promises a volume; unstacked areas cover
  each other).
- `BarChart` discrete categories / `Histogram` bins of a continuous variable (its bars touch).
- `ComposedChart`: two measures of different units; the right axis is drawn only when a series uses it.
- `PieChart` up to six parts, `BarChart` beyond (the categorical palette repeats after six).
- `BoxPlot` groups compared / `Histogram` the shape of one group. `Heatmap` two categorical axes /
  `ScatterPlot` two numeric axes. `RadarChart`: three or more axes on one scale (different units are
  normalised to 0–100 first).

The frame (`core/ChartFrame.tsx`) gives every chart the same contract; a new chart writes none of it:

- `<svg role="img">` + `aria-label`, a description by `aria-describedby`; one tab stop (none without
  items); arrows, Home, End, Escape, ↑ / ↓ by row in a grid (`columns`); the reached item is announced
  (`useAnnounce`) and the tooltip is `aria-hidden`.
- A hidden data table (caption = the chart's name, first cell `th scope="row"`, a missing value `—`). The
  hiding class sits on the table's wrapper: a `<table>` ignores `width: 1px` and would widen the page.
- The width is measured from the container before paint; 640px until then, which is the preferred width
  in a content-sized container: give the container a width or pass `width`.
- Legend toggles (`aria-pressed`): a hidden series is a hollow square with a struck name; the last
  visible series cannot be hidden.
- One pointer listener, one hit test per frame; the heavy plot is memoised and only the highlight layer
  redraws. The tooltip's horizontal position is measured: `inward` (cartesian) flips, `outward` (pie,
  radar) clamps; physical `left` (SVG coordinates do not mirror in RTL).
- Colours `chart-1…6` through `core/palette.ts` (`cssVar`), `muted` = `text-3`, tints by `color-mix`;
  no coral and no brand surface.

Data rules: `null` breaks a line (missing is not zero) and a lone value between gaps is drawn as a
marker; a bar or area chart keeps zero in the domain; positive and negative values stack apart; the
layout is horizontal only when every series is a bar; the curve is monotone cubic (Fritsch–Carlson, no
overshoot); a whisker ends on an observation (Tukey, 1.5 × IQR); the last histogram bin includes the
maximum; a zero or negative pie value opens no slice but stays in the table; a `NaN` / `null` heatmap
cell is empty (dashed edge); band scales are keyed by index (two rows with one name stay two bands);
every heatmap has its own gradient id (`useId`); radar scale numbers thin out when the rings crowd. The
axis never uses `formatValue` (that writes the tooltip, the announcement and the table): axis labels are
short and unitless, the unit is in the chart's name, and `tickLabels` takes the whole tick list so the
digits follow the finest step. Floating-point steps carry a `1e-9` tolerance. `Math.min(...data)` /
`Math.max(...data)` are forbidden over data (`RangeError` past the argument limit): `extent` in
`core/stats.ts`.

### `/calendar`

`Calendar`: month, week and day; resource columns; drag to move and stretch; a keyboard way for both.

- No day arithmetic and no time zone: times are the data contract's wall-clock text and the days to draw
  are a prop; the calendar compares `YYYY-MM-DD` texts and turns `HH:MM` into minutes.
- Controlled, refusing by not applying: `onEventChange` proposes and a move stands only when `events`
  carries it, so no ghost copy is left.
- Roving focus: one tab stop; arrows walk the events; ⌘/Ctrl + arrows move, ⌘/Ctrl + ⇧ + ↑ / ↓
  stretch; focus follows the moved event and the move is announced once `events` carries it.
- A drag listens on `window` for that drag: the source stays (dashed) while a preview draws in the target
  column; the click that ends a drag is swallowed for one task; Escape during a drag is captured on
  `window` with `stopPropagation`, so a drawer around the calendar stays open.
- No virtualisation: the grid is bounded by its days and hours (`__tests__/calendar/performance.test.tsx`
  holds the budgets); a long list uses `useVirtualList`.
- `CalendarResource.detail` + `tone`, or `renderResource`: a header tone never stands alone. `bands`
  (`CalendarBand`) draw strips beside the hours and shaded stretches across the columns, with
  `pointer-events: none`.

### `/commerce` and `/format`

- `/commerce` re-exports the storefront and parts-catalogue components of the main entry by the package
  name: no second copy and no `'use client'` banner, so server-drawable parts stay server-drawable. The
  same names in `src/index.ts` are marked `@deprecated` there.
- `/format` is `src/helpers/format.helper.ts`, loaded by server code under the `react-server` condition
  where React has no `createContext`: the module imports nothing (`format-entry.test.ts`).

### SCSS API

`@use '@handijitcom/ui/scss' as ui;` gives the token aliases (`ui.$primary` is `var(--hd-primary)`, so the
theme switches at runtime), the breakpoints (`$breakpoint-sm` 640 · `-md` 768 · `-lg` 1024 · `-xl` 1280)
and the mixins. Source `src/styles/_index.scss` (forwards `variables` and `mixins`), built into
`build/scss/` (a closed list of three files) by `scripts/build-scss.mjs`, exported with the `sass`,
`style` and `default` conditions.

- The module emits no CSS rule when `@use`d: `base.scss` stays out, because the consumer already loads
  `styles.css` (`scss-api.test.ts`).
- Every `$variable` and `@mixin` name is a version commitment (`scripts/api-baseline.scss.txt`).
- Every mixin is used inside the library; one kept only for consumers enters `KEPT_FOR_CONSUMERS` in
  `dead-mixins.test.ts`.

## Deprecated props

Each keeps working unless its row says otherwise; when both props are given, the new one wins.

| Prop                    | Use instead                                                                    |
| ----------------------- | ------------------------------------------------------------------------------ |
| `Card.isContained`      | `fit` (`isContained` → `fit="contain"`, `isContained={false}` → `fit="cover"`) |
| `Carousel.itemMinWidth` | `itemWidth` (the value is the card's width, not a minimum)                     |
| `ConfirmDialog.kind`    | `variant`                                                                      |
| `TagInput.values`       | `value`                                                                        |
| `Toast.placement`       | nothing: the notices have one place, and the prop changes nothing              |
| `Toast.top` (`inset`)   | `bottom`; the prop changes nothing                                             |
| `Tooltip.position`      | `side` (a preferred side, flipped when it does not fit)                        |
