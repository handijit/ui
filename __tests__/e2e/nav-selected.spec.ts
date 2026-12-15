import { expect, test } from '@playwright/test';

/**
 * The selected sidebar item looks the same in every state (4.3.1): the pointer that clicked it
 * still rests on it, it is pressed, it has the keyboard's focus. A program's screenshots showed it
 * grey on one page and soft blue on another.
 */
test('the selected item keeps its fill under the pointer, pressed and focused', async ({
  page,
}) => {
  for (const theme of ['light', 'dark']) {
    await page.goto(`/?theme=${theme}&solo=AppShell`);
    const selected = page.locator('[aria-current="page"]').first();
    await expect(selected).toBeVisible();
    await page.mouse.move(0, 0);
    const look = () =>
      selected.evaluate(element => {
        const style = getComputedStyle(element);
        return `${style.backgroundColor} ${style.color}`;
      });
    const rest = await look();
    await selected.hover();
    expect(await look(), `${theme}: under the pointer`).toBe(rest);
    await selected.focus();
    expect(await look(), `${theme}: focused`).toBe(rest);
    await selected.hover();
    await page.mouse.down();
    expect(await look(), `${theme}: pressed`).toBe(rest);
    // Released elsewhere: a click would follow the item's link.
    await page.mouse.move(0, 0);
    await page.mouse.up();
  }
});
