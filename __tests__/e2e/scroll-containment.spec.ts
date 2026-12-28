import { expect, type Locator, type Page, test } from '@playwright/test';

/*
 * KAYDIRMA KABI KAPSAYICI BLOKTUR.
 *
 * Görsel olarak gizli metin (`visually-hidden`: `StatusDot` adı, `TerminalOutput` stderr öneki)
 * `position: absolute` yazar ve en yakın KONUMLU ataya göre yerleşir. Kaydırma kabı konumlu değilse
 * o ata kabın DIŞINDADIR: etiket kırpılmaz, kabın içindeki statik yerinde (katlamanın çok altında)
 * durur ve her atanın kaydırılabilir taşmasını uzatır.
 *
 * ⚠ TÜKETİCİDE ÖLÇÜLDÜ (bir sohbet uygulaması, 2026-10-10): `ChatThread` içindeki `ToolCall` kartlarının nokta
 * adları ana bölgenin `scrollHeight`ini 843 → 1053 px'e çıkardı; `overflow: hidden` uygulama
 * çerçevesi programla kaydırılabilir oldu ve kipsel pencere kapanıp odağı geri verdiğinde tüm
 * yerleşim ~210 px yukarı kaydı.
 *
 * Bu koşu piksel değil geometri ölçer: gizli bir etiketi kabın DİBİNE koyar ve hiçbir atanın
 * taşmasının büyümediğini, odak/kaydırma isteğinin yalnızca kabı kaydırdığını doğrular.
 */

/** Etiketin kabın içinde durduğu derinlik (px) — her kabın görünen yüksekliğinin çok üstünde. */
const DEPTH = 1200;

type Case = {
  component: string;
  scroller: (page: Page) => Locator;
};

const CASES: readonly Case[] = [
  {
    component: 'ChatThread',
    scroller: page => page.locator('[data-gallery="ChatThread"] [role="region"]').first(),
  },
  {
    component: 'TerminalOutput',
    scroller: page => page.getByRole('region', { name: 'Komut çıktısı' }),
  },
  {
    component: 'ScrollArea',
    scroller: page => page.getByRole('region', { name: 'Uzun metin', exact: true }),
  },
  {
    component: 'ActionList',
    scroller: page => page.getByRole('list', { name: 'Uzun bağlam haritası' }).locator('..'),
  },
];

for (const { component, scroller } of CASES)
  test(`${component}: gizli etiket kaydırma kabından TAŞMAZ`, async ({ page }) => {
    await page.goto(`/?theme=light&solo=${component}`);
    await page.evaluate(() => document.fonts.ready);

    const target = scroller(page);
    await expect(target).toBeVisible();

    const result = await target.evaluate((element, depth) => {
      const ancestors: Element[] = [];
      for (let node = element.parentElement; node; node = node.parentElement) ancestors.push(node);

      const describe = (node: Element): string =>
        `${node.tagName.toLowerCase()}${node.className ? `.${String(node.className).split(' ')[0]}` : ''}`;
      const heights = () => ancestors.map(node => node.scrollHeight);
      const offsets = () => [window.scrollY, ...ancestors.map(node => node.scrollTop)];

      /*
       * Önce yalnızca dolgu: kabın kendisi `max-height`ine kadar büyüyebilir (meşru). Ölçülen tek şey
       * ETİKETİN etkisi — dolgudan sonra eklenen gizli etiket hiçbir atanın taşmasını büyütmemeli.
       */
      const spacer = document.createElement('div');
      spacer.style.blockSize = `${depth}px`;
      element.append(spacer);

      const before = heights();
      const label = document.createElement('span');
      label.className = 'ui-visually-hidden';
      label.textContent = 'Çalışıyor';
      element.append(label);

      const after = heights();
      const grown = ancestors
        .map((node, index) => ({ node: describe(node), by: after[index] - before[index] }))
        .filter(entry => entry.by > 0);

      /* Odak iadesinin ve ekran okuyucu imlecinin yaptığı şey: etiketi görünür alana getirmek. */
      const offsetsBefore = offsets();
      label.scrollIntoView({ block: 'nearest' });
      const scrolledAncestors = offsets().some((value, index) => value !== offsetsBefore[index]);

      return {
        ownHeight: element.scrollHeight,
        ownScrolled: element.scrollTop > 0,
        grown,
        scrolledAncestors,
      };
    }, DEPTH);

    /* Ölçümün kendisi doğru kaba mı uygulandı: dolgu kabın kendi taşmasında. */
    expect(result.ownHeight, 'dolgu kabın içine girmedi').toBeGreaterThanOrEqual(DEPTH);

    expect(result.grown, `${component}: gizli etiket ataların taşmasını büyüttü`).toEqual([]);
    expect(result.scrolledAncestors, `${component}: etiket ataları kaydırdı`).toBe(false);
    expect(result.ownScrolled, `${component}: etiketi kab göstermedi`).toBe(true);
  });

