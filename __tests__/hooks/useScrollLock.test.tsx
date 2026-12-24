import { act, renderHook } from '@testing-library/react';

import useScrollLock from '@/hooks/useScrollLock';

describe('useScrollLock', () => {
  beforeEach(() => {
    document.body.style.overflow = '';
    document.documentElement.style.removeProperty('scrollbar-gutter');
  });

  it('kilitler ve sökülünce ÖNCEKİ değere döner', () => {
    document.body.style.overflow = 'auto';

    const { unmount } = renderHook(() => useScrollLock());
    expect(document.body.style.overflow).toBe('hidden');

    act(() => unmount());
    expect(document.body.style.overflow).toBe('auto');
  });

  it('`isLocked: false` iken hiçbir şeye dokunmaz', () => {
    renderHook(() => useScrollLock(false));

    expect(document.body.style.overflow).toBe('');
  });

  it('iç içe iki panelde kilit SON kapanışta açılır', () => {
    const outer = renderHook(() => useScrollLock());
    const inner = renderHook(() => useScrollLock());

    expect(document.body.style.overflow).toBe('hidden');

    act(() => inner.unmount());
    expect(document.body.style.overflow).toBe('hidden');

    act(() => outer.unmount());
    expect(document.body.style.overflow).toBe('');
  });

  it('sökme sırası TERS olduğunda da kilit erken açılmaz', () => {
    const outer = renderHook(() => useScrollLock());
    const inner = renderHook(() => useScrollLock());

    act(() => outer.unmount());
    expect(document.body.style.overflow).toBe('hidden');

    act(() => inner.unmount());
    expect(document.body.style.overflow).toBe('');
  });

  describe('the room of the scrollbar it takes away', () => {
    const root = document.documentElement;
    /* A window 1280 wide; the page's bar and the room the system's gutter takes. */
    const setPage = ({ bar, gutter }: { bar: number; gutter: number }) => {
      let isGutter = false;
      const isLocked = () => document.body.style.overflow === 'hidden';
      jest.spyOn(root.style, 'setProperty').mockImplementation(() => void (isGutter = true));
      jest.spyOn(root.style, 'removeProperty').mockImplementation(() => {
        isGutter = false;
        return '';
      });
      jest.spyOn(root, 'clientWidth', 'get').mockImplementation(() => 1280 - bar);
      jest
        .spyOn(root, 'getBoundingClientRect')
        .mockImplementation(
          () => ({ width: 1280 - (isGutter ? gutter : isLocked() ? 0 : bar) }) as DOMRect,
        );
      return () => [isGutter, document.body.style.paddingRight];
    };

    beforeEach(() => {
      window.innerWidth = 1280;
      document.body.style.removeProperty('padding-right');
      /* jsdom has it on the prototype: an own one can be spied on. */
      Object.defineProperty(root, 'clientWidth', { configurable: true, get: () => 1280 });
    });
    afterEach(() => {
      jest.restoreAllMocks();
      delete (root as { clientWidth?: number }).clientWidth;
    });

    it.each([
      ['keeps none on a page that shows no scrollbar', { bar: 0, gutter: 15 }, [false, '']],
      ['keeps it with the gutter alone', { bar: 15, gutter: 15 }, [true, '']],
      ['pads where there is no gutter', { bar: 15, gutter: 0 }, [false, '15px']],
      ["pads where the page's bar is narrower", { bar: 8, gutter: 15 }, [false, '8px']],
    ])('%s', (_name, page, expected) => {
      const room = setPage(page);
      const { unmount } = renderHook(() => useScrollLock());

      expect(room()).toEqual(expected);
      unmount();
      /* The padding's way back is the next test's: jsdom keeps a padding that is set to ''. */
      expect(room()[0]).toBe(false);
    });

    it("adds to the page's own padding and gives it back", () => {
      document.body.style.paddingRight = '4px';
      const room = setPage({ bar: 15, gutter: 0 });
      const { unmount } = renderHook(() => useScrollLock());

      expect(room()).toEqual([false, '19px']);
      unmount();
      expect(room()).toEqual([false, '4px']);
    });

    it("gives the page's own gutter back", () => {
      const restored = jest.spyOn(root.style, 'setProperty').mockImplementation(() => undefined);
      jest.spyOn(root.style, 'getPropertyValue').mockReturnValue('stable both-edges');
      const { unmount } = renderHook(() => useScrollLock());
      unmount();

      expect(restored).toHaveBeenCalledWith('scrollbar-gutter', 'stable both-edges');
    });
  });

  it('önceki satır içi dolgu kilit kalkınca geri gelir', () => {
    document.body.style.paddingRight = '4px';

    const { unmount } = renderHook(() => useScrollLock());
    act(() => unmount());

    expect(document.body.style.paddingRight).toBe('4px');
  });
});
