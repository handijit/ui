'use client';

import type { ReactNode } from 'react';

import type { ComboboxOption } from '../../types/combobox.type';
import type { DataTableCellEdit } from '../../types/table-cells.type';
import { formatScaledValue } from '../../helpers/scaled-number.helper';
import { formatDate } from '../../helpers/format.helper';
import DateField from '../DateField';
import Input from '../Input';
import MoneyInput from '../MoneyInput';
import ScaledInput from '../ScaledInput';
import Select, { type SelectOption } from '../Select';
import TableCheckbox from '../TableCheckbox';

import { type CellOptions, type CellSpec, CheckCell, EditCell } from './cell';
import SearchField, { type SearchCellSource } from './search';

export type {
  CellOptions as TableCellOptions,
  CellSaveResult as TableCellSaveResult,
} from './cell';
export type { SearchCellSource as TableSearchCellSource } from './search';
export { default as useDraftRows, type DraftRowsOptions } from './drafts';

const scaledText = (
  value: number | null,
  scaleDigits: number,
  minFractionDigits: number,
  isGrouped = true,
) =>
  value === null ? null : formatScaledValue(value, { scaleDigits, minFractionDigits, isGrouped });

/** A closed cell is only read; so is one a new row has no `set` for. */
const editor = <T, S extends { canEdit?: (row: T) => boolean; set?: unknown }>(
  spec: S,
  draw: (slot: Parameters<DataTableCellEdit<T>['draw']>[0]) => ReactNode,
): DataTableCellEdit<T> => ({
  draw: slot =>
    spec.canEdit?.(slot.row) === false || (slot.onDraftChange && !spec.set)
      ? slot.render(slot.row)
      : draw(slot),
});

const fieldCell = <T, V, O = undefined>(spec: CellSpec<T, V, O>): DataTableCellEdit<T> =>
  editor<T, CellSpec<T, V, O>>(spec, slot => <EditCell spec={spec} slot={slot} />);

export type TextCellOptions<T> = CellOptions<T, string> & {
  /** `tel` and `email` bring the matching keyboard on a phone. */
  type?: 'text' | 'tel' | 'email';
  maxLength?: number;
};

/** A cell of text: a name, a phone, a note. Spaces around it are dropped. */
export const textCell = <T,>({
  type = 'text',
  maxLength,
  onSave,
  set,
  ...options
}: TextCellOptions<T>): DataTableCellEdit<T> =>
  fieldCell({
    ...options,
    onSave: (row, value, option) => onSave(row, value.trim(), option),
    set: set && ((row, value, option) => set(row, value.trim(), option)),
    format: value => value,
    field: field => (
      <Input
        size="sm"
        type={type}
        maxLength={maxLength}
        autoComplete="off"
        value={field.value}
        aria-label={field.label}
        aria-describedby={field.describedBy}
        aria-invalid={field.isInvalid}
        onChange={event => field.onChange(event.target.value)}
        onBlur={field.onBlur}
      />
    ),
  });

type ScaledCellOptions<T> = CellOptions<T, number | null> & {
  /** In the value's own scale. */
  min?: number;
  max?: number;
};

export type NumberCellOptions<T> = ScaledCellOptions<T> & {
  /** Decimal places the integer carries (a quantity in 1/10.000 is 4); 0 by default. */
  scaleDigits?: number;
  /** Decimal places a person may type; `scaleDigits` by default. */
  maxFractionDigits?: number;
  /** Decimal places always shown (a unit price: 2); none by default. */
  minFractionDigits?: number;
  /** Grouped by three; `false` for a number that is no quantity (a model year). */
  isGrouped?: boolean;
  /** Before the number while it is typed ("%"). */
  prefix?: string;
  /** After it ("kg"). */
  suffix?: string;
};

/** A cell of a number or a measure, kept as a scaled integer; no needless zeros are shown. */
export const numberCell = <T,>({
  scaleDigits = 0,
  maxFractionDigits,
  minFractionDigits = 0,
  isGrouped = true,
  prefix,
  suffix,
  min,
  max,
  ...options
}: NumberCellOptions<T>): DataTableCellEdit<T> =>
  fieldCell({
    ...options,
    isEnd: true,
    minWidth: prefix || suffix ? undefined : '5.5rem',
    format: value => scaledText(value, scaleDigits, minFractionDigits, isGrouped),
    field: field => (
      <ScaledInput
        size="sm"
        scaleDigits={scaleDigits}
        maxFractionDigits={maxFractionDigits}
        minFractionDigits={minFractionDigits}
        isGrouped={isGrouped}
        prefix={prefix}
        suffix={suffix}
        min={min}
        max={max}
        value={field.value}
        aria-label={field.label}
        aria-describedby={field.describedBy}
        aria-invalid={field.isInvalid}
        onChange={field.onChange}
        onBlur={field.onBlur}
      />
    ),
  });

export type MoneyCellOptions<T> = ScaledCellOptions<T> & {
  /** The minor-unit digits of the currency: `MoneyInput.minorDigits`. */
  minorDigits: number;
  /** After the amount ("TL"). */
  currency?: string;
};

