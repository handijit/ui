import { type FC, memo, type ReactNode } from 'react';

import { cx } from '../../helpers/class-name.helper';
import { EMPTY_VALUE } from '../../helpers/format.helper';
import RecordLink from '../RecordLink';

import styles from './index.module.scss';

type Props = {
  /** What the value is ("Kayıt tarihi"). */
  label: ReactNode;
  /** The value as plain text; empty (`null`, `undefined`, `''`) reads "–". */
  value: ReactNode;
  /**
   * 4.5 (R5): the value names another record (a customer, a plate, a document, a staff member)
   * and opens its page: drawn as a `RecordLink`. Plain text only on the record's own page.
   */
  onOpen?: () => void;
  className?: string;
  testId?: string;
};

/**
 * Information a person reads but does not type (3.25, TASARIM §5): a label and its value as plain
 * text, never in a box or a disabled field, and with no "filled by the program" note. It sits in a
 * `FormGridItem` beside the fields and is not counted as one.
 */
const ReadOnlyValue: FC<Props> = ({ label, value, onOpen, className, testId }) => {
  const isEmpty = value === null || value === undefined || value === '';
  return (
    <div className={cx(styles.readOnly, className)} data-ui-read-only="" data-testid={testId}>
      <span className={styles.readOnly__label} data-ui-read-only-label="">
        {label}
      </span>
      <span className={styles.readOnly__value}>
        {isEmpty ? (
          EMPTY_VALUE
        ) : onOpen === undefined ? (
          value
        ) : (
          <RecordLink onOpen={onOpen}>{value}</RecordLink>
        )}
      </span>
    </div>
  );
};

export default /*#__PURE__*/ memo(ReadOnlyValue) as typeof ReadOnlyValue;
