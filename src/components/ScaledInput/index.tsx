'use client';

import {
  type FocusEvent,
  forwardRef,
  type InputHTMLAttributes,
  type KeyboardEvent,
  memo,
  type ReactNode,
  useCallback,
  useEffect,
  useRef,
  useState,
} from 'react';

import { cx } from '../../helpers/class-name.helper';
import { named } from '../../helpers/component.helper';
import { commitOnEnter } from '../../helpers/form-keys.helper';
import { assignRef } from '../../helpers/ref.helper';
import {
  cleanScaledText,
  formatScaledValue,
  readScaledText,
  REFUSED,
  type ScaledReading,
} from '../../helpers/scaled-number.helper';
import Input from '../Input';

import styles from './index.module.scss';

/** Attributes the field owns: the value is a scaled integer, never the native text or number. */
type OwnedAttribute =
  | 'value'
  | 'defaultValue'
  | 'onChange'
  | 'type'
  | 'size'
  | 'prefix'
  | 'min'
  | 'max'
  | 'step'
  | 'inputMode';

export type ScaledInputProps = Omit<InputHTMLAttributes<HTMLInputElement>, OwnedAttribute> & {
  /** The scaled integer (`123456` at 2 is 1.234,56); `null` is an empty field. */
  value: number | null;
  /**
   * Every keystroke that changes the meaning: the scaled integer, or `null` while the field is
   * empty or holds a text that is no number it takes ("-", "1.250.0", "12,5,5").
   */
  onChange: (value: number | null) => void;
  /** Decimal places the integer carries — its scale (`Kurus` 2, `Qty4` 4, `Rate6` 6). */
  scaleDigits: number;
  /** Decimal places a person may type; with more the field gives `null`. Defaults to `scaleDigits`. */
  maxFractionDigits?: number;
  /** Decimal places always shown at rest ("12,50"). Defaults to 0. */
  minFractionDigits?: number;
  /**
   * The whole part grouped by three at rest ("1.234"); true by default. False for a number that
   * is no quantity, a year or a number written as it is ("2019", never "2.019").
   */
  isGrouped?: boolean;
  /**
   * The smallest scaled value; 0 by default. A value under it is no value: it stays as typed,
   * marked wrong when the field is left, and the field gives `null`.
   */
  min?: number;
  /** The largest scaled value; past it the text stays as typed and the field gives `null`. */
  max?: number;
  /** A comma before exactly three digits groups thousands ("1,500" is 1500); off by default. */
  isCommaGrouping?: boolean;
  /** Before the number (`%`). */
  prefix?: ReactNode;
  /** After the number (a currency code, a unit). */
  suffix?: ReactNode;
  /** `Input.size`. */
  size?: 'sm' | 'md';
  testId?: string;
};

/** Nothing but digits and the signs of a number. */
const NUMERIC_TEXT = /^[\d.,-]+$/;

type Draft = { text: string; value: number | null };

/**
 * A number field that takes and gives a SCALED INTEGER (2.4) — the money, quantity, rate and
 * percent fields are this one with their scale fixed.
 *
 * ⚠ Not `<input type="number">` ("Yerel öğe korunur" asks for the reason): its value is a float
 * (`valueAsNumber` of "0,1" + "0,2" is not "0,3" in cents), Chromium refuses the Turkish decimal
 * comma under an English system locale, and the mouse wheel changes an amount under a scrolling
 * pointer. Here the text is read digit by digit (`helpers/scaled-number.helper.ts`) and nothing
 * goes through a float.
 *
 * At rest the number is grouped ("1.234,50", unless `isGrouped` is false); while focused it is plain ("1234,50") and selected,
 * so typing replaces it. A letter is refused and the text stays as it was. Digits and signs always
 * stay as typed: what they make is no number the field takes (a minus under `min`, a decimal too many,
 * past `max`) gives `null`, and the field left so is marked wrong (`data-ui-unreadable`).
 */
