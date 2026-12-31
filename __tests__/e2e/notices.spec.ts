import { expect, type Page, test } from '@playwright/test';

/**
 * The notices stand in the bottom corner at the end of the window, over a dialog too. They only ever go
 * up from there, over what is pressed: never to a side, never past the middle of the window.
 */
type Case = { dialog: string; lines: number; notices: number };

const show = async (page: Page, { dialog, lines, notices }: Case) => {
  await page.goto(`/?solo=ToastHub&dialog=${dialog}&lines=${lines}&notices=${notices}`);
  await page.evaluate(() => document.fonts.ready);
  await expect(page.locator('[class*="toast__message"]')).toHaveCount(notices);
  await page.evaluate(() =>
    Promise.all(document.getAnimations().map(animation => animation.finished.catch(() => null))),
  );
};

/** The dialog's own buttons and its title whose box a notice meets, and the notices that leave the window. */
const faults = (page: Page) =>
  page.evaluate(() => {
    const notices = [...document.querySelectorAll<HTMLElement>('[class*="toast__message"]')].map(
      message => (message.closest('[role="status"]') as HTMLElement).getBoundingClientRect(),
    );
    const controls = [
      ...document.querySelectorAll<HTMLElement>(
        'dialog[open] :is(button:not([class*="toast"]), h2)',
      ),
    ].filter(button => !button.closest('[role="status"]'));

    return {
      controls: controls.length,
      covered: controls
        .filter(button => {
          const box = button.getBoundingClientRect();
          return notices.some(
            notice =>
              notice.left < box.right &&
              box.left < notice.right &&
              notice.top < box.bottom &&
              box.top < notice.bottom,
          );
        })
        .map(button => button.getAttribute('aria-label') ?? button.textContent),
      outside: notices.filter(
        notice => notice.left < 0 || notice.top < 0 || notice.right > window.innerWidth,
      ).length,
    };
  });

/** How far the notices are off the window's end (px), and whether the lowest is in the lower half. */
const cornerOf = (page: Page) =>
  page.evaluate(() => {
    const boxes = [...document.querySelectorAll<HTMLElement>('[class*="toast__message"]')].map(
      message =>
        (message.closest('[role="status"], [role="alert"]') as HTMLElement).getBoundingClientRect(),
    );
    return {
      ends: [
        ...new Set(boxes.map(({ right }) => document.documentElement.clientWidth - right)),
      ].map(Math.round),
      isLow: Math.max(...boxes.map(({ bottom }) => bottom)) > window.innerHeight / 2,
    };
  });
const CORNER = { ends: [16], isLow: true };

for (const dialog of ['compact', 'standard', 'document', 'xl', 'drawer'])
  for (const lines of [1, 40])
    for (const notices of [1, 3])
      test(`${notices} over a ${dialog} dialog of ${lines} lines`, async ({ page, isMobile }) => {
        const sizes = isMobile
          ? [page.viewportSize() ?? { width: 390, height: 844 }]
          : [
              { width: 1280, height: 720 },
              { width: 1366, height: 768 },
              { width: 1920, height: 1080 },
            ];
        for (const size of sizes) {
          await page.setViewportSize(size);
          await show(page, { dialog, lines, notices });
          await expect
            .poll(() => faults(page), String(size.width))
            .toEqual({
              controls: 4,
              covered: [],
              outside: 0,
            });
          expect(await cornerOf(page), String(size.width)).toEqual(CORNER);
        }
      });

test('the notice moves when the window narrows and the dialog comes under it', async ({
  page,
  isMobile,
}) => {
  test.skip(isMobile, 'a phone has one width');
  await page.setViewportSize({ width: 1920, height: 800 });
  await show(page, { dialog: 'document', lines: 40, notices: 1 });
  await page.setViewportSize({ width: 1280, height: 800 });
  await expect.poll(async () => (await faults(page)).covered).toEqual([]);
  expect(await cornerOf(page)).toEqual(CORNER);
});

