import { expect, type Locator, type Page, test } from '@playwright/test';

/*
 * A table edited in its cells, in a real window: what is measured (nothing moves when a cell opens)
 * and what only a browser's focus decides (Tab, a press elsewhere, a list in its own layer).
 */
test.beforeEach(async ({ page }) => {
  await page.goto('/?solo=TableCells');
  await page.evaluate(() => document.fonts.ready);
});

const log = async (page: Page) =>
  (await page.getByTestId('log').textContent())?.split('\n').filter(Boolean) ?? [];
const rowAt = (page: Page, index: number) => page.locator('tbody tr').nth(index);
const cellAt = (row: Locator, column: number) => row.locator('td').nth(column);
const [PART, QUANTITY, PRICE, DATE, STORE, WARRANTY, NOTE, TOTAL] = [0, 1, 2, 3, 4, 5, 6, 7];

const boxes = (page: Page) =>
  page.locator('table :is(th, td)').evaluateAll(cells =>
    cells.map(cell => {
      const { left, top, width, height } = cell.getBoundingClientRect();
      return [left, top, width, height].map(value => Math.round(value * 10) / 10);
    }),
  );

test('an open cell moves neither its row nor its column', async ({ page }) => {
  const before = await boxes(page);
  for (const column of [PART, QUANTITY, PRICE, DATE, STORE, NOTE]) {
    await cellAt(rowAt(page, 1), column).click();
    await expect(rowAt(page, 1).locator('input, [role="combobox"]').nth(0)).toBeVisible();
    expect(await boxes(page)).toEqual(before);
    await page.keyboard.press('Escape');
    await expect(
      rowAt(page, 1).locator('[role="combobox"], input:not([type="checkbox"])'),
    ).toHaveCount(0);
  }
  expect(await log(page)).toEqual([]);
});

for (const { room, width, columns } of [
  { room: 'the room', width: 1280, columns: [PART, QUANTITY, PRICE, DATE, STORE, NOTE] },
  { room: 'no room', width: 700, columns: [QUANTITY, PRICE, NOTE] },
])
  test(`an open cell stands over no other cell in a table with ${room}`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    for (const column of columns) {
      const cell = cellAt(rowAt(page, 1), column);
      await cell.click();
      const field = cell.locator('[class*="field"]').first();
      await expect(field).toBeVisible();
      const [own, over] = [(await cell.boundingBox())!, (await field.boundingBox())!];
      expect(over.x, `column ${column}`).toBeGreaterThanOrEqual(own.x - 0.5);
      expect(over.x + over.width, `column ${column}`).toBeLessThanOrEqual(own.x + own.width + 0.5);
      await page.keyboard.press('Escape');
    }
  });

test('an editable row is as high as a row that is only read', async ({ page }) => {
  const heights = await page
    .locator('tbody tr')
    .evaluateAll(rows => rows.map(row => row.getBoundingClientRect().height));
  expect(new Set(heights).size).toBe(1);
});

test('a price is typed over, saved with Enter and shown at once', async ({ page }) => {
  const price = cellAt(rowAt(page, 0), PRICE);
  await price.click();
  await expect(price.locator('input')).toBeFocused();
  await page.keyboard.type('250,5');
  await page.keyboard.press('Enter');
  await expect(price).toHaveText('250,50 TL');
  await expect(price.getByRole('button')).toBeFocused();
  await expect(cellAt(rowAt(page, 0), TOTAL)).toHaveText('250,50 TL');
  expect(await log(page)).toEqual(['l0.price=25050']);
});

test('Tab goes to the next cell, a press elsewhere saves', async ({ page }) => {
  await cellAt(rowAt(page, 0), QUANTITY).click();
  await page.keyboard.type('3');
  await page.keyboard.press('Tab');
  await expect(cellAt(rowAt(page, 0), PRICE).locator('input')).toBeFocused();
  await page.keyboard.type('90');
  await page.getByTestId('outside').click();
  await expect(cellAt(rowAt(page, 0), TOTAL)).toHaveText('270,00 TL');
  expect(await log(page)).toEqual(['l0.quantity=30000', 'l0.price=9000']);

  await cellAt(rowAt(page, 1), PART).click();
  await page.keyboard.press('Shift+Tab');
  await expect(cellAt(rowAt(page, 0), NOTE).locator('input')).toBeFocused();
});

test('a refused value stays in the field with its sentence', async ({ page }) => {
  const price = cellAt(rowAt(page, 0), PRICE);
  const before = await boxes(page);
  await price.click();
  await page.keyboard.type('20000');
  await page.keyboard.press('Enter');
  await expect(page.getByRole('alert')).toHaveText('Fiyat 10.000 TL’yi geçemez.');
  await expect(price.locator('input')).toHaveValue('20000,00');
  await expect(price.locator('input')).toBeFocused();
  expect(await boxes(page)).toEqual(before);
  await page.keyboard.press('Escape');
  await expect(price).toHaveText('100,00 TL');
  await expect(page.getByRole('alert')).toHaveCount(0);
});

