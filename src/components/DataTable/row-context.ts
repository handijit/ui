'use client';

import { createContext } from 'react';

/** What a press in a row does; one that goes on after it returns answers its promise. */
export type RowWork = () => void | Promise<unknown>;

export type DataTableRowContextValue = {
  /** The row is at work: it takes no press until the answer. */
  isBusy: boolean;
  /** Runs a press of the row; a promise keeps the row busy until it settles. */
  start: (work: RowWork) => void;
};

/** The table → what works inside its row (`Menu`); `null` outside a data-mode `DataTable`. */
const DataTableRowContext = /*#__PURE__*/ createContext<DataTableRowContextValue | null>(null);

export default DataTableRowContext;
