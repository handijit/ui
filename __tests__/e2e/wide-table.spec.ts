import { expect, type Locator, type Page, test } from '@playwright/test';

/*
 * A table of eleven columns in a box that holds half of them: the first column stays, no row breaks its
 * line, and the pointer, a finger and the keyboard all reach the last column.
 */
test.beforeEach(async ({ page, isMobile }) => {
  if (!isMobile) await page.setViewportSize({ width: 1280, height: 720 });
  await page.goto('/?solo=WideTable');
  await page.evaluate(() => document.fonts.ready);
});

const boxOf = (page: Page, id: string) => page.getByTestId(id).getByRole('group');
const scrolled = (box: Locator) => box.evaluate(node => Math.round(node.scrollLeft));
const left = async (cell: Locator) => Math.round((await cell.boundingBox())!.x);
const atEnd = (box: Locator) =>
  box.evaluate(node => node.scrollWidth - node.clientWidth - node.scrollLeft < 2);

test('the first column stays where it is, with the selection box before it', async ({
  page,
  isMobile,
}) => {
  for (const [id, stays] of [
    ['wide', 1],
    ['boxes', 2],
  ] as const) {
    const box = boxOf(page, id);
    const cells = box.locator('tbody tr').first().locator('td');
    const before = await Promise.all([0, 1, 2].map(index => left(cells.nth(index))));
    await box.evaluate(node => node.scrollTo({ left: 200 }));
    await expect.poll(() => scrolled(box)).toBe(200);
    for (let index = 0; index < 3; index += 1) {
      const moved = before[index]! - (await left(cells.nth(index)));
      /* On a phone the first column may be over half of the box: then it scrolls. */
      if (index < stays && !isMobile) expect(moved).toBe(0);
      if (index >= stays) expect(moved).toBe(200);
    }
  }
});

test("a row's button is in reach wherever the table is scrolled", async ({ page }) => {
  const box = boxOf(page, 'buttons');
  const button = box.getByRole('button', { name: /^Yazdır/ }).first();
  const room = (await box.boundingBox())!;
  for (const at of [0, 200, 5000]) {
    await box.evaluate((node, left) => node.scrollTo({ left }), at);
    if (at) await expect.poll(() => scrolled(box)).toBeGreaterThan(0);
    const place = (await button.boundingBox())!;
    expect(place.x).toBeGreaterThan(room.x + room.width / 2);
    expect(place.x + place.width).toBeLessThanOrEqual(room.x + room.width);
    await button.click({ trial: true });
  }
});

test('no cell breaks its line but the one that asks for its lines', async ({ page }) => {
  const rows = await boxOf(page, 'wide')
    .locator('tbody tr')
    .evaluateAll(all =>
      all.map(row =>
        [...row.querySelectorAll('td')].map(cell => {
          const range = document.createRange();
          range.selectNodeContents(cell);
          return new Set([...range.getClientRects()].map(rect => Math.round(rect.top / 8))).size;
        }),
      ),
    );
  for (const lines of rows) expect(Math.max(...lines.slice(0, -1))).toBe(1);
  expect(Math.max(...rows.map(lines => lines.at(-1)!))).toBeGreaterThan(1);
});

test('the arrows on the heading row lead to the last column and back', async ({ page }) => {
  const frame = page.getByTestId('wide');
  const box = boxOf(page, 'wide');
  const [back, on] = [
    frame.locator('button[class*="more--start"]'),
    frame.locator('button[class*="more--end"]'),
  ];
  await expect(back).toHaveCount(0);
  for (let press = 0; press < 12 && !(await atEnd(box)); press += 1) {
    const from = await scrolled(box);
    await on.click();
    await expect.poll(() => scrolled(box)).toBeGreaterThan(from);
  }
  await expect(on).toHaveCount(0);
  /* Its far edge: a phone is narrower than a column of long text. */
  const last = (await frame.getByRole('columnheader', { name: 'Açıklama' }).boundingBox())!;
  const room = (await frame.boundingBox())!;
  expect(last.x + last.width).toBeLessThanOrEqual(room.x + room.width + 1);
  await back.click();
  await expect(on).toBeVisible();
});

test('the arrow stands on the heading row, clear of the rows', async ({ page }) => {
  const frame = page.getByTestId('wide');
  const arrow = (await frame.locator('button[class*="more--end"]').boundingBox())!;
  const head = (await frame.locator('thead').boundingBox())!;
  expect(Math.abs(arrow.y - head.y)).toBeLessThanOrEqual(1);
  expect(arrow.y + arrow.height).toBeLessThanOrEqual(head.y + head.height + 1);
});

test('the keyboard reaches the last column', async ({ page, isMobile }) => {
  test.skip(isMobile, 'a phone has no keyboard');
  const box = boxOf(page, 'wide');
  await page.keyboard.press('Tab');
  await expect(box).toBeFocused();
  for (let press = 0; press < 60 && !(await atEnd(box)); press += 1) {
    await page.keyboard.press('ArrowRight');
    await page.waitForTimeout(30);
  }
  await expect.poll(() => atEnd(box)).toBe(true);
});

