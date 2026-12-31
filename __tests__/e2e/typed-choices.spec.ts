import { expect, type Page, test } from '@playwright/test';

/*
 * Lists that are typed in, by a real keyboard: what is typed is never lost, Tab waits for nothing, and
 * the panel stands on the box.
 */
test.beforeEach(async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 720 });
  await page.goto('/?theme=light&solo=TypedChoices');
  await page.evaluate(() => document.fonts.ready);
});

const box = (page: Page, name: string) => page.getByRole('combobox', { name, exact: true });
const chosen = (page: Page, text: string) =>
  expect(page.getByTestId('chosen')).toHaveText(text, { useInnerText: true });

test('a form is filled by the keyboard alone', async ({ page }) => {
  await box(page, 'Müşteri').focus();
  await expect(page.getByRole('listbox')).toBeHidden();
  await page.keyboard.type('cinar');
  await expect(page.getByRole('option')).toHaveCount(2);
  await page.keyboard.press('Enter');
  await expect(box(page, 'Müşteri')).toHaveValue('Çınar Oto Yedek Parça');
  await page.keyboard.press('Tab');
  await expect(page.getByLabel('Telefon')).toBeFocused();
  await box(page, 'Ay').focus();
  await page.keyboard.type('subat');
  await page.keyboard.press('Tab');
  await expect(box(page, 'Yapılacak iş')).toBeFocused();
  await page.keyboard.type('Cam filmi');
  await page.keyboard.press('Tab');
  await chosen(page, 'c4||Şubat|Cam filmi|');
});

test('Tab before a slow answer: the next field takes the letters, the row comes by itself', async ({
  page,
}) => {
  await box(page, 'Ödeyen').click();
  await page.keyboard.type('mehmet', { delay: 20 });
  await page.keyboard.press('Tab');
  await expect(page.getByLabel('Not')).toBeFocused();
  await page.keyboard.type('Akşam teslim alınacak', { delay: 40 });
  await expect(box(page, 'Ödeyen')).toHaveValue('Mehmet Öztürk');
  await expect(page.getByLabel('Not')).toHaveValue('Akşam teslim alınacak');
  await expect(page.getByLabel('Not')).toBeFocused();
  await expect(page.getByRole('listbox')).toBeHidden();
});

test('no letter is lost, and no old answer comes back, while a slow server answers', async ({
  page,
}) => {
  await box(page, 'Ödeyen').click();
  await page.keyboard.type('yılmaz', { delay: 180 });
  await expect(box(page, 'Ödeyen')).toHaveValue('yılmaz');
  await expect(page.getByRole('option')).toHaveCount(2);
  await page.waitForTimeout(1500);
  await expect(page.getByRole('option')).toHaveCount(2);
});

test('a press opens the list with the value selected, and it stands on the box', async ({
  page,
}) => {
  const field = box(page, 'Müşteri');
  await field.click();
  expect(
    await field.evaluate(node => {
      const input = node as HTMLInputElement;
      return input.value.slice(input.selectionStart ?? 0, input.selectionEnd ?? 0);
    }),
  ).toBe('Şule Işık');
  const anchor = (await field.boundingBox())!;
  const gap = async () =>
    (await page.getByRole('listbox').boundingBox())!.y - (anchor.y + anchor.height);
  /* Once it has come to rest: it slides in from a little below. */
  await expect.poll(gap).toBeLessThan(12);
  expect(await gap()).toBeGreaterThanOrEqual(0);
  await page.keyboard.type('yıl');
  await expect(page.locator('b')).toHaveText(['Yıl', 'Yıl']);
});

test('a text of no row stays under its sentence, and Escape gives the value back', async ({
  page,
}) => {
  const field = box(page, 'Müşteri');
  await field.click();
  await page.keyboard.type('yılmaz');
  await page.keyboard.press('Tab');
  await expect(page.getByText('Listeden seçin')).toBeVisible();
  await expect(field).toHaveValue('yılmaz');
  await chosen(page, '||Mart||');
  await field.focus();
  await page.keyboard.press('Escape');
  await expect(field).toHaveValue('Şule Işık');
  await chosen(page, 'c3||Mart||');
});

test('sized to its value, it is as wide while typing', async ({ page }) => {
  const field = box(page, 'Müşteri');
  await field.evaluate(node => {
    const root = node.parentElement!.parentElement!;
    root.style.width = 'fit-content';
  });
  const width = async () => Math.round((await field.boundingBox())!.width);
  const atRest = await width();
  expect(atRest).toBeLessThan(200);
  await field.click({ position: { x: 20, y: 20 } });
  await page.keyboard.type('a much longer text than the value');
  expect(await width()).toBe(atRest);
});

for (const pause of [0, 60, 300, 900, 2000])
  test(`a text typed fast takes the place of the value chosen before it, ${pause} ms later`, async ({
    page,
  }) => {
    const field = box(page, 'Ödeyen');
    const names = [
      ['mehmet', 'Mehmet Öztürk'],
      ['ayşe', 'Ayşe Yılmaz'],
      ['ali', 'Ali Yılmaz'],
    ] as const;
    for (const [typed, name] of names) {
      await field.click();
      await page.keyboard.type(typed);
      await page.keyboard.press('Enter');
      await expect(field).toHaveValue(name);
      await page.waitForTimeout(pause);
      await field.click();
      expect(
        await field.evaluate(node => {
          const { value, selectionStart, selectionEnd } = node as HTMLInputElement;
          return value.slice(selectionStart ?? 0, selectionEnd ?? 0);
        }),
      ).toBe(name);
      await page.keyboard.press('Escape');
    }
  });

/*
 * Guard: a suggestion under a free text showed nothing under the pointer, as if it could not be taken: the row in
 * reach stays the keyboard's there, so that Enter keeps what was typed, and the pointer had no look of its own.
 */
test('a suggestion under the pointer is seen', async ({ page }) => {
  const field = box(page, 'Yapılacak iş');
  const lit = () =>
    page
      .getByRole('option')
      .evaluateAll(rows =>
        rows.flatMap((row, at) =>
          getComputedStyle(row).backgroundColor === 'rgba(0, 0, 0, 0)' ? [] : [at],
        ),
      );
  await field.click();
  await page.keyboard.type('a');
  await expect(page.getByRole('option').nth(1)).toBeVisible();
  expect(await lit()).toEqual([]);
  await page.getByRole('option').nth(1).hover();
  expect(await lit()).toEqual([1]);
  // One row at a time: the keyboard's, once it moves.
  await page.keyboard.press('ArrowDown');
  expect(await lit()).toEqual([0]);
});

test('Enter keeps what was typed under the pointer', async ({ page }) => {
  const field = box(page, 'Yapılacak iş');
  await field.click();
  await page.keyboard.type('a');
  await page.getByRole('option').nth(1).hover();
  await page.keyboard.press('Enter');
  await expect(field).toHaveValue('a');
});
