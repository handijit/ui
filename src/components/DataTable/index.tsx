'use client';

import {
  Children,
  type CSSProperties,
  type FC,
  type FocusEvent,
  type HTMLAttributes,
  type Key,
  type KeyboardEvent,
  memo,
  type MouseEvent,
  type ReactNode,
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
} from 'react';

import { ChevronLeft, ChevronRight, ExclamationCircleFill } from 'react-bootstrap-icons';

import { cx } from '../../helpers/class-name.helper';
import { named } from '../../helpers/component.helper';
import { isFormShortcut } from '../../helpers/form-keys.helper';
import { resolveLabel } from '../../helpers/label.helper';
import { columnName } from '../../helpers/table-column.helper';
import { fitColumns, pageStop, trimColumns } from '../../helpers/table-fit.helper';
import usePrinting from '../../hooks/usePrinting';
import { useUi } from '../../theme/context';
import type {
  DataTableCellEdit,
  DataTableDrafts,
  DataTableDraftSlot,
  DataTableReadOnlyReason,
} from '../../types/table-cells.type';
import type { UiLabels } from '../../types/theme.type';

import DataTableColumnMenuContext, { type DataTableColumnMenuContextValue } from './context';
import DataTableRowContext, { type RowWork } from './row-context';
import styles from './index.module.scss';

export type DataTableColumn<T = unknown> = {
  /** Sütun kimliği (React key). */
  key: string;
  /** Başlık hücresinin içeriği. */
  label?: ReactNode;
  /**
   * Görsel başlığı olmayan sütunun erişilebilir adı (eylem sütunu gibi). A column with only this name
   * holds a row's buttons (4.18.7): it is as wide as they are and sits at the `end`, unless
   * `align` or the `className`'s width says otherwise. In data mode the ones that end a row stay in
   * place once the table is wider than its box (4.34); `isSticky: false` lets them scroll.
   */
  srLabel?: string;
  /** Sıralanabilir sütunun yönü (`aria-sort`). */
  ariaSort?: 'ascending' | 'descending';
  /**
   * Sütun sıralanabilir. `DataTable.onSort` ile birlikte anlamlı; ikisinden biri eksikse başlık düz
   * metin kalır
   */
  isSortable?: boolean;
  /**
   * Sütun yatay kaydırmada YERİNDE kalır (the start edge; `sticky="start"`). In data mode the first
   * column does so by itself (4.31), with a selection box before it, once the table is wider than its
   * box: `false` lets it scroll, and a column that asks for the start edge takes its place.
   */
  isSticky?: boolean;
  /**
   * The column stays in place while the table scrolls sideways (3.10): `start` (the part number,
   * after the image) or `end` (the add-to-cart column). Several start columns stack from the
   * start edge, several end columns from the end edge; their offsets are measured.
   */
  sticky?: 'start' | 'end';
  /**
   * The column's plain name (3.10) for the column menu when `label` is not plain text (a
   * component, a visually hidden heading). A function reads it from the provider's labels.
   */
  title?: string | ((labels: UiLabels | undefined) => string);
  /** Data mode (`rows`, 3.1): the cell of this column for one row. */
  render?: (row: T, index: number) => ReactNode;
  /**
   * The cell is edited in place (4.24): `textCell`, `numberCell`, `moneyCell`, `dateCell`,
   * `selectCell`, `searchCell` or `checkCell` of `@handijitcom/ui/table-cells`. What a person enters
   * by hand is edited in its cell; `render` then draws text, without a link or a button.
   */
  edit?: DataTableCellEdit<T>;
  /** Why the values of this column are not edited in place (4.24). */
  readOnly?: DataTableReadOnlyReason;
  /** The column menu cannot hide this column (the code column of a parts list), 3.1. */
  isAlwaysVisible?: boolean;
  /**
   * Horizontal alignment of the header and the cells (3.4), in the writing direction: `end` is
   * right in a left-to-right page. `isNumeric` columns default to `end`; others to `start`.
   */
  align?: DataTableColumnAlign;
  /**
   * A column of numbers — amounts, quantities, stock (3.4): aligned to the `end` and drawn in
   * tabular figures, so the digits of every row line up.
   */
  isNumeric?: boolean;
  /**
   * A column of amounts (3.26): numeric, and every cell carries `data-qa-kind="money"`, so the
   * design standard's check (`@handijitcom/qa`) can flag an amount shown without its currency. The
   * cell's text comes from `render`: write it with `formatMoney` ("1.234,56 TL").
   */
  isMoney?: boolean;
  /**
   * The column stays off paper (3.18): a row's action buttons, a detail link, a selection box —
   * screen controls that mean nothing on a printed list.
   */
  isPrintHidden?: boolean;
  /**
   * The text of the cells takes as many lines as it needs (4.31): a note, an address. For a table whose
   * cells keep to one line (`UiProvider hasOneLineCells`, `isVirtualized`).
   */
  isWrapped?: boolean;
  className?: string;
};

/** Where a column's content sits (3.4). */
export type DataTableColumnAlign = 'start' | 'end' | 'center';

/** Which edge a column sticks to (3.10); `isSticky` is the start edge. */
const stickySide = (column: DataTableColumn<never>): 'start' | 'end' | undefined =>
  column.sticky ?? (column.isSticky ? 'start' : undefined);

/** Measured sticky offsets (3.10): px from the edge per column key, and each edge's total width. */
type StickyLayout = {
  offsets: Readonly<Record<string, number>>;
  start: number;
  end: number;
};

const NO_STICKY: StickyLayout = { offsets: {}, start: 0, end: 0 };

