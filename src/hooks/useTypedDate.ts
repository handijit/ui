'use client';

import {
  type ChangeEvent,
  type FocusEvent,
  type InputHTMLAttributes,
  type KeyboardEvent,
  useState,
} from 'react';

import { isWindowBlur } from '../helpers/focus.helper';

/** The inputs typed part by part: the browser sends no `change` until every part is there. */
const DATE_TYPES: readonly unknown[] = ['date', 'datetime-local', 'month', 'time'];

/** Keys that leave the field or act on its form. */
const NO_TYPING: readonly string[] = ['Tab', 'Enter', 'Escape'];

type DateProps = Pick<
  InputHTMLAttributes<HTMLInputElement>,
  'type' | 'value' | 'readOnly' | 'disabled' | 'onKeyDown' | 'onChange' | 'onBlur'
>;

/** Some parts are typed and some are not; `value` is empty, and setting it takes the digits away. */
const isHalfTyped = (node: HTMLInputElement): boolean => node.validity.badInput;

/** The same event under the name of a change: `target.value` is the empty value of a half-typed date. */
const asChange = (event: FocusEvent<HTMLInputElement>) =>
  Object.create(event, { type: { value: 'change' } }) as ChangeEvent<HTMLInputElement>;

/**
 * Keeps what is being typed in a controlled date or time input (4.36.1). A value that came from outside
 * between two digits (a suggestion that arrives with the data) emptied the parts, and the digits after it
 * went to the wrong ones: 15.10 was saved as 05.01.
 *
 * From the first key until the date is whole or the field is left, the input keeps the value it had; the
 * caller's value waits. Left half typed, the caller is told once that the field is empty (`onChange`, as for
 * a part that is taken out): what is on screen is no date, so none may be saved under it.
 */
const useTypedDate = <P extends DateProps>(props: P): P => {
  const { type, value, readOnly, disabled, onKeyDown, onChange, onBlur } = props;
  const [held, setHeld] = useState<string | null>(null);
  if (!DATE_TYPES.includes(type) || value === undefined || readOnly || disabled) {
    /* Locked while it was typed in: the caller's value is on screen, also once it opens again. */
    if (held !== null) setHeld(null);

    return props;
  }

  const settle = (node: HTMLInputElement) => setHeld(isHalfTyped(node) ? node.value : null);

  return {
    ...props,
    value: held ?? value,
    onKeyDown: (event: KeyboardEvent<HTMLInputElement>) => {
      onKeyDown?.(event);
      if (event.defaultPrevented || event.ctrlKey || event.metaKey) return;
      if (!NO_TYPING.includes(event.key)) setHeld(event.currentTarget.value);
      else if (held !== null) settle(event.currentTarget);
    },
    onChange: (event: ChangeEvent<HTMLInputElement>) => {
      settle(event.currentTarget);
      onChange?.(event);
    },
    onBlur: (event: FocusEvent<HTMLInputElement>) => {
      /* The window was left, not the field: the parts are gone on with when it is back. */
      if (held !== null && !isWindowBlur(event)) {
        setHeld(null);
        if (isHalfTyped(event.currentTarget)) onChange?.(asChange(event));
      }
      onBlur?.(event);
    },
  };
};

export default useTypedDate;
