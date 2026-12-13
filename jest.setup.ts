import '@testing-library/jest-dom';
import { toHaveNoViolations } from 'jest-axe';
import { TextEncoder } from 'node:util';

/*
 * Eksen eslesticisi GLOBAL kaydedilir: `axe` ile taramak isteyen her test dosyasi ayrica
 * `expect.extend` yazmak zorunda kalmasin.
 */
expect.extend(toHaveNoViolations);

/*
 * jsdom has no `TextEncoder`. The design tokens are loaded from source in the tests
 * (`@handijitcom/ui/design` → `src/design`), where the CSP hash of the theme boot script is
 * computed at import time; the published build carries it as a literal.
 */
if (typeof globalThis.TextEncoder === 'undefined') globalThis.TextEncoder = TextEncoder;

/* jsdom `<dialog>`i uygulamıyor: `showModal()` ve `close()` tanımsız. */
if (typeof HTMLDialogElement !== 'undefined') {
  if (!HTMLDialogElement.prototype.showModal)
    HTMLDialogElement.prototype.showModal = function showModal(this: HTMLDialogElement) {
      this.open = true;
    };

  if (!HTMLDialogElement.prototype.close)
    HTMLDialogElement.prototype.close = function close(this: HTMLDialogElement) {
      this.open = false;
      this.dispatchEvent(new Event('close'));
    };
}

/*
 * jsdom yerleşim (layout) yapmıyor, dolayısıyla `scrollIntoView` de yok. `Select` ve `Combobox`
 * etkin seçeneği görünür alanda tutmak için onu her ok…
 */
/* Node ortamında koşan testler (sunucu çizimi) DOM'suz: yamalar yalnızca jsdom'da. */
const hasDom = typeof window !== 'undefined';

if (hasDom && !Element.prototype.scrollIntoView) Element.prototype.scrollIntoView = () => {};

/* `visualViewport` jsdom'da yok; `useSheetViewport` onsuz sessizce çıkar. */
if (hasDom && !window.matchMedia)
  Object.defineProperty(window, 'matchMedia', {
    writable: true,
    value: (query: string) => ({
      matches: false,
      media: query,
      onchange: null,
      addEventListener: () => {},
      removeEventListener: () => {},
      dispatchEvent: () => false,
    }),
  });

/*
 * jsdom has no canvas: `getContext` logs "not implemented" and answers null. A component that
 * draws (`SignaturePad`) checks for null; the stub keeps the log out of every test. A test that
 * looks at the drawing spies on `getContext` with a recording context.
 */
if (hasDom) HTMLCanvasElement.prototype.getContext = (() => null) as never;