/** A column of a row's buttons: it has a name for a screen reader and no heading (4.18.7). */
const isActions = (column: DataTableColumn<never>): boolean =>
  column.srLabel !== undefined && (column.label === undefined || column.label === null);

/** What the heading says of the column's cells: a column of numbers that says nothing is `missing`. */
const editMark = (column: DataTableColumn<never>): string | undefined =>
  column.edit
    ? 'yes'
    : (column.readOnly ?? (column.isNumeric || column.isMoney ? 'missing' : undefined));

/** A press beside the text of an editable cell is a press on it. */
const pressCell = (event: MouseEvent<HTMLTableCellElement>) => {
  if (event.target !== event.currentTarget) return;
  const cell = event.currentTarget.querySelector<HTMLElement>('[data-ui-cell-stop]');
  if (!cell) return;
  event.stopPropagation();
  cell.click();
};

/** The scroll of the box: what is hidden on its sides, and how many first columns stay in place. */
type ScrollState = {
  hasStart: boolean;
  hasEnd: boolean;
  /** 0: the table fits, or they and the buttons at the end would take more than half of the box. */
  lead: number;
  /** How many columns of buttons stay at the end. 0: the table fits, or they alone would take over half. */
  tail: number;
  /** Where the heading row stands in the frame, for the two arrows on it. */
  head: { top: number; height: number };
};

const AT_REST: ScrollState = {
  hasStart: false,
  hasEnd: false,
  lead: 0,
  tail: 0,
  head: { top: 0, height: 0 },
};

/** The columns that lead a row: its first one, and the boxes and buttons before it. */
const countLead = (
  columns: readonly DataTableColumn<never>[],
  cells: readonly HTMLTableCellElement[],
): number => {
  if (columns.some(column => stickySide(column) === 'start')) return 0;
  const first = columns.findIndex(
    (column, index) => !isActions(column) && !cells[index]?.querySelector('input'),
  );
  return first < 0 || columns[first]?.isSticky === false || columns[first]?.sticky ? 0 : first + 1;
};

/** The columns of buttons that end a row; none in a table of buttons alone. */
const countTail = (columns: readonly DataTableColumn<never>[]): number => {
  const last = columns.findLastIndex(column => !isActions(column) || column.isSticky === false);
  return last < 0 ? 0 : columns.length - 1 - last;
};

const sumOf = (widths: readonly number[]): number => widths.reduce((sum, width) => sum + width, 0);

/**
 * The columns that stay while the others scroll. On a phone they must leave room for what scrolls: the buttons
 * go before the first column.
 */
const countStaying = (
  columns: readonly DataTableColumn<never>[],
  cells: readonly HTMLTableCellElement[],
  widths: readonly number[],
  box: HTMLElement,
): { lead: number; tail: number } => {
  const lead = countLead(columns, cells);
  const tail = countTail(columns);
  const room = box.clientWidth / 2;
  const tailWidth = sumOf(widths.slice(widths.length - tail));
  const hasTail = tailWidth <= room;
  const leadWidth = sumOf(widths.slice(0, lead)) + (hasTail ? tailWidth : 0);

  return { lead: leadWidth <= room ? lead : 0, tail: hasTail ? tail : 0 };
};

/** What the arrow on the heading takes of a column at the edge, over the cell's own padding: `.cell--last`. */
const ARROW_ROOM = { comfortable: 20, compact: 24 } as const;

/** A heading cell's width while the edge of the box would cut a column. */
const FIT = '--ui-data-table-fit';

/** What a side between two columns gives up while that alone makes the table fit. */
const TRIM = '--ui-data-table-trim';

/** On a table that fits its box with every column as wide as its cell's field (`TableCells`). */
const ROOMY = '--ui-data-table-roomy';

/** The alignment and figure classes of a column's header and cells (3.4). */
const columnClass = (
  column: DataTableColumn<never>,
  edgeKeys: ReadonlySet<string>,
  lastKey: string | undefined,
): string => {
  const side = stickySide(column);

  return cx(
    column.className,
    side && styles.sticky,
    side === 'end' && styles['sticky--end'],
    side && edgeKeys.has(column.key) && styles['sticky--edge'],
    styles[
      `cell--${column.align ?? (column.isNumeric || column.isMoney || isActions(column) ? 'end' : 'start')}`
    ],
    isActions(column) && styles['cell--actions'],
    (column.isNumeric || column.isMoney) && styles['cell--numeric'],
    column.isMoney && styles['cell--money'],
    column.isPrintHidden && styles['cell--print-hidden'],
    column.isWrapped && styles['cell--wrapped'],
    column.key === lastKey && styles['cell--last'],
  );
};

/** The inline offset of a sticky cell; nothing for a column that scrolls. */
const stickyStyle = (
  column: DataTableColumn<never>,
  layout: StickyLayout,
): CSSProperties | undefined => {
  const side = stickySide(column);
  if (!side) return undefined;
  const offset = layout.offsets[column.key] ?? 0;

  return side === 'start' ? { insetInlineStart: offset } : { insetInlineEnd: offset };
};

/** Sticky offsets from the header cells' widths, in display order (3.10). */
export const measureSticky = (
  columns: readonly DataTableColumn<never>[],
  widths: readonly number[],
): StickyLayout => {
  const offsets: Record<string, number> = {};
  let start = 0;
  columns.forEach((column, index) => {
    if (stickySide(column) !== 'start') return;
    offsets[column.key] = start;
    start += widths[index] ?? 0;
  });

  let end = 0;
  for (let index = columns.length - 1; index >= 0; index -= 1) {
    const column = columns[index] as DataTableColumn<never>;
    if (stickySide(column) !== 'end') continue;
    offsets[column.key] = end;
    end += widths[index] ?? 0;
  }

  return { offsets, start, end };
};