test('a finger drags the table sideways', async ({ page, isMobile, browserName }) => {
  test.skip(!isMobile || browserName !== 'chromium', 'a drag of a finger is a CDP gesture');
  const box = boxOf(page, 'wide');
  await box.scrollIntoViewIfNeeded();
  const { x, y, width } = (await box.boundingBox())!;
  const session = await page.context().newCDPSession(page);
  await session.send('Input.synthesizeScrollGesture', {
    x: Math.round(x + width * 0.8),
    y: Math.round(y + 120),
    xDistance: -150,
    yDistance: 0,
    gestureSourceType: 'touch',
  });
  await expect.poll(() => scrolled(box)).toBeGreaterThan(80);
});

test('a table that fits has no arrow, no tab stop and nothing that stays', async ({ page }) => {
  const frame = page.getByTestId('fits');
  test.skip((page.viewportSize()?.width ?? 0) < 900, 'it does not fit a phone');
  await expect(frame.locator('button, [tabindex], [class*="sticky--edge"]')).toHaveCount(0);
});

/*
 * Guard: at 1180 px the edge of the box stood in the middle of a column ("Durum"): half a heading and half a
 * badge were seen.
 */
test('the edge cuts no column at the start, and the arrow covers no heading', async ({
  page,
  isMobile,
}) => {
  test.skip(isMobile, 'a phone has room for one whole column');
  for (const width of [820, 900, 960, 1040]) {
    await page.setViewportSize({ width, height: 720 });
    for (const id of ['wide', 'boxes', 'buttons']) {
      const seen = () =>
        page.getByTestId(id).evaluate(frame => {
          const box = frame.querySelector('[role="group"]')!;
          const cells = [...frame.querySelectorAll('thead th')];
          const stays = cells.at(-1)!;
          const inner = box.getBoundingClientRect().left + box.clientLeft + box.clientWidth;
          const edge = stays.className.includes('sticky--end')
            ? stays.getBoundingClientRect().left
            : inner;
          const arrow = frame.querySelector('button[class*="more--end"]')!.getBoundingClientRect();
          const last = cells.filter(cell => cell.getBoundingClientRect().left < edge - 1).at(-1)!;
          const words = document.createRange();
          words.selectNodeContents(last);
          const cut = last.getBoundingClientRect().right - edge;

          return {
            cut: Math.round(cut),
            under: words.getBoundingClientRect().right > arrow.left + 1,
          };
        });
      await expect.poll(seen, { message: `${id} ${width}` }).toEqual({ cut: 0, under: false });
    }
  }
});

test('the arrow leads to the beginning of a column', async ({ page, isMobile }) => {
  test.skip(isMobile, 'a phone may be narrower than a column');
  const frame = page.getByTestId('wide');
  const box = boxOf(page, 'wide');
  await frame.locator('button[class*="more--end"]').click();
  await expect
    .poll(() =>
      frame.evaluate(node => {
        const [first, ...rest] = [...node.querySelectorAll('thead th')].map(cell =>
          cell.getBoundingClientRect(),
        );
        return Math.min(...rest.map(({ left }) => Math.abs(left - first!.right)));
      }),
    )
    .toBeLessThanOrEqual(1);
  expect(await scrolled(box)).toBeGreaterThan(0);
});

test('a table a few pixels wider than its box needs no scroll', async ({ page, isMobile }) => {
  test.skip(isMobile, 'measured on a wide screen');
  const box = page.getByTestId('fits').locator('[class*="wrapper"]').first();
  const natural = await box.evaluate(node => {
    node.style.width = '100px';
    const width = node.scrollWidth;
    node.style.width = `${width + 2 - 5}px`;
    return width;
  });
  await expect
    .poll(() => box.evaluate(node => node.scrollWidth - node.clientWidth))
    .toBeLessThanOrEqual(1);
  await expect(page.getByTestId('fits').locator('button')).toHaveCount(0);
  await box.evaluate((node, width) => (node.style.width = `${width - 60}px`), natural);
  await expect(page.getByTestId('fits').locator('button[class*="more--end"]')).toBeVisible();
});

/*
 * Guard: in the application's density the arrow's room was reckoned wider than it was drawn; the table was
 * taken to fit without it, not to fit with it, and was drawn the two ways in turns.
 */
test('a table is drawn one way, at every width', async ({ page, isMobile }) => {
  test.slow();
  test.skip(isMobile, 'measured on a wide screen');
  await page.setViewportSize({ width: 1200, height: 720 });
  /* As a desktop program draws it: the spaces are in rem. */
  await page.evaluate(() => {
    document.documentElement.dataset.density = 'app';
    document.documentElement.style.fontSize = '14px';
  });
  await expect(page.getByTestId('wide').locator('td').nth(1)).toHaveCSS('padding-left', '10.5px');
  const turns = await page.getByTestId('wide').evaluate(async frame => {
    const box = frame.querySelector<HTMLElement>('[class*="wrapper"]')!;
    const rest = (ms: number) => new Promise(done => setTimeout(done, ms));
    box.style.width = '100px';
    await rest(200);
    const natural = box.scrollWidth;
    const found: string[] = [];
    for (let width = natural - 44; width <= natural + 4; width += 1.5) {
      box.style.width = `${width}px`;
      await rest(80);
      let count = 0;
      const observer = new MutationObserver(records => (count += records.length));
      observer.observe(frame.querySelector('thead')!, {
        subtree: true,
        attributeFilter: ['class'],
      });
      await rest(120);
      observer.disconnect();
      if (count > 0) found.push(`${width - natural}: ${count}`);
    }
    return found;
  });
  expect(turns).toEqual([]);
});
