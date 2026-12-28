import { expect, test, type Locator, type Page } from '@playwright/test';

const MAX_ANCHOR_GAP = 24;

const ROUNDING = 2;

const CONTAINING_BLOCK_BREAKER = `
  .gallery__stage { transform: translateZ(0); }
`;

const positionedSurface = (listbox: Locator): Locator =>
  listbox.locator('xpath=ancestor-or-self::*[contains(@style,"position: fixed")][1]');

const anchorGap = (
  trigger: { y: number; height: number },
  panel: { y: number; height: number },
): number =>
  Math.min(
    Math.abs(panel.y - (trigger.y + trigger.height)),
    Math.abs(trigger.y - (panel.y + panel.height)),
  );

const assertAnchored = async (trigger: Locator, listbox: Locator, hint: string) => {
  const triggerBox = await trigger.boundingBox();
  const panelBox = await positionedSurface(listbox).boundingBox();
  if (!triggerBox || !panelBox) throw new Error('kutu ölçülemedi');

  expect(
    Math.abs(panelBox.x - triggerBox.x),
    `${hint}: panel yatayda tetikleyiciden kaymış — kapsayıcı blok değişmiş olabilir`,
  ).toBeLessThanOrEqual(ROUNDING);

  expect(
    anchorGap(triggerBox, panelBox),
    `${hint}: panel tetikleyiciye bitişik değil — konum kaymış`,
  ).toBeLessThanOrEqual(MAX_ANCHOR_GAP);
};

const assertHittable = async (page: Page, selector: string, hint: string) => {
  const result = await page.evaluate(sel => {
    const surface = document.querySelector(sel);
    if (!surface) return { ok: false, hit: 'panel yok' };

    const box = surface.getBoundingClientRect();
    const target = document.elementFromPoint(box.left + box.width / 2, box.top + 8);

    return { ok: surface.contains(target), hit: target?.tagName.toLowerCase() ?? 'yok' };
  }, selector);

  expect(result, `${hint}: panel örtülü ya da kırpılmış`).toMatchObject({ ok: true });
};

test.describe('açılır panel ankrajı — düz akış', () => {
  test('Combobox paneli tetikleyicisine bitişik', async ({ page }) => {
    await page.goto('/?theme=light&solo=Combobox');
    await page.evaluate(() => document.fonts.ready);

    const trigger = page.getByRole('combobox', { name: 'Marka seçin' }).first();
    await trigger.click();

    const panel = page.getByRole('listbox');
    await expect(panel).toBeVisible();

    await assertAnchored(trigger, panel, 'düz akış');
  });

  test('Select paneli tetikleyicisine bitişik', async ({ page }) => {
    await page.goto('/?theme=light&solo=Select');
    await page.evaluate(() => document.fonts.ready);

    const trigger = page.getByRole('combobox', { name: 'Sıralama' }).first();
    await trigger.click();

    const panel = page.getByRole('listbox');
    await expect(panel).toBeVisible();

    await assertAnchored(trigger, panel, 'düz akış');
  });
});

test.describe('açılır panel ankrajı — dönüştürülmüş ata', () => {
  test('Combobox paneli `transform` taşıyan atada KAYMAZ', async ({ page }) => {
    await page.goto('/?theme=light&solo=Combobox');
    await page.addStyleTag({ content: CONTAINING_BLOCK_BREAKER });
    await page.evaluate(() => document.fonts.ready);

    const trigger = page.getByRole('combobox', { name: 'Marka seçin' }).first();
    await trigger.click();

    const panel = page.getByRole('listbox');
    await expect(panel).toBeVisible();

    await assertAnchored(trigger, panel, 'dönüştürülmüş ata');
    await assertHittable(page, '[role="listbox"]', 'dönüştürülmüş ata');
  });

  test('Select paneli `transform` taşıyan atada KAYMAZ', async ({ page }) => {
    await page.goto('/?theme=light&solo=Select');
    await page.addStyleTag({ content: CONTAINING_BLOCK_BREAKER });
    await page.evaluate(() => document.fonts.ready);

    const trigger = page.getByRole('combobox', { name: 'Sıralama' }).first();
    await trigger.click();

    const panel = page.getByRole('listbox');
    await expect(panel).toBeVisible();

    await assertAnchored(trigger, panel, 'dönüştürülmüş ata');
    await assertHittable(page, '[role="listbox"]', 'dönüştürülmüş ata');
  });
});

