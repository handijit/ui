import { expect, type Page, test } from '@playwright/test';

/**
 * Enter in a field that keeps the typed number to itself saves the form with that number, once: in a
 * dialog's form, in a form of the page and where a handler above the field answers the key.
 */
const open = async (page: Page, kind: string) => {
  await page.goto(`/?solo=FormDialog&enter=${kind}`);
  return {
    count: page.getByRole('spinbutton', { name: 'Adet' }),
    weight: page.getByRole('textbox', { name: 'Ağırlık' }),
    saves: page.getByTestId('saves'),
  };
};

for (const kind of ['dialog', 'form', 'keys']) {
  test(`the ${kind} saves the number just typed, once`, async ({ page }) => {
    const { count, saves } = await open(page, kind);
    await count.fill('25');
    await count.press('Enter');
    await expect(saves).toHaveText('25/50000');

    await count.fill('999');
    await count.press('Enter');
    await expect(saves).toHaveText('25/50000 500/50000');
  });

  test(`the ${kind} saves the least amount for one under it`, async ({ page }) => {
    const { saves, weight } = await open(page, kind);
    await weight.fill('1');
    await weight.press('Enter');
    await expect(saves).toHaveText('1/20000');
  });
}

for (const key of ['Control+Enter', 'Meta+Enter'])
  test(`${key} in the dialog saves the number just typed, once`, async ({ page }) => {
    const { count, saves } = await open(page, 'dialog');
    await count.fill('25');
    await count.press(key);
    await expect(saves).toHaveText('25/50000');
  });

test('outside a form Enter only takes the number', async ({ page }) => {
  const { count, saves } = await open(page, 'bare');
  await count.fill('25');
  await expect(page.getByTestId('count')).toHaveText('1');
  await count.press('Enter');
  await expect(page.getByTestId('count')).toHaveText('25');
  await expect(count).toHaveValue('25');
  await expect(count).toBeFocused();
  await expect(saves).toHaveText('');
});