/** The page's buttons in the window that a notice covers. */
const coveredOnPage = (page: Page) =>
  page.evaluate(() => {
    const boxes = [...document.querySelectorAll<HTMLElement>('[class*="toast__message"]')].map(
      message =>
        (message.closest('[role="status"], [role="alert"]') as HTMLElement).getBoundingClientRect(),
    );
    return [...document.querySelectorAll('button')]
      .filter(button => !button.closest('[aria-live]'))
      .filter(button => {
        const box = button.getBoundingClientRect();
        return boxes.some(
          notice =>
            notice.left < box.right &&
            box.left < notice.right &&
            notice.top < box.bottom &&
            box.top < notice.bottom,
        );
      })
      .map(button => button.textContent);
  });

const NOTICES = '[class*="toast__message"]';

for (const size of [
  { width: 1280, height: 720 },
  { width: 1366, height: 768 },
])
  test.describe(`${size.width}x${size.height}`, () => {
    test.beforeEach(async ({ page, isMobile }) => {
      test.skip(isMobile, 'a phone has one width');
      await page.setViewportSize(size);
    });

    test('rows are saved one after the other: one notice, on none of their buttons', async ({
      page,
    }) => {
      await page.goto('/?solo=ToastHub&page=list');
      const save = page.getByRole('button', { name: 'Kaydet' });
      for (const row of [0, 1, 2]) await save.nth(row).click();
      await expect(page.locator(NOTICES)).toHaveText(['Kayıt 3 kaydedildi.']);
      await expect.poll(() => coveredOnPage(page)).toEqual([]);
      expect(await cornerOf(page)).toEqual(CORNER);

      // What can be taken back stays beside the next one, where it was.
      await page.getByRole('button', { name: 'Sil' }).first().click();
      await expect(page.locator(NOTICES)).toHaveText(['Kayıt 1 silindi.']);
      await save.nth(4).click();
      await expect(page.locator(NOTICES)).toHaveText(['Kayıt 1 silindi.', 'Kayıt 5 kaydedildi.']);
      await expect.poll(() => coveredOnPage(page)).toEqual([]);
      expect(await cornerOf(page)).toEqual(CORNER);
      // Over the rows the plain one is gone sooner than its four seconds.
      await expect(page.locator(NOTICES)).toHaveText(['Kayıt 1 silindi.'], { timeout: 3_500 });
    });

    test('the buttons along the bottom and the dialog stay free', async ({ page }) => {
      await page.goto('/?solo=ToastHub&page=work');
      await page.getByRole('button', { name: 'Tahsil et' }).click();
      await expect(page.locator(NOTICES)).toHaveCount(1);
      await expect.poll(() => coveredOnPage(page)).toEqual([]);
      expect(await cornerOf(page)).toEqual(CORNER);

      await page.getByRole('button', { name: 'Teslim et' }).click();
      await page.getByRole('dialog').getByRole('button', { name: 'Kaydet' }).click();
      await expect(page.locator(NOTICES)).toHaveText(['Teslim kaydedildi.']);
      await expect.poll(async () => (await faults(page)).covered).toEqual([]);
      expect(await cornerOf(page)).toEqual(CORNER);

      await page.getByRole('dialog').getByRole('button', { name: 'Kapat' }).first().click();
      await expect(page.getByRole('dialog')).toBeHidden();
      await expect.poll(() => coveredOnPage(page)).toEqual([]);
      expect(await cornerOf(page)).toEqual(CORNER);
    });
  });

test('a notice does not move while a dialog opens over the page and closes', async ({
  page,
  isMobile,
}) => {
  test.skip(isMobile, 'on a phone the dialog has its footer in the corner');
  await page.setViewportSize({ width: 1280, height: 720 });
  await page.goto('/?solo=ToastHub&page=work');
  await page.getByRole('button', { name: 'Tahsil et' }).click();
  await page.evaluate(() =>
    Promise.all(document.getAnimations().map(animation => animation.finished.catch(() => null))),
  );
  const notice = page.getByRole('status').filter({ hasText: 'Tahsilat kaydedildi.' });
  const before = await notice.boundingBox();
  await page.getByRole('button', { name: 'Teslim et' }).click();
  await expect(page.getByRole('dialog')).toBeVisible();
  const over = await notice.boundingBox();

  expect(over?.x).toBe(before?.x);
  expect((over?.y ?? 0) >= 360).toBe(true);
});