test.describe('açılır panel ankrajı — kırpan ata', () => {
  test('Combobox paneli dönüştürülmüş + kırpan atada tam görünür', async ({ page }) => {
    await page.goto('/?theme=light&solo=Combobox');
    await page.addStyleTag({
      content: '.gallery__stage { transform: translateZ(0); overflow: hidden; height: 80px; }',
    });
    await page.evaluate(() => document.fonts.ready);

    const trigger = page.getByRole('combobox', { name: 'Marka seçin' }).first();
    await trigger.click();

    const panel = page.getByRole('listbox');
    await expect(panel).toBeVisible();

    await assertHittable(page, '[role="listbox"]', 'kırpan ata');
  });
});

test.describe('tetikleyici içi süsler — caret ve temizleme düğmesi', () => {
  const readTriggers = (page: Page) =>
    page.evaluate(() => {
      const roots = [...document.querySelectorAll('div')].filter(
        node => node.querySelector(':scope > input[aria-haspopup="listbox"]') !== null,
      );

      return roots.map(root => {
        const trigger = root.querySelector(':scope > input[aria-haspopup="listbox"]')!;
        const clear = root.querySelector(':scope > button');
        const caret = root.querySelector(':scope > svg');

        const t = trigger.getBoundingClientRect();
        const c = caret?.getBoundingClientRect();
        const x = clear?.getBoundingClientRect();

        return {
          /* A read-only trigger (2.2) does not open: it draws no caret, by contract. */
          isReadOnly: trigger.getAttribute('aria-readonly') === 'true',
          rootHeight: Math.round(root.getBoundingClientRect().height),
          triggerHeight: Math.round(t.height),
          caret: c
            ? {
                insetEnd: Math.round(t.right - c.right),
                verticalDrift: Math.round(Math.abs(c.top + c.height / 2 - (t.top + t.height / 2))),
                isInside: c.left >= t.left - 1 && c.right <= t.right + 1 && c.top >= t.top - 1,
              }
            : null,
          clear: x
            ? {
                position: getComputedStyle(clear!).position,
                verticalDrift: Math.round(Math.abs(x.top + x.height / 2 - (t.top + t.height / 2))),
                isInside: x.left >= t.left - 1 && x.right <= t.right + 1,
              }
            : null,
        };
      });
    });

  const CARET_MAX_INSET = 20;

  test('caret ve `✕` her varyantta tetikleyicinin İÇİNDE ve dikeyde ortalı', async ({ page }) => {
    await page.goto('/?theme=light&solo=Combobox');
    await page.evaluate(() => document.fonts.ready);

    const triggers = await readTriggers(page);
    expect(triggers.length, 'galeride Combobox bulunamadı').toBeGreaterThan(0);

    for (const [index, box] of triggers.entries()) {
      expect(
        box.rootHeight,
        `#${index}: kök tetikleyiciden yüksek — akışta kalan bir çocuk var`,
      ).toBe(box.triggerHeight);

      if (box.isReadOnly) {
        expect(box.caret, `#${index}: salt okunur tetikleyicide caret var`).toBeNull();
        continue;
      }

      expect(box.caret, `#${index}: caret bulunamadı`).not.toBeNull();
      expect(box.caret!.isInside, `#${index}: caret tetikleyicinin dışına düşmüş`).toBe(true);
      expect(box.caret!.insetEnd, `#${index}: caret sağ kenardan kopmuş`).toBeLessThanOrEqual(
        CARET_MAX_INSET,
      );
      expect(box.caret!.verticalDrift, `#${index}: caret dikeyde ortalanmamış`).toBeLessThanOrEqual(
        ROUNDING,
      );

      if (!box.clear) continue;

      expect(
        box.clear.position,
        `#${index}: \`✕\` mutlak konumlu değil — mixin ezmiş olabilir`,
      ).toBe('absolute');
      expect(box.clear.isInside, `#${index}: \`✕\` tetikleyicinin dışına düşmüş`).toBe(true);
      expect(box.clear.verticalDrift, `#${index}: \`✕\` dikeyde ortalanmamış`).toBeLessThanOrEqual(
        ROUNDING,
      );
    }
  });

  test('kök ile tetikleyici AYRIŞTIĞINDA da süsler tetikleyiciye bağlı kalır', async ({ page }) => {
    await page.goto('/?theme=light&solo=Combobox');
    await page.addStyleTag({ content: '.gallery__stage > div { padding-top: 28px; }' });
    await page.evaluate(() => document.fonts.ready);

    const triggers = await readTriggers(page);

    for (const [index, box] of triggers.entries()) {
      if (box.isReadOnly) continue;
      expect(box.caret!.isInside, `#${index}: caret kökün dolgusuyla birlikte kaymış`).toBe(true);
      expect(
        box.caret!.verticalDrift,
        `#${index}: caret tetikleyicinin değil kökün merkezine hizalanmış`,
      ).toBeLessThanOrEqual(ROUNDING);
    }
  });
});

