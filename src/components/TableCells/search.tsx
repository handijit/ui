'use client';

import { useMemo, useState } from 'react';

import { matchesSearch } from '../../helpers/text.helper';
import type { ComboboxLabels, ComboboxOption } from '../../types/combobox.type';
import Combobox from '../Combobox';

import type { CellFieldProps } from './cell';

export type SearchCellSource<TOption extends ComboboxOption> = {
  options: readonly TOption[];
  /**
   * The list is found by the caller: called with what was typed after a pause. Give `isLoading`
   * with it, on from this call until the answer is in `options` (`Combobox.onSearch`).
   */
  onSearch?: (query: string) => void;
  isLoading?: boolean;
  /** `placeholder` reads as "nothing chosen" ("Parça seçin"). */
  labels: ComboboxLabels;
  /**
   * What is typed may be taken as it is: the last row of the list offers it with this sentence
   * ("Yazdığınız gibi eklenir"). `onSave` and `set` then get the text and a `null` option.
   */
  freeLabel?: string;
  /** The value may be taken away: a cross in the field saves `null`. */
  isClearable?: boolean;
};

type Props<TOption extends ComboboxOption> = SearchCellSource<TOption> & {
  field: CellFieldProps<string | null, TOption | null>;
  /** The row's own name for its value, which `options` need not hold. */
  valueLabel: string;
};

/** No option of a caller starts with this. */
const FREE = '\u0000';

/** The searched list of a cell. */
const SearchField = <TOption extends ComboboxOption>({
  options,
  onSearch,
  isLoading,
  labels,
  freeLabel,
  isClearable,
  field,
  valueLabel,
}: Props<TOption>) => {
  const [term, setTerm] = useState('');
  const isOwnFilter = onSearch === undefined && freeLabel !== undefined;

  const shown = useMemo(() => {
    const found: ComboboxOption[] = options.filter(
      option =>
        !isOwnFilter ||
        matchesSearch(option.label, term) ||
        matchesSearch(option.description ?? '', term),
    );
    /* The row's value on top until something is typed: the trigger reads its name. */
    if (term === '' && field.value !== null && !found.some(({ value }) => value === field.value))
      found.unshift({ value: field.value, label: valueLabel });
    /* Not before the answer is in: Enter would take it for the first row found. */
    if (freeLabel !== undefined && term !== '' && !isLoading)
      found.push({ value: `${FREE}${term}`, label: term, description: freeLabel });

    return found;
  }, [options, isOwnFilter, term, field.value, valueLabel, freeLabel, isLoading]);

  return (
    <Combobox
      size="sm"
      isClearable={isClearable}
      options={shown}
      value={field.value}
      label={field.label}
      labels={labels}
      onSearch={
        onSearch === undefined && !isOwnFilter
          ? undefined
          : query => {
              setTerm(query);
              onSearch?.(query);
            }
      }
      isLoading={isOwnFilter ? false : isLoading}
      onWaitingChange={field.onWaitingChange}
      onBlur={field.onBlur}
      aria-describedby={field.describedBy}
      aria-invalid={field.isInvalid}
      onChange={value => {
        field.onPick(
          value?.startsWith(FREE) ? value.slice(FREE.length) : value,
          options.find(option => option.value === value) ?? null,
        );
      }}
    />
  );
};

export default SearchField;
