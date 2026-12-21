/**
 * Minutes of a day and the wall-clock text around them. The days to draw come from the caller;
 * the one day arithmetic here is the timeline's axis (`toAxis`, `fromAxis`), which carries an
 * event that reaches past the drawn days.
 */

export const MINUTES_PER_DAY = 1440;

const DAY_MS = 86_400_000;

/** "09:30" → 570. */
export const toMinutes = (time: string): number => {
  const [hours, minutes] = time.split(':') as [string, string?];

  return Number(hours) * 60 + Number(minutes ?? 0);
};

/** 570 → "09:30". */
export const toTime = (minutes: number): string =>
  `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`;

/** "2026-11-12T09:30" → "2026-11-12". */
export const dateOf = (wall: string): string => wall.slice(0, 10);

/** "2026-11-12T09:30" → 570. */
export const minutesOf = (wall: string): number => toMinutes(wall.slice(11, 16));

/** ("2026-11-12", 570) → "2026-11-12T09:30". */
export const toWall = (date: string, minutes: number): string => `${date}T${toTime(minutes)}`;

/** The time range an event or a segment covers, as it is read: "09:30–11:00". */
export const timeRange = (start: number, end: number): string => `${toTime(start)}–${toTime(end)}`;

/** A calendar day as a count of days: a date alone is read in UTC, so no time zone enters. */
const dayNumber = (date: string): number => Date.parse(date) / DAY_MS;

/** Minutes from the midnight that starts `firstDate`; negative before it. */
export const toAxis = (wall: string, firstDate: string): number =>
  (dayNumber(dateOf(wall)) - dayNumber(firstDate)) * MINUTES_PER_DAY + minutesOf(wall);

/** The wall clock `minutes` after the midnight that starts `firstDate`. */
export const fromAxis = (minutes: number, firstDate: string): string => {
  const days = Math.floor(minutes / MINUTES_PER_DAY);
  const date = new Date((dayNumber(firstDate) + days) * DAY_MS).toISOString().slice(0, 10);

  return toWall(date, minutes - days * MINUTES_PER_DAY);
};

export const clamp = (value: number, low: number, high: number): number =>
  Math.min(Math.max(value, low), high);
