import { expect, test } from '@playwright/test';

/* Choices side by side in a form: one row, one height; a card alone in its row keeps its own. */
test('the cards of a row are as high as the highest one', async ({ page, isMobile }) => {
  await page.goto('/?theme=light&solo=FormGridItem');
  await page.evaluate(() => document.fonts.ready);
  const heights = await page
    .locator('label:has(input[name="start"])')
    .evaluateAll(cards => cards.map(card => Math.round(card.getBoundingClientRect().height)));
  const [short, long, alone] = heights as [number, number, number];
  expect(alone).toBeLessThan(long);
  /* One card a row on a phone: each is as high as its own text. */
  expect(short).toBe(isMobile ? alone : long);
});
