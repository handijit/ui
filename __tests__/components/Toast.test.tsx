import { act, fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { ComponentProps } from 'react';

import { FormDialog, Modal, UiProvider, ToastPortal, toast } from '../../src';
import { LABELS } from '../fixtures/labels';

const renderPortal = () =>
  render(
    <UiProvider labels={LABELS}>
      <ToastPortal />
    </UiProvider>,
  );

/** jsdom has no `PointerEvent`: a mouse event of the name carries the place. */
const point = (target: Element, name: string, clientX: number, clientY: number) =>
  fireEvent(target, new MouseEvent(name, { bubbles: true, clientX, clientY }));

beforeEach(() => {
  act(() => toast.clear());
});

afterEach(() => {
  act(() => toast.clear());
  jest.useRealTimers();
});

describe('Toast', () => {
  it('bildirim CANLI BÖLGEDE duyurulur', () => {
    renderPortal();

    act(() => {
      toast.success('Adres kaydedildi');
    });

    expect(screen.getByRole('status')).toHaveTextContent('Adres kaydedildi');
  });

  it("its close button does not carry the name of the open dialog's", () => {
    const text = 'Adres kaydedildi';
    const { unmount } = render(
      <UiProvider labels={{ ...LABELS, closeNotification: 'Bildirimi kapat' }}>
        <Modal isOpen onClose={() => undefined} title="Belge">
          Fiş
        </Modal>
        <ToastPortal />
      </UiProvider>,
    );
    act(() => {
      toast.success(text);
    });
    const dialog = within(screen.getByRole('dialog'));
    expect(dialog.getAllByRole('button', { name: 'Kapat' })).toHaveLength(1);
    fireEvent.click(dialog.getByRole('button', { name: 'Bildirimi kapat' }));
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    unmount();

    // Without a word of its own it is still named.
    renderPortal();
    act(() => toast.clear());
    act(() => {
      toast.success(text);
    });
    expect(screen.getByRole('button', { name: LABELS.close })).toBeInTheDocument();
  });

  it('kuyruk GÖRÜNÜR TAVANI aşmaz', () => {
    renderPortal();

    act(() => {
      toast.info('bir');
      toast.info('iki');
      toast.info('üç');
      toast.info('dört');
    });

    expect(screen.queryByText('bir')).not.toBeInTheDocument();
    expect(screen.getByText('dört')).toBeInTheDocument();
  });

  it('a success takes the place of the one before it', () => {
    renderPortal();
    act(() => {
      toast.error('Yazıcı bulunamadı');
      toast.success('Masa 1 kaydedildi');
      toast.success('Masa 2 kaydedildi');
    });

    expect(screen.queryByText('Masa 1 kaydedildi')).not.toBeInTheDocument();
    expect(screen.getByText('Masa 2 kaydedildi')).toBeInTheDocument();
    expect(screen.getByText('Yazıcı bulunamadı')).toBeInTheDocument();
    // It is announced: a new element of the live region, not the words of the old one changed.
    expect(screen.getByRole('region')).toHaveAttribute('aria-live', 'polite');
  });

  it('a success kept open on purpose is not replaced', () => {
    renderPortal();
    act(() => {
      toast.success('Yedek alınıyor', { duration: 0 });
      toast.success('Kaydedildi');
    });

    expect(screen.getByText('Yedek alınıyor')).toBeInTheDocument();
  });

  it('a notice with an action is never lost to the ones that follow it', () => {
    jest.useFakeTimers();
    renderPortal();
    const action = { label: 'Geri al', onClick: jest.fn() };
    act(() => {
      toast.success('Silindi', { action });
      toast.error('bir');
      toast.error('iki');
      toast.success('Kaydedildi');
      toast.error('üç');
    });
    expect(screen.getByText('Silindi')).toBeInTheDocument();
    expect(screen.queryByText('bir')).not.toBeInTheDocument();

    // Four that can be taken back: the oldest waits its turn and comes with its whole time.
    act(() => {
      toast.clear();
      for (const name of ['Kebap', 'Ayran', 'Pilav', 'Çay'])
        toast.success(`${name} silindi`, { action });
    });
    expect(screen.getAllByRole('status')).toHaveLength(3);
    expect(screen.queryByText('Kebap silindi')).not.toBeInTheDocument();
    act(() => jest.advanceTimersByTime(15_000));
    expect(screen.getByText('Kebap silindi')).toBeInTheDocument();
    act(() => jest.advanceTimersByTime(14_000));
    expect(screen.getByRole('button', { name: 'Geri al' })).toBeInTheDocument();
  });

  it('süre DOLUNCA kendiliğinden kapanır', () => {
    jest.useFakeTimers();
    renderPortal();

    act(() => {
      toast.success('Kaydedildi');
    });
    expect(screen.getByText('Kaydedildi')).toBeInTheDocument();

    act(() => {
      jest.advanceTimersByTime(4_000);
    });

    expect(screen.queryByText('Kaydedildi')).not.toBeInTheDocument();
  });

  it('stays 15 seconds with an action, unless told otherwise', () => {
    jest.useFakeTimers();
    renderPortal();
    const action = { label: 'Geri al', onClick: jest.fn() };
    act(() => {
      toast.success('Silindi', { action });
      toast.success('Taşındı', { action, duration: 1000 });
    });
    act(() => {
      jest.advanceTimersByTime(14_900);
    });
    expect(screen.getByText('Silindi')).toBeInTheDocument();
    expect(screen.queryByText('Taşındı')).not.toBeInTheDocument();
    act(() => {
      jest.advanceTimersByTime(100);
    });
    expect(screen.queryByText('Silindi')).not.toBeInTheDocument();
  });

  it('closes in time under a pointer that rests where it appeared', () => {
    jest.useFakeTimers();
    renderPortal();
    act(() => {
      toast.success('Kaydedildi');
    });
    const notice = screen.getByRole('status');

    /* What a browser sends when the notice is drawn under the pointer that pressed "Kaydet". */
    point(notice, 'pointerover', 900, 700);
    point(notice, 'pointermove', 900, 700);
    act(() => {
      jest.advanceTimersByTime(4_000);
    });

    expect(screen.queryByText('Kaydedildi')).not.toBeInTheDocument();
  });

  it('waits while the pointer moves over it, and goes on when it leaves', () => {
    jest.useFakeTimers();
    renderPortal();
    act(() => {
      toast.success('Kaydedildi');
    });
    const notice = screen.getByRole('status');

    point(notice, 'pointerover', 900, 700);
    point(notice, 'pointermove', 902, 700);
    act(() => {
      jest.advanceTimersByTime(10_000);
    });
    expect(screen.getByText('Kaydedildi')).toBeInTheDocument();

    point(notice, 'pointerout', 0, 0);
    act(() => {
      jest.advanceTimersByTime(4_000);
    });
    expect(screen.queryByText('Kaydedildi')).not.toBeInTheDocument();
  });

  it('HATA bildirimi bilgi bildiriminden UZUN durur', () => {
    jest.useFakeTimers();
    renderPortal();

    act(() => {
      toast.info('bilgi');
      toast.error('hata');
    });

    act(() => {
      jest.advanceTimersByTime(4_000);
    });

    expect(screen.queryByText('bilgi')).not.toBeInTheDocument();
    expect(screen.getByText('hata')).toBeInTheDocument();
  });

  it('`duration: 0` bildirimi KALICI yapar', () => {
    jest.useFakeTimers();
    renderPortal();

    act(() => {
      toast.show('Sürekli', { duration: 0 });
    });

    act(() => {
      jest.advanceTimersByTime(60_000);
    });

    expect(screen.getByText('Sürekli')).toBeInTheDocument();
  });

  // Guard: `setTimeout` takes a delay past 2^31-1 ms for 1 ms, so "for ever" was gone as it came.
  it.each([Infinity, NaN, 2 ** 31])('a notice for %p ms stays, and is not replaced', duration => {
    jest.useFakeTimers();
    renderPortal();
    act(() => {
      toast.success('Yedek alınıyor', { duration });
      toast.success('Kaydedildi');
    });
    act(() => {
      jest.advanceTimersByTime(60_000);
    });

    expect(screen.getByText('Yedek alınıyor')).toBeInTheDocument();
    expect(screen.queryByText('Kaydedildi')).not.toBeInTheDocument();
  });

  it('the longest time a timer counts is counted', () => {
    jest.useFakeTimers();
    renderPortal();
    act(() => {
      toast.info('Uzun', { duration: 2 ** 31 - 1 });
    });
    act(() => {
      jest.advanceTimersByTime(2 ** 31 - 2);
    });
    expect(screen.getByText('Uzun')).toBeInTheDocument();
    act(() => {
      jest.advanceTimersByTime(1);
    });
    expect(screen.queryByText('Uzun')).not.toBeInTheDocument();
  });

  it('`clear()` sayfa geçişinde bayat bildirim bırakmaz', () => {
    renderPortal();

    act(() => {
      toast.info('eski');
    });
    expect(screen.getByText('eski')).toBeInTheDocument();

    act(() => toast.clear());

    expect(screen.queryByText('eski')).not.toBeInTheDocument();
  });

  it('`dismiss(id)` YALNIZCA hedefi kapatır', () => {
    renderPortal();

    let id = 0;
    act(() => {
      id = toast.info('kapanacak');
      toast.info('kalacak');
    });

    act(() => toast.dismiss(id));

    expect(screen.queryByText('kapanacak')).not.toBeInTheDocument();
    expect(screen.getByText('kalacak')).toBeInTheDocument();
  });

  it('EYLEM düğmesi çalışır ve bildirimi kapatır', async () => {
    const user = userEvent.setup();
    const retry = jest.fn();
    renderPortal();

    act(() => {
      toast.error('Kart reddedildi', { action: { label: 'Yeniden dene', onClick: retry } });
    });

    await user.click(screen.getByRole('button', { name: 'Yeniden dene' }));

    expect(retry).toHaveBeenCalledTimes(1);
  });

  it('portal YOKKEN `toast.*` PATLAMAZ', () => {
    expect(() => act(() => void toast.error('portalsız'))).not.toThrow();
  });
});

describe('ToastHub — placement and inset (2.3)', () => {
  const region = () => screen.getByRole('region', { name: 'Bildirimler' });
  const renderHub = (props: ComponentProps<typeof ToastPortal> = {}) =>
    render(
      <UiProvider labels={LABELS}>
        <ToastPortal regionLabel="Bildirimler" {...props} />
      </UiProvider>,
    );

  it('stands in the corner at the end of the window whatever `placement` says', () => {
    renderHub({ placement: 'top-center' });

    expect(region()).toHaveClass('hub');
    expect(region().className).not.toMatch(/hub--/);
  });

  it('stays in its corner while a dialog opens and closes', () => {
    Object.assign(window, { innerWidth: 1280, innerHeight: 800 });
    const dialog = (isOpen: boolean) => (
      <UiProvider labels={LABELS}>
        <ToastPortal regionLabel="Bildirimler" />
        <FormDialog
          isOpen={isOpen}
          onClose={() => {}}
          title="Parça ekle"
          submitLabel="Ekle"
          onSubmit={() => {}}
        >
          <p>alanlar</p>
        </FormDialog>
      </UiProvider>
    );
    const { rerender } = render(dialog(false));
    act(() => {
      toast.error('Kaydedilemedi');
    });
    for (const isOpen of [true, false]) {
      rerender(dialog(isOpen));
      expect(region().className).toBe('hub');
      expect(region().style.top).toBe('');
      expect(region().style.alignItems).toBe('');
    }
  });

  it('`inset` writes CSS lengths to the stack box (a sidebar stays clear)', () => {
    renderHub({ inset: { inlineStart: '232px', bottom: 'var(--status-bar)' } });

    expect(region().style.getPropertyValue('--ui-toast-inset-start')).toBe('232px');
    expect(region().style.getPropertyValue('--ui-toast-inset-bottom')).toBe('var(--status-bar)');
    expect(region().style.getPropertyValue('--ui-toast-inset-top')).toBe('');
  });

  it('no `inset`, no inline style', () => {
    renderHub({ inset: {} });

    expect(region()).not.toHaveAttribute('style');
  });

  it('`ToastPortal` passes the labels and the class name through', () => {
    renderHub({ regionLabel: 'Uyarılar', className: 'app-toasts' });

    expect(screen.getByRole('region', { name: 'Uyarılar' })).toHaveClass('app-toasts');
  });

  describe('while a dialog is open', () => {
    const inDialogs = (first: boolean, second: boolean, onClose = jest.fn()) => (
      <UiProvider labels={LABELS}>
        <ToastPortal />
        <Modal isOpen={first} onClose={onClose} title="Ödeme">
          <input aria-label="Tutar" />
        </Modal>
        <Modal isOpen={second} onClose={onClose} title="Emin misiniz">
          <button type="button">Evet</button>
        </Modal>
      </UiProvider>
    );
    const region = () => screen.getByRole('region', { name: LABELS.notifications });

    it('the notice stands in the dialog opened last, and goes back to the page', () => {
      const { rerender } = render(inDialogs(false, false));
      act(() => {
        toast.error('Kayıtlı değil');
      });
      expect(region().closest('dialog')).toBeNull();
      const notice = screen.getByRole('alert');

      rerender(inDialogs(true, false));
      expect(region().closest('dialog')).toBe(screen.getByRole('dialog', { name: 'Ödeme' }));
      expect(region().parentElement).toHaveAttribute('popover', 'manual');
      expect(screen.getByLabelText('Tutar')).toHaveFocus();

      rerender(inDialogs(true, true));
      expect(region().closest('dialog')).toBe(screen.getByRole('dialog', { name: 'Emin misiniz' }));

      rerender(inDialogs(true, false));
      expect(region().closest('dialog')).toBe(screen.getByRole('dialog', { name: 'Ödeme' }));

      rerender(inDialogs(false, false));
      expect(region().closest('dialog')).toBeNull();
      expect(region().parentElement).not.toHaveAttribute('popover');
      // The same element all along: it was moved, not drawn again.
      expect(screen.getByRole('alert')).toBe(notice);
    });

    it('its button works and the dialog stays', async () => {
      const onClose = jest.fn();
      const onClick = jest.fn();
      render(inDialogs(true, false, onClose));
      act(() => {
        toast.success('Kaydedildi', { action: { label: 'Yazdır', onClick } });
      });

      await userEvent.click(screen.getByRole('button', { name: 'Yazdır' }));

      expect(onClick).toHaveBeenCalledTimes(1);
      expect(onClose).not.toHaveBeenCalled();
      expect(screen.getByRole('dialog')).toBeInTheDocument();
      // Typing goes on where it was.
      expect(screen.getByLabelText('Tutar')).toHaveFocus();
    });

    it('leaves the focus where its action put it', async () => {
      render(inDialogs(true, false));
      const close = screen.getByRole('button', { name: LABELS.close });
      act(() => {
        toast.success('Kaydedildi', { action: { label: 'Göster', onClick: () => close.focus() } });
      });

      await userEvent.click(screen.getByRole('button', { name: 'Göster' }));

      expect(close).toHaveFocus();
    });

    it('keeps the time it has left', () => {
      jest.useFakeTimers();
      const { rerender } = render(inDialogs(false, false));
      act(() => {
        toast.success('Kaydedildi');
      });
      act(() => jest.advanceTimersByTime(3_000));
      rerender(inDialogs(true, false));
      act(() => jest.advanceTimersByTime(1_100));

      expect(screen.queryByText('Kaydedildi')).not.toBeInTheDocument();
    });

    it('is not lost with a dialog that is taken away while open', () => {
      const { rerender } = render(inDialogs(true, false));
      act(() => {
        toast.success('Kaydedildi');
      });
      rerender(
        <UiProvider labels={LABELS}>
          <ToastPortal />
        </UiProvider>,
      );

      expect(screen.getByText('Kaydedildi')).toBeInTheDocument();
    });
  });
});

/*
 * The real layout is measured in `e2e/notices.spec.ts`; here the boxes are given: a window of
 * 1280 x 720 px, the notice of 420 x 56 px at its end.
 */
describe('what a notice keeps off', () => {
  type Rect = readonly [left: number, top: number, width: number, height: number];
  const rect = ([left, top, width, height]: Rect) =>
    ({ left, top, width, height, right: left + width, bottom: top + height }) as DOMRect;
  const hidden = new Set<Element>();
  let footer: Rect | null = null;

  beforeEach(() => {
    Object.assign(window, { innerWidth: 1280, innerHeight: 720 });
    hidden.clear();
    footer = null;
    document.elementsFromPoint = () =>
      [...document.querySelectorAll('[data-box]')].filter(element => !hidden.has(element));
    jest.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(function (
      this: Element,
    ) {
      const given = this.getAttribute('data-box');
      if (given) return rect(JSON.parse(given) as Rect);
      if (footer && this.matches('dialog footer')) return rect(footer);
      if (!this.matches('[role="region"]')) return rect([0, 0, 0, 0]);
      const { style } = this as HTMLElement;
      const off = Number.parseFloat(
        style.bottom || style.getPropertyValue('--ui-toast-inset-bottom') || '0',
      );
      return rect([0, 720 - off - 88, 1280, 88]);
    });
    jest.spyOn(HTMLElement.prototype, 'offsetWidth', 'get').mockReturnValue(420);
    jest.spyOn(HTMLElement.prototype, 'offsetHeight', 'get').mockReturnValue(56);
    jest.spyOn(HTMLElement.prototype, 'offsetTop', 'get').mockReturnValue(16);
    /* A stack that is put to another side would find room there. */
    jest.spyOn(HTMLElement.prototype, 'offsetLeft', 'get').mockImplementation(function (
      this: HTMLElement,
    ) {
      return this.closest<HTMLElement>('[role="region"]')?.style.alignItems ? 16 : 844;
    });
  });
  afterEach(() => {
    jest.restoreAllMocks();
    Object.assign(document, { elementsFromPoint: undefined });
  });

  const buttons = (boxes: Readonly<Record<string, Rect>>) =>
    Object.entries(boxes).map(([name, box]) => (
      <button key={name} type="button" data-box={JSON.stringify(box)}>
        {name}
      </button>
    ));
  const page = (boxes: Readonly<Record<string, Rect>>, row?: Rect, inset?: string) => (
    <UiProvider labels={LABELS}>
      <ToastPortal inset={{ bottom: inset }} />
      {buttons(boxes)}
      {row && (
        <table>
          <tbody>
            <tr>
              <td data-box={JSON.stringify(row)} />
            </tr>
          </tbody>
        </table>
      )}
    </UiProvider>
  );
  const stack = () => screen.getByRole('region', { name: LABELS.notifications });
  const save = () => act(() => void toast.success('Kaydedildi'));
  const offOf = () => stack().style.bottom;

  it('keeps its corner while nothing pressed is under it', () => {
    render(page({ Kaydet: [1100, 20, 100, 40], Ortada: [430, 650, 200, 40] }));
    save();
    expect(offOf()).toBe('');
  });

  it('is not moved by a button scrolled out of sight', () => {
    render(page({ Kaydırılmış: [1100, 650, 100, 40] }));
    hidden.add(screen.getByText('Kaydırılmış'));
    save();
    expect(offOf()).toBe('');
  });

  it('goes up over the button under it, and over the next one, on its own side', () => {
    const view = render(page({ 'Tahsil et': [1100, 650, 100, 40] }));
    save();
    expect(offOf()).toBe('70px');
    expect(stack().style.alignItems).toBe('');
    view.unmount();
    act(() => toast.clear());

    render(page({ 'Tahsil et': [1100, 650, 100, 40], Yazdır: [1100, 600, 100, 30] }));
    save();
    expect(offOf()).toBe('120px');
    expect(stack().style.alignItems).toBe('');
  });

  it('starts over its inset and never goes under it', () => {
    render(page({ Çubuk: [0, 540, 1280, 160] }, undefined, '100px'));
    save();
    expect(offOf()).toBe('180px');
  });

  it('never leaves the lower half: with no room it lies over the fewest, the lowest first', () => {
    const view = render(page({ Izgara: [0, 0, 1280, 720] }));
    save();
    expect(offOf()).toBe('');
    view.unmount();
    act(() => toast.clear());

    const column = Object.fromEntries(
      Array.from({ length: 12 }, (_, row) => [`Satır ${row}`, [1100, 60 * row, 100, 40] as const]),
    );
    render(page(column));
    save();
    expect(offOf()).toBe('');
  });

  it('is not moved by the next notice while it stands clear', () => {
    const { rerender } = render(page({ 'Tahsil et': [1100, 650, 100, 40] }));
    save();
    rerender(page({}));
    act(() => void toast.error('Yazıcı bulunamadı'));
    expect(offOf()).toBe('70px');

    act(() => {
      window.dispatchEvent(new Event('resize'));
    });
    expect(offOf()).toBe('');
  });

  it('is placed again when the page under it is drawn, not at each row', () => {
    jest.useFakeTimers();
    let told: MutationCallback = () => undefined;
    const disconnect = jest.fn();
    jest.spyOn(window, 'MutationObserver').mockImplementation(callback => {
      told = callback;
      return { observe: jest.fn(), disconnect, takeRecords: () => [] };
    });
    const change = (target: Node) =>
      act(() => told([{ target } as unknown as MutationRecord], {} as MutationObserver));
    const { rerender } = render(page({}));
    save();
    rerender(page({ 'Tahsil et': [1100, 650, 100, 40] }));

    change(stack());
    act(() => jest.advanceTimersByTime(200));
    expect(offOf()).toBe('');

    change(document.body);
    change(document.body);
    act(() => jest.advanceTimersByTime(149));
    expect(offOf()).toBe('');
    act(() => jest.advanceTimersByTime(1));
    expect(offOf()).toBe('70px');

    act(() => toast.clear());
    expect(disconnect).toHaveBeenCalled();
    expect(offOf()).toBe('');
  });

  it("goes up over the dialog's footer and its fields, and home when the dialog closes", () => {
    const dialog = (isOpen: boolean) => (
      <UiProvider labels={LABELS}>
        <ToastPortal />
        {buttons({ Sayfada: [1100, 500, 100, 40] })}
        <Modal isOpen={isOpen} onClose={() => {}} title="Aşı karnesi" footer="Kaydet">
          {buttons({ 'Tarih seç': [1000, 560, 100, 40] })}
        </Modal>
      </UiProvider>
    );
    footer = [200, 640, 900, 60];
    const { rerender } = render(dialog(true));
    save();
    expect(offOf()).toBe('160px');

    rerender(dialog(false));
    expect(offOf()).toBe('');
  });

  it("lies over a dialog's fields before its footer", () => {
    footer = [200, 640, 900, 60];
    render(
      <UiProvider labels={LABELS}>
        <ToastPortal />
        <Modal isOpen onClose={() => {}} title="Aşı karnesi" footer="Kaydet">
          {buttons({ A: [900, 100, 100, 530], B: [1010, 100, 100, 530] })}
        </Modal>
      </UiProvider>,
    );
    save();
    expect(offOf()).toBe('80px');
  });

  it('stays a short time when there is no room, but not one with an action', () => {
    jest.useFakeTimers();
    render(page({ Izgara: [0, 0, 1280, 720] }));
    act(() => {
      toast.success('Silindi', { action: { label: 'Geri al', onClick: jest.fn() } });
      toast.error('Yazıcı bulunamadı');
      toast.success('Kaydedildi');
    });
    act(() => jest.advanceTimersByTime(2_400));
    expect(screen.getByText('Kaydedildi')).toBeInTheDocument();
    act(() => jest.advanceTimersByTime(100));
    expect(screen.queryByText('Kaydedildi')).not.toBeInTheDocument();
    act(() => jest.advanceTimersByTime(5_000));
    expect(screen.getByText('Yazıcı bulunamadı')).toBeInTheDocument();
    expect(screen.getByText('Silindi')).toBeInTheDocument();
  });

  it('stays a short time over a row, and waits there while the pointer moves over it', () => {
    jest.useFakeTimers();
    render(page({}, [0, 600, 1280, 110]));
    save();
    const notice = screen.getByRole('status');
    point(notice, 'pointerover', 900, 700);
    point(notice, 'pointermove', 902, 700);
    act(() => jest.advanceTimersByTime(10_000));
    expect(screen.getByText('Kaydedildi')).toBeInTheDocument();
    point(notice, 'pointerout', 0, 0);
    act(() => jest.advanceTimersByTime(2_500));
    expect(screen.queryByText('Kaydedildi')).not.toBeInTheDocument();
  });
});

describe('a notice that takes the place of another', () => {
  it('one with the same `key` goes, the others stay', () => {
    render(
      <UiProvider labels={LABELS}>
        <ToastPortal />
      </UiProvider>,
    );
    act(() => {
      toast.success('Tahsilat silindi.', {
        key: 'tahsilat-7',
        action: { label: 'Geri al', onClick: jest.fn() },
      });
      toast.error('Yazıcı bulunamadı');
      toast.success('Tahsilat geri alındı.', { key: 'tahsilat-7' });
    });

    expect(screen.queryByText('Tahsilat silindi.')).not.toBeInTheDocument();
    expect(screen.getByText('Yazıcı bulunamadı')).toBeInTheDocument();
    expect(screen.getByText('Tahsilat geri alındı.')).toBeInTheDocument();
  });
});
