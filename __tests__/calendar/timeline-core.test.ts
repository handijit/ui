import { gridKey, keyboardTarget, type MoveBounds, targetOf } from '@/calendar/core/moves';
import { fromAxis, toAxis } from '@/calendar/core/time';
import {
  buildLines,
  daysText,
  drawnStretch,
  orderRows,
  placeTimelineEvents,
  rowAtShare,
  stretchText,
} from '@/calendar/core/timeline';
import type { CalendarDay, CalendarEvent } from '@/calendar/core/types';

const DAY = 1440;
const DAYS: CalendarDay[] = [
  { date: '2026-11-29', label: 'Pazar 29 Kasım', shortLabel: 'Paz 29' },
  { date: '2026-11-30', label: 'Pazartesi 30 Kasım' },
  { date: '2026-12-01', label: 'Salı 1 Aralık', shortLabel: 'Sal 1' },
  { date: '2026-12-02', label: 'Çarşamba 2 Aralık', shortLabel: 'Çar 2' },
];
const END = DAYS.length * DAY;
const ROWS = [
  { id: 'a', label: 'A' },
  { id: 'b', label: 'B' },
];
const event = (id: string, start: string, end: string, extra: Partial<CalendarEvent> = {}) => ({
  id,
  title: id,
  start,
  end,
  resourceId: 'a',
  ...extra,
});
const place = (events: CalendarEvent[]) => placeTimelineEvents(events, ROWS, DAYS, true);

describe('the axis', () => {
  it('counts minutes from the first day, over months, summer time and before it', () => {
    expect(toAxis('2026-11-29T00:00', '2026-11-29')).toBe(0);
    expect(toAxis('2026-12-01T09:30', '2026-11-29')).toBe(2 * DAY + 570);
    expect(toAxis('2026-11-27T12:00', '2026-11-29')).toBe(-2 * DAY + 720);
    /* Europe's last Sunday of March: the wall clock still has 24 hours. */
    expect(toAxis('2026-03-30T00:00', '2026-03-29')).toBe(DAY);

    for (const wall of ['2026-12-01T09:30', '2026-11-27T12:00', '2027-01-01T00:00'])
      expect(fromAxis(toAxis(wall, '2026-11-29'), '2026-11-29')).toBe(wall);
    /* "24:00" is the next midnight. */
    expect(fromAxis(toAxis('2026-12-31T24:00', '2026-11-29'), '2026-11-29')).toBe(
      '2027-01-01T00:00',
    );
  });
});

describe('orderRows and buildLines', () => {
  it('gathers each group where it first appears, a heading over it', () => {
    const rows = orderRows([
      { id: '1', label: '1' },
      { id: '2', label: '2', group: 'Ekonomi' },
      { id: '3', label: '3', group: 'Orta' },
      { id: '4', label: '4', group: 'Ekonomi' },
    ]);
    expect(rows.map(row => row.id)).toEqual(['1', '2', '4', '3']);
    expect(orderRows(undefined)).toEqual([]);

    const { lines, height } = buildLines(
      rows,
      rows.map(() => []),
    );
    expect(lines.map(line => line.group ?? line.row)).toEqual([0, 'Ekonomi', 1, 2, 'Orta', 3]);
    expect(lines.map(line => line.top)).toEqual([0, 2.5, 4.25, 6.75, 9.25, 11]);
    expect(height).toBe(13.5);
  });

  it('a row is as tall as its overlapping events; a share finds the row, a heading the row above', () => {
    const placed = place([
      event('1', '2026-11-29T10:00', '2026-12-01T10:00'),
      event('2', '2026-11-30T10:00', '2026-12-02T10:00'),
    ]);
    const lines = buildLines(ROWS, placed);
    expect(lines.lines.map(line => line.height)).toEqual([4.75, 2.5]);
    expect(rowAtShare(lines, -1)).toBe(0);
    expect(rowAtShare(lines, 0.6)).toBe(0);
    expect(rowAtShare(lines, 0.7)).toBe(1);
    expect(rowAtShare(lines, 2)).toBe(1);

    const grouped = buildLines([ROWS[0], { ...ROWS[1], group: 'G' }], [[], []]);
    expect(rowAtShare(grouped, 3 / grouped.height)).toBe(0);
  });
});

