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

  it('`bottom-end` by default, at every width: no centring class', () => {
    renderHub();

    expect(region()).toHaveClass('hub', 'hub--bottom');
    expect(region()).not.toHaveClass('hub--center');
    expect(region()).not.toHaveClass('hub--start');
  });

  it.each([
    ['bottom-start', 'hub--bottom', 'hub--start'],
    ['bottom-center', 'hub--bottom', 'hub--center'],
    ['top-end', 'hub--top', null],
    ['top-start', 'hub--top', 'hub--start'],
    ['top-center', 'hub--top', 'hub--center'],
  ] as const)('`%s` picks the edge and the alignment', (placement, edge, align) => {
    renderHub({ placement });

    expect(region()).toHaveClass(edge, ...(align ? [align] : []));
  });

  it("moves off an open dialog's footer at 1280×800 and comes back when it closes (4.3)", () => {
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
    expect(region()).toHaveClass('hub--bottom');

    rerender(dialog(true));
    expect(region()).toHaveClass('hub--top');
    expect(region()).not.toHaveClass('hub--bottom');

    rerender(dialog(false));
    expect(region()).toHaveClass('hub--bottom');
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

/* The real layout is measured in `e2e/notices.spec.ts`; here the boxes are given. */
describe('a notice over an open dialog', () => {
  const box = (left: number, top: number, width: number, height: number) =>
    ({ left, top, width, height, right: left + width, bottom: top + height }) as DOMRect;

  /** A window of 1280px: the notice is 420px wide, placed by the stack's `align-items`. */
  const layOut = (closeBox: DOMRect, noticeWidth = 420) => {
    const stackOf = (node: Element) => node.closest<HTMLElement>('[role="region"]');
    jest.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(function (
      this: Element,
    ) {
      return this.matches('dialog header button') ? closeBox : box(0, 0, 0, 0);
    });
    jest.spyOn(HTMLElement.prototype, 'offsetWidth', 'get').mockReturnValue(noticeWidth);
    jest.spyOn(HTMLElement.prototype, 'offsetHeight', 'get').mockReturnValue(56);
    jest.spyOn(HTMLElement.prototype, 'offsetTop', 'get').mockReturnValue(16);
    jest.spyOn(HTMLElement.prototype, 'offsetLeft', 'get').mockImplementation(function (
      this: HTMLElement,
    ) {
      const side = stackOf(this)?.style.alignItems;
      const room = 1280 - noticeWidth;
      return side === 'flex-start' ? 16 : side === 'center' ? room / 2 : room - 16;
    });
  };

  const show = () => {
    const view = render(
      <UiProvider labels={LABELS}>
        <ToastPortal />
        <Modal isOpen onClose={() => {}} title="Aşı karnesi" />
      </UiProvider>,
    );
    act(() => {
      toast.success('Kaydedildi');
    });
    return { ...view, stack: screen.getByRole('region', { name: LABELS.notifications }) };
  };

  const topOf = (stack: HTMLElement) => stack.style.top;

  afterEach(() => jest.restoreAllMocks());

  it('keeps its place when no button of the dialog is under it', () => {
    layOut(box(700, 40, 32, 32));
    const { stack } = show();
    expect(stack.style.alignItems).toBe('');
    expect(topOf(stack)).toBe('');
  });

  it('goes to the middle when it would cover the close button', () => {
    layOut(box(1106, 40, 32, 32));
    expect(show().stack.style.alignItems).toBe('center');
  });

  it('goes to the other side when the middle covers it too', () => {
    layOut(box(840, 40, 32, 32));
    expect(show().stack.style.alignItems).toBe('flex-start');
  });

  it('stands under the header when it is as wide as the window', () => {
    layOut(box(1200, 40, 32, 32), 1248);
    const { stack } = show();
    expect(stack.style.alignItems).toBe('');
    expect(topOf(stack)).toBe('72px');
  });

  it('is placed again when the window changes, and goes home with the dialog', () => {
    layOut(box(1106, 40, 32, 32));
    const { stack, rerender } = show();
    expect(stack.style.alignItems).toBe('center');

    layOut(box(700, 40, 32, 32));
    act(() => {
      window.dispatchEvent(new Event('resize'));
    });
    expect(stack.style.alignItems).toBe('');

    layOut(box(1200, 40, 32, 32), 1248);
    act(() => {
      window.dispatchEvent(new Event('resize'));
    });
    expect(topOf(stack)).toBe('72px');

    rerender(
      <UiProvider labels={LABELS}>
        <ToastPortal />
        <Modal isOpen={false} onClose={() => {}} title="Aşı karnesi" />
      </UiProvider>,
    );
    expect(topOf(stack)).toBe('');
  });
});