const isSameLayout = (first: StickyLayout, second: StickyLayout): boolean =>
  first.start === second.start &&
  first.end === second.end &&
  Object.keys(second.offsets).length === Object.keys(first.offsets).length &&
  Object.entries(second.offsets).every(([key, value]) => first.offsets[key] === value);

/** Column order and visibility (3.1). Keys missing from `order` follow in definition order. */
export type DataTableColumnState = {
  order: string[];
  hidden: string[];
};

/** Row density (3.1): `comfortable` is the 3.0 spacing. */
export type DataTableDensity = 'compact' | 'comfortable';

type Props<T> = {
  columns: DataTableColumn<T>[];
  /**
   * Tablonun erişilebilir adı ("Bekleyen siparişler").
   * ⚠ ADSIZ TABLO EKRAN OKUYUCUDA YALNIZCA "tablo" DİYE OKUNUR.
   */
  label?: string;
  /**
   * Gövde satırları (` `). Ekranların özel hücreleri, bağlantıları ve satır tintleri burada yaşar;
   * tablo yalnızca kabuğu ve durum satırlarını üstlenir. `rows` verilirse yok sayılır.
   */
  children?: ReactNode;
  /**
   * Data mode (3.1): the table draws one row per item with each column's `render`. Column state,
   * `columnMenu`, keyboard row navigation and virtualization work in this mode only.
   */
  rows?: readonly T[];
  /** The React key of a row in data mode; the index when omitted. */
  getRowKey?: (row: T, index: number) => string;
  /**
   * New rows typed in the table (4.24): what `useDraftRows` of `@handijitcom/ui/table-cells`
   * gives. They stand after the rows; the column of buttons holds the one that takes a row away.
   */
  draftRows?: DataTableDrafts<T>;
  /**
   * The cells write nothing by themselves (a filter, a table inside a form that is saved elsewhere):
   * they stay open while `UiProvider readOnlyReason` closes the others (4.33).
   */
  isAlwaysEditable?: boolean;
  /** Satır yokken gösterilen metin. */
  emptyMessage?: string;
  /** Yükleme sürerken gösterilen metin. */
  loadingMessage?: string;
  isLoading?: boolean;
  /**
   * While loading, draw this many placeholder rows in the table's columns (3.10) instead of the
   * loading sentence; the sentence is still read. The layout does not jump when the rows arrive.
   */
  skeletonRows?: number;
  /**
   * Liste ÇEKİLEMEDİ. "Yüklenemedi" ile "boş" ayrı durumlardır: hata verilmişken boş mesajı asla
   * çizilmez
   */
  error?: string | null;
  /** Gövde `100dvh - <bant>` ile sınırlanır ve başlık satırı kendi kaydırma alanına yapışır. */
  hasViewportCap?: boolean;
  /** Sıralanabilir bir başlığa basıldığında çağrılır. */
  onSort?: (key: string, direction: 'ascending' | 'descending') => void;
  /** Satır seçildiğinde beliren TOPLU EYLEM şeridi. */
  bulkBar?: ReactNode;
  /** Controlled column order and visibility (data mode); uncontrolled when omitted. */
  columnState?: DataTableColumnState;
  onColumnStateChange?: (state: DataTableColumnState) => void;
  /**
   * The starting column state of an uncontrolled table (3.10): the default set, e.g. the
   * columns hidden until the user turns them on. Ignored when `columnState` is given.
   */
  defaultColumnState?: DataTableColumnState;
  /**
   * The column menu, drawn above the table (data mode): `<DataTableColumnMenu />` from
   * `@handijitcom/ui/data-table-column-menu`. It edits this table's column state; a separate
   * module, so a table without it does not bundle the menu.
   */
  columnMenu?: ReactNode;
  /** Row density; `comfortable` by default. */
  density?: DataTableDensity;
  /**
   * The table's own frame: hairline, radius and surface (3.12, default). `false` inside a container
   * that already frames it; the head's fill, its rule and the row dividers stay, and so do the
   * sticky columns and their shadows. A table directly in `Panel isFlush` or a `Card` drops the
   * frame by itself.
   */
  hasFrame?: boolean;
  /**
   * Turns on keyboard row navigation (data mode): ↑ ↓ move the active row, Home / End jump, Enter
   * (or a click outside the cell's own controls) calls this. A returned promise keeps the row busy
   * (4.26.1: `aria-busy`, no second press) until it settles; the others stay usable. An item of a
   * `Menu` in the row that answers a promise does the same. A rejected one only ends the wait:
   * report the error from the callback. Give `getRowKey` where rows may move.
   */
  onRowActivate?: (row: T, index: number) => void | Promise<unknown>;
  /**
   * Draws only the rows in view (data mode). Every row is `rowHeight` tall and its cells do not
   * wrap; the table scrolls in its own box (`hasViewportCap`, or `--ui-data-table-max-height`).
   */
  isVirtualized?: boolean;
  /** The fixed row height of a virtualized table in px; 36 compact, 48 comfortable. */
  rowHeight?: number;
  className?: string;
  testId?: string;
};

const ROW_HEIGHT: Record<DataTableDensity, number> = { compact: 36, comfortable: 48 };

/* Before the first measurement (and on the server) a virtualized table draws this many rows. */
const INITIAL_VIEWPORT_ROWS = 20;
const OVERSCAN = 8;

