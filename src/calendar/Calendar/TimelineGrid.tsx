'use client';

import {
  type CSSProperties,
  type DragEvent,
  memo,
  type MouseEvent,
  type ReactNode,
  type RefObject,
  useRef,
} from 'react';

import { formatDate } from '@handijitcom/ui';

import { cx } from '../../helpers/class-name.helper';
import type { PlacedEvent } from '../core/layout';
import { clamp, fromAxis, MINUTES_PER_DAY } from '../core/time';
import { daysText, drawnStretch, stretchText, type TimelineLines } from '../core/timeline';
import type { CalendarDay, CalendarEvent, CalendarResource, CalendarSlot } from '../core/types';
import type { DragPreview } from '../core/useCalendarDrag';
import useLineWindow from '../core/useLineWindow';

import BackgroundBlock from './BackgroundBlock';
import DayHeader from './DayHeader';
import EventBlock, { type EventHandlers } from './EventBlock';
import styles from './index.module.scss';

type RowProps = {
  resource: CalendarResource;
  days: readonly CalendarDay[];
  items: readonly PlacedEvent[];
  backgrounds: readonly PlacedEvent[];
  top: number;
  height: number;
  /** The event in the tab order, when it is in this row. */
  activeKey: string | undefined;
  /** The event being dragged, when it is in this row. */
  sourceKey: string | undefined;
  /** Where the dragged event lands, when it lands in this row. */
  preview: DragPreview | undefined;
  isEditable: boolean;
  cancelledLabel: string;
  renderEvent?: (event: CalendarEvent) => ReactNode;
  renderResource?: (resource: CalendarResource) => ReactNode;
  handlers: EventHandlers;
  isClickSwallowed: () => boolean;
  onSlotSelect?: (slot: CalendarSlot) => void;
  onExternalDrop?: (drop: CalendarSlot & { data: string }) => void;
};

/** Where a stretch sits on the days, as shares of their width. */
const placement = (
  stretch: { startMin: number; endMin: number },
  rangeEnd: number,
): CSSProperties => {
  const [start, end] = drawnStretch(stretch, rangeEnd);

  return {
    '--ui-calendar-start': `${(start / rangeEnd) * 100}%`,
    '--ui-calendar-length': `${((end - start) / rangeEnd) * 100}%`,
  } as CSSProperties;
};

/** The row of one resource: its header, its background stretches and its bars. */
const TimelineRow = /*#__PURE__*/ memo(
  ({
    resource,
    days,
    items,
    backgrounds,
    top,
    height,
    activeKey,
    sourceKey,
    preview,
    isEditable,
    cancelledLabel,
    renderEvent,
    renderResource,
    handlers,
    isClickSwallowed,
    onSlotSelect,
    onExternalDrop,
  }: RowProps) => {
    const rangeEnd = days.length * MINUTES_PER_DAY;

    /** The whole day under the pointer. */
    const slotAt = (element: HTMLElement, clientX: number): CalendarSlot => {
      const box = element.getBoundingClientRect();
      const share = box.width > 0 ? (clientX - box.left) / box.width : 0;
      const start = clamp(Math.floor(share * days.length), 0, days.length - 1) * MINUTES_PER_DAY;

      return {
        start: fromAxis(start, days[0].date),
        end: fromAxis(start + MINUTES_PER_DAY, days[0].date),
        resourceId: resource.id,
      };
    };

    return (
      <div
        role="group"
        aria-label={resource.label}
        className={styles.line}
        style={{ top: `${top}rem`, height: `${height}rem` }}
      >
        <div
          className={cx(styles.line__head, resource.tone && styles[`resource--${resource.tone}`])}
          data-tone={resource.tone}
        >
          {renderResource ? (
            renderResource(resource)
          ) : (
            <>
              <span className={styles.line__label} title={resource.label}>
                {resource.label}
              </span>
              {resource.detail && (
                <span className={styles.resource__detail} title={resource.detail}>
                  {resource.detail}
                </span>
              )}
            </>
          )}
        </div>
        <div
          className={styles.line__track}
          onClick={
            onSlotSelect
              ? (event: MouseEvent<HTMLDivElement>) => {
                  if (event.target !== event.currentTarget || isClickSwallowed()) return;
                  onSlotSelect(slotAt(event.currentTarget, event.clientX));
                }
              : undefined
          }
          onDragOver={
            onExternalDrop
              ? (event: DragEvent<HTMLDivElement>) => {
                  event.preventDefault();
                  event.dataTransfer.dropEffect = 'move';
                }
              : undefined
          }
          onDrop={
            onExternalDrop
              ? (event: DragEvent<HTMLDivElement>) => {
                  event.preventDefault();
                  onExternalDrop({
                    ...slotAt(event.currentTarget, event.clientX),
                    data: event.dataTransfer.getData('text/plain'),
                  });
                }
              : undefined
          }
        >
          {backgrounds.map(item => (
            <BackgroundBlock
              key={item.key}
              event={item.event}
              when={stretchText(item, days, formatDate)}
              style={placement(item, rangeEnd)}
            />
          ))}
          {items.map(item => (
            <EventBlock
              key={item.key}
              item={item}
              view="timeline"
              isActive={item.key === activeKey}
              isDragSource={item.key === sourceKey}
              isResizable={isEditable && item.isMovable && item.endMin <= rangeEnd}
              rangeStart={0}
              rangeLength={rangeEnd}
              when={stretchText(item, days, formatDate)}
              columnLabel={resource.label}
              cancelledLabel={cancelledLabel}
              renderEvent={renderEvent}
              handlers={handlers}
            />
          ))}
          {preview && (
            <div
              className={cx(styles.preview, styles['preview--timeline'])}
              style={placement(preview.target, rangeEnd)}
              aria-hidden
            >
              {daysText(preview.target, days, formatDate)}
            </div>
          )}
        </div>
      </div>
    );
  },
);

