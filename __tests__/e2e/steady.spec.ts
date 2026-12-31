import { expect, type Page, test } from '@playwright/test';

/*
 * NOTHING MOVES BY ITSELF: an opened dialog, a count that comes later and a chosen tab leave the
 * rest of the page where it was. Windows' scrollbars take room; Chromium draws such a bar on every
 * system once the page styles it, so the 15px one is measured on a Mac too (its gutter stays the
 * system's: none on a Mac, where the padding keeps the width).
 */
test.use({ launchOptions: { ignoreDefaultArgs: ['--hide-scrollbars'] } });

const BAR = '::-webkit-scrollbar { width: 15px; height: 15px; background: #eee; }';

const withClassicBars = (page: Page, more = '') =>
  page.addInitScript(css => {
    const sheet = new CSSStyleSheet();
    sheet.replaceSync(css);
    document.adoptedStyleSheets = [...document.adoptedStyleSheets, sheet];
  }, BAR + more);

/** The width the page's content has: a block in it, inside the body's padding. */
const pageWidth = (page: Page) =>
  page.evaluate(() => {
    const block = document.body.appendChild(document.createElement('div'));
    const { width } = block.getBoundingClientRect();
    block.remove();
    return width;
  });

for (const [name, css, width] of [
  ['a page without a scrollbar', '', 1280],
  ['a page with a scrollbar', 'body { min-height: 3000px; }', 1265],
] as const)
  test(`${name} is as wide behind a dialog as without it`, async ({ page }) => {
    await withClassicBars(page, css);
    await page.goto('/?solo=ToastHub&dialog=sm&notices=0');
    await expect(page.getByRole('dialog')).toBeVisible();
    const behind = await pageWidth(page);
    await page.keyboard.press('Escape');
    await expect(page.getByRole('dialog')).toBeHidden();

    expect(await pageWidth(page)).toBe(width);
    expect(behind).toBe(width);
  });

const lefts = (page: Page) =>
  page
    .getByRole('tab')
    .evaluateAll(tabs => tabs.map(tab => Math.round(tab.getBoundingClientRect().left * 10) / 10));

test('the status tabs stay where they are when their counts come', async ({ page }) => {
  await page.goto('/?solo=StatusTabs&counts=later');
  await page.evaluate(() => document.fonts.ready);
  const before = await lefts(page);
  await page.getByRole('button', { name: 'Sayıları getir' }).click();
  await expect(page.getByRole('tab').first()).toHaveText(/\d/);

  expect(await lefts(page)).toEqual(before);
});

test('choosing a status tab moves none of the others', async ({ page }) => {
  await page.goto('/?solo=StatusTabs&counts=later');
  await page.evaluate(() => document.fonts.ready);
  const before = await lefts(page);
  for (const tab of await page.getByRole('tab').all()) {
    await tab.click();
    expect(await lefts(page)).toEqual(before);
  }
});

/** Every item of the row and the marks between them, by where it stands. */
const placesIn = (page: Page, row: string) =>
  page.locator(`[data-row="${row}"]`).evaluate(element =>
    [...element.querySelectorAll('a, button, li, label, [role="tab"], [role="radio"]')].map(
      item => {
        const { left, width } = item.getBoundingClientRect();
        return [left, left + width] as const;
      },
    ),
  );

for (const row of [
  'Tabs',
  'TabsCard',
  'StatusTabs',
  'ChipGroup',
  'SegmentedControl',
  'MegaMenu',
  'Steps',
  'RecordHeader',
  'Pagination',
  'AppShell-stacked',
  'AppShell-inline',
])
  test(`choosing another item of ${row} moves none of them`, async ({ page }) => {
    await page.goto('/?solo=Chosen');
    await page.evaluate(() => document.fonts.ready);
    const before = await placesIn(page, row);
    expect(before.length).toBeGreaterThan(3);
    for (let step = 0; step < 4; step += 1) {
      await page.getByRole('button', { name: 'Sıradaki', exact: true }).click();
      const after = await placesIn(page, row);
      expect(after).toHaveLength(before.length);
      const moved = after.flatMap(([left, right], index) => [
        Math.abs(left - (before[index]?.[0] ?? NaN)),
        Math.abs(right - (before[index]?.[1] ?? NaN)),
      ]);
      expect(Math.max(...moved)).toBeLessThanOrEqual(0.5);
    }
  });