const ScaledInput = /*#__PURE__*/ forwardRef<HTMLInputElement, ScaledInputProps>(
  (
    {
      value,
      onChange,
      scaleDigits,
      maxFractionDigits = scaleDigits,
      minFractionDigits = 0,
      isGrouped = true,
      min = 0,
      max = Number.MAX_SAFE_INTEGER,
      isCommaGrouping = false,
      className,
      onFocus,
      onBlur,
      onKeyDownCapture,
      'aria-invalid': ariaInvalid,
      ...rest
    },
    ref,
  ) => {
    const [draft, setDraft] = useState<Draft | null>(null);
    const [isFocused, setIsFocused] = useState(false);
    const inputRef = useRef<HTMLInputElement | null>(null);
    /* What was selected as the key went down: a refused key leaves it as it was. */
    const selection = useRef<[number | null, number | null]>([null, null]);
    const setRefs = useCallback(
      (node: HTMLInputElement | null) => {
        inputRef.current = node;
        assignRef(ref, node);
      },
      [ref],
    );

    /*
     * Selected AFTER focusing re-renders the plain text: selecting in the focus handler is undone
     * when React writes the ungrouped value a moment later.
     */
    useEffect(() => {
      if (isFocused) inputRef.current?.select();
    }, [isFocused]);

    const format = (next: number | null, isGrouped: boolean): string =>
      next === null || !Number.isSafeInteger(next)
        ? ''
        : formatScaledValue(next, { scaleDigits, minFractionDigits, isGrouped });

    /*
     * The draft is shown only while it still means the value it produced: a value set from
     * outside (a form reset, a computed total) replaces it without an effect.
     */
    const isDraftCurrent = draft !== null && draft.value === value;
    const text = isDraftCurrent ? draft.text : format(value, isGrouped && !isFocused);
    /* A number still being typed that is not one, left behind: say so, keep the text. */
    const isHeld = isDraftCurrent && draft.value === null && draft.text !== '';
    const isUnreadable = !isFocused && isHeld;

    const read = (input: string): ScaledReading =>
      readScaledText(input, { scaleDigits, maxFractionDigits, min, max, isCommaGrouping });

    /**
     * Leaving or pressing Enter: a value written back, its draft dropped. One under `min` is never
     * changed for the person: raised in silence, a model year "20" was kept as 1900.
     */
    const commit = () => {
      if (!isDraftCurrent) return;
      if (draft.value !== null && draft.value < min) {
        setDraft({ text: draft.text, value: null });
        onChange(null);
        return;
      }
      if (draft.value !== null || draft.text === '') setDraft(null);
    };

    return (
      <Input
        ref={setRefs}
        {...rest}
        className={cx(styles.scaled, className)}
        value={text}
        inputMode={maxFractionDigits > 0 ? 'decimal' : 'numeric'}
        autoComplete="off"
        aria-invalid={isUnreadable || ariaInvalid}
        data-ui-unreadable={isHeld ? '' : undefined}
        onChange={event => {
          const typed = cleanScaledText(event.target.value);
          const next = read(event.target.value);
          /*
           * Digits and signs are never left out: "-5" with the sign dropped was kept as 5, "1,5" in
           * whole numbers as 15, "150" percent as 15. The text stays, means no value and is marked.
           */
          if (next === REFUSED && NUMERIC_TEXT.test(typed)) {
            setDraft({ text: typed, value: null });
            if (value !== null) onChange(null);
            return;
          }
          if (next === REFUSED) {
            /*
             * React puts the old text back with the caret at its end: "-2" typed over a selected
             * "1" would become "12".
             */
            const input = event.target;
            queueMicrotask(() => input.setSelectionRange(...selection.current));
            return;
          }
          setDraft({ text: typed, value: next });
          if (next !== value) onChange(next);
        }}
        onFocus={(event: FocusEvent<HTMLInputElement>) => {
          setIsFocused(true);
          onFocus?.(event);
        }}
        onBlur={(event: FocusEvent<HTMLInputElement>) => {
          setIsFocused(false);
          commit();
          onBlur?.(event);
        }}
        onKeyDownCapture={(event: KeyboardEvent<HTMLInputElement>) => {
          selection.current = [
            event.currentTarget.selectionStart,
            event.currentTarget.selectionEnd,
          ];
          commitOnEnter(event, commit);
          onKeyDownCapture?.(event);
        }}
      />
    );
  },
);

export default /*#__PURE__*/ memo(
  /*#__PURE__*/ named(ScaledInput, 'ScaledInput'),
) as typeof ScaledInput;