/*
 * 4.17.1: `FormDialog` caps the dialog at 85dvh while the panel inside kept its own 90dvh; on a long
 * form the panel overflowed and the footer's buttons were cut. jsdom has no layout: measured here.
 */
test.describe('a long form in a dialog', () => {
  test('keeps the footer inside the dialog, the body scrolls', async ({ page }) => {
    await page.goto('/?theme=light&solo=FormDialog');
    const dialog = page.getByRole('dialog');
    await dialog.locator('form').evaluate(form => {
      const filler = document.createElement('div');
      filler.style.height = '2000px';
      form.append(filler);
    });

    const box = await dialog.evaluate(element => {
      const footer = element.querySelector('button[type="submit"]')!.parentElement!;
      const scrollers = [element, ...element.querySelectorAll('*')].filter(
        each =>
          each.scrollHeight > each.clientHeight + 1 &&
          ['auto', 'scroll'].includes(getComputedStyle(each).overflowY),
      );
      return {
        hidden: footer.getBoundingClientRect().bottom - element.getBoundingClientRect().bottom,
        scrollers: scrollers.length,
        isDialogScrolling: scrollers.includes(element),
      };
    });
    expect(box.hidden, 'the footer is cut by the dialog').toBeLessThanOrEqual(1);
    expect(box).toMatchObject({ scrollers: 1, isDialogScrolling: false });
  });
});

/*
 * The tap area of a small link is taller than the row's rest and reached under the last row: a table
 * with no height of its own scrolled 2-5 px by the wheel. Its box scrolls sideways only.
 */
test.describe('a small link in the last row', () => {
  for (const name of ['Siparişler', 'Belgeler'])
    test(`does not make the table scroll: ${name}`, async ({ page, isMobile }) => {
      await page.goto('/?theme=light&solo=TableScroller&last=link');
      await page.evaluate(() => document.fonts.ready);
      const box = page
        .locator('table')
        .nth(name === 'Siparişler' ? 0 : 1)
        .locator('..');
      await expect(box.getByRole('link')).toHaveCount(3);

      if (!isMobile) {
        await box.hover();
        await page.mouse.wheel(0, 40);
        await page.waitForTimeout(100);
      }
      const measured = await box.evaluate(element => {
        const wheeled = element.scrollTop;
        element.scrollTop = 50;
        return {
          wheeled,
          set: element.scrollTop,
          over: element.scrollHeight - element.clientHeight,
          // A box given a height still scrolls.
          bounded: (() => {
            (element as HTMLElement).style.maxHeight = '60px';
            element.scrollTop = 20;
            return element.scrollTop;
          })(),
        };
      });
      expect(measured).toEqual({ wheeled: 0, set: 0, over: 0, bounded: 20 });
    });

  test('its focus ring is not cut', async ({ page }) => {
    await page.goto('/?theme=light&solo=TableScroller&last=link');
    const room = await page
      .getByRole('link')
      .nth(2)
      .evaluate(link => {
        const row = link.closest('tr')!.getBoundingClientRect();
        const style = getComputedStyle(link);
        const ring = parseFloat(style.outlineWidth) + parseFloat(style.outlineOffset);
        return row.bottom - link.getBoundingClientRect().bottom - Math.max(ring || 0, 4);
      });
    expect(room, 'the ring reaches under the table').toBeGreaterThanOrEqual(0);
  });
});

/* A program's menu of fourteen rows lost its last ones under the edge of a low window, unsaid. */
test.describe('the menu of a low window', () => {
  const open = async (page: Page, rows: number) => {
    await page.setViewportSize({ width: 1280, height: 720 });
    await page.goto(`/?theme=light&solo=AppShell&rows=${rows}`);
    const menu = page.getByTestId('solo-surface').locator('[class*="shell__navigation"]').first();
    const isMarked = () =>
      menu.evaluate(element => getComputedStyle(element, '::after').visibility === 'visible');
    return { menu, isMarked };
  };

  test('shows fourteen rows and leaves room for two more', async ({ page, isMobile }) => {
    test.skip(isMobile, 'a touch screen keeps its 44px rows, in a drawer');
    const { isMarked, menu } = await open(page, 14);
    const { bottom, last } = await menu.evaluate(element => ({
      bottom: element.getBoundingClientRect().bottom,
      last: [...element.querySelectorAll('a')].at(-1)!.getBoundingClientRect().bottom,
    }));
    expect(bottom - last).toBeGreaterThanOrEqual(2 * 36);
    expect(await isMarked()).toBe(false);
  });

  test('marks its edge while rows are left under it', async ({ page, isMobile }) => {
    test.skip(isMobile, 'a touch screen keeps its 44px rows, in a drawer');
    const { isMarked, menu } = await open(page, 24);
    await expect.poll(isMarked).toBe(true);
    await menu.evaluate(element => element.scrollTo({ top: element.scrollHeight }));
    await expect.poll(isMarked).toBe(false);
  });
});
