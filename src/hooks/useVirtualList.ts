'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { VirtualRange } from '@/types/hook.type';

/**
 * Ölçüm gelmediğinde varsayılan satır yüksekliği.
 * ⚠ `constants/combobox.constants.ts` içindeki `OPTION_HEIGHT` ile aynı sayı ama AYNI ŞEY DEĞİL: bu
 * jenerik bir varsayılan, o bir bileşenin…
 */
const DEFAULT_ROW_HEIGHT = 40;

/** Görünen pencerenin altında ve üstünde fazladan çizilen satır. */
const DEFAULT_OVERSCAN = 6;

/** Rounding of a browser's layout; not a row of another height. */
const ROUNDING = 0.5;

/**
 * SANALLAŞTIRMA — yalnızca görünen satırları çiz.
 * A drawn row that carries `data-index` is measured: one that wraps is taller than `rowHeight`,
 * which stands for the rows not drawn yet. The first row in view stays in its place meanwhile.
 */
const useVirtualList = (
  count: number,
  { rowHeight = DEFAULT_ROW_HEIGHT, overscan = DEFAULT_OVERSCAN, isEnabled = true } = {},
) => {
  const scrollRef = useRef<HTMLElement | null>(null);
  /* The rows measured at another height, by index: of these many rows in this wide a list. */
  const measured = useRef({ count, width: 0, heights: new Map<number, number>() });
  /* The row asked for, until it is drawn and stands in view with its own height. */
  const wantedRef = useRef<number | null>(null);
  const [range, setRange] = useState<VirtualRange>({
    start: 0,
    end: count,
    totalHeight: count * rowHeight,
    offset: 0,
    below: 0,
  });

  /* Where a row begins; `count` answers the height of the whole list. */
  const topOf = useCallback(
    (index: number) => {
      let top = index * rowHeight;
      for (const [row, height] of measured.current.heights)
        if (row < index) top += height - rowHeight;
      return top;
    },
    [rowHeight],
  );

  /* The row at a height of the list. */
  const rowAt = useCallback(
    (top: number) => {
      if (measured.current.heights.size === 0) return Math.floor(top / rowHeight);
      let index = 0;
      let bottom = 0;
      while (index < count) {
        bottom += measured.current.heights.get(index) ?? rowHeight;
        if (bottom > top) break;
        index += 1;
      }
      return index;
    },
    [count, rowHeight],
  );

  const showRow = useCallback(
    (node: HTMLElement, index: number) => {
      /* The rows begin under the list's own padding. */
      const padding = Number.parseFloat(getComputedStyle(node).paddingTop) || 0;
      const top = topOf(index) + padding;
      const bottom = topOf(index + 1) + padding;

      if (top < node.scrollTop) node.scrollTop = top;
      else if (bottom > node.scrollTop + node.clientHeight)
        /* A row taller than the list shows its beginning. */
        node.scrollTop = Math.min(top, bottom - node.clientHeight);
    },
    [topOf],
  );

  /** Reads the drawn rows' heights; the list does not move under the eye for it. */
  const readRows = useCallback(
    (node: HTMLElement) => {
      if (measured.current.count !== count || measured.current.width !== node.clientWidth)
        measured.current = { count, width: node.clientWidth, heights: new Map() };
      const { heights } = measured.current;
      const first = rowAt(node.scrollTop);
      const before = topOf(first);
      const wanted = wantedRef.current;
      let isChanged = false;
      let isWantedDrawn = false;

      for (const row of node.querySelectorAll<HTMLElement>('[data-index]')) {
        const index = Number(row.dataset.index);
        const { height } = row.getBoundingClientRect();
        isWantedDrawn ||= index === wanted;
        if (height === 0 || Math.abs(height - (heights.get(index) ?? rowHeight)) <= ROUNDING)
          continue;
        heights.set(index, height);
        isChanged = true;
      }

      if (isChanged && wanted !== null) showRow(node, wanted);
      else if (isChanged) node.scrollTop += topOf(first) - before;
      else if (isWantedDrawn) wantedRef.current = null;
    },
    [count, rowAt, rowHeight, showRow, topOf],
  );

  const measure = useCallback(() => {
    const node = scrollRef.current;

    /* KAPALIYKEN VE OLCUM YOKKEN TAM LISTE. */
    const next =
      !isEnabled || !node || node.clientHeight === 0
        ? { start: 0, end: count, totalHeight: count * rowHeight, offset: 0, below: 0 }
        : (() => {
            readRows(node);
            const start = Math.max(0, rowAt(node.scrollTop) - overscan);
            const visibleCount = Math.ceil(node.clientHeight / rowHeight);
            const end = Math.min(count, rowAt(node.scrollTop) + visibleCount + overscan);
            const totalHeight = topOf(count);

            return {
              start,
              end,
              totalHeight,
              offset: topOf(start),
              below: totalHeight - topOf(end),
            };
          })();

    /* DEGISMEDIYSE AYNI NESNE geri verilir. */
    setRange(prev =>
      prev.start === next.start &&
      prev.end === next.end &&
      prev.totalHeight === next.totalHeight &&
      prev.offset === next.offset &&
      prev.below === next.below
        ? prev
        : next,
    );
  }, [count, isEnabled, overscan, readRows, rowAt, rowHeight, topOf]);

  /* OLCUM HER BOYAMADAN SONRA — BAGIMLILIK LISTESI YOK */
  useEffect(measure);

  useEffect(() => {
    const node = scrollRef.current;
    if (!node) return;

    node.addEventListener('scroll', measure, { passive: true });

    const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(measure);
    observer?.observe(node);

    return () => {
      node.removeEventListener('scroll', measure);
      observer?.disconnect();
    };
  }, [measure]);

  /** Verilen dizini görünür alana getirir. */
  const scrollToIndex = useCallback(
    (index: number) => {
      const node = scrollRef.current;
      if (!node || !isEnabled) return;

      wantedRef.current = index;
      showRow(node, index);
    },
    [isEnabled, showRow],
  );

  return { scrollRef, range, scrollToIndex, measure };
};

export default useVirtualList;
