import { expect, type Page, test } from '@playwright/test';

/**
 * A chart follows its box both ways. The width written on its `<svg>` must not count as content: a box
 * sized by its content would keep the narrowest width it ever had, and a grid or flex column the widest.
 */
const open = async (page: Page) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto('/?solo=LineChart&theme=light');
  await page.evaluate(() => document.fonts.ready);
};

const chart = '[data-state="twoSeries"] figure svg';

const widthOf = (page: Page) =>
  page.locator(chart).evaluate(svg => Math.round(svg.getBoundingClientRect().width));

/** Puts the chart in a box of the given style, as a page would lay it out. */
const boxIn = (page: Page, outer: string, inner = '') =>
  page.evaluate(
    ([outerStyle, innerStyle]) => {
      const stage = document.querySelector<HTMLElement>('[data-state="twoSeries"] .gallery__stage');
      const state = stage?.parentElement;
      if (!stage || !state) throw new Error('the gallery has no LineChart');
      state.style.cssText = outerStyle;
      state.id = 'outer';
      stage.style.cssText = innerStyle;
      state.querySelector<HTMLElement>('.gallery__label')?.remove();
    },
    [outer, inner],
  );

const resize = (page: Page, width: string) =>
  page.evaluate(value => {
    const outer = document.getElementById('outer');
    if (outer) outer.style.width = value;
  }, width);

test('a box sized by its content opens again after a narrow moment', async ({ page }) => {
  await open(page);
  await expect.poll(() => widthOf(page)).toBe(640);

  await page.setViewportSize({ width: 200, height: 900 });
  await expect.poll(() => widthOf(page)).toBe(240);

  await page.setViewportSize({ width: 1280, height: 900 });
  await expect.poll(() => widthOf(page)).toBe(640);
});

for (const [name, outer, inner] of [
  ['a block', 'display: block', 'min-width: 0'],
  ['a grid column', 'display: grid; grid-template-columns: 1fr', ''],
  ['a flex column', 'display: flex; flex-direction: row', 'flex: 1'],
] as const) {
  test(`the chart follows ${name} that narrows and widens`, async ({ page }) => {
    await open(page);
    await boxIn(page, `flex: none; ${outer}; width: 900px`, `${inner}; min-width: auto`);
    await expect.poll(() => widthOf(page)).toBe(900);

    await resize(page, '500px');
    await expect.poll(() => widthOf(page)).toBe(500);

    await resize(page, '1000px');
    await expect.poll(() => widthOf(page)).toBe(1000);
  });
}

test('a chart drawn while hidden takes its width when it is shown', async ({ page }) => {
  await open(page);
  await boxIn(page, 'flex: none; display: none; width: 500px', 'min-width: 0');
  await resize(page, '900px');
  await page.evaluate(() => {
    const outer = document.getElementById('outer');
    if (outer) outer.style.display = 'block';
  });
  await expect.poll(() => widthOf(page)).toBe(900);
});
