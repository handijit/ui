import { type FC, memo } from 'react';

import { cx } from '../../helpers/class-name.helper';
import { type FormatMoneyOptions, formatMoney } from '../../helpers/format.helper';

import styles from './index.module.scss';

type Props = {
  /** The amount in kuruş (an integer: 123456 is 1.234,56); empty reads "–". */
  kurus: number | bigint | null | undefined;
  /** Default "TL". */
  currency?: string;
  /**
   * 4.9: `false` rounds half away from zero to the whole unit, "1.235 TL" — a summary whose every
   * amount is whole, so its lines add up on screen. Default `true`, the two decimals of TASARIM §9.
   */
  fraction?: FormatMoneyOptions['fraction'];
  /** 4.9: `always` puts "+" before a positive amount (a change, a movement). Default `negative`. */
  sign?: FormatMoneyOptions['sign'];
  /** 4.31: what is still to be paid. Above zero it is drawn to be seen first in a row of amounts. */
  isOwed?: boolean;
  className?: string;
  testId?: string;
};

/**
 * An amount as text (3.26): `formatMoney`'s "1.234,56 TL" in tabular figures, marked
 * `data-qa-kind="money"` so the design standard's check (`@handijitcom/qa`) can tell an amount
 * from other numbers. Use it wherever an amount is shown outside a `Price` (a cell, a summary, a
 * home page line); `Price` stays for a storefront's price with its list price and discount.
 * @example <MoneyText kurus={123456} /> // 1.234,56 TL
 */
const MoneyText: FC<Props> = ({ kurus, currency, fraction, sign, isOwed, className, testId }) => (
  <span
    className={cx(styles.money, isOwed && Number(kurus) > 0 && styles['money--owed'], className)}
    data-qa-kind="money"
    data-testid={testId}
  >
    {formatMoney(kurus, currency, { fraction, sign })}
  </span>
);

export default /*#__PURE__*/ memo(MoneyText) as typeof MoneyText;