test('a closed cell and a computed one open the row, an editable one does not', async ({
  page,
}) => {
  await cellAt(rowAt(page, 4), PRICE).click();
  await cellAt(rowAt(page, 0), TOTAL).click();
  await cellAt(rowAt(page, 0), NOTE).click();
  await expect(cellAt(rowAt(page, 0), NOTE).locator('input')).toBeFocused();
  expect(await log(page)).toEqual(['aç=l4', 'aç=l0']);
});

test('a chosen store and a check box save by themselves', async ({ page }) => {
  await cellAt(rowAt(page, 0), STORE).click();
  await page.getByRole('option', { name: 'Servis aracı' }).click();
  await expect(cellAt(rowAt(page, 0), STORE)).toHaveText('Servis aracı');
  await cellAt(rowAt(page, 0), WARRANTY).getByRole('checkbox').click();
  await expect(cellAt(rowAt(page, 0), WARRANTY).getByRole('checkbox')).not.toBeChecked();
  await expect.poll(() => log(page)).toEqual(['l0.store=van', 'l0.isWarranty=false']);
});

test('a line is typed without the mouse: part, quantity, price', async ({ page }) => {
  await page.getByRole('button', { name: 'Parça ekle' }).click();
  await expect(page.getByRole('combobox')).toBeFocused();
  /* A fast hand: Enter comes before the answer. */
  await page.keyboard.type('SP-00042');
  await page.keyboard.press('Enter');
  const row = rowAt(page, 5);
  await expect(cellAt(row, QUANTITY).locator('input')).toBeFocused();
  await expect(cellAt(row, PART)).toHaveText('Yağ filtresi 42');
  await page.keyboard.type('2');
  await page.keyboard.press('Tab');
  await expect(cellAt(row, PRICE).locator('input')).toHaveValue('152,50');
  await page.keyboard.press('Enter');
  expect(await log(page)).toEqual([]);

  await page.getByRole('button', { name: 'Parça ekle' }).click();
  await expect.poll(() => log(page)).toEqual(['yeni=Yağ filtresi 42/20000/15250']);
  await expect(page.locator('tbody tr')).toHaveCount(7);
});

test('a part not in the list is added as it is typed', async ({ page }) => {
  await page.getByRole('button', { name: 'Parça ekle' }).click();
  await page.keyboard.type('Özel cıvata');
  await page.getByText('Yazdığınız gibi eklenir').click();
  /* One came with it; the price is what is left to say. */
  await expect(cellAt(rowAt(page, 5), PRICE).locator('input')).toBeFocused();
  await page.getByTestId('outside').click();
  await expect.poll(() => log(page)).toEqual(['yeni=Özel cıvata/10000/null']);
});

test('an empty row is not saved, a half one says what is missing', async ({ page }) => {
  const add = page.getByRole('button', { name: 'Parça ekle' });
  await add.click();
  await add.click();
  await expect(page.locator('tbody tr')).toHaveCount(7);
  await cellAt(rowAt(page, 5), NOTE).click();
  await page.keyboard.type('acele');
  await page.getByTestId('outside').click();
  await expect(page.getByRole('alert')).toHaveText('Parçayı seçin.');
  expect(await log(page)).toEqual([]);

  await cellAt(rowAt(page, 5), PART).click();
  await page.keyboard.type('diski 1');
  await page.keyboard.press('Enter');
  /* The person goes on before the answer: the row is saved when it comes. */
  await page.getByTestId('outside').click();
  await expect.poll(() => log(page)).toEqual(['yeni=Fren diski 1/10000/10125']);
  await expect(page.getByRole('button', { name: 'Satırı kaldır' })).toHaveCount(1);
  await page.getByRole('button', { name: 'Satırı kaldır' }).click();
  await expect(page.locator('tbody tr')).toHaveCount(6);
});

test('Tab leaves the table at its end, Shift+Tab at its start', async ({ page }) => {
  await cellAt(rowAt(page, 4), NOTE).click();
  await page.keyboard.press('Tab');
  await expect(rowAt(page, 4).getByRole('button', { name: /satırını sil/ })).toBeFocused();
  await expect(rowAt(page, 4).getByRole('textbox')).toHaveCount(0);

  await cellAt(rowAt(page, 0), PART).click();
  await expect(page.getByRole('combobox')).toBeFocused();
  await page.keyboard.press('Shift+Tab');
  await expect(page.getByRole('listbox')).toHaveCount(0);
  /* The row itself is a stop of the Tab key: it opens its record. */
  await expect(rowAt(page, 0)).toBeFocused();
});
