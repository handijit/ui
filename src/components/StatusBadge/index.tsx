import { type FC, memo, type ReactNode } from 'react';

import { cx } from '../../helpers/class-name.helper';

import styles from './index.module.scss';

/**
 * The five status roles (3.25, TASARIM §7): `info` in progress, open, sent; `warning` waiting,
 * needs a look but is not a problem; `success` done, paid, ready; `danger` a problem, overdue;
 * `neutral` passive, closed, draft. A product defines each state's role in one place (its record
 * definition); a screen never picks a tone by itself.
 */
export type StatusTone = 'info' | 'warning' | 'success' | 'danger' | 'neutral';

type Props = {
  /** The state's name ("Onay bekliyor"): the colour never carries the meaning alone. */
  children: ReactNode;
  tone: StatusTone;
  className?: string;
  testId?: string;
};

/**
 * The state of a record (3.25): its name on the tint of its role, with a dot of the role's colour.
 * Used in a list's status column, a record header and a home page list. `Badge` stays for a label
 * that is not a state (a count, "Yeni").
 * @example <StatusBadge tone="warning">Parça bekliyor</StatusBadge>
 */
const StatusBadge: FC<Props> = ({ children, tone, className, testId }) => (
  <span
    className={cx(styles.status, styles[`status--${tone}`], className)}
    data-tone={tone}
    data-testid={testId}
  >
    <span className={styles.status__dot} aria-hidden />
    {children}
  </span>
);

export default /*#__PURE__*/ memo(StatusBadge) as typeof StatusBadge;
