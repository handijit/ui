/** A column of a table that runs on sideways, in display order. */
export type FitColumn = {
  /** Its width as its content asks for it. */
  width: number;
  /** Stays at the start or the end of the box. */
  side?: 'start' | 'end';
  /** Takes no room: a selection box, a row's buttons. */
  isRigid?: boolean;
};

export type ColumnFit = {
  /** The last column in sight at the start of the scroll; the next one begins at the edge. */
  last: number;
  /** The width of each column that is wider than its content, by its index. */
  widths: ReadonlyMap<number, number>;
};

/** Fewer whole columns than this share nothing: a phone would show one column, as if there were no other. */
const MIN_SHARERS = 2;

/** The most a side of a cell gives up of its padding (px): not seen, and a table a little too wide fits. */
const MAX_TRIM = 2;

/**
 * What each side between two columns gives up (px) so that a table a few pixels wider than its box needs no
 * scroll; 0 when it fits, or when that is not enough.
 */
export const trimColumns = (width: number, boxWidth: number, count: number): number => {
  const over = width - boxWidth;
  const trim = Math.ceil((over / (2 * (count - 1))) * 100) / 100;

  return over > 1 && trim <= MAX_TRIM ? trim : 0;
};

/**
 * Widens the columns in sight so that the edge of a table's box cuts none: what is left before the first cut
 * column goes to the ones before it, by their widths. `lastRoom` is kept free in the last of them, under the
 * arrow on its heading. Null: the table fits, or too few columns are in sight.
 */
export const fitColumns = (
  columns: readonly FitColumn[],
  boxWidth: number,
  lastRoom: number,
): ColumnFit | null => {
  const widthOf = (some: readonly FitColumn[]) => some.reduce((sum, { width }) => sum + width, 0);
  if (widthOf(columns) <= boxWidth + 1) return null;
  const edge = boxWidth - widthOf(columns.filter(({ side }) => side === 'end'));

  for (let last = columns.length - 1; last > 0; last -= 1) {
    const isShared = (index: number) => !columns[index]!.side && !columns[index]!.isRigid;
    const before = columns.slice(0, last + 1).filter(({ side }) => side !== 'end');
    const room = edge - widthOf(before) - lastRoom;
    if (!isShared(last) || room < 0) continue;

    const sharers = columns.flatMap((_, index) =>
      index <= last && isShared(index) ? [index] : [],
    );
    if (sharers.length < MIN_SHARERS) return null;
    const shared = widthOf(sharers.map(index => columns[index]!));
    const widths = new Map<number, number>();
    let left = room;
    for (const index of sharers) {
      const { width } = columns[index]!;
      const share = index === last ? left + lastRoom : Math.floor((room * width) / shared);
      left -= share;
      widths.set(index, width + share);
    }

    return { last, widths };
  }

  return null;
};

/**
 * Where a page of the scroll ends: the farthest beginning of a column within `page`, so that none is cut where
 * the scrolling ones begin; the page itself when a column is wider. `starts` are the scroll positions the
 * columns begin at.
 */
export const pageStop = (starts: readonly number[], from: number, page: number): number => {
  const to = from + page;
  const within = starts.filter(at =>
    page > 0 ? at > from + 1 && at <= to : at < from - 1 && at >= to,
  );
  if (within.length === 0) return Math.max(0, to);

  return page > 0 ? Math.max(...within) : Math.min(...within);
};