/*
 * Odak GERCEK tarayicida olculur: yuzey konumu olculene kadar `visibility: hidden` tasir ve gizli
 * oge odak ALMAZ. jsdom gorunurlugu bilmedigi icin birim testleri bunu goremiyordu.
 */
test.describe('menü açılışında odak', () => {
  test('Menu açılınca odak İLK öğede', async ({ page }) => {
    await page.goto('/?theme=light&solo=Menu');
    await page.getByRole('button', { name: 'Eylemler' }).click();

    await expect(page.getByRole('menuitem', { name: 'Kopyala' })).toBeFocused();
  });

  test('the arrows reach a passive item that says why (4.17)', async ({ page }) => {
    await page.goto('/?theme=light&solo=Menu');
    await page.getByRole('button', { name: 'Eylemler' }).click();
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('ArrowDown');

    const item = page.getByRole('menuitem', { name: 'Arşivle' });
    await expect(item).toBeFocused();
    await expect(item).toHaveAccessibleDescription('Açık iş emri var');
    await expect(page.getByText('Açık iş emri var')).toBeVisible();
  });

  test('ContextMenu açılınca odak İLK öğede', async ({ page }) => {
    await page.goto('/?theme=light&solo=ContextMenu');

    await expect(page.getByRole('menuitem', { name: 'Verisini kopyala' })).toBeFocused();
  });
});

/*
 * 2.3: `Popover` gave its first focus while the surface was still `visibility: hidden`, so the
 * browser ignored it and the keyboard stayed on the trigger (the desktop program waited two frames
 * and focused the panel itself). Tab off the portalled surface fell out of the page.
 */
test.describe('Popover odağı', () => {
  test('klavyeyle açılınca odak yüzeyde, Escape ile tetikleyiciye döner', async ({ page }) => {
    await page.goto('/?theme=light&solo=Popover');
    const trigger = page.getByRole('button', { name: 'Popover aç' });
    await trigger.focus();
    await page.keyboard.press('Enter');

    const surface = page.getByRole('dialog', { name: 'Yardım' });
    await expect(surface).toBeVisible();
    await expect(surface).toBeFocused();

    await page.keyboard.press('Escape');

    await expect(surface).toBeHidden();
    await expect(trigger).toBeFocused();
  });

  test('Tab yüzeyden çıkınca odak sayfada kalır, `<body>`ye düşmez', async ({ page }) => {
    await page.goto('/?theme=light&solo=Popover');
    await page.getByRole('button', { name: 'Popover aç' }).click();
    const surface = page.getByRole('dialog', { name: 'Yardım' });
    await expect(surface).toBeFocused();

    await page.keyboard.press('Tab');

    await expect(surface).toBeHidden();
    expect(await page.evaluate(() => document.activeElement?.tagName.toLowerCase())).not.toBe(
      'body',
    );
  });
});

/* 2.3: one height per size for the three field-like controls (a contact picker beside selects). */
test.describe('alan yüksekliği ölçü başına tek', () => {
  const heights = async (page: Page, solo: string, selector: string) => {
    await page.goto(`/?theme=light&solo=${solo}`);
    await page.evaluate(() => document.fonts.ready);
    return page.evaluate(
      sel => [...document.querySelectorAll(sel)].map(el => el.getBoundingClientRect().height),
      selector,
    );
  };

  test('Combobox, Select ve Input: `md` 40px, `sm` 32px', async ({ page }) => {
    const combobox = await heights(page, 'Combobox', '[role="combobox"]');
    const select = await heights(page, 'Select', '[role="combobox"]');
    const input = await heights(page, 'Input', 'input');

    expect(new Set([...combobox, ...select, ...input])).toEqual(new Set([40, 32]));
    expect(combobox).toContain(32);
    expect(select).toContain(32);
    expect(input).toContain(32);
  });
});

