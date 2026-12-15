'use client';

import { type FC, memo, type MouseEvent, type ReactNode } from 'react';

import { cx } from '../../helpers/class-name.helper';

import styles from './index.module.scss';

type Props = {
  /** The other record in human words ("Ahmet Kara", "34 ABC 123", "IE000038"). */
  children: ReactNode;
  /** Opens that record's page. */
  onOpen: () => void;
  /** An accessible name when the text alone is not enough ("Müşteriyi aç: Ahmet Kara"). */
  label?: string;
  className?: string;
  testId?: string;
};

/**
 * A reference to another record (4.5, the owner's R5, 15 Dec 2026): a customer, a plate, a
 * document number or a staff name shown on a screen opens that record's page. It looks like a
 * link and is a button (a desktop program routes by state, not by address). Inside a table row
 * that opens on click it opens its own record only.
 */
const RecordLink: FC<Props> = ({ children, onOpen, label, className, testId }) => (
  <button
    type="button"
    className={cx(styles.link, className)}
    aria-label={label}
    data-ui-record-link=""
    data-testid={testId}
    onClick={(event: MouseEvent<HTMLButtonElement>) => {
      event.stopPropagation();
      onOpen();
    }}
    onKeyDown={event => event.stopPropagation()}
  >
    {children}
  </button>
);

export default /*#__PURE__*/ memo(RecordLink) as typeof RecordLink;
