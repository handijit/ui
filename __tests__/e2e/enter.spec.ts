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

  test(`the ${kind} does not save an amount under the least as another one`, async ({ page }) => {
    const { saves, weight } = await open(page, kind);
    await weight.fill('1');
    await weight.press('Enter');
    /* It stays as typed and gives `null`; a dialog's form is not saved with it. */
    await expect(saves).toHaveText(kind === 'dialog' ? '' : '1/null');
    await expect(weight).toHaveValue('1');
    // Marked wrong when the field is left, not while it is being typed in.
    await weight.blur();
    await expect(weight).toHaveAttribute('aria-invalid', 'true');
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

test('the three buttons of the discard question fit, and a refused save goes back to its field', async ({
  page,
  isMobile,
}) => {
  if (!isMobile) await page.setViewportSize({ width: 1280, height: 720 });
  await page.goto('/?solo=FormDialog&enter=ask');
  await expect(page.getByRole('dialog', { name: 'Müşteri ekle' })).toBeVisible();
  await page.keyboard.press('Escape');
  const question = page.getByTestId('ui-form-discard');
  const save = question.getByRole('button', { name: 'Kaydet ve kapat' });
  await expect(save).toBeVisible();
  if (!isMobile) await expect(save).toBeFocused();

  const boxes = await question.locator('footer button').evaluateAll(buttons =>
    buttons.map(button => {
      const { left, right, top } = button.getBoundingClientRect();
      const bar = (button.closest('footer') as HTMLElement).getBoundingClientRect();
      return {
        top,
        isIn: left >= bar.left && right <= bar.right,
        isCut: button.scrollWidth > button.clientWidth,
      };
    }),
  );
  expect(boxes).toHaveLength(3);
  expect(boxes.every(({ isCut, isIn }) => isIn && !isCut)).toBe(true);
  // One row on a desktop, one under the other on a phone.
  expect(new Set(boxes.map(({ top }) => Math.round(top))).size).toBe(isMobile ? 3 : 1);

  await page.screenshot({ path: test.info().outputPath('soru.png') });
  await save.click();
  await expect(question).toBeHidden();
  await expect(page.getByLabel('Ad')).toBeFocused();
});

for (const kind of ['nested', 'nested-page'])
  test(`a form dialog opened from a form saves itself alone (${kind})`, async ({ page }) => {
    await page.goto(`/?solo=FormDialog&enter=${kind}`);
    const saves = page.getByTestId('saves');
    await page.getByLabel('Not').fill('acele');

    // By its button, then by Enter in its field.
    for (const [index, name] of ['Ayşe', 'Burak'].entries()) {
      await page.getByRole('button', { name: 'Yeni müşteri' }).click();
      const inner = page.getByRole('dialog', { name: 'Müşteri ekle' });
      await inner.getByLabel('Ad').fill(name);
      if (index === 0) await inner.getByRole('button', { name: 'Müşteriyi kaydet' }).click();
      else await inner.getByLabel('Ad').press('Enter');
      await expect(inner).toBeHidden();
    }
    await expect(saves).toHaveText('müşteri:Ayşe müşteri:Burak');
    // What was typed in the outer one is there still: the page was not loaded again.
    await expect(page.getByLabel('Not')).toHaveValue('acele');

    await page.getByRole('button', { name: 'Satışı kaydet' }).click();
    await expect(saves).toHaveText('müşteri:Ayşe müşteri:Burak satış:acele');
  });
