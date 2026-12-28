import { forwardRef, memo, type ReactNode } from 'react';

import { named } from '../../helpers/component.helper';
import ScaledInput, { type ScaledInputProps } from '../ScaledInput';

type Props = Omit<
  ScaledInputProps,
  'scaleDigits' | 'maxFractionDigits' | 'minFractionDigits' | 'isCommaGrouping' | 'suffix'
> & {
  /**
   * The minor-unit digits of the currency — the scale of the amount (TRY, USD, EUR 2; JPY 0;
   * `HAS-G` 3). The currency table belongs to the caller.
   */
  minorDigits: number;
  /** The currency code or sign after the amount ("TL", "USD"). */
  currency?: ReactNode;
  /**
   * 4.9: whole units only — no decimal can be typed and none is shown ("1.250"); the value stays in
   * minor units (`125000`). For a form whose amounts are kept whole.
   */
  isWhole?: boolean;
};

/**
 * Money field (2.4): takes and gives the amount in the currency's minor unit (`Kurus`) —
 * `123450` with `minorDigits={2}` reads "1.234,50". Every minor digit is shown at rest; with
 * `isWhole` none is, and none can be typed. In a currency of two minor digits "1,500" is read as
 * 1.500: no such amount has three decimals.
 */
const MoneyInput = /*#__PURE__*/ forwardRef<HTMLInputElement, Props>(
  ({ minorDigits, currency, isWhole = false, ...rest }, ref) => (
    <ScaledInput
      ref={ref}
      {...rest}
      scaleDigits={minorDigits}
      maxFractionDigits={isWhole ? 0 : minorDigits}
      minFractionDigits={isWhole ? 0 : minorDigits}
      isCommaGrouping={minorDigits === 2}
      suffix={currency}
    />
  ),
);

export default /*#__PURE__*/ memo(
  /*#__PURE__*/ named(MoneyInput, 'MoneyInput'),
) as typeof MoneyInput;