describe('placeTimelineEvents', () => {
  it('one bar per event in its row; unknown resources and events outside the days are left out', () => {
    const placed = place([
      event('in', '2026-11-27T10:00', '2026-11-30T10:00'),
      event('to-midnight', '2026-11-27T10:00', '2026-11-29T00:00'),
      event('after', '2026-12-03T00:00', '2026-12-04T00:00'),
      event('zero', '2026-11-29T00:00', '2026-11-29T00:00', { resourceId: 'b' }),
      event('none', '2026-11-30T10:00', '2026-12-01T10:00', { resourceId: undefined }),
      event('unknown', '2026-11-30T10:00', '2026-12-01T10:00', { resourceId: 'x' }),
    ]);
    expect(placed.map(items => items.map(item => item.key))).toEqual([['in@0'], ['zero@1']]);
    expect(placed[0][0]).toMatchObject({ startMin: -2 * DAY + 600, endMin: DAY + 600 });
    expect(placeTimelineEvents([], ROWS, [], true)).toEqual([[], []]);
  });

  it('a handover on one day shares the lane; an overlap takes the next one', () => {
    const [items] = place([
      event('1', '2026-11-29T10:00', '2026-11-30T10:00'),
      event('2', '2026-11-30T10:00', '2026-12-01T10:00'),
      event('3', '2026-12-01T09:00', '2026-12-02T10:00'),
    ]);
    expect(items.map(item => item.lane)).toEqual([0, 0, 1]);
  });

  it('two short events of one day do not cover each other: a bar is at least half a day', () => {
    const [items] = place([
      event('1', '2026-12-02T09:00', '2026-12-02T10:00'),
      event('2', '2026-12-02T21:00', '2026-12-02T22:00'),
    ]);
    expect(items.map(item => drawnStretch(item, END))).toEqual([
      [3 * DAY + 540, 3 * DAY + 1260],
      [END - 720, END],
    ]);
    expect(items.map(item => item.lane)).toEqual([0, 1]);
  });

  it('a locked event and a calendar without a change handler are not moved', () => {
    const locked = event('1', '2026-11-29T10:00', '2026-11-30T10:00', { isLocked: true });
    expect(place([locked])[0][0].isMovable).toBe(false);
    expect(
      placeTimelineEvents([{ ...locked, isLocked: false }], ROWS, DAYS, false)[0][0].isMovable,
    ).toBe(false);
  });
});

describe('moving in the timeline', () => {
  const bounds: MoveBounds = {
    view: 'timeline',
    columnCount: 2,
    rangeStart: 0,
    rangeEnd: END,
    slotMinutes: DAY,
  };
  const [[item]] = place([event('1', '2026-11-30T10:00', '2026-12-01T09:00')]);
  const move = (days: number, row = 0, of = item) => targetOf(of, false, days * DAY, row, bounds);
  const stretch = (days: number, of = item) => targetOf(of, true, days * DAY, 1, bounds);

  it('moves by whole days and rows and stays in sight by some part', () => {
    expect(move(1, 1)).toEqual({
      column: 1,
      startMin: item.startMin + DAY,
      endMin: item.endMin + DAY,
    });
    expect(move(9, 9)).toMatchObject({ column: 1, startMin: 3 * DAY + 600 });
    expect(move(-9, -1)).toMatchObject({ column: 0, startMin: -DAY + 600, endMin: 540 });
  });

  it('stretches by whole days: ends after its start, inside the days, in its own row', () => {
    expect(stretch(1)).toEqual({
      column: 0,
      startMin: item.startMin,
      endMin: item.endMin + DAY,
    });
    expect(stretch(9)).toMatchObject({ endMin: 3 * DAY + 540 });
    /* 23 hours long: a day shorter would end before it starts. */
    expect(stretch(-1)).toMatchObject({ endMin: item.endMin });
    const long = place([event('l', '2026-11-29T10:00', '2026-12-09T10:00')])[0][0];
    expect(stretch(1, long)).toMatchObject({ endMin: long.endMin });
    expect(stretch(-20, long)).toMatchObject({ endMin: long.startMin + DAY });
  });

  it('a zero-length event at the edge stays where it is', () => {
    const zero = place([event('z', '2026-11-29T00:00', '2026-11-29T00:00')])[0][0];
    expect(move(-1, 0, zero)).toMatchObject({ startMin: 0 });
    expect(stretch(-1, zero)).toMatchObject({ endMin: 0 });
  });

  it('← → are its time, ↑ ↓ its rows', () => {
    const press = (key: 'ArrowRight' | 'ArrowDown', isResize = false) =>
      keyboardTarget(item, gridKey('timeline', key), isResize, bounds);
    expect(press('ArrowRight')).toEqual(move(1));
    expect(press('ArrowDown')).toEqual(move(0, 1));
    expect(press('ArrowRight', true)).toEqual(stretch(1));
    expect(press('ArrowDown', true)).toBeUndefined();
    expect(gridKey('time', 'ArrowDown')).toBe('ArrowDown');
  });
});

describe('the texts', () => {
  const formatDay = (date: string) => `[${date}]`;

  it('reads a stretch by the labels of its days, a day outside them by its date', () => {
    expect(stretchText({ startMin: 600, endMin: 2 * DAY + 60 }, DAYS, formatDay)).toBe(
      'Pazar 29 Kasım 10:00 – Salı 1 Aralık 01:00',
    );
    expect(stretchText({ startMin: 600, endMin: 660 }, DAYS, formatDay)).toBe(
      'Pazar 29 Kasım 10:00–11:00',
    );
    expect(stretchText({ startMin: -60, endMin: END }, DAYS, formatDay)).toBe(
      '[2026-11-28] 23:00 – [2026-12-03] 00:00',
    );
  });

  it('writes the days of a dragged bar short; a stretch to midnight ends on the day before', () => {
    expect(daysText({ startMin: 600, endMin: 3 * DAY }, DAYS, formatDay)).toBe('Paz 29 – Sal 1');
    expect(daysText({ startMin: DAY, endMin: DAY + 60 }, DAYS, formatDay)).toBe(
      'Pazartesi 30 Kasım',
    );
    expect(daysText({ startMin: DAY, endMin: DAY }, DAYS, formatDay)).toBe('Pazartesi 30 Kasım');
    expect(daysText({ startMin: -60, endMin: 60 }, DAYS, formatDay)).toBe('[2026-11-28] – Paz 29');
  });
});