/*
 * Escape'i tuketen yuzey tusu ISARETLER. `Popover` ve `Tooltip` tusu belge duzeyindeki kendi
 * dinleyicilerinde tuketir ve AYNI tus vurusunda kapanir: gercek tarayicida React ayrik olayin
 * guncellemesini dinleyiciler arasinda bosaltiyor, yuzey penceredeki sayfa dinleyicisi kosmadan
 * yigindan duser ve orada `hasOpenSurface()` false doner. Sayfaya kalan kanit `defaultPrevented`.
 * jsdom bunu goremez: `fireEvent` betikten gonderilir, dinleyiciler arasinda mikro gorev bosaltilmaz.
 */
const recordEscape = (page: Page) =>
  page.evaluate(() => {
    const seen: boolean[] = [];
    Object.assign(window, { escapeSeen: seen });
    window.addEventListener('keydown', event => {
      if (event.key === 'Escape') seen.push(event.defaultPrevented);
    });
  });

const escapeSeen = (page: Page) =>
  page.evaluate(() => (window as unknown as { escapeSeen: boolean[] }).escapeSeen);

test.describe('Escape — sayfa düzeyindeki dinleyici', () => {
  test('Popover Escape ile kapanır ve tuşu İŞARETLER', async ({ page }) => {
    await page.goto('/?theme=light&solo=Popover');
    await recordEscape(page);
    await page.getByRole('button', { name: 'Popover aç' }).click();
    const surface = page.getByRole('dialog', { name: 'Yardım' });
    await expect(surface).toBeVisible();

    await page.keyboard.press('Escape');

    await expect(surface).toBeHidden();
    expect(await escapeSeen(page)).toEqual([true]);
  });

  test('Tooltip Escape ile kapanır ve tuşu İŞARETLER', async ({ page }) => {
    await page.goto('/?theme=light&solo=Tooltip');
    await recordEscape(page);
    await page.getByRole('button', { name: 'Üzerine gel' }).hover();
    const bubble = page.getByRole('tooltip');
    await expect(bubble).toBeVisible();

    await page.keyboard.press('Escape');

    await expect(bubble).toBeHidden();
    expect(await escapeSeen(page)).toEqual([true]);
  });

  test('açık yüzey yokken Escape İŞARETLENMEZ', async ({ page }) => {
    await page.goto('/?theme=light&solo=Popover');
    await recordEscape(page);

    await page.keyboard.press('Escape');

    expect(await escapeSeen(page)).toEqual([false]);
  });
});

/*
 * 4.26.2: a list of long names (the tax office's withholding and exemption codes, a company) ran out
 * of the window's right side, and a narrow trigger's list cut its names. Large text in a desktop
 * program is a zoomed window, i.e. fewer CSS pixels: the small windows below are that too.
 */
