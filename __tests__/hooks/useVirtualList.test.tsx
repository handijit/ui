import { act, renderHook } from '@testing-library/react';

import useVirtualList from '@/hooks/useVirtualList';

const attach = (
  ref: { current: HTMLElement | null },
  { clientHeight = 400, scrollTop = 0 } = {},
) => {
  const node = document.createElement('div');
  Object.defineProperty(node, 'clientHeight', { value: clientHeight, configurable: true });
  node.scrollTop = scrollTop;
  document.body.appendChild(node);
  ref.current = node;
  return node;
};

describe('useVirtualList', () => {
  it('ölçüm yokken TÜM listeyi çizer', () => {
    const { result } = renderHook(() => useVirtualList(1121));

    expect(result.current.range.start).toBe(0);
    expect(result.current.range.end).toBe(1121);
  });

  it('kapalıyken sanallaştırmaz', () => {
    const { result } = renderHook(() => useVirtualList(1121, { isEnabled: false }));

    act(() => {
      attach(result.current.scrollRef);
      result.current.measure();
    });

    expect(result.current.range.end).toBe(1121);
  });

  it('yalnızca görünen aralığı çizer', () => {
    const { result } = renderHook(() => useVirtualList(1121, { rowHeight: 40, overscan: 6 }));

    act(() => {
      attach(result.current.scrollRef, { clientHeight: 400 });
      result.current.measure();
    });

    expect(result.current.range.start).toBe(0);
    expect(result.current.range.end).toBe(16);
  });

  it('`totalHeight` TÜM listeyi yansıtır', () => {
    const { result } = renderHook(() => useVirtualList(1121, { rowHeight: 40 }));

    act(() => {
      attach(result.current.scrollRef);
      result.current.measure();
    });

    expect(result.current.range.totalHeight).toBe(1121 * 40);
  });

  it('kaydırıldığında aralık ve boşluk kayar', () => {
    const { result } = renderHook(() => useVirtualList(1121, { rowHeight: 40, overscan: 6 }));

    act(() => {
      const node = attach(result.current.scrollRef, { clientHeight: 400 });
      node.scrollTop = 4000;
      result.current.measure();
    });

    expect(result.current.range.start).toBe(94);
    expect(result.current.range.offset).toBe(94 * 40);
  });

  it('aralık listenin dışına TAŞMAZ', () => {
    const { result } = renderHook(() => useVirtualList(20, { rowHeight: 40, overscan: 6 }));

    act(() => {
      const node = attach(result.current.scrollRef, { clientHeight: 400 });
      node.scrollTop = 10_000;
      result.current.measure();
    });

    expect(result.current.range.end).toBe(20);
    expect(result.current.range.start).toBeGreaterThanOrEqual(0);
  });

  it('`scrollToIndex` çizilmemiş satırın konumunu hesaplar', () => {
    const { result } = renderHook(() => useVirtualList(1121, { rowHeight: 40 }));

    let node!: HTMLElement;
    act(() => {
      node = attach(result.current.scrollRef, { clientHeight: 400 });
      result.current.measure();
    });

    act(() => result.current.scrollToIndex(500));

    expect(node.scrollTop).toBe(501 * 40 - 400);
  });

  it('`scrollToIndex` yukarı doğru da çalışır', () => {
    const { result } = renderHook(() => useVirtualList(1121, { rowHeight: 40 }));

    let node!: HTMLElement;
    act(() => {
      node = attach(result.current.scrollRef, { clientHeight: 400 });
      node.scrollTop = 4000;
      result.current.measure();
    });

    act(() => result.current.scrollToIndex(10));

    expect(node.scrollTop).toBe(400);
  });

  describe('rows of another height', () => {
    /** Draws the rows `from`–`to` of a list, each as tall as `heightOf` says. */
    const draw = (
      node: HTMLElement,
      from: number,
      to: number,
      heightOf: (index: number) => number,
    ) => {
      node.replaceChildren(
        ...Array.from({ length: to - from }, (_, step) => {
          const row = document.createElement('div');
          row.dataset.index = String(from + step);
          row.getBoundingClientRect = () => ({ height: heightOf(from + step) }) as DOMRect;
          return row;
        }),
      );
    };
    const tallSecond = (index: number) => (index === 1 ? 100 : 40);

    it('counts a drawn row as tall as it is', () => {
      const { result } = renderHook(() => useVirtualList(100, { rowHeight: 40, overscan: 0 }));
      act(() => {
        const node = attach(result.current.scrollRef, { clientHeight: 400, scrollTop: 0 });
        draw(node, 0, 10, tallSecond);
        result.current.measure();
        node.scrollTop = 150;
        result.current.measure();
      });
      expect(result.current.range).toEqual({
        start: 2,
        end: 12,
        totalHeight: 100 * 40 + 60,
        offset: 140,
        below: 88 * 40,
      });
    });

    it('keeps the first row in view in its place when the rows above it turn out taller', () => {
      const { result } = renderHook(() => useVirtualList(100, { rowHeight: 40, overscan: 6 }));
      let node!: HTMLElement;
      act(() => {
        node = attach(result.current.scrollRef, { clientHeight: 400, scrollTop: 400 });
        draw(node, 4, 26, index => (index < 10 ? 60 : 40));
        result.current.measure();
      });
      expect(node.scrollTop).toBe(400 + 6 * 20);
    });

    it('brings the row asked for into view again once the rows before it are measured', () => {
      const { result } = renderHook(() => useVirtualList(100, { rowHeight: 40, overscan: 6 }));
      let node!: HTMLElement;
      act(() => {
        node = attach(result.current.scrollRef, { clientHeight: 400 });
        result.current.scrollToIndex(50);
        draw(node, 35, 57, () => 60);
        result.current.measure();
      });
      expect(node.scrollTop).toBe(51 * 40 + 16 * 20 - 400);
      // Settled: it no longer pulls the list back from where the user takes it.
      act(() => {
        result.current.measure();
        node.scrollTop = 0;
        draw(node, 0, 16, tallSecond);
        result.current.measure();
      });
      expect(node.scrollTop).toBe(0);
    });

    it('shows the beginning of a row taller than the list', () => {
      const { result } = renderHook(() => useVirtualList(100, { rowHeight: 40, overscan: 0 }));
      let node!: HTMLElement;
      act(() => {
        node = attach(result.current.scrollRef, { clientHeight: 80 });
        draw(node, 0, 4, index => (index === 2 ? 200 : 40));
        result.current.measure();
        result.current.scrollToIndex(2);
      });
      expect(node.scrollTop).toBe(80);
    });
  });
});
