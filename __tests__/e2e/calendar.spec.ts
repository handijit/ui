import { expect, test } from '@playwright/test';

/**
 * A title takes the lines its event has room for and is cut only in the last of them. The gallery's
 * week is drawn with 3rem an hour; the event is given the height of the length asked for.
 */
const LONG = 'İngilizce Başlangıç, Elif Demir, Derslik 2, yeni kayıtlar ve telafi dersine gelenler';

test('an event of the time grid wraps its title to its height', async ({ page }) => {
  await page.goto('/?theme=light');
  await page.evaluate(() => document.fonts.ready);

  const drawn = await page.evaluate(title => {
    const event = document.querySelector<HTMLElement>('[data-gallery="Calendar"] [data-key^="l1"]');
    const body = event?.querySelector<HTMLElement>('[class*="event__body"]');
    if (!event || !body) throw new Error('the gallery has no event l1');

    body.textContent = title;
    event.style.width = '7.5rem';

    return [30, 60, 90, 120, 180, 240].map(minutes => {
      event.style.height = `${(minutes / 60) * 2.6}rem`;

      const range = document.createRange();
      range.selectNodeContents(body);
      const box = event.getBoundingClientRect();
      const text = body.getBoundingClientRect();

      return {
        minutes,
        lines: Math.round(text.height / parseFloat(getComputedStyle(body).lineHeight)),
        isInside: text.bottom <= box.bottom,
        isCut: body.scrollHeight > body.clientHeight + 1 || body.scrollWidth > body.clientWidth,
      };
    });
  }, LONG);

  expect(drawn).toEqual([
    // One line shared with the time: the line around the title cuts it, not the title itself.
    { minutes: 30, lines: 1, isInside: true, isCut: false },
    { minutes: 60, lines: 1, isInside: true, isCut: true },
    { minutes: 90, lines: 2, isInside: true, isCut: true },
    { minutes: 120, lines: 3, isInside: true, isCut: true },
    { minutes: 180, lines: 6, isInside: true, isCut: false },
    { minutes: 240, lines: 6, isInside: true, isCut: false },
  ]);
});