type Props = {
  label: string;
  days: readonly CalendarDay[];
  rows: readonly CalendarResource[];
  placed: readonly (readonly PlacedEvent[])[];
  backgrounds: readonly (readonly PlacedEvent[])[];
  lines: TimelineLines;
  bodyRef: RefObject<HTMLDivElement | null>;
  /** The event in the tab order: its row is drawn wherever the box is scrolled. */
  active: PlacedEvent | undefined;
  preview: DragPreview | null;
} & Pick<
  RowProps,
  | 'isEditable'
  | 'cancelledLabel'
  | 'renderEvent'
  | 'renderResource'
  | 'handlers'
  | 'isClickSwallowed'
  | 'onSlotSelect'
  | 'onExternalDrop'
>;

/**
 * The timeline — resources as rows, days as columns, an event one bar from its start to its end
 * by the hour. One scroll box: the days stay on top and the resources on the inline start. Only
 * the lines near the visible ones are in the document.
 */
const TimelineGrid = ({
  label,
  days,
  rows,
  placed,
  backgrounds,
  lines: { lines, height },
  bodyRef,
  active,
  preview,
  ...shared
}: Props) => {
  const scrollerRef = useRef<HTMLDivElement>(null);
  const { range, measure } = useLineWindow(scrollerRef, bodyRef, height);
  const source = preview ? placed.flat().find(item => item.key === preview.key) : undefined;

  return (
    <div
      ref={scrollerRef}
      className={cx(styles.scroller, styles['scroller--timeline'])}
      onScroll={measure}
      {...(active ? {} : { tabIndex: 0, role: 'region', 'aria-label': label })}
    >
      <div
        className={styles.timeline}
        style={{ '--ui-calendar-columns': days.length } as CSSProperties}
      >
        <div className={styles.corner} />
        <div className={styles.headers}>
          {days.map(day => (
            <DayHeader key={day.date} day={day} span={1} />
          ))}
        </div>
        <div className={styles.lines} style={{ height: `${height}rem` }}>
          <div ref={bodyRef} className={styles.days} aria-hidden>
            {days.map(day => (
              <span
                key={day.date}
                className={cx(
                  styles.day,
                  day.isOff && styles['day--off'],
                  day.isToday && styles['day--today'],
                )}
              />
            ))}
          </div>
          {lines.map(line => {
            const isNear = line.top < range.to && line.top + line.height > range.from;
            if (line.row === undefined)
              return (
                isNear && (
                  <div
                    key={line.key}
                    className={styles.group}
                    style={{ top: `${line.top}rem`, height: `${line.height}rem` }}
                  >
                    <span className={styles.group__label}>{line.group}</span>
                  </div>
                )
              );
            if (!isNear && line.row !== active?.column) return null;

            const isTarget = preview?.target.column === line.row;
            return (
              <TimelineRow
                key={line.key}
                resource={rows[line.row]}
                days={days}
                items={placed[line.row]}
                backgrounds={backgrounds[line.row]}
                top={line.top}
                height={line.height}
                activeKey={active?.column === line.row ? active.key : undefined}
                sourceKey={source?.column === line.row ? source.key : undefined}
                preview={isTarget ? preview : undefined}
                {...shared}
              />
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default TimelineGrid;
