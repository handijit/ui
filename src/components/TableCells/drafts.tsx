'use client';

import {
  Children,
  type FocusEvent,
  type MouseEvent,
  type ReactNode,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';

import { XLg } from 'react-bootstrap-icons';

import { isWindowBlur } from '../../helpers/focus.helper';
import { resolveLabel } from '../../helpers/label.helper';
import { useUi } from '../../theme/context';
import type {
  DataTableDraft,
  DataTableDrafts,
  DataTableDraftSlot,
} from '../../types/table-cells.type';
import IconButton from '../IconButton';

import { type CellSaveResult, enterCell, problemOf } from './cell';
import styles from './index.module.scss';

export type DraftRowsOptions<T> = {
  /** An empty row. */
  blank: () => T;
  /**
   * What still has to be filled in ("Parçayı seçin."), or nothing when the row can be saved. The row
   * that is left before that stays and shows the sentence.
   */
  missing?: (row: T) => string | null | undefined;
  /**
   * Saves the new row once; a sentence keeps the row and is shown under it. Resolve it once the
   * saved row is in `rows`: the new one is then taken away.
   */
  onSave: (row: T) => CellSaveResult | Promise<CellSaveResult>;
  /** As the table's own `isAlwaysEditable`: rows open though nothing may be written now. */
  isAlwaysEditable?: boolean;
};

type RowProps<T> = {
  draft: DataTableDraft<T>;
  cells: (slot: DataTableDraftSlot<T>) => ReactNode;
  /** The row was just added: its first cell opens. */
  takeOpening: () => boolean;
  onChange: (row: T) => void;
  onLeave: () => void;
  onRemove: () => void;
};

/* A press on these keeps its own way with the focus. */
const FIELD = 'input, a';

const DraftRow = <T,>({ draft, cells, takeOpening, onChange, onLeave, onRemove }: RowProps<T>) => {
  const { labels } = useUi();
  const rowRef = useRef<HTMLTableRowElement>(null);
  const isInside = useRef(false);
  const timer = useRef(0);
  const leaveRef = useRef(onLeave);
  leaveRef.current = onLeave;

  useLayoutEffect(() => {
    const first = rowRef.current?.querySelector<HTMLElement>('[data-ui-cell-stop]');
    if (takeOpening() && first) enterCell(first);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- once, when the row is added
  }, []);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  /* A search answered after the row was left: the row may be complete only now. */
  useEffect(() => {
    if (!isInside.current) leaveRef.current();
  }, [draft.row]);

  /* Heard from the open lists too: a list belongs to the cell it was opened from. */
  const handleFocus = () => {
    isInside.current = true;
    window.clearTimeout(timer.current);
  };
  const handleBlur = (event: FocusEvent<HTMLElement>) => {
    if (isWindowBlur(event)) return;
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => {
      isInside.current = false;
      leaveRef.current();
    });
  };
  /* A press between two fields of the row does not leave it. */
  const handleMouseDown = (event: MouseEvent<HTMLElement>) => {
    const target = event.target as HTMLElement;
    if (event.currentTarget.contains(target) && !target.closest(FIELD)) event.preventDefault();
  };

  const drawn = cells({
    onChange,
    removeButton: (
      <IconButton
        size="sm"
        label={resolveLabel('TableCells.removeRow', labels?.dataTable?.removeRow)}
        icon={<XLg aria-hidden />}
        disabled={draft.isSaving}
        onClick={onRemove}
      />
    ),
  });

  return (
    <>
      <tr
        ref={rowRef}
        className={styles.draft}
        aria-busy={draft.isSaving || undefined}
        onFocus={handleFocus}
        onBlur={handleBlur}
        onMouseDown={handleMouseDown}
      >
        {drawn}
      </tr>
      {draft.message !== null && (
        <tr className={styles.draftMessage}>
          <td colSpan={Children.count(drawn)} role="alert">
            {draft.message}
          </td>
        </tr>
      )}
    </>
  );
};

/**
 * New rows typed in the table itself (`DataTable.draftRows`): each press of the caller's button
 * (`onClick={drafts.add}`) adds an empty row; a row is saved by itself when it is left complete. A
 * row nobody typed into is never saved. The cells need `set`; the button that takes a row away is
 * drawn in the table's column of buttons (`srLabel` only).
 */
const useDraftRows = <T,>(options: DraftRowsOptions<T>): DataTableDrafts<T> => {
  const { labels, readOnlyReason } = useUi();
  const [items, setItems] = useState<readonly DataTableDraft<T>[]>([]);
  /* The newest rows for what runs between two drawings (a save that answers, a fast second press). */
  const latest = useRef(items);
  const optionsRef = useRef(options);
  optionsRef.current = options;
  const count = useRef(0);
  const opening = useRef<string | null>(null);
  const saves = useRef(new Map<string, Promise<void>>());

  const update = (next: readonly DataTableDraft<T>[]) => {
    latest.current = next;
    setItems(next);
  };
  const patch = (key: string, change: Partial<DataTableDraft<T>>) =>
    update(latest.current.map(item => (item.key === key ? { ...item, ...change } : item)));
  const remove = (key: string) => update(latest.current.filter(item => item.key !== key));

  const save = async (draft: DataTableDraft<T>) => {
    const { key } = draft;
    const { missing, onSave } = optionsRef.current;
    const sentence = missing?.(draft.row) || null;
    if (sentence !== null) {
      patch(key, { message: sentence });
      return;
    }
    patch(key, { isSaving: true, message: null });
    const message = await problemOf(
      () => onSave(draft.row),
      resolveLabel('TableCells.saveFailed', labels?.dataTable?.saveFailed),
    );
    if (message === null) remove(key);
    else patch(key, { isSaving: false, message });
  };
  /* A row that is on its way is waited for, not saved a second time. */
  const settle = (key: string): Promise<void> => {
    const running = saves.current.get(key);
    if (running) return running;
    const draft = latest.current.find(item => item.key === key);
    if (!draft?.isTouched) return Promise.resolve();
    const turn = save(draft).finally(() => saves.current.delete(key));
    saves.current.set(key, turn);
    return turn;
  };

  return {
    items,
    add: () => {
      if (readOnlyReason && !options.isAlwaysEditable) return;
      count.current += 1;
      const key = `draft-${count.current}`;
      opening.current = key;
      update([
        ...latest.current,
        {
          key,
          row: optionsRef.current.blank(),
          isTouched: false,
          isSaving: false,
          message: null,
        },
      ]);
    },
    remove,
    settle: async () => {
      await Promise.all(latest.current.map(item => settle(item.key)));
      return !latest.current.some(item => item.isTouched);
    },
    hasUnsaved: items.some(item => item.isTouched),
    draw: (draft, cells) => (
      <DraftRow
        key={draft.key}
        draft={draft}
        cells={cells}
        takeOpening={() => {
          const isOpening = opening.current === draft.key;
          if (isOpening) opening.current = null;
          return isOpening;
        }}
        onChange={row => patch(draft.key, { row, isTouched: true, message: null })}
        onLeave={() => void settle(draft.key)}
        onRemove={() => remove(draft.key)}
      />
    ),
  };
};

export default useDraftRows;
