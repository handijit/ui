import type { ReactNode } from 'react';

/** Why a column of values is not edited in its cells (4.24). */
export type DataTableReadOnlyReason =
  /** Worked out from other values: a total, a balance, a count. */
  | 'computed'
  /** Closed for good: an issued invoice, a printed document, a till movement. */
  | 'final'
  /** A report or a log: what is read there is written elsewhere. */
  | 'log'
  /** Changed on the record's page: its name (here a link to that page), a list of rows, a file. */
  | 'page';

/*
 * Methods, not function properties: a column of any row fits where only its layout is read
 * (`DataTableColumn<never>`), as its `render` does.
 */
/** Where a cell editor draws: what `DataTable` hands `DataTableCellEdit.draw` (4.24). */
export type DataTableCellSlot<T> = {
  row: T;
  /** The cell at rest: the column's `render`. */
  render(row: T): ReactNode;
  /** The column's plain name, the field's accessible name. */
  label: string;
  /** The id of the column's heading. */
  headingId: string;
  /** The Tab key stops here; `false` in every row but the active one of a navigable table. */
  isTabStop: boolean;
  /** A new row: what is typed goes back to the row and nothing is saved by the cell. */
  onDraftChange?(row: T): void;
  /** The new row is being saved: its cells wait. */
  isLocked?: boolean;
};

/** An editable column (4.24): made by `textCell`, `moneyCell`, … of `@handijitcom/ui/table-cells`. */
export type DataTableCellEdit<T> = {
  draw(slot: DataTableCellSlot<T>): ReactNode;
  /** While nothing may be written (4.33): a control that says its value itself. Default: `render`. */
  drawReadOnly?(slot: DataTableCellSlot<T>, reason: string): ReactNode;
};

/** One new row of `useDraftRows`. */
export type DataTableDraft<T> = {
  key: string;
  row: T;
  /** Something was typed into it: only such a row is saved. */
  isTouched: boolean;
  isSaving: boolean;
  /** What is missing, or why the row could not be saved. */
  message: string | null;
};

/** The new rows of a table (4.24): what `useDraftRows` gives and `DataTable.draftRows` takes. */
export type DataTableDrafts<T> = {
  items: readonly DataTableDraft<T>[];
  /** Adds one empty row at the end and opens its first editable cell. */
  add: () => void;
  remove: (key: string) => void;
  /**
   * Saves what was typed and waits for it: await it before anything that reads the rows (a total, a
   * paper, the next step). `false` when a row is still incomplete or was refused; it says why.
   */
  settle: () => Promise<boolean>;
  /** Something was typed into a row that is not saved yet: ask before leaving the page. */
  hasUnsaved: boolean;
  /** `DataTable`'s own: draws one new row. */
  draw: (draft: DataTableDraft<T>, cells: (slot: DataTableDraftSlot<T>) => ReactNode) => ReactNode;
};

/** What a new row's cells are drawn with (`DataTableDrafts.draw`). */
export type DataTableDraftSlot<T> = {
  onChange: (row: T) => void;
  /** The button that takes the row away. */
  removeButton: ReactNode;
};