/* A frame that opens is a card like the ones beside it: its rows start where a card's do. */
for (const name of ['Disclosure', 'Accordion'])
  test(`${name} leaves a card's room at its sides`, async ({ page }) => {
    await page.goto('/?theme=light');
    const sides = await page.evaluate(gallery => {
      const details = document.querySelector(`[data-gallery="${gallery}"] details[open]`);
      const summary = details?.querySelector('summary');
      const content = details?.querySelector('summary + div > div');
      if (!details || !summary || !content) return null;
      const room = getComputedStyle(document.documentElement).getPropertyValue('--hd-space-5');
      const probe = document.createElement('div');
      probe.style.width = room;
      document.body.append(probe);
      const row = getComputedStyle(summary);
      return {
        card: probe.getBoundingClientRect().width,
        summary: parseFloat(row.paddingInlineStart) + parseFloat(row.borderInlineStartWidth),
        content: parseFloat(getComputedStyle(content).paddingInlineStart),
      };
    }, name);
    expect(sides).not.toBeNull();
    expect(sides?.summary).toBe(sides?.card);
    expect(sides?.content).toBe(sides?.card);
  });

test('the frame of a tour stays on its target when a row comes over it', async ({ page }) => {
  await page.goto('/?solo=Tour');
  await page.getByRole('button', { name: 'Turu başlat' }).click();
  const frame = page.locator('[class*="tour__spotlight"]');
  await expect(frame).toBeVisible();
  const gap = () =>
    page.evaluate(() => {
      const target = document.querySelector('[data-ui-tour-target]')?.getBoundingClientRect();
      const box = document.querySelector('[class*="tour__spotlight"]')?.getBoundingClientRect();
      return target && box ? Math.round(target.top - box.top) : null;
    });
  await expect.poll(gap).toBe(8);
  await page.evaluate(() => {
    const row = document.createElement('p');
    row.style.height = '120px';
    document.querySelector('[data-ui-tour-target]')?.parentElement?.before(row);
  });
  await expect.poll(gap).toBe(8);
});

test('a tour brings its target from behind the bar under the page', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 768 });
  await page.goto('/?solo=Tour');
  const start = page.getByRole('button', { name: 'Turu başlat' });
  await expect(start).toBeVisible();
  /* The page as the programs have it: a box that scrolls, and a bar under it that does not. */
  await page.evaluate(() => {
    const root = document.getElementById('root') as HTMLElement;
    const bar = document.createElement('footer');
    root.after(bar);
    document.body.style.cssText = 'margin: 0; height: 100vh; display: flex; flex-direction: column';
    root.style.cssText = 'flex: 1; min-height: 0; overflow: auto';
    bar.style.cssText = 'flex: none; height: 52px; background: silver; position: relative';
    const [before, after] = [document.createElement('p'), document.createElement('p')];
    root.prepend(before);
    root.append(after);
    after.style.height = '1500px';
    /* The first target stands in the window, behind the bar. */
    const target = document.querySelector('[data-demo-tour="search"]') as HTMLElement;
    before.style.height = `${window.innerHeight - 45 - target.getBoundingClientRect().top}px`;
  });
  const cover = () =>
    page.evaluate(() => {
      const target = document.querySelector('[data-demo-tour="search"]') as HTMLElement;
      const bar = document.querySelector('body > footer') as HTMLElement;
      return Math.round(target.getBoundingClientRect().bottom - bar.getBoundingClientRect().top);
    });
  expect(await cover()).toBeGreaterThan(0);
  await start.evaluate(button => (button as HTMLElement).click());
  await expect(page.locator('[data-ui-tour-target]')).toHaveCount(1);
  await expect.poll(cover).toBeLessThan(0);
  const gap = () =>
    page.evaluate(() => {
      const target = document.querySelector('[data-ui-tour-target]')?.getBoundingClientRect();
      const box = document.querySelector('[class*="tour__spotlight"]')?.getBoundingClientRect();
      return target && box ? Math.round(target.top - box.top) : null;
    });
  await expect.poll(gap).toBe(8);
});
