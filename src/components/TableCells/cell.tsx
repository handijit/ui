'use client';

import {
  type CSSProperties,
  type FocusEvent,
  type KeyboardEvent,
  type ReactNode,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';

import { cx } from '../../helpers/class-name.helper';
import { isWindowBlur } from '../../helpers/focus.helper';
import { resolveLabel } from '../../helpers/label.helper';
import { useUi } from '../../theme/context';
import type { DataTableCellSlot } from '../../types/table-cells.type';
import { UNMATCHED } from '../../constants/combobox.constants';
import TableCheckbox from '../TableCheckbox';

import styles from './index.module.scss';
import CellMessage from './message';

/** What a save answers: nothing when the value is kept, else the sentence that says why not. */
export type CellSaveResult = string | null | undefined | void;

/** What every cell editor takes (4.24). `O` is the chosen option of a searched cell. */
export type CellOptions<T, V, O = undefined> = {
  /** The row's value as the field takes it. */
  value: (row: T) => V;
  /**
   * Saves one cell. A sentence keeps the field open with what was typed and is shown beside it;
   * nothing means it is saved. Resolve it once the rows are up to date, and write this cell's value
   * only: another cell of the row may be on its way.
   */
  onSave: (row: T, value: V, option: O) => CellSaveResult | Promise<CellSaveResult>;
  /** The row with this value in it: a new row (`useDraftRows`) is typed through it. */
  set?: (row: T, value: V, option: O) => T;
  /** A row whose cell stays closed (an issued invoice's line). */
  canEdit?: (row: T) => boolean;
  /** What an empty cell shows ("Telefon ekleyin"). */
  placeholder?: string;
};

/** What a cell's field is drawn with. */
export type CellFieldProps<V, O> = {
  value: V;
  onChange: (value: V) => void;
  /** A choice is a save: the picker's value and its option. */
  onPick: (value: V, option: O) => void;
  onBlur: (event: FocusEvent<HTMLElement>) => void;
  onWaitingChange: (isWaiting: boolean) => void;
  /** A picker was left with a text that is none of its list; `null` once it is gone. */
  onUnmatchedChange: (text: string | null) => void;
  label: string;
  describedBy: string | undefined;
  isInvalid: boolean;
};

export type CellSpec<T, V, O> = CellOptions<T, V, O> & {
  field: (props: CellFieldProps<V, O>, row: T) => ReactNode;
  /** The value in the cell while it is being saved, for a cell without `set`. */
  format: (value: V, option: O | undefined) => ReactNode;
  /** The field is a list that opens with the cell; a choice in it is the save. */
  isPicker?: boolean;
  /** After a choice the next cell of the row opens; in a new row its next empty figure. */
  isAdvancing?: boolean;
  /** Numbers and amounts sit at the end of the cell. */
  isEnd?: boolean;
  /** What the field asks of its column, which gives it where the table has the room; 8rem by default. */
  minWidth?: string;
  /** The least the field is drawn at, over its neighbour in a table with no room; 3.5rem by default. */
  tightWidth?: string;
};

type Typed<V, O> = { value: V; option?: O };
type Kept<T, V, O> = { row: T; value: V; option: O | undefined };

const STOP = '[data-ui-cell-stop]';

/** Focuses an editable cell; one that opens is opened. */
export const enterCell = (cell: HTMLElement) => {
  cell.focus();
  if (cell.dataset.uiCellStop === 'open') cell.click();
};

/** Enters the editable cell `step` places on; false at the end of the table (or of the row). */
const goToCell = (from: HTMLElement, step: 1 | -1, scope: 'table' | 'tr'): boolean => {
  const area = from.closest(scope) as HTMLElement;
  const stops = [...area.querySelectorAll<HTMLElement>(`${STOP}:not(:disabled)`)];
  const at = stops.indexOf(from);
  /* On in a row: a figure that came with the choice is passed over, unless none is empty. */
  const empty =
    scope === 'tr' && stops.slice(at + 1).find(stop => stop.dataset.uiCellEmpty !== undefined);
  const next = empty || stops[at + step];
  if (!next) return false;
  enterCell(next);

  return true;
};

/** Runs a save and answers its sentence; `fallback` for one that threw. */
export const problemOf = async (
  save: () => CellSaveResult | Promise<CellSaveResult>,
  fallback: string,
): Promise<string | null> => {
  try {
    return (await save()) || null;
  } catch {
    return fallback;
  }
};

/** A value that was saved shows until the row that says it arrives. */
const useKept = <T, V, O>(row: T, isSaving: boolean) => {
  const [kept, setKept] = useState<Kept<T, V, O> | null>(null);
  const isCurrent = kept !== null && (isSaving || kept.row === row);
  useEffect(() => {
    if (kept !== null && !isCurrent) setKept(null);
  }, [kept, isCurrent]);

  return [isCurrent ? kept : null, setKept] as const;
};

/** The row with the value in it; a cell without `set` is never drawn as a new row's field. */
const withValue = <T, V, O>(
  { set }: Pick<CellOptions<T, V, O>, 'set'>,
  row: T,
  value: V,
  option: O,
): T => (set as NonNullable<typeof set>)(row, value, option);

type CellProps<T, S> = { spec: S; slot: DataTableCellSlot<T> };

/**
 * An editable cell: a button that reads as the cell and turns into its field in place.
 * Enter and leaving save, Escape drops, Tab and Shift+Tab go to the next and the previous one.
 */
export const EditCell = <T, V, O>({ spec, slot }: CellProps<T, CellSpec<T, V, O>>) => {
  const { row, render, label, headingId, isTabStop, onDraftChange, isLocked } = slot;
  const { labels } = useUi();
  const id = useId();
  const messageId = `${id}-message`;
  const cellRef = useRef<HTMLDivElement>(null);
  const restRef = useRef<HTMLButtonElement>(null);
  const fieldRef = useRef<HTMLDivElement>(null);
  const [mode, setMode] = useState<'rest' | 'edit' | 'saving'>('rest');
  /* Until something is typed the field shows the row's value, also when the row is read again. */
  const [, setTyped] = useState<Typed<V, O> | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [kept, setKept] = useKept<T, V, O>(row, mode === 'saving');
  /*
   * Read by the handlers that run before the next drawing: the blur Enter causes finds the cell
   * closed and saves nothing a second time.
   */
  const live = useRef({
    mode: 'rest' as typeof mode,
    typed: null as Typed<V, O> | null,
    /** The person pressed the cell: its field takes the focus, and a list opens. */
    grab: null as 'open' | 'focus' | null,
    isWaiting: false,
    hasLeft: false,
    /** A picker holds a text that is none of its list. */
    isUnmatched: false,
    /** The last thing done in the field was a choice, not going on to another one. */
    isChosen: false,
    /** A choice in a new row goes on once the row is drawn with what came with it. */
    isGoingOn: false,
  });

  const enter = (next: typeof mode) => {
    live.current.mode = next;
    setMode(next);
  };
  const type = (next: Typed<V, O> | null) => {
    live.current.typed = next;
    setTyped(next);
    setMessage(null);
  };

  const control = () =>
    fieldRef.current?.querySelector<HTMLInputElement | HTMLButtonElement>('input, button');

  useLayoutEffect(() => {
    const { grab, isGoingOn } = live.current;
    Object.assign(live.current, { grab: null, isGoingOn: false });
    if (isGoingOn) goToCell(restRef.current as HTMLElement, 1, 'tr');
    if (mode !== 'edit' || grab === null) return;
    const field = control();
    field?.focus({ preventScroll: true });
    if (grab === 'open' && field?.getAttribute('role') === 'combobox') field.click();
    else if (field instanceof HTMLInputElement) field.select();
  }, [mode]);

  const open = () => {
    /* Left open with a text that says nothing yet: coming back is going on with it. */
    if (live.current.mode === 'edit') control()?.focus();
    if (live.current.mode !== 'rest') return;
    Object.assign(live.current, {
      grab: 'open',
      isWaiting: false,
      hasLeft: false,
      isUnmatched: false,
      isChosen: false,
    });
    type(null);
    enter('edit');
  };

  const valueNow = () => (live.current.typed ?? { value: spec.value(row) }).value;

  const save = async (value: V, option: O | undefined) => {
    setKept({ row, value, option });
    enter('saving');
    const problem = await problemOf(
      () => spec.onSave(row, value, option as O),
      resolveLabel('TableCells.saveFailed', labels?.dataTable?.saveFailed),
    );
    if (problem === null) {
      enter('rest');
      return;
    }
    /* The focus comes back only if the person stayed: another cell may be open by now. */
    if (document.activeElement === restRef.current) live.current.grab = 'focus';
    setKept(null);
    setMessage(problem);
    enter('edit');
  };

  /** Closes the cell and keeps what was typed; what is no value yet stays in the open field. */
  const commit = () => {
    if (live.current.mode !== 'edit') return;
    const field = control();
    if (live.current.isUnmatched) {
      setMessage(labels?.combobox?.unmatched ?? UNMATCHED);
      return;
    }
    const isUnreadable =
      !spec.isPicker &&
      field instanceof HTMLInputElement &&
      (field.validity.badInput || (valueNow() === null && field.value !== ''));
    if (isUnreadable) {
      setMessage(resolveLabel('TableCells.unreadable', labels?.dataTable?.unreadable));
      return;
    }
    enter('rest');
    setMessage(null);
    const next = live.current.typed;
    if (next === null || Object.is(next.value, spec.value(row))) return;
    if (onDraftChange) onDraftChange(withValue(spec, row, next.value, next.option as O));
    else void save(next.value, next.option);
  };

  /* A cell taken away while it is typed in (its row scrolled out of a long list) is left too. */
  const leaveRef = useRef<() => void>(undefined);
  leaveRef.current = () => {
    if (message === null && live.current.typed?.value !== null) commit();
  };
  useEffect(() => () => leaveRef.current?.(), []);

  const focusRest = () => restRef.current?.focus({ preventScroll: true });

  const pick = (value: V, option: O) => {
    type({ value, option });
    commit();
    /* Taken because the person went on to another field: the focus is theirs. */
    if (!live.current.isChosen) return;
    focusRest();
    if (!spec.isAdvancing) return;
    if (onDraftChange) live.current.isGoingOn = live.current.mode === 'rest';
    else goToCell(restRef.current as HTMLElement, 1, 'tr');
  };

  const handleBlur = (event: FocusEvent<HTMLElement>) => {
    if (isWindowBlur(event)) return;
    live.current.isChosen = false;
    if (live.current.isWaiting) live.current.hasLeft = true;
    else commit();
  };

  const handleWaiting = (isWaiting: boolean) => {
    live.current.isWaiting = isWaiting;
    if (!isWaiting && live.current.hasLeft) commit();
  };

  const handleUnmatched = (text: string | null) => {
    live.current.isUnmatched = text !== null;
  };

  /* Captured: dropping a cell comes before its list, and before the dialog the table stands in. */
  const handleKeyDownCapture = (event: KeyboardEvent<HTMLElement>) => {
    live.current.isChosen = event.key === 'Enter';
    if (event.key !== 'Escape' || event.nativeEvent.isComposing) return;
    event.preventDefault();
    event.stopPropagation();
    type(null);
    enter('rest');
    focusRest();
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    if (event.nativeEvent.isComposing) return;
    const isEnter = event.key === 'Enter' && !spec.isPicker;
    if (!isEnter && event.key !== 'Tab') return;
    if (isEnter) {
      event.preventDefault();
      event.stopPropagation();
    }
    /* Leaving the field is what saves it; one that cannot be read yet takes the focus back. */
    focusRest();
    const { isWaiting, isUnmatched } = live.current;
    const isHeld = live.current.mode === 'edit';
    if (isHeld && !isWaiting && !isUnmatched) {
      event.preventDefault();
      control()?.focus();
      return;
    }
    if (isEnter) return;
    const hasMoved = goToCell(restRef.current as HTMLElement, event.shiftKey ? -1 : 1, 'table');
    if (hasMoved) event.preventDefault();
    /* At the table's edge the browser goes on: from the cell, or from the field still in it. */
    if (!hasMoved && isHeld) control()?.focus();
  };

  const isOpen = mode === 'edit';
  const shown =
    kept === null
      ? render(row)
      : spec.set
        ? render(withValue(spec, row, kept.value, kept.option as O))
        : spec.format(kept.value, kept.option);
  const isEmpty = shown === null || shown === undefined || shown === '';
  const held: unknown = kept === null ? spec.value(row) : kept.value;
  const isUnfilled = (held ?? '') === '';
  /* The row holds a value its column does not name: a person reads it as empty. For qa to find. */
  const isUnsaid = typeof held === 'string' && held !== '' && (isEmpty || shown === '–');

  return (
    <div
      ref={cellRef}
      className={styles.cell}
      style={
        {
          '--ui-table-cell-min-width': spec.minWidth,
          '--ui-table-cell-tight-width': spec.tightWidth,
        } as CSSProperties
      }
      data-ui-row-ignore=""
    >
      <button
        ref={restRef}
        type="button"
        className={cx(
          styles.rest,
          isOpen && styles['rest--open'],
          mode === 'saving' && styles['rest--saving'],
        )}
        data-ui-cell-stop="open"
        data-ui-cell-empty={onDraftChange && spec.isEnd && isUnfilled ? '' : undefined}
        data-ui-cell-unsaid={isUnsaid ? '' : undefined}
        disabled={isLocked}
        tabIndex={isTabStop && !isOpen ? undefined : -1}
        aria-hidden={isOpen || undefined}
        aria-labelledby={`${headingId} ${id}`}
        aria-description={labels?.dataTable?.edit}
        aria-busy={mode === 'saving' || undefined}
        onClick={open}
      >
        <span id={id}>
          {isEmpty ? <span className={styles.placeholder}>{spec.placeholder}</span> : shown}
        </span>
      </button>
      {isOpen && (
        <div
          ref={fieldRef}
          className={cx(styles.field, spec.isEnd && styles['field--end'])}
          onKeyDownCapture={handleKeyDownCapture}
          onKeyDown={handleKeyDown}
          /* Typing on answers the sentence, also when the text means no number yet. */
          onInput={() => setMessage(null)}
          /* A press on a row of the list, which is heard through its portal. */
          onClickCapture={() => {
            live.current.isChosen = true;
          }}
        >
          {spec.field(
            {
              value: valueNow(),
              onChange: value => type({ value }),
              onPick: pick,
              onBlur: handleBlur,
              onWaitingChange: handleWaiting,
              onUnmatchedChange: handleUnmatched,
              label,
              describedBy: message === null ? undefined : messageId,
              isInvalid: message !== null,
            },
            row,
          )}
        </div>
      )}
      {isOpen && message !== null && (
        <CellMessage id={messageId} anchorRef={cellRef}>
          {message}
        </CellMessage>
      )}
    </div>
  );
};

/** A check box in a cell: one press turns it and saves. */
export const CheckCell = <T,>({ spec, slot }: CellProps<T, CellOptions<T, boolean>>) => {
  const { row, label, isTabStop, onDraftChange, isLocked } = slot;
  const { labels } = useUi();
  const messageId = useId();
  const cellRef = useRef<HTMLDivElement>(null);
  const [isSaving, setIsSaving] = useState(false);
  const savingRef = useRef(false);
  const [message, setMessage] = useState<string | null>(null);
  const [kept, setKept] = useKept<T, boolean, undefined>(row, isSaving);
  const isChecked = kept?.value ?? spec.value(row);

  const toggle = async () => {
    /* One save at a time: a second press waits for the first one's answer. */
    if (savingRef.current) return;
    const value = !isChecked;
    setMessage(null);
    if (onDraftChange) {
      onDraftChange(withValue(spec, row, value, undefined));
      return;
    }
    savingRef.current = true;
    setIsSaving(true);
    setKept({ row, value, option: undefined });
    const problem = await problemOf(
      () => spec.onSave(row, value, undefined),
      resolveLabel('TableCells.saveFailed', labels?.dataTable?.saveFailed),
    );
    savingRef.current = false;
    setIsSaving(false);
    if (problem === null) return;
    setKept(null);
    setMessage(problem);
  };

  return (
    <div
      ref={cellRef}
      className={cx(styles.check, isSaving && styles['check--saving'])}
      data-ui-row-ignore=""
    >
      <TableCheckbox
        label={label}
        checked={isChecked}
        disabled={isLocked}
        data-ui-cell-stop="focus"
        tabIndex={isTabStop ? undefined : -1}
        aria-busy={isSaving || undefined}
        aria-describedby={message === null ? undefined : messageId}
        aria-invalid={message !== null || undefined}
        onChange={() => void toggle()}
        onBlur={event => {
          if (!isWindowBlur(event)) setMessage(null);
        }}
      />
      {message !== null && (
        <CellMessage id={messageId} anchorRef={cellRef}>
          {message}
        </CellMessage>
      )}
    </div>
  );
};