/*
 * A click on the cell's own control (a link, a button, a field, a quantity box, a toggle) does
 * not activate the row (3.10: the ARIA widgets and `data-ui-row-ignore`, for a cell area the
 * application wants to keep to itself).
 */
const INTERACTIVE = [
  'a',
  'button',
  'input',
  'select',
  'textarea',
  'label',
  'summary',
  '[role="button"]',
  '[role="link"]',
  '[role="checkbox"]',
  '[role="switch"]',
  '[role="spinbutton"]',
  '[role="slider"]',
  '[role="combobox"]',
  '[role="menuitem"]',
  '[contenteditable="true"]',
  '[data-ui-row-ignore]',
].join(',');

/** Every column in display order: the keys of `order` first, the rest in definition order. */
const orderColumns = <T,>(
  columns: DataTableColumn<T>[],
  state: DataTableColumnState,
): DataTableColumn<T>[] => {
  const byKey = new Map(columns.map(column => [column.key, column]));
  const ordered = [...new Set(state.order)].flatMap(key => byKey.get(key) ?? []);
  const placed = new Set(ordered.map(column => column.key));

  return [...ordered, ...columns.filter(column => !placed.has(column.key))];
};

const EMPTY_STATE: DataTableColumnState = { order: [], hidden: [] };

/** Only the rows in view of a fixed-height list (scrolling is the box's own, `node`). */
const useRowWindow = (count: number, rowHeight: number, isEnabled: boolean) => {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [view, setView] = useState({ top: 0, height: 0 });

  const measure = useCallback(() => {
    const node = scrollRef.current;
    if (!node) return;
    setView(previous =>
      previous.top === node.scrollTop && previous.height === node.clientHeight
        ? previous
        : { top: node.scrollTop, height: node.clientHeight },
    );
  }, []);

  useEffect(() => {
    const node = scrollRef.current;
    if (!isEnabled || !node) return;

    measure();
    node.addEventListener('scroll', measure, { passive: true });
    const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(measure);
    observer?.observe(node);

    return () => {
      node.removeEventListener('scroll', measure);
      observer?.disconnect();
    };
  }, [isEnabled, measure]);

  /*
   * The header scrolls with the box, so `top` overstates the first row by the header's height:
   * less than one row, which the overscan covers.
   */
  const viewport = view.height > 0 ? view.height : INITIAL_VIEWPORT_ROWS * rowHeight;
  const first = Math.floor(view.top / rowHeight);
  const start = isEnabled ? Math.min(count, Math.max(0, first - OVERSCAN)) : 0;
  const end = isEnabled
    ? Math.min(count, first + Math.ceil(viewport / rowHeight) + OVERSCAN)
    : count;

  /** Brings a row into view under the sticky header and draws it. */
  const scrollToIndex = useCallback(
    (index: number) => {
      const node = scrollRef.current;
      if (!isEnabled || !node) return;

      const header = node.querySelector('thead')?.getBoundingClientRect().height ?? 0;
      const top = index * rowHeight;
      if (top < node.scrollTop) node.scrollTop = top;
      else if (header + top + rowHeight > node.scrollTop + node.clientHeight)
        node.scrollTop = header + top + rowHeight - node.clientHeight;
      measure();
    },
    [isEnabled, measure, rowHeight],
  );

  return { scrollRef, start, end, scrollToIndex };
};

