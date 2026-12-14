import { type FC, memo, type ReactNode } from 'react';

import { cx } from '../../helpers/class-name.helper';
import { EMPTY_VALUE } from '../../helpers/format.helper';

import styles from './index.module.scss';

type Props = {
  /** What the value is ("Kayıt tarihi"). */
  label: ReactNode;
  /** The value as plain text; empty (`null`, `undefined`, `''`) reads "–". */
  value: ReactNode;
  className?: string;
  testId?: string;
};

/**
 * Information a person reads but does not type (3.25, TASARIM §5): a label and its value as plain
 * text, never in a box or a disabled field, and with no "filled by the program" note. It sits in a
 * `FormGridItem` beside the fields and is not counted as one.
 */
const ReadOnlyValue: FC<Props> = ({ label, value, className, testId }) => {
  const isEmpty = value === null || value === undefined || value === '';
  return (
    <div className={cx(styles.readOnly, className)} data-testid={testId}>
      <span className={styles.readOnly__label}>{label}</span>
      <span className={styles.readOnly__value}>{isEmpty ? EMPTY_VALUE : value}</span>
    </div>
  );
};

export default /*#__PURE__*/ memo(ReadOnlyValue) as typeof ReadOnlyValue;
