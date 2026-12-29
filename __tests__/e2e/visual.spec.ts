import { expect, test } from '@playwright/test';

import { SOLO_ONLY } from '../../playground/solo';

const THEMES = ['light', 'dark'] as const;

for (const theme of THEMES) {
  test.describe(`${theme} tema`, () => {
    test('ızgara', async ({ page }) => {
      /* One test shoots every section (over 160): the default 30s is one page's. */
      test.setTimeout(180_000);

      await page.goto(`/?theme=${theme}`);

      await page.evaluate(() => document.fonts.ready);

      const names = await page
        .locator('[data-gallery]')
        .evaluateAll(nodes => nodes.map(node => node.getAttribute('data-gallery') ?? ''));

      expect(names.length).toBeGreaterThan(0);

      /* Each section starts on a whole pixel: one that grew does not redraw the text of all below it. */
      await page.locator('[data-gallery]').evaluateAll(nodes => {
        for (const node of nodes) {
          const top = node.getBoundingClientRect().top + window.scrollY;
          const margin = parseFloat(getComputedStyle(node).marginTop);
          (node as HTMLElement).style.marginTop = `${margin + Math.ceil(top) - top}px`;
        }
      });

      for (const name of names) {
        const section = page.locator(`[data-gallery="${name}"]`);

        await expect(section).toBeVisible();
        await expect(section).toHaveScreenshot(`${name}-${theme}.png`);
      }
    });

    for (const name of SOLO_ONLY)
      test(`${name} — kipsel`, async ({ page }) => {
        await page.goto(`/?solo=${name}&theme=${theme}`);
        await page.evaluate(() => document.fonts.ready);

        await expect(page).toHaveScreenshot(`${name}-${theme}.png`, { fullPage: false });
      });

    test(`RTL — ${theme}`, async ({ page }) => {
      await page.goto(`/?theme=${theme}&dir=rtl`);
      await page.evaluate(() => document.fonts.ready);

      await expect(page).toHaveScreenshot(`rtl-${theme}.png`, { fullPage: false });
    });

    test(`zorlanmış renk kipi — ${theme}`, async ({ page }) => {
      await page.emulateMedia({ forcedColors: 'active', colorScheme: theme });
      await page.goto(`/?theme=${theme}`);
      await page.evaluate(() => document.fonts.ready);

      await expect(page).toHaveScreenshot(`forced-colors-${theme}.png`, { fullPage: false });
    });
  });
}