/** Operasyon veri tablosu — durum satırlı tablo sözleşmesi. */
const DataTable = <T,>({
  columns,
  label,
  children,
  rows,
  getRowKey,
  draftRows,
  isAlwaysEditable = false,
  isLoading,
  error,
  emptyMessage,
  loadingMessage,
  hasViewportCap,
  onSort,
  bulkBar,
  columnState,
  onColumnStateChange,
  defaultColumnState,
  skeletonRows = 0,
  columnMenu,
  density,
  hasFrame = true,
  onRowActivate,
  isVirtualized,
  rowHeight,
  className,
  testId,
}: Props<T>) => {
  /* Bosluk karari satir SAYISINDAN verilir; cagiranin ayrica `isEmpty` gecmesi gerekmez. */
  const { labels, hasOneLineCells, readOnlyReason } = useUi();
  const closed = isAlwaysEditable ? undefined : readOnlyReason || undefined;
  const headingId = useId();
  const isDataMode = rows !== undefined;
  const rowCount = isDataMode ? rows.length : Children.count(children);

  const [innerState, setInnerState] = useState<DataTableColumnState>(
    defaultColumnState ?? EMPTY_STATE,
  );
  const state = (isDataMode && (columnState ?? innerState)) || EMPTY_STATE;
  const orderedColumns = orderColumns(columns, state);
  const hidden = new Set(state.hidden);
  const shownColumns = orderedColumns.filter(
    column => column.isAlwaysVisible || !hidden.has(column.key),
  );
  const [scroll, setScroll] = useState(AT_REST);
  const visibleColumns = shownColumns.map((column, index) => {
    if (index < scroll.lead) return { ...column, sticky: 'start' as const };
    return index >= shownColumns.length - scroll.tail
      ? { ...column, sticky: 'end' as const }
      : column;
  });

  /* The sticky columns that meet the scrolling ones carry the hairline and the shadow (3.10). */
  const startSticky = visibleColumns.filter(column => stickySide(column) === 'start');
  const endSticky = visibleColumns.filter(column => stickySide(column) === 'end');
  const edgeKeys = new Set(
    [startSticky.at(-1)?.key, endSticky[0]?.key].filter((key): key is string => key !== undefined),
  );
  const hasSticky = startSticky.length + endSticky.length > 0;
  /** The last column in sight at the start of the scroll: the arrow stands on its heading. */
  const [lastKey, setLastKey] = useState<string>();
  const cellClass = (column: DataTableColumn<T>) => columnClass(column, edgeKeys, lastKey);

  const commitState = (next: DataTableColumnState) => {
    if (columnState === undefined) setInnerState(next);
    onColumnStateChange?.(next);
  };

  const hasNavigation = isDataMode && onRowActivate !== undefined;
  const isWindowed = isDataMode && Boolean(isVirtualized);
  const height = rowHeight ?? ROW_HEIGHT[density ?? 'comfortable'];
  /*
   * Printing draws every row (3.2.2): a window of the rows in view would put a few dozen rows and
   * blank spacers on paper. `usePrinting` renders before the browser lays the pages out.
   */
  const isPrinting = usePrinting(isWindowed);
  const rowWindow = useRowWindow(rowCount, height, isWindowed && !isPrinting);

  /*
   * 3.10: the sticky offsets (several start or end columns stack) and the scroll edges, measured
   * on scroll and on resize. A shadow shows at an edge while more content is hidden behind it.
   */
  const tableRef = useRef<HTMLTableElement>(null);
  const [sticky, setSticky] = useState<StickyLayout>(NO_STICKY);
  const stickyKey = visibleColumns
    .map(column => `${column.key}:${stickySide(column) ?? ''}`)
    .join('|');
  const arrowRoom = ARROW_ROOM[density ?? 'comfortable'];
  const columnsRef = useRef({ shownColumns, visibleColumns, isDataMode, lastKey, arrowRoom });
  columnsRef.current = { shownColumns, visibleColumns, isDataMode, lastKey, arrowRoom };

  useEffect(() => {
    /* Both are drawn on every render (the scroller and its table), so they exist here. */
    const node = rowWindow.scrollRef.current as HTMLDivElement;
    const table = tableRef.current as HTMLTableElement;
    const header = (table.tHead as HTMLTableSectionElement).rows[0] as HTMLTableRowElement;

    /* No column is cut at the edge: measured as the content asks for them, then widened up to it. */
    const fit = () => {
      const last = columnsRef.current;
      if (!last.isDataMode) return;
      const cells = [...header.cells];
      const { scrollLeft, scrollTop } = node;
      cells.forEach(cell => cell.style.removeProperty(FIT));
      table.style.removeProperty(TRIM);
      const measure = () => cells.map(cell => cell.getBoundingClientRect().width);
      const arrowRoomNow = last.shownColumns.some(({ key }) => key === last.lastKey)
        ? last.arrowRoom
        : 0;
      table.style.setProperty(ROOMY, '1');
      let widths = measure();
      if (sumOf(widths) - arrowRoomNow > node.clientWidth + 1) {
        table.style.removeProperty(ROOMY);
        widths = measure();
      }
      const trim = trimColumns(sumOf(widths) - arrowRoomNow, node.clientWidth, cells.length);
      if (trim > 0) table.style.setProperty(TRIM, `${trim}px`);
      const isTrimmed =
        trim > 0 && table.getBoundingClientRect().width - arrowRoomNow <= node.clientWidth + 1;
      /* A column of a width of its own gives nothing up. */
      if (trim > 0 && !isTrimmed) table.style.removeProperty(TRIM);
      const { lead, tail } = countStaying(last.shownColumns, cells, widths, node);
      const fitted = isTrimmed
        ? null
        : fitColumns(
            last.shownColumns.map((column, index) => ({
              /* The room under the arrow is no part of what the content asks for. */
              width: (widths[index] ?? 0) - (column.key === last.lastKey ? last.arrowRoom : 0),
              side:
                index < lead ? 'start' : index >= cells.length - tail ? 'end' : stickySide(column),
              isRigid: isActions(column) || cells[index]?.querySelector('input') != null,
            })),
            node.clientWidth,
            last.arrowRoom,
          );
      fitted?.widths.forEach((width, index) => cells[index]?.style.setProperty(FIT, `${width}px`));
      setLastKey(fitted ? last.shownColumns[fitted.last]?.key : undefined);
      /* The narrower table of the measurement may have moved the box. */
      if (node.scrollLeft !== scrollLeft) node.scrollLeft = scrollLeft;
      if (node.scrollTop !== scrollTop) node.scrollTop = scrollTop;
    };

    const update = () => {
      const cells = [...header.cells];
      const widths = cells.map(cell => cell.getBoundingClientRect().width);
      const last = columnsRef.current;
      const next = measureSticky(last.visibleColumns, widths);
      setSticky(previous => (isSameLayout(previous, next) ? previous : next));

      /* `scrollLeft` is negative in a right-to-left table. */
      const scrolled = Math.abs(node.scrollLeft);
      const more = node.scrollWidth - node.clientWidth - scrolled;
      const hasStart = scrolled > 1;
      const hasEnd = more > 1;
      const isWide = last.isDataMode && (hasStart || hasEnd);
      const now: ScrollState = {
        hasStart,
        hasEnd,
        ...(isWide ? countStaying(last.shownColumns, cells, widths, node) : { lead: 0, tail: 0 }),
        head: { top: table.offsetTop, height: header.offsetHeight },
      };
      setScroll(previous =>
        previous.hasStart === now.hasStart &&
        previous.hasEnd === now.hasEnd &&
        previous.lead === now.lead &&
        previous.tail === now.tail &&
        previous.head.top === now.head.top &&
        previous.head.height === now.head.height
          ? previous
          : now,
      );
    };

    fit();
    update();
    node.addEventListener('scroll', update, { passive: true });
    /*
     * The box at once; the table, whose own width this changes, in the next frame: changed while it is being
     * told, the browser reports a loop.
     */
    let frame = 0;
    const watch = (target: Element, onResize: () => void) => {
      if (typeof ResizeObserver === 'undefined') return undefined;
      const observer = new ResizeObserver(onResize);
      observer.observe(target);

      return observer;
    };
    const observers = [
      watch(node, () => {
        fit();
        update();
      }),
      watch(table, () => {
        cancelAnimationFrame(frame);
        frame = requestAnimationFrame(fit);
        update();
      }),
    ];

    return () => {
      node.removeEventListener('scroll', update);
      cancelAnimationFrame(frame);
      observers.forEach(observer => observer?.disconnect());
    };
  }, [rowWindow.scrollRef, stickyKey, rowCount]);

  /** Most of a page on, to the beginning of a column: what stood at the edge is still in sight. */
  const scrollBy = (direction: 1 | -1) => {
    const node = rowWindow.scrollRef.current as HTMLDivElement;
    const page = Math.max(node.clientWidth - sticky.start - sticky.end, 0) * 0.8;
    const isRtl = getComputedStyle(node).direction === 'rtl';
    const from = Math.abs(node.scrollLeft);
    const cells = [...((tableRef.current as HTMLTableElement).tHead?.rows[0]?.cells ?? [])];
    let start = -sticky.start;
    const starts = cells.map(cell => (start += cell.getBoundingClientRect().width));
    const to = pageStop([0, ...starts], from, page * direction);
    node.scrollBy({ left: (to - from) * (isRtl ? -1 : 1) });
  };

  const [activeIndex, setActiveIndex] = useState(-1);
  const current = Math.min(activeIndex, rowCount - 1);
  /* Set by the keyboard: the newly active row takes the focus once it is drawn. */
  const pendingFocusRef = useRef(false);

  useEffect(() => {
    if (!pendingFocusRef.current) return;
    pendingFocusRef.current = false;
    rowWindow.scrollRef.current
      ?.querySelector<HTMLElement>(`tr[data-row-index="${current}"]`)
      ?.focus({ preventScroll: isWindowed });
  });

  const moveTo = (index: number) => {
    if (rowCount === 0) return;
    const next = Math.max(0, Math.min(rowCount - 1, index));
    pendingFocusRef.current = true;
    setActiveIndex(next);
    rowWindow.scrollToIndex(next);
  };

  const keyOf = (item: T, index: number): Key => getRowKey?.(item, index) ?? index;
  /* One set for the table's life, changed in place: a second press is refused before the redraw. */
  const [busyRows] = useState(() => new Set<Key>());
  const [, redraw] = useState({});

  /** A press of a row, on it or in its menu: one at a time. */
  const start = (key: Key, work: RowWork) => {
    if (busyRows.has(key)) return;
    const answer = work();
    if (!(answer instanceof Promise)) return;

    const settle = () => {
      busyRows.delete(key);
      redraw({});
    };
    busyRows.add(key);
    redraw({});
    answer.then(settle, settle);
  };

  const activate = (index: number) => {
    if (!rows || index < 0) return;
    start(keyOf(rows[index], index), () => onRowActivate?.(rows[index], index));
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLTableSectionElement>) => {
    const row = (event.target as HTMLElement).dataset.rowIndex;
    if (row === undefined) return;
    const index = Number(row);

    const target: Record<string, number | undefined> = {
      ArrowDown: index + 1,
      ArrowUp: index - 1,
      Home: 0,
      End: rowCount - 1,
    };

    if (isFormShortcut(event)) return;
    if (event.key === 'Enter') {
      event.preventDefault();
      activate(index);
    } else if (target[event.key] !== undefined) {
      event.preventDefault();
      moveTo(target[event.key] as number);
    }
  };

  const handleFocus = (event: FocusEvent<HTMLTableSectionElement>) => {
    const target = event.target as HTMLElement;
    /* An editable cell makes its row the active one: the Tab key goes on in the same row. */
    const row = target.closest<HTMLElement>(
      target.dataset.uiCellStop === undefined ? '[data-row-index]:focus' : '[data-row-index]',
    );
    if (row) setActiveIndex(Number(row.dataset.rowIndex));
  };

  const handleClick = (event: MouseEvent<HTMLTableSectionElement>) => {
    const target = event.target as HTMLElement;
    const row = target.closest<HTMLElement>('tr[data-row-index]');
    if (!row) return;
    const control = target.closest(INTERACTIVE);
    if (control && row.contains(control)) return;
    /* Selecting a part number to copy it is not a click on the row. */
    if (window.getSelection?.()?.toString()) return;
    const index = Number(row.dataset.rowIndex);
    setActiveIndex(index);
    activate(index);
  };

  const renderStateRow = (content: ReactNode, modifier?: 'error') => (
    <tr>
      <td
        colSpan={visibleColumns.length}
        className={cx(styles.state, modifier && styles[`state--${modifier}`])}
      >
        {content}
      </td>
    </tr>
  );

  /*
   * 3.10: placeholder rows in the table's own columns while it loads. The sentence is still read
   * (a status in the first cell); the other rows are hidden from assistive technology.
   */
  const renderSkeletonRows = (message: string) =>
    Array.from({ length: skeletonRows }, (_, index) => (
      <tr
        key={`skeleton-${index}`}
        aria-hidden={index > 0 || undefined}
        className={styles.skeletonRow}
      >
        {visibleColumns.map((column, position) => (
          <td key={column.key} className={cellClass(column)} style={stickyStyle(column, sticky)}>
            {index === 0 && position === 0 && (
              <span role="status" className={styles.srOnly}>
                {message}
              </span>
            )}
            {/* Its own placeholder bar: a table without loading rows does not bundle `Skeleton`. */}
            <span aria-hidden className={styles.skeletonBar} />
          </td>
        ))}
      </tr>
    ));

  const renderSpacer = (size: number, key: string) =>
    size > 0 && (
      <tr key={key} aria-hidden className={styles.spacer} style={{ height: size }}>
        <td colSpan={visibleColumns.length} />
      </tr>
    );

  const renderCell = (
    column: DataTableColumn<T>,
    position: number,
    item: T,
    index: number,
    isTabStop: boolean,
    draft?: DataTableDraftSlot<T> & { isLocked: boolean },
  ) => {
    const render = (row: T) => column.render?.(row, index);
    const drawEdit = (edit: DataTableCellEdit<T>) => {
      const slot = {
        row: item,
        render,
        label: columnName(column, labels),
        headingId: `${headingId}-${position}`,
        isTabStop,
        onDraftChange: draft?.onChange,
        isLocked: draft && (draft.isLocked || closed !== undefined),
      };
      /* A new row keeps its fields, closed: what was typed into it is still there to be read. */
      if (closed === undefined || draft) return edit.draw(slot);

      return edit.drawReadOnly?.(slot, closed) ?? render(item);
    };

    return (
      <td
        key={column.key}
        className={cellClass(column)}
        style={stickyStyle(column, sticky)}
        data-qa-kind={column.isMoney ? 'money' : undefined}
        title={column.edit && closed}
        onClick={column.edit && pressCell}
      >
        {column.edit
          ? drawEdit(column.edit)
          : draft && isActions(column)
            ? draft.removeButton
            : render(item)}
      </td>
    );
  };

  const newRows = draftRows?.items.map((draft, offset) =>
    draftRows.draw(draft, slot =>
      visibleColumns.map((column, position) =>
        renderCell(column, position, draft.row, rowCount + offset, true, {
          ...slot,
          isLocked: draft.isSaving,
        }),
      ),
    ),
  );

  const renderDataRows = (items: readonly T[]) => {
    /* The row that holds the Tab stop: the active one if drawn, else the first drawn. */
    const tabStop =
      current >= rowWindow.start && current < rowWindow.end ? current : rowWindow.start;

    return [
      renderSpacer(rowWindow.start * height, 'before'),
      ...items.slice(rowWindow.start, rowWindow.end).map((item, offset) => {
        const index = rowWindow.start + offset;
        const key = keyOf(item, index);
        const isBusy = busyRows.has(key);

        return (
          <tr
            key={key}
            data-row-index={index}
            aria-busy={isBusy || undefined}
            aria-rowindex={isWindowed ? index + 2 : undefined}
            tabIndex={hasNavigation ? (index === tabStop ? 0 : -1) : undefined}
            className={cx(
              hasNavigation && styles['row--navigable'],
              index === current && styles['row--active'],
            )}
          >
            <DataTableRowContext.Provider value={{ isBusy, start: work => start(key, work) }}>
              {visibleColumns.map((column, position) =>
                renderCell(column, position, item, index, !hasNavigation || index === tabStop),
              )}
            </DataTableRowContext.Provider>
          </tr>
        );
      }),
      renderSpacer((rowCount - rowWindow.end) * height, 'after'),
    ];
  };

  const body = error
    ? renderStateRow(
        <span role="alert" className={styles.state__message}>
          <ExclamationCircleFill aria-hidden />
          {error}
        </span>,
        'error',
      )
    : isLoading
      ? skeletonRows > 0
        ? renderSkeletonRows(
            resolveLabel('DataTable.loadingMessage', loadingMessage, labels?.dataTable?.loading),
          )
        : renderStateRow(
            resolveLabel('DataTable.loadingMessage', loadingMessage, labels?.dataTable?.loading),
          )
      : rowCount === 0
        ? !newRows?.length &&
          renderStateRow(
            resolveLabel('DataTable.emptyMessage', emptyMessage, labels?.dataTable?.empty),
          )
        : rows
          ? renderDataRows(rows)
          : children;

  const isShowingRows = !error && !isLoading && rowCount > 0;
  /* `columnMenu={canEdit && <DataTableColumnMenu />}`: no menu, no toolbar. */
  const hasMenu = isDataMode && Boolean(columnMenu);

  const scroller = (
    <div
      ref={rowWindow.scrollRef}
      className={cx(
        styles.wrapper,
        hasViewportCap && styles['wrapper--capped'],
        isWindowed && styles['wrapper--virtual'],
        hasOneLineCells && styles['wrapper--one-line'],
      )}
      /* Rows that take the focus are scrolled by ← → from there; else the box itself is reached. */
      {...((scroll.hasStart || scroll.hasEnd) &&
        !hasNavigation && { role: 'group', 'aria-label': label, tabIndex: 0 })}
      style={
        isWindowed ? ({ '--ui-data-table-row-height': `${height}px` } as CSSProperties) : undefined
      }
    >
      {bulkBar && <div className={styles.bulkBar}>{bulkBar}</div>}

      <table
        ref={tableRef}
        className={cx(styles.table, density === 'compact' && styles['table--compact'])}
        aria-label={label}
        aria-rowcount={isWindowed ? rowCount + 1 : undefined}
      >
        <thead>
          <tr aria-rowindex={isWindowed ? 1 : undefined}>
            {visibleColumns.map((column, position) => {
              const isSortable = Boolean(column.isSortable && onSort);
              /* Ilk tikta ARTAN; ikinci tik yonu cevirir. */
              const nextDirection = column.ariaSort === 'ascending' ? 'descending' : 'ascending';

              return (
                <th
                  key={column.key}
                  id={column.edit && `${headingId}-${position}`}
                  scope="col"
                  data-ui-edit={isDataMode ? editMark(column) : undefined}
                  aria-sort={column.ariaSort}
                  className={cellClass(column)}
                  style={stickyStyle(column, sticky)}
                >
                  {isSortable ? (
                    /* Siralama bir DUGME, ` `ye yazilan `onClick` degil. */
                    <button
                      type="button"
                      className={styles.sort}
                      onClick={() => onSort?.(column.key, nextDirection)}
                    >
                      {column.label}
                      {column.srLabel && <span className={styles.srOnly}>{column.srLabel}</span>}

                      {/*
                        Yon oku: `aria-hidden` cunku ayni bilgi `aria-sort`ta.
                        Siralanabilir ama siralanmamis sutunda SOLUK bir cift
                        ok duruyor — sutunun siralanabildigi ancak uzerine
                        gelince anlasiliyordu.
                      */}
                      <span
                        aria-hidden
                        className={cx(
                          styles.sort__arrow,
                          column.ariaSort && styles[`sort__arrow--${column.ariaSort}`],
                        )}
                      >
                        {column.ariaSort === 'descending' ? '▾' : '▴'}
                      </span>
                    </button>
                  ) : (
                    <>
                      {column.label}
                      {column.srLabel && <span className={styles.srOnly}>{column.srLabel}</span>}
                    </>
                  )}
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody
          onKeyDown={hasNavigation && isShowingRows ? handleKeyDown : undefined}
          onFocus={hasNavigation && isShowingRows ? handleFocus : undefined}
          onClick={hasNavigation && isShowingRows ? handleClick : undefined}
        >
          {body}
          {newRows}
        </tbody>
      </table>
    </div>
  );

  /*
   * 3.10: the scroll frame holds the box and its two edge shadows. A shadow sits where the
   * scrolling columns meet the sticky ones (or the box's edge) and shows while content is hidden
   * on that side; it never scrolls with the rows.
   */
  const frame = (
    <div
      className={cx(
        styles.scrollFrame,
        scroll.hasStart && styles['scrollFrame--start'],
        scroll.hasEnd && styles['scrollFrame--end'],
        hasSticky && styles['scrollFrame--sticky'],
        !hasFrame && styles['scrollFrame--frameless'],
        !hasMenu && className,
      )}
      style={
        {
          '--ui-data-table-sticky-start': `${sticky.start}px`,
          '--ui-data-table-sticky-end': `${sticky.end}px`,
          '--ui-data-table-head-top': `${scroll.head.top}px`,
          '--ui-data-table-head-height': `${scroll.head.height}px`,
        } as CSSProperties
      }
      data-testid={hasMenu ? undefined : testId}
    >
      {scroller}
      <span aria-hidden className={cx(styles.shade, styles['shade--start'])} />
      <span aria-hidden className={cx(styles.shade, styles['shade--end'])} />
      {/* For the pointer alone: the keys and a screen reader reach every column without them. */}
      {scroll.hasStart && (
        <button
          type="button"
          tabIndex={-1}
          aria-hidden
          className={cx(styles.more, styles['more--start'])}
          onClick={() => scrollBy(-1)}
        >
          <ChevronLeft />
        </button>
      )}
      {scroll.hasEnd && (
        <button
          type="button"
          tabIndex={-1}
          aria-hidden
          className={cx(styles.more, styles['more--end'])}
          onClick={() => scrollBy(1)}
        >
          <ChevronRight />
        </button>
      )}
    </div>
  );

  if (!hasMenu) return frame;

  const menu: DataTableColumnMenuContextValue = {
    columns: orderedColumns,
    hidden,
    toggleColumn: key =>
      commitState({
        order: state.order,
        hidden: hidden.has(key)
          ? state.hidden.filter(item => item !== key)
          : [...state.hidden, key],
      }),
    moveColumn: (index, step) => {
      const order = orderedColumns.map(column => column.key);
      const target = index + step;
      if (target < 0 || target >= order.length) return;
      [order[index], order[target]] = [order[target], order[index]];
      commitState({ order, hidden: state.hidden });
    },
  };

  return (
    <div className={cx(styles.frame, className)} data-testid={testId}>
      <div className={styles.toolbar}>
        <DataTableColumnMenuContext.Provider value={menu}>
          {columnMenu}
        </DataTableColumnMenuContext.Provider>
      </div>
      {frame}
    </div>
  );
};

type RowProps = HTMLAttributes<HTMLTableRowElement> & {
  children: ReactNode;
  /** Satır dikkat bekleyen iş taşıyor (kritik stok, karar bekleyen talep). */
  isWarning?: boolean;
};

export const DataTableRow: FC<RowProps> = /*#__PURE__*/ named(
  /*#__PURE__*/ memo(({ isWarning, className, children, ...rest }) => (
    <tr className={cx(isWarning && styles['row--warning'], className)} {...rest}>
      {children}
    </tr>
  )),
  'DataTableRow',
);

export default /*#__PURE__*/ memo(DataTable) as typeof DataTable;
