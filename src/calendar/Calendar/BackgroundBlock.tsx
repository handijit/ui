'use client';

import type { CSSProperties } from 'react';

import { cx } from '../../helpers/class-name.helper';
import type { CalendarEvent } from '../core/types';

import styles from './index.module.scss';

type Props = {
  event: CalendarEvent;
  /** Its time, read before the title. */
  when: string;
  style: CSSProperties;
};

/** Preparation, waiting, maintenance: hatched under the events, read, and out of every click. */
const BackgroundBlock = ({ event, when, style }: Props) => (
  <div className={cx(styles.background, styles[`event--${event.tone ?? 'neutral'}`])} style={style}>
    <span className={styles.srOnly}>{`${when} `}</span>
    <span className={styles.background__title}>{event.title}</span>
  </div>
);

export default BackgroundBlock;
