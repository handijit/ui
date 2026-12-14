import { type FC, memo } from 'react';

import { cx } from '../../helpers/class-name.helper';
import { formatMoney } from '../../helpers/format.helper';

import styles from './index.module.scss';

type Props = {
  /** The amount in kuruş (an integer: 123456 is 1.234,56); empty reads "–". */
  kurus: number | bigint | null | undefined;
  /** Default "TL". */
  currency?: string;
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
const MoneyText: FC<Props> = ({ kurus, currency, className, testId }) => (
  <span className={cx(styles.money, className)} data-qa-kind="money" data-testid={testId}>
    {formatMoney(kurus, currency)}
  </span>
);

export default /*#__PURE__*/ memo(MoneyText) as typeof MoneyText;
