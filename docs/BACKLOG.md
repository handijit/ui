# Backlog

Open low-severity findings. None of them blocks a release (wrong behaviour, data loss, security,
the data contract, an accessibility gate or a breaking change would). Each says what closes it; a
closed finding is deleted.

## Number fields

- **The typed-number grammar lives twice.** `helpers/scaled-number.helper.ts` follows the data
  contract's grammar; an application that reads imported numbers keeps its own copy. Pinned by the
  vectors in `__tests__/helpers/scaled-number.helper.test.ts`. Closes when the grammar moves to a
  package under both (for example `@handijitcom/utils`) and both call it.
- **`ScaledInput`: the caret goes to the end** when a keystroke is refused or a pasted text is
  cleaned (the controlled value is written back). Closes with a caret restore in a layout effect.
- **An infinite `min` or `max` throws.** With `min={-Infinity}` or `max={Infinity}`,
  `BigInt(Math.trunc(±Infinity))` in `helpers/scaled-number.helper.ts` throws a `RangeError`.
  Closes by guarding with `Number.isFinite` (an infinite bound is no bound) or clamping it to
  `Number.MAX_SAFE_INTEGER`, with a test for both signs.
- **A boundary without a test:** `Math.min(minFractionDigits, scaleDigits)` in
  `formatScaledValue`. Closes with a test.

## Calendar

- **No edge auto-scroll while dragging.** An event dragged towards the bottom of a scrolled time
  grid stops at the visible edge; the keyboard move (⌘ ↓) reaches every hour. The timeline the same:
  the wheel scrolls it under a drag, the keyboard reaches every row and day.
- **The timeline's pointer and arrows read left to right.** Under `dir="rtl"` its bars run from the
  right, and a drag goes the other way (the month's drag has the same limit).
- **No "now" line and no all-day row.** A due-date calendar (day, week and month views of items
  that carry only a date) cannot use the time grid: a zero-length item at `T00:00` is never drawn
  in the day or the week (it is before the default `startTime` of 08:00, and there is no all-day
  row). The pattern builds them on the month view: **week** = the month view with the week's seven
  `days` (one row of cells, `maxEventsPerDay` raised); **day** = the month view with that week, the
  day as `selectedDate`, and the day's list with its total beside the calendar, which holds every
  item of that day. Closes with an all-day row on top of the time grid (events whose `start` and
  `end` are `T00:00` of a day), drawn and reached with the keyboard like the month's cells.
- **A multi-day event is drawn but never moved in the time grid and the month**; the timeline moves
  it. Closes when a program needs it there.
- **`Calendar` always asks for `Calendar.cancelled`.** An application with no cancelled event still
  gets the "missing text" warning. Closes by resolving the label only when an event is cancelled
  (or lazily in `EventBlock`).
- **Keyboard ways the application must give.** In the month view without `onDaySelect` the "+N" is
  plain text: the day's hidden events are reached neither with the keyboard nor the pointer. A
  click on an empty slot (`onSlotSelect`) and a drop from outside (`onExternalDrop`) are pointer
  only inside the calendar; the keyboard way (a "new" button, an "assign" menu on a pool row) is
  the application's. Neither the README nor the JSDoc says so plainly. Closes by saying it in both
  (and by making "+N" a button that focuses the first hidden event when `onDaySelect` is absent).
- **Boundaries without a test:** `isMovable` without `end <= rangeEnd` (an event running past the
  drawn hours made movable would shrink to its clipped length);
  `end <= rangeStart || start >= rangeEnd`; `startMin >= clusterEnd` at the close of a cluster;
  `minutesOf(end) > 0` in `covers()` (a multi-day event ending at midnight in the month view).
  Closes with a test for each.

## Visual references

- **Components without a reference.** The playground draws `DealerPrice`, `InstallmentTable`,
  `FavoriteToggle`, `VehicleTypeTile`, the cart state of `AddToCart` and `PageContainer`, but the
  Playwright references (`npm run test:visual`, outside `verify`) do not hold them. Closes by
  drawing them on the reference platform.
