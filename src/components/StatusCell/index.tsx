import { memo, type ReactNode } from 'react';

import { cx } from '../../helpers/class-name.helper';
import { named } from '../../helpers/component.helper';
import Tooltip from '../Tooltip';

import styles from './index.module.scss';

/** `danger` a fault (limit exceeded) · `info` cobalt · `warning` amber (4.0: was `ink`). */
export type StatusFlagTone = 'danger' | 'info' | 'warning';

/** A secondary state of a row: an icon with its words in a tooltip and for a screen reader. */
export type StatusFlag = {
  id: string;
  icon: ReactNode;
  /** "Limit aşımı" — the tooltip and the text a screen reader reads. */
  label: string;
  tone?: StatusFlagTone;
};

type Props = {
  /** The one primary state, usually a `Badge` ("Onay bekliyor"). */
  status: ReactNode;
  /** Secondary states, as icons after it. */
  flags?: readonly StatusFlag[];
  className?: string;
  testId?: string;
};

/**
 * StatusCell (3.8) — the status rule of a table: ONE primary state per cell (a badge), any second
 * state ("Limit aşımı") an icon with its words in a tooltip. Two stacked badges doubled the row's
 * height and read as two equal states. One line, never wraps.
 * @example <StatusCell status={<Badge tone="info">Onay bekliyor</Badge>} flags={[{ id: 'limit', icon: <ExclamationTriangle />, label: 'Limit aşımı', tone: 'danger' }]} />
 */
const StatusCell = ({ status, flags = [], className, testId }: Props) => (
  <span className={cx(styles.cell, className)} data-testid={testId}>
    {status}
    {flags.map(flag => (
      <Tooltip key={flag.id} content={flag.label}>
        <span
          role="img"
          aria-label={flag.label}
          className={cx(styles.flag, styles[`flag--${flag.tone ?? 'warning'}`])}
        >
          {flag.icon}
        </span>
      </Tooltip>
    ))}
  </span>
);

export default /*#__PURE__*/ memo(
  /*#__PURE__*/ named(StatusCell, 'StatusCell'),
) as typeof StatusCell;
