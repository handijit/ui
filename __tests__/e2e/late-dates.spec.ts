import { expect, type Page, test } from '@playwright/test';

/*
 * A date typed digit by digit in a real browser: until the date is whole no `change` is sent, and a
 * value that comes from outside meanwhile took the digits away (15.10 was saved as 05.01).
 */
test.beforeEach(async ({ page }) => {
  await page.goto('/?theme=light&solo=LateDates');
});

const field = (page: Page, label: string) => page.getByLabel(label, { exact: true });
const saved = (page: Page, label: string) => page.getByTestId(`${label}: kayıt`);
const suggest = (page: Page) => page.evaluate(() => window.dispatchEvent(new Event('suggest')));
const isHalf = (page: Page, label: string) =>
  field(page, label).evaluate((node: HTMLInputElement) => node.validity.badInput);

/** The keys as this browser orders the parts (month first); `Tab` goes on from the year to the hour. */
const TYPED = [
  { label: 'Gün', keys: [...'10152026'], value: '2026-10-15' },
  { label: 'Gün ve saat', keys: [...'10152026', 'Tab', ...'0915', 'a'], value: '2026-10-15T09:15' },
  { label: 'Ay', keys: ['o', 'ArrowRight', ...'2026'], value: '2026-10' },
  { label: 'Saat', keys: [...'0915', 'a'], value: '09:15' },
];

for (const suffix of ['', ' (Input)'])
  for (const { label: name, keys, value } of TYPED)
    test(`${name}${suffix}: what is typed stays, whenever the suggestion comes`, async ({
      page,
    }) => {
      const label = `${name}${suffix}`;
      for (let at = 1; at <= keys.length; at += 1) {
        await page.goto('/?theme=light&solo=LateDates');
        await field(page, label).focus();
        for (const [index, key] of keys.entries()) {
          if (index === at) await suggest(page);
          await page.keyboard.press(key);
        }
        if (at === keys.length) await suggest(page);
        await expect(field(page, label), `suggested before key ${at}`).toHaveValue(value);
        await expect(saved(page, label)).toHaveText(value);
      }
    });

test('an untouched field takes the suggestion, also when it is only passed through', async ({
  page,
}) => {
  await field(page, 'Gün').focus();
  await suggest(page);
  await expect(field(page, 'Gün')).toHaveValue('2026-01-05');
  await expect(field(page, 'Kilitli gün')).toHaveValue('2026-01-05');
});

test('Tab, Enter, Escape and a shortcut are no typing', async ({ page }) => {
  await field(page, 'Gün').focus();
  for (const key of ['Tab', 'Shift+Tab', 'Enter', 'Escape', 'Control+c', 'Meta+c'])
    await page.keyboard.press(key);
  await suggest(page);
  await expect(field(page, 'Gün')).toHaveValue('2026-01-05');
});

test('a read-only field holds nothing back', async ({ page }) => {
  await field(page, 'Kilitli gün').focus();
  await page.keyboard.press('1');
  await suggest(page);
  await expect(field(page, 'Kilitli gün')).toHaveValue('2026-01-05');
});

test('left half typed: the caller is told it is empty, and no suggestion is saved under the digits', async ({
  page,
}) => {
  await field(page, 'Gün').focus();
  await page.keyboard.press('1');
  await page.keyboard.press('0');
  await suggest(page);
  await expect(saved(page, 'Gün')).toHaveText('2026-01-05');
  await page.getByRole('button', { name: 'Son' }).focus();
  await expect(saved(page, 'Gün')).toHaveText('');
  expect(await isHalf(page, 'Gün')).toBe(true);
  await expect(saved(page, 'Gün')).toHaveAttribute('data-log', 'key 1|key 0|change |blur');

  /* A value set after it is left (a preset button) is taken as ever. */
  await suggest(page);
  await expect(field(page, 'Gün')).toHaveValue('2026-01-05');
  await expect(saved(page, 'Gün')).toHaveText('2026-01-05');
});

test('a part taken out of a whole date is typed again in peace', async ({ page }) => {
  await suggest(page);
  await field(page, 'Gün').focus();
  await page.keyboard.press('Backspace');
  await expect(saved(page, 'Gün')).toHaveText('');
  await suggest(page);
  expect(await isHalf(page, 'Gün')).toBe(true);
  await page.keyboard.type('10');
  await expect(field(page, 'Gün')).toHaveValue('2026-10-05');
  await expect(saved(page, 'Gün')).toHaveText('2026-10-05');
});

test('a bound that moves with what is typed takes no digit, and is the new one once the field is left', async ({
  page,
}) => {
  await field(page, 'İlk gün').focus();
  await page.keyboard.type('10152026', { delay: 20 });
  await expect(field(page, 'İlk gün')).toHaveValue('2026-10-15');
  await expect(page.getByTestId('Aralık: kayıt')).toHaveText('2026-10-15/2026-10-15');
  await expect(field(page, 'İlk gün')).toHaveAttribute('max', '2027-01-02');
  await page.getByRole('button', { name: 'Son' }).focus();
  await expect(field(page, 'İlk gün')).toHaveAttribute('max', '2026-10-15');

  await field(page, 'Son gün').focus();
  await page.keyboard.type('11032026', { delay: 20 });
  await expect(page.getByTestId('Aralık: kayıt')).toHaveText('2026-10-15/2026-11-03');

  await field(page, 'Sınırı oynayan gün').focus();
  await page.keyboard.type('12282026', { delay: 20 });
  await expect(field(page, 'Sınırı oynayan gün')).toHaveValue('2026-12-28');
});
