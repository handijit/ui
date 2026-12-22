'use client';

import {
  type CSSProperties,
  type KeyboardEvent,
  memo,
  type MouseEvent,
  type PointerEvent,
  type ReactNode,
} from 'react';

import { cx } from '../../helpers/class-name.helper';
import type { PlacedEvent } from '../core/layout';
import type { CalendarView } from '../core/moves';
import { minutesOf, timeRange, toTime } from '../core/time';
import { drawnStretch } from '../core/timeline';
import type { CalendarEvent } from '../core/types';

import styles from './index.module.scss';

export type EventHandlers = {
  onPointerDown: (item: PlacedEvent, event: PointerEvent, isResize: boolean) => void;
  onClick: (item: PlacedEvent, event: MouseEvent) => void;
  onKeyDown: (item: PlacedEvent, event: KeyboardEvent) => void;
  onFocus: (item: PlacedEvent) => void;
};

type Props = {
  item: PlacedEvent;
  view: CalendarView;
  /** The one event of the calendar in the tab order (roving `tabindex`). */
  isActive: boolean;
  /** Being dragged: the source keeps its place, marked, while the preview travels. */
  isDragSource: boolean;
  /** Can be resized with the pointer (not in the month, movable, a change handler given). */
  isResizable: boolean;
  /** The drawn hours (time grid) or days (timeline), for the position in the column or row. */
  rangeStart: number;
  rangeLength: number;
  /** Timeline: the days and times it covers, read after its title and shown on hover. */
  when?: string;
  /** The day (and resource) of the column, or the resource of the row, read after the event. */
  columnLabel: string;
  cancelledLabel: string;
  renderEvent?: (event: CalendarEvent) => ReactNode;
  handlers: EventHandlers;
};

/** Shares of the column (time grid) or of the row (timeline); the month cell lists its events. */
const placement = (
  view: CalendarView,
  item: PlacedEvent,
  rangeStart: number,
  rangeLength: number,
): CSSProperties | undefined => {
  if (view === 'month') return undefined;

  if (view === 'timeline') {
    const [start, end] = drawnStretch(item, rangeLength);
    return {
      '--ui-calendar-start': `${(start / rangeLength) * 100}%`,
      '--ui-calendar-length': `${((end - start) / rangeLength) * 100}%`,
      '--ui-calendar-lane': item.lane,
    } as CSSProperties;
  }

  return {
    '--ui-calendar-top': `${((item.startMin - rangeStart) / rangeLength) * 100}%`,
    '--ui-calendar-height': `${((item.endMin - item.startMin) / rangeLength) * 100}%`,
    '--ui-calendar-lane': item.lane,
    '--ui-calendar-lanes': item.lanes,
  } as CSSProperties;
};

/**
 * One event: a button (Enter opens it), its time and its body, the day of its column read after
 * it. A struck-through title is not the only sign of a cancelled event: the "cancelled" text is
 * read first.
 */
const EventBlock = ({
  item,
  view,
  isActive,
  isDragSource,
  isResizable,
  rangeStart,
  rangeLength,
  when,
  columnLabel,
  cancelledLabel,
  renderEvent,
  handlers,
}: Props) => {
  const { event } = item;
  const time =
    view === 'time'
      ? timeRange(minutesOf(event.start), minutesOf(event.end))
      : toTime(minutesOf(event.start));

  const body = (
    <span
      className={styles.event__body}
      title={when === undefined ? undefined : `${event.title}, ${when}`}
    >
      {renderEvent ? renderEvent(event) : event.title}
    </span>
  );

  return (
    <button
      type="button"
      className={cx(
        styles.event,
        styles[`event--${view}`],
        styles[`event--${event.tone ?? 'primary'}`],
        event.isCancelled && styles['event--cancelled'],
        item.isMovable && styles['event--movable'],
        isDragSource && styles['event--dragging'],
        /* Goes on outside the drawn days: that end is open. */
        view === 'timeline' && item.startMin < rangeStart && styles['event--from-before'],
        view === 'timeline' && item.endMin > rangeLength && styles['event--to-after'],
      )}
      style={placement(view, item, rangeStart, rangeLength)}
      tabIndex={isActive ? 0 : -1}
      data-key={item.key}
      onPointerDown={pointerEvent => handlers.onPointerDown(item, pointerEvent, false)}
      onClick={mouseEvent => handlers.onClick(item, mouseEvent)}
      onKeyDown={keyEvent => handlers.onKeyDown(item, keyEvent)}
      onFocus={() => handlers.onFocus(item)}
    >
      {event.isCancelled && <span className={styles.srOnly}>{`${cancelledLabel}: `}</span>}
      {/* Without the time the body stands alone, its lines its own. */}
      {event.isTimeInBody && when === undefined ? (
        body
      ) : (
        <span className={styles.event__text}>
          {when === undefined && !(view === 'month' && event.isAllDay) && (
            <span className={styles.event__time}>{time}</span>
          )}{' '}
          {body}
        </span>
      )}
      {when !== undefined && <span className={styles.srOnly}>{`, ${when}`}</span>}
      <span className={styles.srOnly}>{`, ${columnLabel}`}</span>
      {isResizable && (
        <span
          className={styles.event__handle}
          aria-hidden
          onPointerDown={pointerEvent => {
            pointerEvent.stopPropagation();
            handlers.onPointerDown(item, pointerEvent, true);
          }}
        />
      )}
    </button>
  );
};

export default /*#__PURE__*/ memo(EventBlock);