test.describe('uzun seçenekler pencerede kalır', () => {
  const EDGE = 8;

  /** The open panel, and the options drawn in it whose text is cut or runs out of it. */
  const readPanel = (page: Page) =>
    page.getByRole('listbox').evaluate(async list => {
      const panel = list.closest<HTMLElement>('[style*="position: fixed"]')!;
      // It slides in: where it stands is read once it has.
      await Promise.all(panel.getAnimations().map(animation => animation.finished));
      const box = panel.getBoundingClientRect();
      const options = [...list.querySelectorAll<HTMLElement>('[role="option"]')];
      return {
        left: box.left,
        right: window.innerWidth - box.right,
        top: box.top,
        bottom: window.innerHeight - box.bottom,
        width: box.width,
        sideways: list.scrollWidth - list.clientWidth,
        drawn: options.length,
        cut: options
          .filter(option =>
            [option, ...option.querySelectorAll<HTMLElement>('span')].some(
              node =>
                node.scrollWidth > node.clientWidth + 1 &&
                getComputedStyle(node).display !== 'inline',
            ),
          )
          .map(option => option.textContent),
      };
    });

  for (const [width, height] of [
    [1280, 800],
    [1024, 768],
    [1024, 640],
    [800, 600],
  ] as const)
    for (const isInDialog of [false, true])
      test(`${width}×${height}${isInDialog ? ', diyalogda' : ''}`, async ({ page }) => {
        await page.setViewportSize({ width, height });
        await page.goto('/?theme=light&solo=LongChoices');
        await page.evaluate(() => document.fonts.ready);
        if (isInDialog) await page.getByRole('button', { name: 'Diyalogda aç' }).click();
        const root = isInDialog ? page.getByRole('dialog') : page.locator('.gallery');

        for (const name of ['Tevkifat', 'İstisna', 'Müşteri', 'Sıra']) {
          const trigger = root.getByRole('combobox', { name }).first();
          const { x, width: triggerWidth } = (await trigger.boundingBox())!;
          // On the page the field stands where a list as wide as the cap does not fit beside it.
          if (!isInDialog) expect(x + 360).toBeGreaterThan(width);
          await trigger.click();
          await expect(page.getByRole('listbox')).toBeVisible();
          const panel = await readPanel(page);

          expect(panel.drawn, name).toBeGreaterThan(0);
          for (const side of ['left', 'right', 'top', 'bottom'] as const)
            expect(panel[side], `${name}: ${side}`).toBeGreaterThanOrEqual(EDGE - ROUNDING);
          expect(panel.cut, name).toEqual([]);
          expect(panel.sideways, name).toBeLessThanOrEqual(0);
          // A short list is as it was: the trigger's width, or the 200px floor.
          if (name === 'Sıra')
            expect(Math.abs(panel.width - Math.max(200, triggerWidth))).toBeLessThanOrEqual(
              ROUNDING,
            );
          await page.keyboard.press('Escape');
          await expect(page.getByRole('listbox')).toBeHidden();
        }
      });

  test('the list does not narrow while the text typed leaves shorter names', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto('/?theme=light&solo=LongChoices');
    await page.evaluate(() => document.fonts.ready);
    await page.getByRole('combobox', { name: 'Müşteri' }).click();
    const { width } = await readPanel(page);
    await page.getByRole('combobox', { name: 'Müşteri' }).fill('Ayşe');
    await expect(page.getByRole('option')).toHaveCount(1);
    expect((await readPanel(page)).width).toBe(width);
  });

  test('rows of several lines stay reachable in a list that draws only what is in view', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto('/?theme=light&solo=LongChoices');
    await page.evaluate(() => document.fonts.ready);
    await page.getByRole('combobox', { name: 'İstisna' }).click();
    const list = page.getByRole('listbox');

    /** The highlighted row, wholly inside the list. */
    const assertActive = async (code: string) => {
      const option = page.getByRole('option', { name: new RegExp(`^${code} ·`) });
      await expect
        .poll(() =>
          option.evaluate(node => {
            const row = node.getBoundingClientRect();
            const frame = node.closest('[role="listbox"]')!.getBoundingClientRect();
            return row.top >= frame.top - 1 && row.bottom <= frame.bottom + 1;
          }),
        )
        .toBe(true);
      await expect(page.getByRole('combobox', { name: 'İstisna' })).toHaveAttribute(
        'aria-activedescendant',
        (await option.getAttribute('id'))!,
      );
    };

    // Opened at the chosen one, far down the list.
    await assertActive('290');
    await page.keyboard.press('ArrowDown');
    await assertActive('291');
    for (let step = 291; step < 320; step += 1) await page.keyboard.press('ArrowDown');
    await assertActive('320');
    expect(
      await list.evaluate(node => node.scrollHeight - node.clientHeight - node.scrollTop),
    ).toBeLessThanOrEqual(8);
    for (let step = 319; step > 300; step -= 1) await page.keyboard.press('ArrowUp');
    await assertActive('301');
    for (let step = 301; step > 201; step -= 1) await page.keyboard.press('ArrowUp');
    await assertActive('201');
    await expect.poll(() => list.evaluate(node => node.scrollTop)).toBeLessThanOrEqual(8);

    // By the wheel the rows follow each other without a hole or a jump back.
    const box = (await list.boundingBox())!;
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    const seen: number[] = [];
    for (let turn = 0; turn < 12; turn += 1) {
      await page.mouse.wheel(0, 200);
      await page.waitForTimeout(60);
      const state = await list.evaluate(node => {
        const frame = node.getBoundingClientRect();
        const rows = [...node.querySelectorAll('[role="option"]')].map(row => ({
          box: row.getBoundingClientRect(),
          index: Number(row.getAttribute('data-index')),
        }));
        const inView = rows.filter(
          ({ box: row }) => row.bottom > frame.top && row.top < frame.bottom,
        );
        return {
          first: inView[0]?.index ?? -1,
          isFilled:
            (inView[0]?.box.top ?? Infinity) <= frame.top + 5 &&
            (inView.at(-1)?.box.bottom ?? 0) >= frame.bottom - 6,
        };
      });
      expect(state.isFilled, `tur ${turn}`).toBe(true);
      seen.push(state.first);
    }
    expect(seen).toEqual(seen.toSorted((a, b) => a - b));
    expect(seen.at(-1)).toBeGreaterThan(seen[0]!);
  });
});
