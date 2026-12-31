import { expect, type Locator, test } from '@playwright/test';

/* A long text takes a second line where it has one; what stands beside it stays whole. */
const rectOf = async (part: Locator) => (await part.boundingBox())!;
const linesOf = (part: Locator) =>
  part.evaluate(node => {
    const range = document.createRange();
    range.selectNodeContents(node);
    return new Set([...range.getClientRects()].map(({ top }) => Math.round(top))).size;
  });

test('a button read as a row starts at its start edge and keeps its count whole at the end', async ({
  page,
}) => {
  await page.goto('/?solo=Button');
  const row = page.getByRole('button', { name: /Ankastre/ });
  await row.scrollIntoViewIfNeeded();
  const [label, count] = [row.locator('> span').first(), row.locator('> span').last()];
  const [box, text, end] = [await rectOf(row), await rectOf(label), await rectOf(count)];

  expect(text.x - box.x).toBeLessThan(20);
  expect(box.x + box.width - (end.x + end.width)).toBeLessThan(20);
  expect(await linesOf(label)).toBeGreaterThan(1);
  expect(await linesOf(count)).toBe(1);
  const sizeOf = (part: Locator) => part.evaluate(node => getComputedStyle(node).fontSize);
  expect(await sizeOf(count)).toBe(await sizeOf(label));
  expect(text.y).toBeGreaterThanOrEqual(box.y);
  expect(text.y + text.height).toBeLessThanOrEqual(box.y + box.height);
});

test("a record's facts are all read beside its actions", async ({ page }) => {
  await page.goto('/?solo=RecordHeader');
  const facts = page.getByText(/Açılış 28\.12\.2026/);
  await facts.scrollIntoViewIfNeeded();
  expect(await linesOf(facts)).toBeGreaterThan(1);
  expect(await facts.evaluate(node => node.scrollWidth <= node.clientWidth)).toBe(true);
});

test("a record's name is read to its end beside its actions", async ({ page }) => {
  await page.goto('/?solo=RecordHeader');
  const name = page.getByRole('heading', { name: /Weather Control \(örnek\)/ });
  await name.scrollIntoViewIfNeeded();
  expect(await linesOf(name)).toBeGreaterThan(2);
  expect(await name.evaluate(node => node.scrollHeight <= node.clientHeight + 1)).toBe(true);
});

test('the round button of a strip of tabs widens nothing around it', async ({ page, isMobile }) => {
  if (!isMobile) await page.setViewportSize({ width: 420, height: 800 });
  await page.goto('/?solo=StatusTabs');
  const strips = page.locator('[data-fade-end]');
  await expect(strips.first()).toBeVisible();
  if (!isMobile) await expect(strips.first().locator('> button')).toBeVisible();
  const spill = await strips.evaluateAll(all => all.map(one => one.scrollWidth - one.clientWidth));
  expect(spill).toEqual(spill.map(() => 0));
});

test('a wide alert uses its width, and an amount stays with its currency', async ({
  page,
  isMobile,
}) => {
  test.skip(isMobile, 'a phone has one width');
  await page.goto('/?solo=Alert');
  const text = page.getByText(/Bu faturanın 1\.225,00/);
  await text.scrollIntoViewIfNeeded();
  const [content, body] = [await rectOf(text), await rectOf(text.locator('xpath=../..'))];
  expect(body.width - content.width).toBeLessThan(2);
  expect(await linesOf(text)).toBe(1);
});

test('the cross of a free text stands at the edge, beside a caret at its place', async ({
  page,
}) => {
  await page.goto('/?solo=TypedChoices');
  const gapOf = async (name: string) => {
    const box = page.getByRole('combobox', { name, exact: true });
    await box.fill('Cam');
    const cross = await rectOf(box.locator('xpath=..').getByRole('button'));
    const edge = await rectOf(box);
    return edge.x + edge.width - (cross.x + cross.width);
  };
  expect(await gapOf('Yapılacak iş')).toBeLessThanOrEqual(12);
});