/** A cell of an amount in the currency's minor unit. */
export const moneyCell = <T,>({
  minorDigits,
  currency,
  min,
  max,
  ...options
}: MoneyCellOptions<T>): DataTableCellEdit<T> =>
  fieldCell({
    ...options,
    isEnd: true,
    format: value =>
      value === null
        ? null
        : `${scaledText(value, minorDigits, minorDigits)}${currency ? ` ${currency}` : ''}`,
    field: field => (
      <MoneyInput
        size="sm"
        minorDigits={minorDigits}
        currency={currency}
        min={min}
        max={max}
        value={field.value}
        aria-label={field.label}
        aria-describedby={field.describedBy}
        aria-invalid={field.isInvalid}
        onChange={field.onChange}
        onBlur={field.onBlur}
      />
    ),
  });

export type DateCellOptions<T> = CellOptions<T, string | null> & {
  /** `DateField.type`; other than `date`, the value and the bounds are that input's own text. */
  type?: 'date' | 'datetime-local' | 'month' | 'time';
  /** ISO dates (`YYYY-MM-DD`). */
  min?: string;
  max?: string;
};

/** A cell of a day, as an ISO date; `null` is none. */
export const dateCell = <T,>({
  type = 'date',
  min,
  max,
  ...options
}: DateCellOptions<T>): DataTableCellEdit<T> =>
  fieldCell({
    ...options,
    minWidth: type === 'datetime-local' ? '13rem' : '9.5rem',
    tightWidth: type === 'datetime-local' ? '13rem' : '9.5rem',
    format: value => (type === 'date' && value !== null ? formatDate(value) : value),
    field: field => (
      <DateField
        size="sm"
        type={type}
        min={min}
        max={max}
        value={field.value ?? ''}
        aria-label={field.label}
        aria-describedby={field.describedBy}
        aria-invalid={field.isInvalid}
        onChange={event => field.onChange(event.target.value || null)}
        onBlur={field.onBlur}
      />
    ),
  });

export type SelectCellOptions<T, V extends string> = CellOptions<T, V | null> & {
  options: SelectOption<V>[] | ((row: T) => SelectOption<V>[]);
};

/** A cell of a short fixed list; the list opens with the cell and a choice saves it. */
export const selectCell = <T, V extends string>({
  options,
  ...rest
}: SelectCellOptions<T, V>): DataTableCellEdit<T> =>
  fieldCell({
    ...rest,
    isPicker: true,
    minWidth: '10rem',
    tightWidth: '10rem',
    format: value =>
      Array.isArray(options) ? options.find(option => option.value === value)?.label : value,
    field: (field, row) => (
      <Select
        size="sm"
        options={Array.isArray(options) ? options : options(row)}
        value={field.value}
        label={field.label}
        placeholder={rest.placeholder ?? ''}
        aria-describedby={field.describedBy}
        aria-invalid={field.isInvalid}
        onChange={value => field.onPick(value, undefined)}
        onUnmatchedChange={field.onUnmatchedChange}
        onBlur={field.onBlur}
      />
    ),
  });

export type SearchCellOptions<T, TOption extends ComboboxOption> = CellOptions<
  T,
  string | null,
  TOption | null
> &
  SearchCellSource<TOption> & {
    /** The row's own name for its value: `options` need not hold it. */
    valueLabel: (row: T) => string;
  };

/**
 * A cell of a long list found by typing (a part, a customer). A choice saves it and opens the next
 * cell of the row, so a line is typed without the mouse.
 */
export const searchCell = <T, TOption extends ComboboxOption = ComboboxOption>({
  options,
  onSearch,
  isLoading,
  labels,
  freeLabel,
  isClearable,
  valueLabel,
  ...rest
}: SearchCellOptions<T, TOption>): DataTableCellEdit<T> =>
  fieldCell<T, string | null, TOption | null>({
    ...rest,
    placeholder: rest.placeholder ?? labels.placeholder,
    isPicker: true,
    isAdvancing: true,
    minWidth: '10rem',
    tightWidth: '10rem',
    format: (value, option) => option?.label ?? value,
    field: (field, row) => (
      <SearchField
        options={options}
        onSearch={onSearch}
        isLoading={isLoading}
        labels={labels}
        freeLabel={freeLabel}
        isClearable={isClearable}
        field={field}
        valueLabel={valueLabel(row)}
      />
    ),
  });

/** A cell of yes or no: one press turns it and saves. */
export const checkCell = <T,>(spec: CellOptions<T, boolean>): DataTableCellEdit<T> => ({
  ...editor<T, CellOptions<T, boolean>>(spec, slot => <CheckCell spec={spec} slot={slot} />),
  drawReadOnly: ({ row, label, render }, reason) =>
    spec.canEdit?.(row) === false ? (
      render(row)
    ) : (
      <TableCheckbox
        label={label}
        checked={spec.value(row)}
        disabled
        readOnly
        aria-description={reason}
      />
    ),
});
