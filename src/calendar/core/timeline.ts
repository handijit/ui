import { assignLanes, type PlacedEvent } from './layout';
import { clamp, fromAxis, MINUTES_PER_DAY, toAxis } from './time';
import type { CalendarDay, CalendarEvent, CalendarResource } from './types';

/** The heights of the timeline's lines (rem): they are positioned, so the script knows them. */
const LANE_HEIGHT = 2;
const LANE_GAP = 0.25;
const GROUP_HEIGHT = 1.75;

/** The shortest drawn bar: half a day. Two hours of a narrow day would be a line, not a bar. */
const SHORTEST = MINUTES_PER_DAY / 2;

/** One line of the timeline: a group's heading, or the row of a resource. */
export type TimelineLine = { key: string; top: number; height: number } & (
  { group: string; row?: undefined } | { group?: undefined; row: number }
);

export type TimelineLines = { lines: readonly TimelineLine[]; height: number };

/** The rows in drawn order: each group together, the groups in the order they first appear. */
export const orderRows = (
  resources: readonly CalendarResource[] | undefined = [],
): CalendarResource[] => {
  const groups = new Map<string | undefined, CalendarResource[]>();
  for (const resource of resources) {
    const members = groups.get(resource.group);
    if (members) members.push(resource);
    else groups.set(resource.group, [resource]);
  }

  return [...groups.values()].flat();
};

/** The part of a stretch that is drawn: inside the days and never under the shortest bar. */
export const drawnStretch = (
  { startMin, endMin }: { startMin: number; endMin: number },
  rangeEnd: number,
): [start: number, end: number] => {
  const start = clamp(startMin, 0, rangeEnd - SHORTEST);

  return [start, clamp(endMin, start + SHORTEST, rangeEnd)];
};

/**
 * Places the events in the rows, one bar each however many days it covers. An event without a
 * drawn resource is not drawn, as in the time grid.
 */
export const placeTimelineEvents = (
  events: readonly CalendarEvent[],
  rows: readonly CalendarResource[],
  days: readonly CalendarDay[],
  isEditable: boolean,
): PlacedEvent[][] => {
  const placed = rows.map((): PlacedEvent[] => []);
  if (days.length === 0) return placed;

  const rowOf = new Map(rows.map((resource, index) => [resource.id, index]));
  const rangeEnd = days.length * MINUTES_PER_DAY;

  for (const event of events) {
    const row = event.resourceId === undefined ? undefined : rowOf.get(event.resourceId);
    if (row === undefined) continue;

    const startMin = toAxis(event.start, days[0].date);
    const endMin = toAxis(event.end, days[0].date);
    if (startMin >= rangeEnd || Math.max(endMin, startMin + 1) <= 0) continue;

    placed[row].push({
      key: `${event.id}@${row}`,
      event,
      column: row,
      startMin,
      endMin,
      lane: 0,
      lanes: 1,
      isMovable: isEditable && !event.isLocked,
    });
  }

  for (const items of placed) assignLanes(items, item => drawnStretch(item, rangeEnd));

  return placed;
};

/** The lines from top to bottom; a row is as tall as its overlapping events need. */
export const buildLines = (
  rows: readonly CalendarResource[],
  placed: readonly (readonly PlacedEvent[])[],
): TimelineLines => {
  const lines: TimelineLine[] = [];
  let top = 0;

  rows.forEach((resource, row) => {
    const { group } = resource;
    if (group !== undefined && group !== rows[row - 1]?.group) {
      lines.push({ key: `group:${group}`, top, height: GROUP_HEIGHT, group });
      top += GROUP_HEIGHT;
    }

    const lanes = placed[row].reduce((most, item) => Math.max(most, item.lane + 1), 1);
    const height = lanes * (LANE_HEIGHT + LANE_GAP) + LANE_GAP;
    lines.push({ key: `row:${resource.id}`, top, height, row });
    top += height;
  });

  return { lines, height: top };
};

/** The row at a share (0–1) of the lines' height; over a heading, the row above it. */
export const rowAtShare = ({ lines, height }: TimelineLines, share: number): number =>
  lines.reduce(
    (found, line) => (line.row !== undefined && line.top <= share * height ? line.row : found),
    0,
  );

/** A stretch as it is read: "Salı 10 Kasım 14:00 – Cuma 13 Kasım 11:00". */
export const stretchText = (
  { startMin, endMin }: { startMin: number; endMin: number },
  days: readonly CalendarDay[],
  /** Writes a day outside the drawn ones, which has no label. */
  formatDay: (date: string) => string,
): string => {
  const read = (minutes: number): [day: string, time: string] => {
    const wall = fromAxis(minutes, days[0].date);
    const label = days[Math.floor(minutes / MINUTES_PER_DAY)]?.label;

    return [label ?? formatDay(wall.slice(0, 10)), wall.slice(11)];
  };
  const [startDay, startTime] = read(startMin);
  const [endDay, endTime] = read(endMin);

  return startDay === endDay
    ? `${startDay} ${startTime}–${endTime}`
    : `${startDay} ${startTime} – ${endDay} ${endTime}`;
};

/** The days a dragged bar lands on, short enough for the bar: "Sal 10 – Cum 13". */
export const daysText = (
  { startMin, endMin }: { startMin: number; endMin: number },
  days: readonly CalendarDay[],
  formatDay: (date: string) => string,
): string => {
  const read = (minutes: number): string => {
    const day = days[Math.floor(minutes / MINUTES_PER_DAY)];

    return day?.shortLabel ?? day?.label ?? formatDay(fromAxis(minutes, days[0].date).slice(0, 10));
  };
  const first = read(startMin);
  /* The end is exclusive: a stretch to midnight does not reach the next day. */
  const last = read(Math.max(startMin, endMin - 1));

  return first === last ? first : `${first} – ${last}`;
};
