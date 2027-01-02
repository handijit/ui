# Changelog

One section per version: **breaking**, **added**, **fixed**, and for a major version a migration
section that can be followed line by line. Headings are `## [x.y.z] — date`: the publish workflow
reads the section of the version being released and uses it as the GitHub Release note. Sections up
to 1.0.0 are in Turkish, as written at the time; the 5.x tables of `@ahmetilhn/hanui` live in the
README of the 1.0.0 tarball.

## [Unreleased]

## [4.36.3] — 2027-01-02

### Fixed

- `DateField`, `DateRange`, a date cell and `Input` of a date or time type with a `value`: `min` and `max` stand still
  from the first key until the field is left. A bound that moved with what was typed (the last day of a `DateRange` that
  follows the first) had the browser draw the parts anew between two digits: 15.10.2026 was read as 10.02.0006.

## [4.36.2] — 2027-01-01

### Fixed

- `Tour`: the spotlight of a target longer than its page lit the fixed bar under it too, and its card was placed by a
  middle nobody saw. The spotlight ends where the page's box or the window cuts the target, with no room past that edge.
  A target seen whole is drawn as before.

## [4.36.1] — 2026-12-31

### Fixed

- `DateField`, `DateRange`, a date cell and `Input` of a date or time type (`date`, `datetime-local`, `month`, `time`)
  with a `value`: a value that came from outside while the date was typed (a suggestion that arrives with the data) took
  the digits away, and the rest went to the wrong parts: 15.10 was saved as 05.01. From the first key until the date is
  whole or the field is left, the input keeps what is typed and the caller's value waits.
  **Left half typed**, `onChange` is called once with the empty value, before `onBlur`: the half date stays on screen and
  no suggestion is saved under it. A value set after that is taken as ever.
- `DataTable`: in the application's density a table some pixels wider than its box was drawn two ways in turns, now with
  room for the arrow, now without. A table up to 2px a side too wide takes them from its cells' padding, and does not
  scroll.
- `TableCells`: the field of a narrow column stood over the next column's words. Where the
  table has the room, the column is as wide as its field needs, at rest too, so nothing moves when it opens. Where it has
  none no column grows: the field of a text, a number or an amount stays in its column, a date's and a list's are drawn
  at the least they can be read at.
- `RecordHeader`: a long name was cut after two lines; it is read to its end.

## [4.36.0] — 2026-12-31

### Changed

- `DataTable` in data mode, wider than its box: at the start of the scroll the edge of the box, or the buttons that stay
  there, cuts no column. The columns in sight share the room left before the first one that does not fit. A phone, where
  one whole column is in sight, is left as it was.
  A column's own `min-width` (its `className`) is still the least it gets.
- The arrow on the heading row leads to the beginning of a column, and stands on no word: the last column in sight keeps
  room for it.

## [4.35.2] — 2026-12-31

### Fixed

- `toast`: `duration: Infinity`, and any time past what a timer counts (2^31-1 ms), closed the notice as it came. It
  stays until it is closed, as with `0`, and no later success takes its place.

## [4.35.1] — 2026-12-31

### Fixed

- `Combobox` with a free text (`freeText`): a suggestion under the pointer looked like the others, as if it could not be
  taken. It has the ground of a row in reach. Enter still keeps what was typed.
- `Textarea` with `isAutoSize` starts as high as its `rows`: it never went under 96px, so two rows looked like four.

## [4.35.0] — 2026-12-31

### Changed

- The notices (`ToastHub`, `ToastPortal`) have one place: the window's bottom corner at the end of the line, on the
  page and over a dialog. They went to the middle, to the other side or to the top when something was under them; now
  they only go up the same edge over what is pressed, at most to the middle of the window. `placement` and
  `inset.top` are deprecated and change nothing.
  A list whose buttons fill the window's end from top to bottom has no clear place: a notice with an action lies over
  one or two of its rows for 15 seconds, until it is closed or the list is scrolled.
- `Alert`: the text takes the whole width of the box, not 68 letters of it.

### Added

- `toast.*(…, { key })`: a notice takes the place of the one with the same key.

### Fixed

- `Tour`: the spotlight and the card stayed where the target had been when a row came over it later. They follow it.
- `Tour`: a target cut off by the box it scrolls in (behind the bar under a program's page) is brought into it. Only
  the window was looked at, and the spotlight fell on the bar.
- `Alert`: an amount and its currency ("1.225,00 TL") are not split over two lines.
- `Combobox`: the cross of a free text stood as far from the edge as if a caret were beside it.

## [4.34.4] — 2026-12-30

### Fixed

- `Disclosure` (framed) and `Accordion` leave the room of a card at their sides (`--hd-space-5`; on a phone
  `--hd-space-4`, as cards do): their rows started 4 px left of the text of the cards above and below.

## [4.34.3] — 2026-12-29

### Fixed

- `Combobox`: a press on the box that already had the focus (after a choice, or after a code read into it) dropped the
  selection of its value, so the text typed or read next was added to the old name and nothing was found. The value stays
  selected and the next text takes its place.

## [4.34.2] — 2026-12-29

### Fixed

- A notice lay over a list, a menu or a popover opened under it on a page, and took the presses meant for its rows until
  it went. What the person opens now lies over the notices, as it did in a dialog.

## [4.34.1] — 2026-12-29

### Changed

- A column with `isWrapped` in a table of one-line cells is at least 12rem wide, not 15rem: an invoice's lines and the
  movements of a till keep their last amount in a 1280px window.

## [4.34.0] — 2026-12-29

### Added

- A table in data mode keeps the columns of buttons that end its rows (`srLabel` and no `label`) at the end edge once it is
  wider than its box, as it keeps its first column since 4.31. Where the two would take more than half of the box the
  first column scrolls and the buttons stay. `isSticky: false` lets them scroll; paper and a table that fits are the same.
- `Button align="start"`: a full-width button read as a row of a list. The label starts at the start edge, takes the room
  that is left and wraps; `endIcon` (a count, an arrow) stays whole at the end edge. `center` is the look it always had.

### Changed

- A column with `isWrapped` in a table of one-line cells is at least 15rem wide, not 360px: two of them no longer push the
  amounts out of a 1280px window. A column class that set 15rem itself can go.

### Fixed

- `RecordHeader meta` was cut with "…" beside wide actions; it goes on to a second line.
- The round button at the end of a strip of tabs (`Tabs`, `StatusTabs`) widened the page by up to 6px.

## [4.33.1] — 2026-12-29

### Fixed

- `Combobox` with a free text (`text`, `onTextChange`): a list whose options came after the field was opened stayed
  hidden until the window was scrolled or resized. It is placed, and in a `<dialog>` raised over it, when it is drawn.

## [4.33.0] — 2026-12-29

### Added

- `UiProvider readOnlyReason`: why nothing may be written now. While it is given the editable cells of every `DataTable`
  are only read and carry the sentence (`title`; a check box is closed and says it), and `useDraftRows` opens no new row.
  One place closes them all: no screen asks for itself. `DataTable isAlwaysEditable` and `useDraftRows({ isAlwaysEditable })`
  leave out a table that writes nothing itself. `DataTableCellEdit.drawReadOnly` is a hand-written editor's own look then.

### Changed

- A choice in a new row's `searchCell` opens the next empty figure of the row (`numberCell`, `moneyCell`): a quantity of 1
  that came with the choice is passed over for the price. An empty text (a serial number, a discount) is not waited for;
  with no empty figure after it the next cell opens, as in a saved row.

## [4.32.0] — 2026-12-28

### Changed

- `Combobox`: the box itself is typed in; the panel has no search box. Tab brings the focus without opening the list, a
  letter or an arrow opens it, a press opens it with the value selected. Tab takes the row the arrows reached, the only
  row found or the one written alike; otherwise the text stays, marked, with "Listeden seçin" under it, `onChange(null)`
  is called and Escape gives the value back. Tab never waits: a slow answer settles the box after the person went on.
  Home and End belong to the text. The bottom sheet of a phone keeps its search box.
- `Select` with more than seven options is that box. A shorter one is the button it was; a letter now opens its closed
  list at the option it starts.
- A search finds the words in any order, and a number, a plate or a phone without its spaces (`Combobox`, `TreeSelect`,
  `FacetSection`, `CommandPalette`, the searched cells of a table, `matchesSearch`). The found part of a row is drawn semibold.
- `ref` of `Combobox` and of a long `Select` reaches an `<input>`: it is still typed `HTMLElement`.
- `selectCell` and `searchCell`: a text that is none of the list keeps the cell open and says so beside it; Tab goes on.
  Leaving by a press elsewhere takes the row and leaves the focus there.

**What to look at when upgrading.** The value is the box's `value`, no longer its text: a test that read
`textContent` or `toHaveText` reads `toHaveValue`. A selector `button[aria-haspopup="listbox"]` or
`button[role="combobox"]` becomes `[role="combobox"]`; a test that typed in the panel's search box types in the
combobox. A row's name after typing is cut by the bold part: find it by its role and name, not by `getByText`.

### Added

- `Combobox`: `onUnmatchedChange`, `onCreate` (a last row "Yeni ekle: …"), `text` + `onTextChange` (the text itself is
  the value, the list only suggests), `align`, `type`, `autoFocus`; `labels.matchCount`, `labels.unmatched` and
  `labels.create`, also in `UiProvider`'s `combobox`. `Select`: `onUnmatchedChange`.
- A screen reader hears how many rows a text finds.

### Fixed

- `RadioCard` alone in a `FormGridItem` fills its cell: the cards of a row are as high as the highest one.

## [4.31.0] — 2026-12-28

### Added

- `UiProvider hasOneLineCells`: the body cells of every `DataTable` keep to one line and the table scrolls sideways
  instead. Off by default; a program turns it on once. `DataTableColumn.isWrapped` gives a column of long text its lines
  back (360px at least).
- `DataTable`: while columns are hidden on a side, an arrow stands on the heading row there; a press scrolls most of a
  page. It is for the pointer alone. A box that scrolls sideways and has no row navigation is reached with Tab, and ← →
  scroll it.
- `MoneyText isOwed`: what is still to be paid is drawn semibold in `danger-fg` while it is above zero.

### Changed

- `DataTable` in data mode (`rows`): the first column stays in place when the table is wider than its box, with the
  selection box or the button before it. A table that fits looks as it did. `isSticky: false` lets the column scroll; a
  table with a column on the start edge (`isSticky`, `sticky: 'start'`) keeps its own choice. First columns that would take
  more than half of the box scroll as before.
- `isMoney` cells of `DataTable` are drawn in medium weight.

## [4.30.0] — 2026-12-28

### Added

- `labels.formDialog.discardSave` ("Kaydet ve kapat"): the question a dirty `FormDialog` asks on close then has three
  buttons. The main one, which has the first focus, runs the form's own submit; a refused save leaves the form open on its
  first wrong field. The other two keep editing and close without saving. While `isSubmitDisabled` there is no save and
  the main button keeps editing. Without the label the question is as it was, its main button throwing the changes away.
- `FORM_DISCARD_CONFIRM_TEST_ID`: the test id of the button that closes without saving. **A check that answered the
  question by its main button now saves**: press this one instead.

### Changed

- A success without an `action` takes the place of the success before it: three "Kaydedildi." no longer stand on each
  other. One with `duration: 0` stays.
- `AppShell`: in a window lower than 800px the menu's rows are 36px, 44px on a touch screen: fourteen rows and two under
  them fit 1280x720. While more rows are left under its edge the menu shows a rule with a shadow there (Chromium).
- Notices keep off the page's buttons, links and fields: the stack goes to the middle, to the other side or further from
  its edge, and is placed again when the page under it is drawn or the window changes. An `inset` past a bar that takes
  one side only is given up where another side is free. A stack that stands clear is not moved by a notice that comes or
  goes.
- Over an open dialog the notices cover neither its title nor its footer; only the buttons in them were kept free.
- Where a plain success lies over a control or a table's cell all the same, it stays 2.5 seconds instead of 4, unless it
  is given a `duration`. A pointer that moves over it still stops the time.

### Fixed

- A `FormDialog` opened from a form (another `FormDialog`, or a `<form>` of the page) saves itself and only itself. The
  browser stopped its submit at the outer form, so nothing was saved and the page was loaded again; in a portal the outer
  form was saved with it. In another `FormDialog` it now stands beside that one's form, in the same `<dialog>`. **What
  engines did about it can go**: the `createPortal` around such a dialog and the `onSubmit` that stops the event.
- `FormDialog`: after a refused save the focus goes to the first wrong field in Safari and WebKit too. It was looked for
  before the errors were drawn there.
- `Calendar`: the title of a timeline bar of a few hours takes the bar's width, less 2px a side, before it is cut with an ellipsis; a
  bar of half a day left room for one letter. The whole title is in the `title` and in the accessible name, as before.
- `DataTable` and `TableScroller`: a table without a height of its own no longer scrolls up and down by the 2–5 px its
  last row's small link or button reaches under it. `hasViewportCap`, a virtual table and a height you give are as
  before.
- A notice with an `action` ("Geri al") is no longer dropped when more than three follow it: another one goes, or the
  oldest waits and comes back with its whole time.

## [4.29.0] — 2026-12-28

### Added

- `focusFirstUnreadable(root)`: focuses the first number field whose text is no number it takes and answers whether there
  was one. A form of your own asks it before it saves.

### Changed

- A number field never leaves out a digit or a sign that was typed. "-5" was kept as 5, "1,5" in whole numbers as 15,
  "12,5,5" as 12,55 and "%500" as 50. The text now stays as typed, the field gives `null` and is marked wrong when it is
  left. Letters are still refused.
- Decimal zeros a field does not carry are read: "1.500,00" in whole units is 1.500.
- `FormDialog` does not save while a number field holds such a text: the field takes the focus and the form says
  `labels.dataTable.unreadable`.

## [4.28.0] — 2026-12-28

### Changed

- A number under the field's `min` is no longer raised to it when the field is left: it stays as typed, marked wrong, and
  the field gives `null`; an editable cell stays open with its message. A quantity of 0 was kept as 0,0001 and a model
  year of 20 as 1900, without a word.

## [4.27.0] — 2026-12-28

### Added

- `DataTableDrafts.settle()` (`useDraftRows`): saves the rows that were typed and waits for them; `false` when one is still
  incomplete or was refused. Await it before anything that reads the rows: a total, a paper, the step that ends the work.
  A button pressed straight from an open row used to read the rows without it.
- `labels.formDialog.discardCancel`: the button of the discard question that goes back to the form. "Vazgeç" in the form and
  "Vazgeç" again in the question sent the person round in a circle.
- `ScaledInput.isCommaGrouping`; `MoneyInput` sets it in a currency of two minor digits: "1,500" is 1.500, not 1,50.

### Changed

- A notice with an `action` ("Geri al") stays 15 seconds unless `duration` says otherwise; it went after 4.

### Fixed

- Letters typed over a number are refused; they used to clear the amount.
- A field of whole numbers takes "125.000" typed key by key: it kept 125, because "125.0" was refused on the way. Left
  half way, the field keeps the text and is marked wrong.
- A key that a number field refuses leaves what was selected: "-2" typed over a selected "1" became 12.

## [4.26.3] - 2026-12-28

### Fixed

- A `Disclosure` (and so an `Accordion`) stays open when the page is drawn again in the moment between the press and the
  browser's own `toggle` event; it used to close at once. A parent that refuses the change is followed right away instead
  of at the next render.

## [4.26.2] - 2026-12-28

### Fixed

- The list of a `Select` or a `Combobox` with long names no longer runs out of the window: it is as wide as its trigger or
  its longest option, up to 360px and the window, and a longer name goes on to the next line instead of being cut. A
  short list looks as it did.
- A `Combobox` panel is wider than a narrow trigger when its names need it, and does not narrow while the text typed
  leaves shorter ones.
- `useVirtualList` measures the drawn rows that carry `data-index`: a list with rows of several lines (a `Combobox` of
  more than 80 options) scrolls to the right row and to its end. The range also says the space left `below` the last
  drawn row.

## [4.26.1] - 2026-12-26

### Fixed

- `DataTable onRowActivate` may answer a promise: until it settles the row is busy (`aria-busy`, drawn as a cell that is
  being saved) and takes no second press, by the mouse or by Enter. The other rows stay usable. A handler that returns
  nothing works as before.
- An item of a `Menu` in a `DataTable` row may answer a promise too: the same row is busy until then, and neither the
  row nor its menu takes a press.

## [4.26.0] - 2026-12-26

### Added

- An editable cell whose row holds a text or a choice that the column's `render` leaves empty (or "–") carries
  `data-ui-cell-unsaid`: a gate can tell it from a cell with nothing chosen. Nothing changes on the screen.

## [4.25.1] - 2026-12-26

### Fixed

- `StatusTabs` writes a count with the thousands apart ("1.250", not "1250"), and `countDigits` keeps room for it.

## [4.25.0] - 2026-12-24

### Added

- `Select`: typing in the open list goes to the option that starts with the letters typed (WAI-ARIA listbox). The
  letters are Turkish: "ş" goes to "Şanlıurfa", and "san" finds it too when nothing starts with "san".
- `RecordHeader stagesAt="beside"`: the stages as one thin line at the right under the actions, a short dash before each
  name. The default (`below`) is unchanged.
- `DataTable`, `MegaMenu`, the docked `Tour` card, `InstallmentTable` and `Prose` scroll with ui's own thin scrollbar
  instead of the system's.

### Fixed

- `Select`: Space chooses the highlighted option, as its table of keys always said; it closed the list unchosen.
- Ctrl/Cmd+Enter runs the form's main action from a `TreeSelect` in the page, a `SortableList` handle, a manual `Tabs`
  strip and a `DataTable` row too. They took it as their own Enter. An item in the hand is put down and an open
  dropdown chooses, as before. An open branch or a disclosure no longer keeps the key from the form.

## [4.24.1] - 2026-12-24

### Added

- `searchCell` takes `isClearable` (a cross saves `null`), `numberCell` takes `minFractionDigits`, `isGrouped` and
  `prefix`, `dateCell` takes `type` (a time, a day with its time).

## [4.24.0] - 2026-12-24

### Added

- **A table is edited in its cells.** `DataTableColumn.edit` takes `textCell`, `numberCell`, `moneyCell`, `dateCell`,
  `selectCell`, `searchCell` or `checkCell` from `@handijitcom/ui/table-cells`. Pressing the cell turns it into its
  field with the value selected; Enter and leaving save, Escape drops, Tab goes to the next editable cell. The row and
  the columns do not move; a refused value stays in the field with its sentence beside it.
- **New rows are typed in the table** (`useDraftRows`, `DataTable.draftRows`): each press of the caller's button adds an
  empty row; a row is saved by itself when it is left complete, an empty one never.
- `DataTableColumn.readOnly` (`computed`, `final`, `log`, `page`) says why a column is not edited; the heading carries
  `data-ui-edit` (`yes`, the reason, or `missing` on a column of numbers that says neither).
- `UiLabels.dataTable`: `edit`, `saveFailed`, `unreadable`, `removeRow`. A table without editable cells needs none.
- `Combobox.onWaitingChange`: Enter asked for the first row of an answer that is not there yet.

### Fixed

- `Combobox` no longer takes the focus back when it closes after the page moved it to another field.

## [4.23.1] - 2026-12-24

### Fixed

- **Choosing an item moves none of its neighbours.** `Tabs`, `Chip` and `ChipGroup`, `MegaMenu`, `Steps`, the stages
  of `RecordHeader` and the top menu of `AppShell` keep the room of their bold label from the start, as `StatusTabs` does since 4.23 (one mixin,
  `bold-room`).

### Added

- `StatusTabs` items take `countDigits`: the room of a count not known yet, for a list that had three digits or
  more the last time. Only room is kept, never a number.

## [4.23.0] - 2026-12-24

### Added

- **`Tour` marks the element its step shows** (`data-ui-tour-target`, while the step stands), and `AppShellNav` fills a
  marked item like the chosen one: the step on a menu item that opens no page ("Yardım") was the only one that stood
  bare in the spotlight.
- `StatusTabs` keeps the room of a count that is not known yet (`count: null`), so the tabs stay where they are when
  the counts come. Two digits have room; from the third on the tab grows by the digit. Leave `count` out for a tab that
  has none.

### Fixed

- **An open dialog no longer pushes the page aside.** The scroll lock wrote `scrollbar-gutter: stable` also where the
  page had no scrollbar; with Windows' scrollbars a program's content moved 15px to the left behind every dialog. The
  room is kept only for a bar that is there, and once: by the gutter, or by padding of the measured width.
- **Choosing a status tab moves none of the others:** every tab is as wide as its bold text.
- **`AppShell`'s content pane has ui's own scrollbar** (`custom-scrollbar`), as its menu, `Modal` and `Drawer` have.

## [4.22.10] - 2026-12-24

### Fixed

- **Ctrl/Cmd+Enter on a closed picker reaches the form.** `Select`, `Combobox` and the trigger of `Menu` took it for
  their own Enter: the list opened and a wizard or a dialog never heard its "Enter runs the main action" key.
  `TagInput` swallowed it too; there the typed text becomes a tag first and the form saves it. Enter alone, Space and
  the arrows work as before.

## [4.22.9] - 2026-12-24

### Fixed

- **`Tour` brings its target from under a sticky bar.** A target already on the screen was left where it was, also
  when a settings page's sticky "Kaydet" bar lay over it and hid what the step speaks of. It is now scrolled to the
  middle, like one out of view.

## [4.22.8] - 2026-12-24

### Fixed

- **A neutral `StatusBadge` stays visible in a hovered table row.** The row's hover fill is the badge's own grey, so
  "Onay gerekmez" lost its pill under the pointer; there it now stands on the page's surface, in both themes.

## [4.22.7] - 2026-12-23

### Fixed

- **`AppShell`'s drawer has the sidebar's foot.** In a narrow window (the tablet width and below) the drawer drew the
  brand and the navigation only, so what stands in `sidebarFooter`, Settings and Help in a program, could not be
  reached from the menu. A link there closes the drawer like any other.

## [4.22.6] - 2026-12-23

### Fixed

- **Enter in a `QuantityStepper` saves the form it stands in, with the number just typed.** It took the number and
  stopped there. A number out of range is brought into it first, as when the box is left. Outside a form nothing
  changes; `AddToCart` and a cart line inside a `<form>` now submit that form on Enter, as every one-line field does.
- **A `ScaledInput` (`MoneyInput`, `QuantityInput`, `RateInput`, `PercentInput`) under its `min` is raised before Enter
  saves.** A handler above the field, and Ctrl/Cmd+Enter in a `FormDialog`, read the value as it was typed.

## [4.22.5] - 2026-12-23

### Fixed

- **A `ReadOnlyValue` of several lines keeps the space of a single line.** Its text stood 6px under its label and
  touched the next one, while a one-line value beside it had the height of a control. One line is drawn as before.
- **An `isAutoSize` `Textarea` that opens with a text shows it.** In a dialog it was measured before the dialog had
  opened: it stayed at its least height and hid the rest without a scrollbar. It is measured again when its width
  changes.

## [4.22.4] - 2026-12-23

### Fixed

- **Charts follow their box both ways.** The measured width was written on the drawing and counted as its content: in
  a box sized by its content a chart stayed at the narrowest width it ever had, and in a grid or flex column it did
  not narrow with the column and stuck out of it. A chart without `width` now asks its container for 640px at most
  and nothing at least. A chart given a `width` is unchanged.
- **A notice never covers the buttons of the open dialog.** At the end of a 1280px window it lay over the close button
  of a wide dialog, and over a drawer's at every width. It keeps its place when nothing is under it, else moves to the
  middle or the other side, and on a phone stands under the dialog's header.

### Changed

- `Modal`, `Drawer`, `CommandPalette` and the viewer of `Gallery` open, close and give the focus back through one
  internal hook (`useModalDialog`); they behave as before.

## [4.22.3] - 2026-12-23

### Fixed

- **`Calendar` day and week:** an event's title was cut in its first line however tall the event was. It takes as many
  lines as fit under the time and is cut in the last. An event of half an hour looks as before, and so does one whose
  body is the application's own (`isTimeInBody`).

## [4.22.2] - 2026-12-23

### Fixed

- **`Calendar` month:** in a pane shorter than its weeks the grid was cut and the last weeks could not be reached. The
  weeks scroll under the weekday names, which stay, and the month opens with today's week in sight.

## [4.22.1] - 2026-12-22

### Fixed

- **`NextStepBar`:** the second press of a double click is not taken as a press of its own. The label follows the
  record's state, so a double click on "Geldi" ran "Geldi" and then "Başlat", which stood in its place by then.

## [4.22.0] - 2026-12-22

### Added

- **`labels.closeNotification`:** the name of a notification's close button ("Bildirimi kapat"). A notification is drawn
  inside the open dialog since 4.18.9, where a second "Kapat" does not say what it closes. Without it `labels.close` is
  used as before.

## [4.21.0] - 2026-12-22

### Added

- **`CalendarEvent.isTimeInBody`:** the time grid and the month leave this event's time out, for a `renderEvent` that
  writes it beside the name ("10:00 Ayşe Yılmaz") so that a short event has room for a second line.

## [4.20.0] - 2026-12-22

### Added

- **`FormDialog` `size="document"` (1040px):** for a form whose lines are a table of several columns, which 640px cuts.
  It is never chosen by itself; the widths taken from the number of fields are as before.

### Fixed

- **`Tour`: a menu item below the visible part of a side bar is scrolled to.** A target in a fixed or sticky layer was
  never scrolled for; where the layer has its own scroll, that box moves now, the page does not.

## [4.19.2] - 2026-12-22

### Fixed

- **`Calendar`'s time grid: a short event shows its title.** Where two lines do not fit (under an hour at the default
  hour height), the time and the title share one line; only the time was seen. Taller events, the month and the
  timeline are as before.

## [4.19.1] - 2026-12-22

### Fixed

- `Calendar`'s timeline: a scroll or resize call that comes just after the screen has been left measures nothing; it
  threw "Cannot destructure property 'scrollTop'".

## [4.19.0] - 2026-12-22

### Added

- **`CalendarEvent.isAllDay`**: a record without an hour of its own (a due date) shows no "00:00" in the month view;
  neither its button nor the announcement of its move reads one. The other views, and an event without it, are as
  before.

## [4.18.10] - 2026-12-22

### Fixed

- **A passive `Button` with a `disabledReason` no longer makes its table scroll sideways.** The reason's bubble was
  laid out in the button while nobody saw it, so a row's last button widened the table and its shadow said that
  more columns follow; shown, it was cut at the table's edge. It is laid out only on hover and focus now, on the
  window instead of in the button (CSS anchor positioning), and turns to the side that has room. A browser without
  anchors draws it above the button, as before.
- **`Combobox` with `onSearch` no longer loses a choice when the user moves on fast.** Since 4.18.7 a pressed row
  waited for the answer to the typed text, and leaving the search box dropped it without a word. A row that is seen
  and pressed, or reached with the arrows, is taken at once. Only "type and Enter" waits for the answer: it is now
  taken also when the user has gone on with Tab or a press on another field, and the focus stays where they went.
  The panel does not stand over the next field meanwhile. Typing on, Escape, and opening or closing the field drop
  what Enter asked for.
- **`FormDialog` brings an `error` that belongs to no field into view.** In a long form it stood below the fold and
  the save looked as if it had done nothing. With an invalid field the focus goes there, as before.

## [4.18.9] - 2026-12-22

### Fixed

- **A notice is read and pressed while a dialog is open.** It stood in the page, so an open `Modal`, `Drawer`,
  `BottomSheet`, `CommandPalette` or full-screen `Gallery` left it under the blurred backdrop, its button dead.
  The stack moves into the dialog opened last, above its backdrop, and back to the page when that closes; the
  notice keeps the time it has left, and the focus of a pressed notice returns to the field it came from.

## [4.18.8] - 2026-12-22

### Fixed

- **`StatusTabs`: the chosen tab is always wholly in view.** On a page with more tabs than fit, the last ones
  ("Kurallar") stood cut in half when chosen, and nothing said that more tabs follow. The strip brings the chosen
  tab into view on the first paint, when another is chosen, when a count arrives and when the window changes; an
  edge that hides tabs fades and carries a round button; a mouse wheel over the strip scrolls it, then the page.
  Reduced motion scrolls at once.
- `Tabs` shares that strip: it too follows a count that arrives and a narrower window, and keeps the chosen tab
  clear of the edge button, not only of the fade.
- **`Button` keeps its text on one line in a narrow column** ("Tahsil / et"): `text-wrap: balance` after
  `white-space: nowrap` turned wrapping on again, because both write `text-wrap-mode`. It is `text-wrap-style` now,
  and a test keeps the pair out of every stylesheet.
- `StatusTabs` draws one box around its `tablist` (or `nav`): `className` is on the box, `testId` on the list.

## [4.18.7] - 2026-12-22

### Fixed

- **`Combobox`: Enter takes a row of the answer to what was typed, never of the list before it.** With
  `onSearch`, a fast hand or a barcode reader pressed Enter before the answer came and got the first row of the
  old list: another customer, another product. Enter now waits for that text's answer (it asks at once, without the
  typing pause) and takes its first row, or nothing when nothing is found. Typing on, Escape, Tab or leaving the
  field drops the wish. A press on a row of the old list takes it only if the answer has it too. The record a form
  keeps on top of the list is not taken for the answer.
- `Combobox`'s contract is written on `onSearch`: give `isLoading`, on from the reported text until the options of
  the last one are in. Without it Enter takes a first row only when the row carries what was typed.
- **`SearchField` forgets the highlighted place when other suggestions come**, so Enter opens none that was not
  looked at.
- **`DataTable`: a row's buttons sit at the end of the row.** A column with an `srLabel` and no `label` took a share
  of the width, so its buttons floated in the middle of the row. It is now as wide as they are and aligned to
  the `end`; an explicit `align`, or a width in the column's `className`, still wins.
- The size budgets are 102 kB for the whole entry (knowing whether a list answers what was typed takes 0.7 kB)
  and 49 kB for the whole stylesheet.

## [4.18.6] - 2026-12-22

### Fixed

- **Escape goes to the open dialog before a notice.** A notice drawn over an open drawer, dialog or menu took
  the key first, and what the user wanted to close needed a second press. A notice now takes Escape only when
  no other surface is open and the screen (a wizard's cancel) has not taken it.

## [4.18.5] - 2026-12-22

### Fixed

- **A notice closes in time under a pointer that rests.** One drawn where the user has just pressed "Save"
  never closed: the pointer over it stopped its time without having moved. Only a moving pointer stops it now.

## [4.18.4] - 2026-12-22

### Fixed

- **No component's own button submits the form around it.** `AddToCart`, `AppliedFilters`, `Combobox`,
  `CompareTray`, `ConfirmDialog`, `ExportActions`, `FacetSection`, `FacetSidebar`, `FilterToolbar`,
  `NextStepBar`, `NotificationCenter`, `Pagination`, `Tour` and the cancel buttons of `FormDialog` and
  `PromptDialog` drew a `Button` without a `type`, which HTML submits: inside a form, turning a page or
  removing a filter saved the form. Lint refuses a button that does not say its type. `Button` itself is
  unchanged: without a `type` it still submits, as HTML's does.
- **A `Combobox` whose value stays null shows its placeholder after a pick.** One that adds a row and is
  not itself filled kept the name of the last one picked.

## [4.18.3] - 2026-12-22

### Fixed

- **`FormDialog` moves the focus to an invalid `ChipGroup` or `RadioGroup`.** The group's box carries
  `aria-invalid` but takes no focus, so after a refused save the focus stayed where it was;
  `focusFirstInvalid` now goes to the group's tab stop.

## [4.18.2] - 2026-12-22

### Fixed

- **`ProductRow` hides the brand on a phone.** The rule was there, but the ellipsis class came later in
  the stylesheet and showed it again: the brand stood under the action in a column of its own, and the
  stock text beside it was cut ("Son …").

## [4.18.1] - 2026-12-22

### Fixed

- **`BulkPasteInput`'s field is 16px on a phone.** It was 13px, so iOS Safari zoomed the page when the
  field got focus and never zoomed back. The size on a desktop is the same.

## [4.18.0] - 2026-12-22

### Added

- **`EmptyState headingLevel`** (`2 | 3 | 4`): the title as a heading, for a place where it names a
  section or the whole page (an error or a not-found page).

### Fixed

- **`EmptyState`'s title skips no heading level.** It was always an `h3`, so right under a page's `h1`
  axe reported `heading-order`. Without `headingLevel` it is a `<p>`; the look is the same. A test that
  finds the title by the `heading` role, or a page whose only heading it is, passes `headingLevel`.

## [4.17.1] - 2026-12-22

### Fixed

- **A long `FormDialog` keeps its buttons whole.** The dialog stops at 85% of the window, but the panel
  inside kept `Modal`'s 90%: past that height the footer was cut (39px at 1280×800, 49px at 390×700).
  The panel now inherits the dialog's limit, so a `max-height` set through `className` on any `Modal`
  holds too; only the body scrolls.

## [4.17.0] - 2026-12-22

### Added

- **`MenuItem.disabledReason`** (`Menu`, `ContextMenu`, `UserMenu`, `NextStepBar`): why a passive item
  cannot run now (TASARIM §8). The reason is drawn under the label and read as the item's description;
  the arrow keys reach the item, a click runs nothing and leaves the menu open. `NextStepBar` passes it
  to the actions it draws as visible buttons.

### Fixed

- **`Menu` and `ContextMenu` open when every item is passive.** The trigger did nothing, so the user
  saw neither the actions nor why they cannot run. Focus goes to the first item (the last one on
  ArrowUp) and returns to the trigger. With an enabled item the menu still opens on it, and a passive
  item without a reason is still skipped. A menu without items does not open.

## [4.16.0] - 2026-12-22

### Added

- **`Calendar` `view="timeline"`** (`@handijitcom/ui/calendar`): resources as rows, consecutive days
  as columns, an event one bar over the days it covers, placed by the hour. Rows under the headings
  of `CalendarResource.group`, overlapping bars on lanes, a sticky resource column and day header, a
  line on today, a click on an empty day (`onSlotSelect`), drops from outside, moving by day and row
  and stretching by day with the pointer and the keyboard. Rows are virtualised.
- **`CalendarEvent.isBackground`**: preparation, waiting or maintenance hatched under the events of
  the time grid and the timeline; read, never focused, opened, moved or counted as an overlap.
- **`CalendarEventChange.fromResourceId`**, in every view: the resource the event was moved from.
  With `id` it names the copy that moved when one event stands on two resources. A test that
  compares the whole change object sees the new field.
- **`labels.calendar.timelineInstructions`**: the timeline's keys; `instructions` is read without it.
- `--ui-calendar-resource-width` and `--ui-calendar-timeline-height`.

## [4.15.1] - 2026-12-22

### Added

- **`LogoPlate`'s image box is public**: `--ui-logo-plate-height` and `--ui-logo-plate-max-width`,
  set on the plate through `className`, draw the image at a size the app computes (logos of different
  proportions at the same area). Documentation only; the plate already reads them.

### Fixed

- **`StatusTabs` is a row of its own**, as wide as its tabs. The strip was `inline-flex`: two strips in
  a plain block stood side by side on one line, and in a grid or a column the grey track stretched over
  the empty width. The space around it stays the page's (16px, TASARIM "Bloklar birbirine değmez").

## [4.15.0] - 2026-12-20

### Added

- **`StickyActionBar` `variant="stacked"`** (`StickyActionBarVariant`: `inline` · `stacked`). On a
  phone the actions take the bar's full width under the info, each child a full-width row: a wide
  main action over its channels. A wider screen keeps the one row. `inline` stays the default, so
  existing bars draw as before.

## [4.14.0] - 2026-12-20

### Changed

- **The light page is white** (TASARIM §7). `bg-page` in the light theme `#f4f6fb` → `#ffffff`, the
  same as `bg-surface`; a card is separated from the page by its `border` alone, as on the flat
  surface. What a consumer sees: the grey ground behind cards, the content pane of `AppShell` and
  every page background turns white in light; the sidebar, header and cards keep their borders. The
  dark theme, `bg-raised`, `bg-inset` and every text and border colour are unchanged. The flat
  surface (`data-surface="flat"`) now differs from the default light theme only in its neutral greys.
  The gate that held the page a step under the surface applies to dark only; in light it checks that
  `border` stays ≥ 1.25:1 on the page.

## [4.13.0] - 2026-12-20

### Changed

- **The conversion coral is one step darker and carries a white label** (TASARIM §7). `accent`
  `#fb6041` → `#e54728` (the same coral hue, OKLCH lightness 0.62), `accent-hover` `#f99884` →
  `#d73817` (hover now darkens), `accent-active` `#f05133` → `#cf300c`, `on-accent` ink `#091122` →
  white `#ffffff`, in both themes. What a consumer sees: every `Button` `ACCENT` and `IconButton
variant="accent"` has white text and icons on a slightly deeper coral; the logo's dot,
  `BrandBlueprint`'s dot and `brand-surface-accent-glow` follow the new coral. Coral text
  (`accent-text`), its tint (`accent-soft`) and the chart series are unchanged.
- **Two recorded exceptions in the gates.** White on the resting coral is 3.99:1: the contrast gate
  measures that one pair at 3.9:1 (`conversion` tier); hover (4.70:1) and pressed (5.15:1) stay at
  4.5:1. The conversion coral and the destructive red are 8.1 ΔE apart in light and 9.5 in dark: that
  pair is gated at 8 ΔE; the chart series keep 10.

## [4.12.1] - 2026-12-20

### Fixed

- **Every `Breadcrumb` link is a 44×44 px touch target, whatever its label's length** (WCAG 2.5.8).
  A short label ("Araçlar", 41 px on a phone) made a target narrower than 44 px. The link now carries
  the shared `tap-target` area (an invisible `::after`), and the label, not the link, clips for the
  ellipsis, so the area is never cut. The visual size and the layout are unchanged.

## [4.12.0] - 2026-12-19

### Added

- **`Gallery` `ratio` and `thumbnailRatio`** (`GalleryRatio`: `1.6` or `'16 / 10'`): the main
  image's box and the thumbnails' box, width to height, for screenshots instead of square product
  photos. Thumbnails keep their 64px height and widen by the ratio; `thumbnailRatio` follows `ratio`
  when omitted. Without the props nothing changes: square boxes, and a `--ui-gallery-ratio` set in
  a stylesheet still applies.
- **`--ui-bottom-bar-height`**: the height of the application's own fixed bottom bar (a phone tab
  bar), 0 by default. `StickyActionBar` stands on it and slides out below it; `CompareTray` stands
  on it and on the sticky bar. Unset, both sit on the bottom edge as before.

## [4.11.2] - 2026-12-19

### Fixed

- Doc comments no longer name a trial box or a subscription (the license-key model, D43): `Panel`'s
  `id` example is `#lisanslar`; the `box` radius and the shell's foot name only what is there.

## [4.11.1] - 2026-12-18

### Fixed

- **`TextLink` is at least 24px high** (WCAG 2.5.8, axe `target-size`). Its 44px touch area is a
  pseudo-element axe does not count; a standalone link drew a 21px box and failed the audit on
  handijit-web's province page once the site's own 32px link rule was removed.

## [4.11.0] - 2026-12-18

### Added

- **`@handijitcom/ui/format`**: the format helpers (`formatMoney`, `formatNumber`, …) as their own
  subpath with no import at all, for server code under the `react-server` condition, where the main
  entry cannot load (its theme context needs `createContext`). The main entry still re-exports them.

## [4.10.1] - 2026-12-18

### Fixed

- **`StatCard` values share one baseline in a row**: 4.10 anchored the value and its context to the
  card's bottom, so a card with a shorter context drew its value lower than its neighbours
  (handijit-web: "0 TL" in Gelirler, "Bedel" on a project). The card is now three fixed rows (label,
  the value directly under it, the context) and in a grid it spans three of the grid's rows and
  shares them (`subgrid`): the label row is as tall as the row's longest label and every value sits
  on the same line whatever the label or context length. A card without context spans two rows.
  Outside a grid the rows are the plain order. Discipline test.
- **Touch targets of at least 44px** (TASARIM: every touch target is 44x44), moved from
  handijit-web's overrides so every product has them: `TextLink` gets an invisible 44px touch area,
  a `Breadcrumb` link is 44px tall and a `Directory` letter a 44px square on touch screens, a
  `Checkbox` row is at least 44px tall, wrapped `ChipGroup` rows sit 12px apart (the chips' 44px
  areas no longer overlap) and a scrollable chip row has room for them.
- **`Button` label**: centred and balanced when it wraps, and on a phone a long label wraps instead
  of overflowing; `--ui-button-wrap: nowrap` keeps a dense toolbar on one line.
- **`RadioCard`**: the indicator aligns with the first line and the body wraps, so in a narrow card
  the description drops under the title instead of squeezing it onto two lines.

## [4.10.0] - 2026-12-18

### Added

- **`StatusTabs` item `href`**: with `href` on every tab and no `onChange`, the tabs are links in a
  `nav` (as `buildHref`), drawn through `UiProvider`'s `linkComponent`. Every prop is serialisable,
  so a Next.js server component renders link tabs directly; `buildHref` is a function and cannot
  cross into the client component (handijit-web's Gelirler and Raporlar crashed). `buildHref` keeps
  working. `StatusTabLinkItem` type.

### Fixed

- **`StatCard` never widens its container**: the card is `position: relative` (the containing block
  of its screen-reader text) with `overflow-wrap: anywhere`, and its context line no longer holds a
  nowrap min-content; on a 412px phone it widened the page to 494px.
- **`StatCard` label and context wrap instead of ending in "…"** (TASARIM §1: everything on screen
  is complete): "Bekleyen alac…", "%92 düşüş · geçen ayın …" lost their meaning. The value and its
  foot sit at the card's bottom, so a row of stretched cards keeps its values on one line; the
  label's icon aligns to its first line. Their `title` tooltips are gone (nothing is cut).

## [4.9.1] - 2026-12-18

### Fixed

- **`formatMoney` / `MoneyText`**: a negative amount takes the typographic minus U+2212 ("−1.250 TL"),
  as `Price` (3.7) and `@handijitcom/tr` do; it was an ASCII hyphen.

## [4.9.0] - 2026-12-18

### Added

- **`BarList`**: a ranked list of horizontal bars, one series. Each row writes its value
  (`valueText`, default `formatNumber`) and its share of `total` ("%18"), the bar is that share
  (`isShareShown={false}`: no share, bars scale to the largest row); a row with `href` links its
  label, `note` adds a line of context, `emptyText` is written when no row has an amount.
  `BarListItem` type.
- **`StatusTabs` link mode**: `buildHref(id)` (+ `linkProps`) draws the tabs as links in a `nav`
  through `UiProvider`'s `linkComponent`, the chosen one `aria-current="page"`, for a list filtered
  by its URL. `onChange` keeps the tablist.
- **`MoneyText` `fraction` and `sign`, `formatMoney(kurus, currency, options)`**: `fraction={false}`
  rounds half away from zero to the whole unit ("1.235 TL"), `sign="always"` writes "+" before a
  positive amount. `FormatMoneyOptions` type. The defaults are the 4.8 output.
- **`MoneyInput` `isWhole`**: whole units only, no decimal typed or shown; the value stays in minor
  units.
- **`Stat` / `StatCard` `href` and `linkProps`**: a card that opens what it counts; the label is the
  link and the whole card answers the pointer. `Stat` passes `tone` ("danger") to its card.
- **`Panel` `id`**; **`EmptyState` `description`** takes any inline content (`ReactNode`).

### Fixed

- **The design entry runs nothing at import time again.** 3.10's flat surface computed its greys
  when `@handijitcom/ui/design` loaded, so every client module that imports a breakpoint carried
  the colour math (about 0.7 kB gzip in an application's shared JavaScript, measured on
  handijit-web's service page: 13,996 → 13,303 B). The surfaces are precomputed literals now, and
  `build:design` fails when importing `breakpoints` alone keeps any code.

## [4.8.0] - 2026-12-18

### Added

- **The Enter rule (TASARIM §5, owner, 18 Dec 2026).** `isMainActionKey(event)`: Enter in a
  one-line field, Ctrl/Cmd+Enter anywhere (a multi-line field too) runs a form's main action; an
  open picker, Shift, a composition and a key another handler took are left alone.
  `focusFirstInvalid(root)` focuses the first `aria-invalid` field. `isOneLineField` is exported
  with them. app-kit's wizard and settings sections use them.
- **`FormDialog`**: Ctrl/Cmd+Enter saves from a multi-line field (Enter stays a new line there);
  after a save the focus moves to the first field the save left invalid.
- **`FileUpload` thumbnails and tags.** A file with `previewUrl` is drawn as a thumbnail (several
  photos seen at once, each removable); `tags` + `onTagChange` (+ `tagLabel`) put an optional chip
  group under each thumbnail (a second press takes the tag off). `UploadFile.previewUrl`,
  `UploadFile.tag`, `UploadTag`. Files without a picture keep the row list.

## [4.7.6] - 2026-12-16

### Fixed

- **`Table` on a phone.** At 390px a `width: 100%` table squeezed every column to its longest
  word: names, totals and states wrapped word by word into tall columns (Hayrat Dolap's staff
  panel, orders and marketplace lists). A cell now keeps `--ui-table-cell-min-width` (7rem; a cell
  holding only a row checkbox keeps its own width) and a column name stays on one line. Up to
  tablet portrait the table takes its content's width, long free text wraps at
  `--ui-table-cell-max-width` (20rem), and `TableScroller` scrolls it in its box. Wider screens
  keep `width: 100%`; the `spec` variant is unchanged. Guard: a compiled-CSS test of the rules.
- **`TextLink` with `target="_blank"` says it opens a new tab.** A visually hidden
  "(yeni sekmede açılır)" is read with the link's name (WCAG 3.2.5), from the new
  `labels.newTab` or the `newTabLabel` prop; `rel` always carries `noopener noreferrer` (the
  caller's tokens kept). The note is a small client part, so `TextLink` stays server-drawable. No
  external icon: the design system has none.

## [4.7.5] - 2026-12-16

### Fixed

- **`TourMotion` "type" read as a password field.** The typed letters were solid squares; now they
  are words, rounded bars of varying width in the text tone, appearing one by one with the caret
  stepping after each (its stops from the same widths, `--ui-tour-caret-*`). Guard: the type scene
  draws no row of squares, its words vary in width, the caret only moves forward.

## [4.7.4] - 2026-12-16

### Fixed

- **`RecordHeader` on a phone.** At 390px the way back, the identity and the actions stood in one
  row: the actions took the width, the title was squeezed to nothing and the buttons ran past the
  card. Up to tablet portrait the row now stacks (the way back, the identity at full width, the
  actions on their own line), and `NextStepBar`'s buttons wrap instead of overflowing. Guard: a
  compiled-CSS test of both rules.

## [4.7.3] - 2026-12-16

### Fixed

- **Tour animations looked alike and broken (owner, 16 Dec).** `TourMotion` moved shapes placed by
  a `transform` attribute with a CSS transform, which replaces the attribute: the pointer drew at
  the corner and the loops read as the same grey shapes. Only groups move now, and each variant is
  its own scene: `click` a pointer presses a button and a ring spreads; `drag` a card and the
  pointer holding it cross to the next column; `type` letters fill a field with the caret stepping
  after them; `print` a page comes out of a printer. Reduced motion shows the action done. No ids,
  so loops on one page share nothing. Guards: a different drawing per variant, no ids, no animated
  class on a shape placed by `transform`, and the still frame stops every loop.

## [4.7.2] - 2026-12-16

### Fixed

- `Tour`: a step ahead counts until the tour reaches it. A step whose target comes with the
  screen the steps before it open (a record's page) was left out of the count until then, so the
  count changed on the way ("1 / 3", then "2 / 4"), and a last such step was never shown nor
  marked missing: the tour finished before it. Now it is shown when its target is there, else it is
  marked missing (`data-tour-missing`) and the tour goes on.

## [4.7.1] - 2026-12-16

### Added

- `ConfirmDialog`'s `testId`; `FormDialog`'s "Değişiklikler kaydedilmesin mi?" question carries
  `FORM_DISCARD_TEST_ID` (`ui-form-discard`), so a check that closes dialogs (`@handijitcom/qa`)
  answers it by its confirm button. Escape on it still keeps editing, as it should for a person.

## [4.7.0] - 2026-12-16

Detailed guided tours (the owner, 16 Dec 2026; TASARIM §11 "Rehber turları").

### Added

- **`TourMotion`**: the shared loops beside a tour step's text: a pointer clicks (`variant="click"`), drags a
  card to another column (`drag`), types into a field (`type`), a printer gives out a page
  (`print`). Silent, 2–6 s a loop (`seconds`, `TOUR_MOTION_SECONDS`), from the theme's tokens; a
  still frame of the action done with reduced motion; hidden from screen readers.
- **`TourStep.animation`**: a loop beside the step's text.
- **`TourStep.onEnter`**: brings the step's screen up when the tour moves to it; its target is
  waited for (`TOUR_TARGET_WAIT_MS`, 3 s) before the step counts as missing, and until the tour
  reaches it the step counts as present. A tour can walk through a program's screens.
- The tour's root carries `data-ui-tour`, `data-tour-step` and `data-tour-missing` (the steps
  passed over on this run) and its forward button `data-tour-forward`: `@handijitcom/qa` runs every
  tour and reports a step whose target is missing or hidden.

## [4.6.0] - 2026-12-15

What the Hayrat Dolap web app found missing.

### Added

- **The link colour role: `link` and `link-hover`** (`--hd-link`, `--hd-link-hover`, `$link`,
  `$link-hover`, and in `tokens.json` under `themes.light` / `themes.dark`). A brand can draw links
  in another colour than its primary (`:root { --hd-link: …; }`). Both default to `primary-text`
  in each theme, so nothing looks different until a brand sets them; both are contrast-gated as
  text on every surface. `TextLink`, `RecordLink`, `Prose` and `SourceList` links and `Citation`
  draw with it, and the text that turns into a link on hover (`Breadcrumb`, `ProductCard`,
  `ProductRow`, `Directory`, `Ticker`) takes `link-hover`.
- **`SearchField` `variant`**: `outline` (default, unchanged) or `filled`, a borderless field on the
  well's grey (`bg-inset`). On focus it turns to the surface with the focus border and halo, so
  the focus stays as visible as the outline field's (`focus` alone is 2.95:1 on `bg-inset`).
- **`Price` `discountTone`** (`BadgeTone`, default `success`), the option `@handijitcom/ui-native`'s
  `Price` has.

### Fixed

- **A discount is no longer red (TASARIM §7: red is for a problem only).** `Price`'s discount badge
  is green (`success-solid`) by default, and so are `DealerPrice`'s percent badge and amount tint.
  `discountTone="danger"` brings the red back where an app wants it. The look changes, the API
  does not: the code is brought in line with the design standard, which ranks above the package's
  own notes (AGENT_GUIDE §1), so it is a fix and not a breaking change.

## [4.5.2] - 2026-12-15

### Fixed

- **A dragged event dropped into the wrong column of a wide grid.** The drop column was a share of
  the grid's box; a week of many resources is wider than its box and scrolls sideways, so the
  drop stuck to the last visible column. The column is now the one under the pointer, by the
  columns' own boxes.

## [4.5.1] - 2026-12-15

The first published 4.5 (4.5.0 stopped at the size check on Linux; its notes below apply).

### Fixed

- **One content width (R1).** With classic scrollbars (Windows, a CI runner) a page that scrolled
  was 15px narrower than one that did not. `AppShell`'s content pane keeps the scrollbar's room
  on every page (`scrollbar-gutter: stable`).

## [4.5.0] - 2026-12-15

The owner's R5 (TASARIM, 15 Dec 2026): every reference is a link.

### Added

- **`RecordLink`**: a reference to another record (a customer, a plate, a document number, a staff
  name) that opens that record's page. It looks like a link and is a button; inside a table row
  that opens on click it opens only its own record.
- **`ReadOnlyValue` `onOpen`**: the value is drawn as a `RecordLink`. The root carries
  `data-ui-read-only` and its label `data-ui-read-only-label`, so `@handijitcom/qa` can find a
  reference that is not a link.

## [4.4.0] - 2026-12-15

The owner's UI order rules (TASARIM R4, 15 Dec 2026): the user finds what they look for on screen.

### Added

- **`NextStepBar` shows print beside the step.** An action of `actions` that prints or saves the
  record's document (`id: "print"`, a label with "Yazdır" or "PDF") is drawn as a visible
  secondary button between "Diğer işlemler" and the step, never only in the menu. The new
  `secondary` prop names the one or two actions used most often after the step; together with
  print at most two (`VISIBLE_SECONDARY_MAX`) are visible, print first, the rest stay in the menu.
- `isPrintAction(item)` and `splitActions(actions, secondary)`: the same rule for other action
  areas (app-kit's list toolbar).

## [4.3.2] - 2026-12-15

From the oto-servis pilot (the owner's report).

### Fixed

- **A program scrolled as a whole and showed an empty strip at the bottom.** The side
  `AppShell` is now exactly the window (`height: 100dvh`, clipped, positioned) and only its
  content pane scrolls (`min-height: 0`, `overflow: auto`, positioned): the document was one
  pixel taller than the window (the top bar's border), and a visually hidden control (a
  `Switch`'s input, an sr-only label) had no positioned ancestor and stretched the page to its
  place far down a long settings page. The top-menu frame of a web page keeps the document's
  scroll.
- `Switch` is positioned, so its hidden input stays inside it anywhere.

## [4.3.1] - 2026-12-15

### Fixed

- **`AppShell`'s selected item looked different by page**: the pointer that clicked it (or a
  press) gave it the interactive surface's grey, whose selector outranked the selection; it
  now keeps the soft primary fill and primary text under the pointer, pressed and focused.
  Tested on the compiled rules.

## [4.3.0] - 2026-12-15

### Fixed

- A toast never covers an open dialog's footer: while a `Modal`, `FormDialog`, `Drawer` or another
  surface that owns the keyboard is open, a bottom stack moves to the top edge, and back when it
  closes (at 1280×800 it covered "Ekle"; oto-servis pilot).

### Added

- `subscribeModalStack(listener)` in the focus helpers (internal): the toast hub follows the open
  surfaces.

## [4.2.0] - 2026-12-15

### Added

- `StatusTabItem.count` is `number | null` and optional: while a list is loading or has failed the
  count is not known, and the tab draws none instead of a false "0".

## [4.1.0] - 2026-12-15

The approved canvas wins (owner, 15 December): the dark cobalt, the record tabs, a 12px radius and
a sidebar without its collapse toggle.

### Added

- `--hd-radius-box` (`radii.box`, `$radius-box`) 12px: a box inside a card or the sidebar (the
  trial box, the tip card), as the canvas draws it.
- `--hd-brand-surface` and `--hd-on-brand-surface` (`$brand-surface`, `$on-brand-surface`): the
  brand surface's own cobalt and white, the same in both themes. `BrandSurface`, its `StatStrip`,
  `Eyebrow`, `Heading`, `EmptyState` and the `ON_BRAND` button use them.
- `AppShell.isCollapsible` (default true): false draws the full sidebar without its collapse
  toggle, as the canvas does; the drawer below the tablet width stays.

### Changed

- Dark theme: `primary` is the canvas's `#4d7dff` (hover `#6690ff`, pressed `#7fa2ff`). White on it
  is 3.7:1, under AA, so `on-primary` in dark is the night's ink `#040813` (5.1:1 and more on every
  primary fill). Light is unchanged.
- `Tabs` `size="lg"`: 44px (was 48), the canvas's record tabs.

## [4.0.0] - 2026-12-15

**The status roles and the approved application canvas.** BREAKING: every status-bearing component
draws the five roles of TASARIM §7, and the look follows the owner-approved canvas. The migration
table is in `README.md` ("Migrating to 4.0").

### Breaking

- **Status roles.** `Badge` and `StatusDot` tones are `neutral | info | success | warning | danger`;
  `ink` is gone (use `warning`). `StatusCell` flag tone `ink` → `warning`. `Progress` tone `ink` →
  `warning`, new `success`. `Calendar` event tone `ink` → `warning`, new `success`.
- **Status colours by meaning.** `Alert`, `Toast`, `Modal`/`ConfirmDialog` medallions: `success` is
  green and `warning` amber (they were cobalt and ink); `Text tone="success"` green; `StockStatus`
  in stock green, few amber; a `DataTable` warning row amber; `ToolCall` done green, stopped amber.
- **Canvas tokens.** The light page is `#f4f6fb` (ink 50) and `bg-raised` `#fafbfe` (ink 25);
  `radius-lg` is 16 (the dialog); `title-1` – `title-3` are Archivo 700, `title-4` and `title-5`
  Inter 600.
- **Canvas components.** `AppShell`: 260px sidebar, 44px rows at 15px, the current item the soft
  cobalt fill without a bar, an amber count, a 72px top bar, no rule under the brand or above the
  foot. `StatusTabs`: a segmented strip. `StatusBadge`: no dot, 4×10 padding. `Modal`: Archivo
  20/700 title, no rule under the header, 24px sides. `Field` and `ReadOnlyValue`: 6px from the
  label (a read-only value on a 40px line again). Secondary, ghost, outline and soft buttons are
  medium weight. `DataTable`: 14px frame, body-size cells, a 13px medium head, 20px row ends, 52px
  rows in the application density. `RecordHeader` is a card with 6px stage bars (the current
  stage amber). `NextStepBar`'s other actions are a named "Diğer işlemler" button (was ⋯), both
  buttons 44px, and a new `hint` under them. `FormDialog.footerNote`: a line at the footer's start.
  The light red is the canvas's (`danger-bg` `#fde8e8`, `-fg` `#a1211b`, `-solid` `#c2362e`). The
  application frame's page edge is 32px.

## [3.27.0] - 2026-12-15

**`FormDialog` counts its fields as a person does** (the template pilot's finding). Additive.

### Added

- **`Field`** writes `data-ui-form-field` on its root: the field `FormDialog` counts without a grid.

### Fixed

- **`FormDialog`'s width**: only the innermost grid cells that hold a control count (a cell around
  a nested grid is not a field, a `ReadOnlyValue` cell never was); without a grid the `Field`s
  holding a control, else the controls with an input that is its own combobox counted once and a
  radio group once. A dialog of two controls and a read-only value is 480px.

## [3.26.0] - 2026-12-15

**Markers for the design standard's check and the template pilot's findings.** Additive; a 3.25
caller changes nothing it did not ask for, apart from the read-only value's spacing below.

### Added

- **`MoneyText`**: an amount as text, `formatMoney`'s "1.234,56 TL", marked `data-qa-kind="money"`.
- **`DataTableColumn.isMoney`**: a numeric column whose cells carry `data-qa-kind="money"`.
- **`data-qa-kind="money"`** on `Price`; **`data-qa-native`** on `FileUpload` (the file picker) and on
  `ExportActions`' print button: controls that open an operating-system dialog, which
  `@handijitcom/qa`'s "button without effect" rule skips.
- **`RecordHeader.headingLevel`** (1 or 2): a record's title inside an application frame whose top
  bar is the `h1`.

### Fixed

- **`ReadOnlyValue`**: the value sits at a field's label-to-control distance (8px); it took a
  control's 40px height and stood ~30px under its label.

## [3.25.0] - 2026-12-15

**The parts of the Han Dijit design standard** (TASARIM §3–§9, STANDART_PLANI S2). Additive; a 3.24
caller changes nothing.

### Added

- **Status colours:** `success-*` and `warning-*` token families (bg, fg, line, solid, on-solid) and
  the `neutral-bg` / `neutral-fg` role in both themes, the `success` and `warning` scales (green 156°,
  amber 62°); every pair contrast-gated. SCSS `$success-*`, `$warning-*`, `$neutral-*`,
  `tint(success | warning | status-neutral)`.
- **Application density:** `data-density="app"` sets body text to 14px (`tokens.css`), the medium
  primary button to 44px and a `Table` row to 52px with body-size cells.
- **`FormGrid`** + **`FormGridItem`** (12 columns, spans 3/4/6/12, container-query collapse),
  **`FormDialog`** (width from its field count, sticky footer, Escape yes / backdrop no, unsaved-change
  question; `countFormFields`, `formDialogSize`, `FORM_DIALOG_MAX_FIELDS`), **`ReadOnlyValue`**,
  **`StatusBadge`** (`StatusTone`), **`StatusTabs`**, **`RecordHeader`** (`RecordStage`, stage bar),
  **`NextStepBar`** (`NextStep`).
- **`Button.disabledReason`**: a passive button that stays focusable and says why.
- **`Modal.size`** `compact` (480), `standard` (640), `document` (1040) and
  **`Modal.isBackdropDismissable`**; `ModalSize` type.
- **Formatters:** `formatMoney`, `formatNumber`, `formatPercent`, `formatDate`, `formatDateTime`,
  `formatPhone`, `formatPlate`, `formatIban`, `EMPTY_VALUE`.
- **`UiLabels.formDialog`** and **`UiLabels.moreActions`**.
- **`@handijitcom/ui/commerce`**: the storefront components re-exported from their own entry.

### Deprecated

- Importing the storefront components (product parts, facets, mega menu, hero slider, ticker…) from
  the root entry: use `@handijitcom/ui/commerce`. 4.0 removes them from the root.
- `PanelForm` for a new form: use `FormGrid` (no 68ch limit).

## [3.24.0] - 2026-12-15

**A number written as it is.** Additive; a 3.23 caller changes nothing.

### Added

- **`ScaledInput.isGrouped`** (default true): false leaves the whole part ungrouped at rest, for a
  number that is no quantity (a model year reads "2019", never "2.019"; audit N06).

## [3.23.0] - 2026-12-14

**The name of a select is its label.** Additive; a 3.22 caller changes nothing, a `Combobox` in a
form passes its field's label.

### Added

- **`Combobox.label`**: the control's accessible name, its field's label. A `Field`'s
  `<label for>` cannot name the trigger (the trigger names itself), so a combobox in a form was
  named by its placeholder ("Seçin"). Left out, the name stays `labels.placeholder`.

### Fixed

- **`Select`, `Combobox`, `TreeSelect`**: the trigger's accessible name was its label AND the chosen
  value (`aria-labelledby` named both, "Durum Tümü"), and the value a screen reader reads from the
  trigger's text carried the label too. The name is now the label alone and the trigger's text is
  the value alone: the label moved out of the trigger into a hidden element that only names it.

## [3.22.0] - 2026-12-14

**The page baseline.** Additive; a 3.21 caller changes nothing.

### Added

- **`@handijitcom/ui/document.css`**: the page baseline of an application that owns the whole
  document (a desktop program's renderer): `:where(html)` takes the `body` role (family, size,
  weight, stretch, line height, letter spacing), the text colour and the page ground, and
  `:where(body)` drops the browser's margin. Zero specificity, no token declared; generated from
  the design tokens beside `tokens.css` and `fonts.css`. Without it, text outside a component's
  own role (a table cell, a note, a trial counter) fell back to the browser's serif in an
  Electron renderer.

## [3.21.0] - 2026-12-13

**A signature pad.** Additive; a 3.20 caller changes nothing.

### Added

- **`SignaturePad`** (`@handijitcom/ui/signature-pad`) — sign with a mouse, a pen or a finger
  (Pointer Events on a `<canvas>`, no library), take the last stroke back, wipe the
  pad, and export the signature as a PNG `Blob` or data URL at `width` × `height`
  through a `ref` (`SignaturePadHandle`: `toBlob`, `toDataURL`, `isEmpty`, `clear`, `undo`).
  Strokes are kept in the exported pixels (`value` / `defaultValue` / `onChange`); the screen ink
  follows the theme, the export draws `exportInk` on a transparent ground or `background`.
  `isDisabled`, `isReadOnly`, `Field`'s `id` / `aria-invalid` / `aria-describedby`; the pad is an
  image named by `labels.label` and described by the hint while empty. Every text comes
  from the required `labels` prop (`label`, `hint`, `clear`, `undo`). New types
  `SignaturePadHandle`, `SignaturePadLabels`, `SignatureStroke`, `SignaturePoint`,
  `SignatureExportOptions`.
- Tests: `jest.setup.ts` stubs `HTMLCanvasElement.getContext` (null, without jsdom's log); a
  test that looks at the drawing spies on it with a recording context.

## [3.20.0] - 2026-12-06

**A row says why it is listed.** Additive; a 3.19 caller changes nothing.

### Added

- **`ProductRow.note`** — one muted line under the name, in the caption size with an ellipsis (its
  tooltip the full text when it is a string): why the row is listed, such as the part number an
  equivalent shares ("Ortak numara: 504255295").

## [3.19.0] - 2026-12-05

**A one-row category bar.** Additive; a 3.18 caller changes nothing.

### Added

- **`MegaMenu.hasOverflowMenu`** — the bar stays on one row: the items that do not fit move, from
  the end, into a "More" dropdown listing them as the drawer does (a link, or a section that
  opens in place). Measured on a hidden copy of the bar with a `ResizeObserver`, as `AppShell`'s
  top menu does (`countFittingItems`); "More" is on the bar's keys (←/→/Home/End, ↓ enters it,
  Escape returns to it), opens on a resting mouse pointer, says `aria-expanded` and carries the
  active mark when the current page is inside it. Off by default (the items wrap). New label
  `UiLabels.megaMenu.more` and `MegaMenuLabels.more`.

## [3.18.0] - 2026-12-05

**Printed lists and the brand surface.** Additive; a 3.17 caller changes nothing.

### Added

- **`DataTableColumn.isPrintHidden`** — the column stays off paper (a row's action buttons, a
  detail link, a selection box).

### Fixed

- **`DataTable` print** — the sort arrows are no longer printed next to the header labels.
- **`ExportActions` print** — the Copy / Excel / PDF / Print buttons are hidden on paper.
- **`Heading` and `EmptyState` on a `BrandSurface`** — they read `data-ui-brand-surface` and are
  white (`on-primary`, 5.03:1 on cobalt) instead of the page's ink and secondary grey (about
  3.7:1 and 1.4:1); the empty state's icon disc takes the surface's hairline. On paper they print
  in ink.
- **`AppShell` `TopNav`** — a `ResizeObserver` callback that arrives after the menu unmounted
  (signing out) no longer throws `Cannot read properties of null (reading 'querySelectorAll')`.

## [3.17.0] - 2026-12-05

**A guided tour.** Additive; a 3.16 caller changes nothing.

### Added

- **`Tour`** (`@handijitcom/ui/tour`) — an onboarding walkthrough: a dimmed page with a spotlight
  around one element at a time and a card beside it (title, text, "2 / 7", back, next or finish,
  skip). Controlled and router-agnostic: `steps`, `isOpen`, `stepIndex` + `onStepChange` (or
  `defaultStepIndex`), `onClose(reason, index)` with `finish` · `skip` · `escape`. A step takes
  `id`, `target` (CSS selector, element getter or `null` for a centred card), `title`,
  `content`, `placement`, `spotlightPadding`, `isTargetInteractive` and `actionLabel`. A missing
  or hidden target is skipped and left out of the count; the target is scrolled below
  `--ui-header-height`; the spotlight follows scrolling and resizing; the card docks at the
  bottom (or top) at phone width; `Escape`, `←`/`→`, `Tab` kept in the card, focus in and back;
  reduced motion; hidden in print. New types `TourStep`, `TourTarget`, `TourCloseReason`,
  `TourLabels`; new label group `UiLabels.tour` (`next`, `back`, `finish`, `skip`, `progress`).

## [3.16.0] - 2026-12-05

**A light plate for third-party images.** Additive; a 3.15 caller changes nothing.

### Added

- **`LogoPlate`** (`@handijitcom/ui/logo-plate`) — an image (a logo, a partner's mark) on a plate
  that stays light in both themes, so a dark mark stays legible on a dark page. A
  `data-theme="light"` island: the white ground and the hairline are the light theme's tokens. The
  image keeps its proportions up to a maximum width (`object-fit: contain`) and is never filtered.
  Props: `src`, `alt` (required), `size` (`sm` 20px · `md` 28px · `lg` 40px image height),
  `align` (`start` · `center`), `title`, `loading` (default `lazy`), `decoding` (default
  `async`). Server-safe. New types `LogoPlateSize`, `LogoPlateAlign`.

## [3.15.0] - 2026-12-05

**The utility strip on its own, and the drawer button hidden on wide screens again.** Additive; a
3.14 caller changes nothing.

### Added

- **`UtilityBar`** (`@handijitcom/ui/utility-bar`) — the thin strip above a header that `AppShell
layout="top"` drew, as a public component for pages without the shell: `start` and `end` slots,
  a dark-theme island by default or the page's theme with `tone="page"`, `isContained` to line it
  up with a `PageContainer` (`containerSize`: `narrow` · `default` · `wide` · `full`, the same
  widths and side padding), `isWrapping` for narrow screens, a `ref` on its root. Server-safe.
  Draws nothing without content. New types `UtilityBarTone`, `UtilityBarBreakpoint`.
- **`UtilityBarItem`** — an icon and a short text, or a link with `href` (through the provider's
  link component, `linkProps`); `hideBelow="tablet" | "mobile"` drops it on narrow screens.

### Changed

- `AppShell layout="top"` draws `utilityBar` with `UtilityBar`: one implementation, the same
  look. An app that imports per-component CSS adds `components/UtilityBar/style.css` next to
  `AppShell`'s.

### Fixed

- **`AppShell`'s menu button showed on wide screens** (3.14, most visibly in `layout="top"`): its
  hide rule was one class, and `IconButton`'s one-class `display: inline-flex` came later. The
  rule now has two classes. The same latent fight is fixed for `PasswordInput`'s toggle,
  `SearchField`'s clear button and `ChatThread`'s "latest" button (`position: absolute` against
  `IconButton`'s `relative`). A style test now fails for any class given to an `IconButton` that
  changes its `display` or `position` at one class.

## [3.14.0] - 2026-12-05

**A top-navigation layout and three generic pieces for it.** Additive; a 3.13 caller changes
nothing (`AppShell`'s `layout` defaults to `side`, drawn as before).

### Added

- **`AppShell layout="top"`** — a utility strip (`utilityBar={{ start, end }}`, a dark-theme
  island), a header row (`brand`, a `search` that takes the free width, `actions`), a horizontal
  menu row and an optional full-width `announcement` row above the full-width content. The same
  `AppShellNav` data draws as one row: items with the icon above the label (`navItemLayout="stacked"`,
  default) or inline; a group opens its links in a `Popover` dropdown (click, Enter, Space or ↓;
  ↑/↓/Home/End inside; Escape, outside click, Tab out or a followed link close it), ←/→/Home/End
  move along the row; the current link is `aria-current="page"`, the group or "More" holding it
  `aria-current="true"`. Entries that do not fit move into a "More" dropdown, measured on a hidden
  copy of the row with a `ResizeObserver` (`countFittingItems`). At the tablet width and below the
  menu row moves into the side layout's drawer. The menu row is sticky above the tablet width, the
  header row below it; `--ui-header-height` is the sticky band's measured height and
  `--app-sidebar-width` is `0`. New types `AppShellLayout`, `AppShellUtilityBar`,
  `AppShellNavItemLayout`; new label `appShell.more`.
- **`Ticker`** (`@handijitcom/ui/ticker`) — a strip of short notices (text or links) that scrolls
  without end: an optional leading `Badge` (`label`, `tone`), `speed` in pixels a second, a
  pause/play button, paused under the pointer and on focus. With `prefers-reduced-motion` it shows
  one notice at a time, rotating every `interval`, still pausable. One list for a screen reader, no
  live region; no items draw nothing. Labels `ticker.label`, `pause`, `play`.
- **`HeroSlider`** (`@handijitcom/ui/hero-slider`) — wide slides with a `<picture>` (wide `src`,
  narrow `narrowSrc`, `alt`), optional link and overlay `content`, `aspectRatio` per breakpoint,
  arrows, dots, ←/→, swipe, and autoplay (`interval`, `isAutoplay`) with a pause button; it holds
  still under the pointer, on focus, off screen, in a hidden tab and with reduced motion. First
  image eager, the rest lazy; APG carousel roles. Labels under `heroSlider`. Its own entry rather
  than a `Carousel` option: `Carousel` is a multi-card rail driven by its scroll position.
- **`ExportActions`** (`@handijitcom/ui/export-actions`) — Copy / Excel / PDF / Print buttons, each
  drawn only when its callback is given, a busy state per button while its promise is pending,
  `isIconOnly`, `size`, `isDisabled`. UI only; it makes no file. Labels under `exportActions`.
- Helpers behind them, unit tested: `countFittingItems`, `shouldAutoplay`, `wrapIndex`,
  `marqueeDuration`, `aspectRatioStyle`; the `ui-marquee` keyframes (`$anim-marquee` in the SCSS
  API).

## [3.13.0] - 2026-11-30

**A client's own logo in `BrandLockup`.** Additive; a 3.12 caller changes nothing.

### Added

- **`BrandLockup isWordmark`** — for a logo that writes the name itself: the mark keeps the
  proportions of the `<img>` / `<svg>` it is given (its `width` and `height`) instead of the
  square slot, and the name is visually hidden; it stays the lockup's accessible name and the
  link's. Without a `logo` the flag does nothing (the tile and the written name stay).
- **`BrandLockup logoDark`** — the client's negative logo file, drawn instead of `logo` in the
  dark theme. It follows the closest `data-theme` (root or island) and, without one, the system
  setting, exactly like the tokens; on paper (`@media print`) `logo` always prints. Both files
  are rendered and CSS shows one, so the server's HTML is right before any script runs.

## [3.12.0] - 2026-11-29

**No border inside a border.** A `DataTable` in a `Panel` or a `Card` drew its own frame inside
the container's. Additive; a 3.11 caller changes nothing unless the table sat directly in a flush
panel or a card, where the inner frame now goes (the fix).

### Added

- **`DataTable hasFrame`** (default `true`). `false` drops the table's own hairline, radius and
  surface; the head's fill and rule, the row dividers, the sticky columns and their shadows stay,
  and the last row's divider goes (it doubled the container's edge).
- **`data-ui-flush`** — written by `Panel isFlush` on its body and by `Card` (no padding of its
  own). A framed table box DIRECTLY inside drops its frame by itself: `DataTable` (with or without
  the column menu; the menu's toolbar keeps a gutter), `TableScroller hasFrame`, `SkeletonTable`,
  `SkeletonProductRow`. The selector is `:where([data-ui-flush]) > …`, so a caller's class still
  wins; an application's own flush container may carry the attribute too.
- SCSS mixin **`inside-flush`** for an application's own framed box.

### Checked

- `Table`, `SpecTable`, `PartNumberList`, `TotalsList` and `InstallmentTable` draw no outer frame
  (row dividers only), so they need no rule; a style test keeps it that way.

## [3.11.0] - 2026-11-29

**Three gaps the parts portal hit with 3.10.0.** Additive; a 3.10 caller changes nothing.

### Added

- **`Drawer` `size="xl"`** — 960px, the width of a product quick view beside the list it was
  opened from; the window's width under 960px and on a phone. `sm` / `md` / `lg` are unchanged.
- **`FacetOption.media`** — a leading picture before an option's label (a `VehicleTypeTile
size="xs"`, a brand mark), in checkbox, radio and link mode. The row and the control centre on
  it, the count stays at the end; the picture is hidden from assistive technology (the label is
  the option's name), so pass a tile without `details` or `href`.

### Fixed

- **`AddToCart size="sm"` in a table cell:** a table measured the row's min-content ~29px narrower
  than it drew it, so the portal's sticky action cell cut "Sepete ekle". The row is now exactly
  its content's width (`inline-size` and `min-inline-size: max-content`) and the box, the button
  and the status never flex (`flex: none`, the box `inline-size: max-content`): min-content,
  max-content and the drawn width are one number. `md` / `lg` keep filling a card and wrapping
  in a narrow one.

## [3.10.0] - 2026-11-29

**The parts portal's round 2.** A white surface mode, one price anatomy, card instalments, the
favourite, vehicle pictures, the cart state of add to cart, a wider catalogue table and the page
layout. Everything is additive; a 3.9 caller changes nothing (two visible defaults below).

### Added

- **Flat surface mode** (`@handijitcom/ui/design`): `<html data-surface="flat">` makes the light
  page white like its cards, separated by a 1px neutral grey `border`; secondary grounds and every
  ink neutral become greys of the same role (`bg-page` `#ffffff`, `bg-surface` `#ffffff`,
  `bg-raised` `#f7f7f7`, `bg-inset` `#f2f2f2`, `bg-overlay` `#ffffff`, `bg-disabled` `#f2f2f2`,
  `border` `#e3e3e3`, `border-strong` `#d2d2d2`, `border-control` `#898989`, `text` `#161616`,
  `text-2` `#5b5b5b`, `text-3` `#6f6f6f`, `text-disabled` `#ababab`). The dark theme and a page
  without the attribute are unchanged. New exports `surfaces`, `SURFACE_ATTRIBUTE` and the types
  `SurfaceName`, `SurfaceToken`, `SurfaceTheme`, `Surfaces`; `tokens.json` carries `surfaces` and
  `surfaceAttribute`. Every light gate holds on it and the contrast gate measures it as a third
  theme (318 pairs).
- **`favorite` colour token** (light `#b57700`, dark `#f7be2b`; 3:1 on every ground in both themes
  and on the flat grounds) — the palette's one gold, tied to `FavoriteToggle`.
- **`FavoriteToggle`** — outline heart (or star) at rest, filled gold when active; a toggle button
  with `aria-pressed`, `isLoading`, `variant` `ghost` / `secondary`, `size` `sm` / `md`.
- **`VehicleTypeTile`** — a transparent PNG in a white rounded 3:2 box in both themes, sizes `xs`
  48 · `sm` 72 · `md` 112 · `lg` 160px and `fill`; `details` (segment, models, engines, years,
  product count — yours) in its tooltip; `href`, `hasCaption`. **`VehicleTypeList`** takes items
  with pictures and draws them with `variant="tile"` (`tileSize`), then a "+N" box.
- **`DealerPrice`** — the B2B price anatomy: net excluding VAT, the VAT-included net, the list
  price (excl. / incl.) struck, discount percent and amount badges, the breakdown in a tooltip
  (`sm`, `md`) or an expandable section (`lg`); `sm` is the two-line table cell; `align="end"`;
  `signIn` for a visitor. Texts in `labels.dealerPrice`.
- **`InstallmentTable`** — card family × instalment count, monthly over total, the lowest total of
  a count marked "best" (tint, icon, word); a family selector in a narrow container (container
  query; `layout` `auto` / `table` / `compact`); loading and empty states. Texts in
  `labels.installments`.
- **`AddToCart`**: `size="lg"`; `quantityInCart` ("Sepette 3"), `onUpdate` (the box edits the
  cart, the button becomes the status), `onRemove`; a short confirmation and an announcement when
  the cart grows (no motion with reduced motion). New labels `product.inCart`,
  `product.removeFromCart`, `product.added`.
- **`StatStrip`** `variant="card"` (its own card surface, labels on one line with an ellipsis and
  the full text in `title`) and `hint`, a second line under the label.
- **`DataTable`**: `column.sticky: 'start' | 'end'` (several of each, offsets measured), scroll-edge
  shadows while content is hidden on a side, `defaultColumnState`, `skeletonRows`, `column.title`
  (a string or a function of the labels) for the column menu.
- **`productColumns`**: the image and the part number stick to the start edge and the action to
  the end edge; `listPrice`, `discount` and `favorite` columns; `ProductRowData.preview` — a larger
  image beside the thumbnail under a mouse pointer; every column named in the column menu. Labels
  `product.listPrice`, `product.discount`, `product.favoriteColumn`, `product.favorite`.
- **`ProductCard`** and **`ProductRow`**: `favorite` and `compare` slots.
- **Skeleton shapes** `SkeletonProductCard`, `SkeletonProductRow`, `SkeletonProductDetail`,
  `SkeletonStatCard`.
- **`PageContainer`** (content width `narrow` 880 · `default` 1280 · `wide` 1536 · `full`, side
  padding 24 / 16px, `spacing` between sections) and **`PageSection`** (an optional
  `SectionHeader` naming the region, one spacing rule inside). `SectionHeader` takes an `id`.
- **`Tooltip`**: `isPointerOnly` (no tab stop, no focus or touch opening — for a copy of a
  decorative image) and `bubbleClassName`.
- **`QuantityStepper`**: its outer height is a hook, `--ui-stepper-height`.
- SCSS aliases `$favorite`, `$media-white`, `$anim-confirm`; the `ui-confirm` keyframes.

### Fixed

- **`AddToCart`**: the quantity box and the button were 34 and 32px (sm) or 34 and 40px (md) — they
  are equally tall at every size now; the row no longer shrinks below its content, so a table cell
  widens to it instead of cutting the "+" off; a narrow card puts the button on a second line.
- **`FacetSection`**: the title is one line with an ellipsis; the room of "Temizle" is kept
  whenever the section can be cleared, so picking a filter inside an open section no longer wraps
  the title or moves the count.
- **`FacetSidebar`**: "Tümünü temizle (n)" is text only on the title's line (no floating clear
  icon), never wrapped; the header keeps its height when the button appears.
- **`Gallery`** full-screen view: the image is laid over the stage, inset by the margins, so it is
  centred and never taller than the window whatever the image element brings; the arrows sit
  beside it on a wide window and never take room from it.
- **`DataTableColumnMenu`** listed columns whose heading is a component by their key
  ("partNumber"); it reads `column.title` first now.
- **`DataTable`** row activation ignores the ARIA widgets inside a row (spinbutton, checkbox,
  switch, slider, combobox, menuitem, link), `summary`, `data-ui-row-ignore` and a click that ends
  a text selection.
- **`useUiTokens`** re-reads its values when `data-surface` changes.

### Visible defaults

- `productColumns`: the image, the part number and the action columns are sticky.
- `StatStrip` labels and hints carry their text in `title`.

## [3.9.1] - 2026-11-29

**Components back on the type scale.** Fixes from the parts portal's storefront audit; nothing to
change for a 3.9.0 caller. The scale is 12 · 13 · 15 · 18 · 22 · 28 · 32px at 400 · 500 · 600, and a
style test now holds every compiled stylesheet to it.

### Fixed

- **`Button` `md` label 14px → 15px** (`body`); it was derived between `small` and `body`, off the
  scale. Heights unchanged (sm 13px · md 15px · lg 15px).
- **`Price`** amounts are semibold (600, was 700); sizes `sm` 15 · `md` 18 · `lg` 22 · `xl` 28 (`lg`
  and `xl` were both 30px); the currency symbol sits one scale step below its amount (13 · 15 · 18 ·
  22, was 0.75em) and takes the slot's size with `size="inherit"`; the discount badge is semibold.
- **`Table`** heading cells are semibold like `DataTable`'s (the browser drew them 700).
- **Truncated text carries its full text in `title`:** `Breadcrumb` crumbs (links too — "Ana sa…"
  at 390px), `ProductCard` brand, `ProductRow` / `productColumns` brand, `StatCard` context,
  `Chip`, `Select` / `Combobox` / `TreeSelect` values and options, `SegmentedControl`, `Steps`,
  `SummaryCard` description, `AppShell` title and navigation labels, `BrandLockup`, `UserMenu`,
  `CommandPalette`, `CompareTray`, `CopyField`, `CodeBadge`, `Directory`, `FileUpload`,
  `BulkPasteInput`, `SearchField` suggestions.
- **`Carousel` / `ProductCarousel`** draw no arrows while every item fits (two disabled arrows
  beside one card read as broken); they come back when the rail overflows (resize, more items).
- Off-scale values elsewhere: `SectionHeader` `lg` 30 → 28px and `sm` on `title-4`; `Stat` plain
  value 30px bold → 28px semibold (`--ui-stat-value-weight` restores 700); `CodeBadge` `lg` 30 →
  28px and its code medium (IBM Plex Mono ships no 700); `FilterToolbar` count and `Calendar` today
  semibold; the collapsed `AppShell` badge 10 → 12px; `EmptyState` icon on the icon scale (24px).

### Added

- **`__tests__/styles/type-scale.test.ts`** — every `font-size` / `font-weight` of every compiled
  stylesheet must be a scale role, `inherit` / `1em`, the 16px text-entry floor or an icon glyph
  size; the documented exceptions (mono optical step of inline code, chat reading size, icon glyphs
  scaled to a label, a logo monogram, SVG chart ticks) are listed with their reasons.

## [3.9.0] - 2026-11-29

**`SearchField`, the storefront search.** Additive; nothing to change for a 3.8.0 caller. A minor
release: a new component and the `labels.searchField` texts.

### Added

- **`SearchField`** — a search field (icon, clear button, no caret: the portal's header search
  looked like a select) inside a GET form that works without JavaScript (`name`, default `q`;
  `action`; Enter submits the typed query, `onSubmit` may route it). Grouped suggestions
  (`groups: { id, label, items: { id, label, description?, href, icon?, image?, linkProps? }[] }[]`)
  in a raised panel as wide as the field (at least 20rem, within a phone's width), the match marked
  (`highlight`, the query by default). `onQueryChange` with `debounceMs`, `isLoading`,
  `emptyMessage`, `footer`, `onSelect`. Combobox / listbox ARIA: ↑/↓ across groups with
  `aria-activedescendant`, Enter opens the active suggestion or submits, Escape closes then
  clears; a press outside and leaving close it; results and loading are announced. `hasShortcut`:
  "/" and Ctrl/⌘ K focus the field, with a `Kbd` hint. `size` `md` · `lg`. No motion under reduced
  motion; forced colours mark the active suggestion with the system highlight.
- **`labels.searchField`** — `clear`, `loading`, `results`.

## [3.8.0] - 2026-11-29

**The B2B product parts.** Additive; nothing to change for a 3.7.0 caller. A minor release: new
components, one helper and the `labels.product` texts.

### Added

- **`ProductCard`** — a product in a grid: a 4:3 image drawn `contain` on a sunken ground, brand and
  badges on one line, the name in two lines (its room kept, the full name in the tooltip), the
  copyable part number, the vehicle types (two + "+N"), and at the foot the stock, the price block
  (`price`: a `Price` with list and discount) or the visitor's `signIn` prompt, and the `action`
  row. Every card of a row is as tall as the row and its foot sits at the bottom.
- **`ProductRow`** — the same product on one line outside a table (`as="li"` in a list), stacking
  under its image on a phone; `signIn` replaces stock and price for a visitor.
- **`productColumns(options)`** — the product table's columns for `DataTable` (image 40px · part
  number, never hidden · name and types · brand · stock · price, end-aligned tabular · action);
  `signIn` merges stock and price into one visitor column; `labels`, `omit`.
- **`StockStatus`** — `available` · `limited` · `unavailable` in colour, dot shape and words, the
  warehouse `breakdown` in a tooltip.
- **`VehicleTypeList`** — types on one line, the first `max` then "+N" read as words.
- **`AddToCart`** — the quantity box and the add-to-cart button; `onAdd(quantity)`, controlled or
  not, `isDisabled`, `isLoading`, `size`.
- **`SpecTable`** — specifications in two aligned columns, no zebra; `isTechnical` values in mono.
- **`PartNumberList`** — kind · brand · copyable number in a table.
- **`StatusCell`** — one primary state per cell; secondary states as icons with a tooltip and their
  words for a screen reader.
- **`labels.product`** — `addToCart`, `quantity`, `vehicleTypes`, `moreVehicleTypes`, the table
  headings (`image`, `partNumber`, `name`, `brand`, `stock`, `price`, `access`, `action`) and
  `numberType`, `number`.

## [3.7.0] - 2026-11-29

**The design-system round of the parts portal's review.** The owner found the interface
undisciplined: cards the colour of the page, borders inside borders, text sized by hand on every
screen, labels in mono capitals that broke onto two lines, a tab line floating above its rule, a
mega menu 70% empty. This release fixes the causes in the system. The API is additive (new
components, props and tokens, nothing removed or renamed); some defaults change how things look —
listed under **Changed**, each with what a consumer sees.

### Added

- **`Heading`** — a heading whose look is chosen apart from its level: `level` 1–6 (the element),
  `size` `xl` 32 · `lg` 28 · `md` 22 · `sm` 18 · `xs` 15 (defaults follow the level), `maxLines`
  (ellipsis, the string in `title`). Archivo 600 at normal width.
- **`Text`** — `variant` `body` · `small` · `caption` · `label` (13px medium, `text-2`, never
  capitals) · `numeric` (tabular, one line) · `code` (mono, for part numbers and codes only);
  `weight` `regular` · `medium` · `semibold`; `tone` `default` · `secondary` · `tertiary` ·
  `success` · `danger` · `inherit`; `as`, `isNumeric`, `maxLines`, `title`, `htmlFor`, `dateTime`.
- **`StatCard`** — the one KPI pattern: a one-line label (ellipsis + tooltip) with its icon at the
  end, a one-line 22px value in tabular figures (`size="sm"` 18px), the change (`delta`, `trend`,
  `isUpPositive`) and one line of `description`; `tone="danger"` for an amount that needs action.
  Reads the `--ui-stat-*` hooks.
- **Design: `title-1` … `title-5`** type roles (32 / 28 / 22 / 18 / 15px, Archivo 600, normal
  width) — 25 new `--hd-type-title-*` custom properties.
- **`Alert` `variant="inline"`** — the tint without its frame and with tighter padding, for a note
  inside a card or a panel.
- **`Tabs`** `variant="card"` (strip and panel on one surface), `size="lg"` (15px tabs),
  `isEveryPanelRendered` (every panel in the HTML, hidden but the selected one; each tab
  `aria-controls` its own) and `isHashSynced` (the selected tab follows and writes `#<id>`).
- **`MegaMenu` link `count`** — the products of a sub-category at the link's end.
- **`Price` `size="inherit"`** — the price takes its slot's size, family and weight.
- **`DescriptionList` (`/chat`) `valueAlign="end"`** — values against the end edge in tabular
  figures.
- **SCSS API:** `text-truncate`, `line-clamp($lines, $reserve)`, `nav-indicator($side, $inset)`,
  `nav-indicator-active`, `count-text`, `$heading-roles`.
- **Hooks:** `--ui-overline-transform`, `--ui-overline-tracking`, `--ui-facet-clear-width`.

### Changed

- **Light page `bg-page` `#fafbfe` → `#eef2f9`** (4.1 ΔE under the white surface; it was 1.25).
  Cards and panels now separate from the page by their fill. A gate test holds page/surface at
  ≥ 4 ΔE in both themes (dark is unchanged at 4.08). An application that wants the old page writes
  `--hd-bg-page: #fafbfe` in its own light rule.
- **Light `text-3` `#677083` → `#626c7f`**, so tertiary text keeps 4.5:1 on the darker page
  (4.71:1) and now also in a well (4.62:1).
- **Overlines are labels:** 13px semibold `text-2` as written, no forced capitals or wide tracking
  (`overline` mixin: section and page overlines, sticky table heads, mega-menu column titles,
  app-shell group titles, applied-filter and notification leads, command-palette groups).
- **Interface headings use the `title` roles:** `PageHeader` 32px/600 (was the 30px/700 wide
  `h2`), `SectionHeader` 22px/600, `Modal`, `EmptyState`, `Directory` titles 18px/600.
- **One active-navigation mark:** a straight 2px `primary` line. `Tabs`: the line sits on the
  strip's rule (it floated 12px above it) and spans the tab; tabs are 44px tall with 8/12px padding;
  the count is a 20px chip, cobalt on the selected tab. `MegaMenu` category: a straight line (the
  inset shadow curved up the rounded corners). `AppShell` side navigation: a 2px bar at the start of
  the active item, with its soft fill.
- **`MegaMenu` panel** is as wide as its content (one to three bounded columns, a lone long group
  split into them, never an empty column) and hangs under its category, kept inside the bar; it
  spanned the whole bar. The feature slot sits on a sunken block; elevation `shadow-2` (menus).
- **`Stat` `variant="card"` is drawn by `StatCard`** (label on one line, 22px value instead of
  30px bold); `plain` and `inline` are unchanged.
- **`FacetSection`:** "Temizle" sits in the header row (it took a line under it); radio rows are
  checkbox rows (one flat hover — the radio's own inset fill drew bands above and below the hovered
  row); every count, the selection count included, is a plain secondary figure with no pill.
  `Radio`'s own hover is the row veil and its count the same secondary figure.
- **`Price`** writes a negative amount with the true minus, "−₺1.229,00" (the hyphen was half a
  digit wide and sat low).

### Fixed

- **`FacetSidebar`** read "Tümünü temizle(1)": the space before the count was trimmed at the start
  of a flex item. The label and the count are one text node.

## [3.6.1] - 2026-11-28

**Chip labels keep the marks of Turkish letters.** A fix (X-03); nothing to change for a 3.6.0
caller.

### Fixed

- **`Chip` (and so `ChipGroup`) cut the dots above Turkish capitals.** The label clips for its
  ellipsis and the chip's line box is 1em, so the marks above Ö Ü İ Ğ and below Ş Ç fell outside
  it: "Ödeme bekleniyor" read "Odeme", "İptal edildi" read "Iptal", in `sm` and `md`. The label
  now has 0.25em of block padding, offset by a negative margin: the marks are inside its clip, the
  chip's height and the ellipsis are unchanged. `Badge`, `Button`, `Avatar` and `Price` set the
  same 1em line but do not clip their text; a style test now holds every ellipsis box in a
  stylesheet with `line-height: 1` to its own line height or that padding.

## [3.6.0] - 2026-11-28

**`NotificationCenter` shows the true unread count.** Additive; nothing to change for a 3.5.1
caller. A minor release: a new prop.

### Added

- **`NotificationCenter` `unreadCount`**: the badge, `labels.trigger(unread)` and "mark all read"
  were counted from `items` alone, so a caller that loads only the latest 30 notifications could not
  show how many are unread (PD-10). When given, `unreadCount` is the count (negative or fractional
  values are floored at 0); without it the count is taken from `items` as before.

## [3.5.1] - 2026-11-28

**`QuantityStepper` takes the digits its `max` allows.** A fix (PD-18); nothing to change for a
3.5.0 caller.

### Fixed

- **`QuantityStepper` cut every typed number to two digits.** Typing was limited by a fixed
  `slice(0, 2)` and the box had fixed widths (34 / 40 / 46px), so with `max={100000}` a typed
  100000 became 10. The box now takes as many digits as `max` has (two for the default 99, up to 15
  for an unbounded `max`) and grows with them in `ch` (never narrower than each size's two-digit
  box). A value out of range is clamped to `min` / `max` when it is committed (Enter or leaving the
  box), as before, instead of being cut while typing.

## [3.5.0] - 2026-11-28

**`TreeSelect` as a form field.** Additive; nothing to change for a 3.4.1 caller. A minor release:
`TreeSelect` gains props and `labels.treeSelect.clear` is a new label (no new export name).

### Added

- **`TreeSelect` `isDropdown`**: the trigger of `Select` / `Combobox` — `input-base`, `sm` / `md`,
  empty, open, invalid and disabled states, an optional leading `icon` and `isClearable` clear
  button (`labels.clear`, also `labels.treeSelect.clear` in `UiProvider`) — showing the selected
  node's path ("Fren sistemi › Balata"), or the chosen labels when `isMultiple`, else `placeholder`
  (default `labels.selectPlaceholder`). It opens the tree in a `Popover` as wide as the trigger
  (at least 240px), in a top layer inside a `Modal`; the search box takes the focus once the
  popover is shown, ↓ moves from it into the tree, the tree's keys stay as they were (↑ ↓ ← → Home
  End Enter Space), ↓ / ↑ on the trigger open it, Escape closes it and the focus returns to the
  trigger. A single choice closes it (choosing the selected node again keeps it: the clear button
  clears); a multiple choice stays open. It takes `Field`'s props (`id`, `required`,
  `aria-invalid`, `aria-describedby`) and `onBlur` (the trigger and the popover are one control),
  and reads the `--ui-picker-*` widths a `FilterToolbar` sets. The parts portal drew its own
  trigger, a secondary `Button` over a `Popover`, which looked like no other field (STF-17).
- **`TreeSelect` search**: ↓ in the search box moves the focus to the tree, inline too.

## [3.4.1] - 2026-11-28

**Pickers in a toolbar, a searchable combobox's focus and a popover's content.** Fixes found by the
parts portal's staff QA (STF-17, STF-24); nothing to change for a 3.4.0 caller. An application that
wrapped the selects in its `FilterToolbar` slot to give them a width can drop those wrappers.

### Fixed

- **A select in `FilterToolbar` spread over the whole row.** The toolbar's `width: auto` lost to the
  select's own `width: 100%`, which came later in the stylesheet, and the row did not wrap. `Select`
  and `Combobox` now read their width from `--ui-picker-width` (default `100%`, so a form column is
  unchanged) with `--ui-picker-min-width` / `--ui-picker-max-width`; the toolbar's control group
  sets `auto`, 140px and 240px, which reaches the app's own pickers in `children` as well, wrapped
  or not. The toolbar and its control group wrap: on a narrow screen the controls move under the
  count, aligned to the end, instead of pushing past the screen edge.
- **`Combobox` did not focus its search box when it opened (STF-24).** The focus was given while the
  panel was still hidden — `visibility: hidden` before it is measured, and inside a `Modal` its top
  layer not yet shown — and a browser does not focus a hidden box: the focus stayed on the trigger,
  typing was ignored and Enter took the first option. The search box is now focused once the panel
  is shown (as `Popover` and `Menu` already did), so typing filters and ↑ ↓ Enter work on the
  filtered list; closing returns the focus to the trigger. A key pressed on the trigger while the
  panel is open goes on to the search box, and ↓ / ↑ on the closed trigger open it. The bottom
  sheet still leaves the focus alone.
- **Content wider than a `Popover` stuck out past its edge (STF-17).** A child with a width of its
  own (a 360px panel in the 360px surface with its padding) overflowed, its search field ~5px past
  the border. Every direct child of the surface is now capped at its width.

## [3.4.0] - 2026-11-28

**Commerce building blocks for a storefront's catalogue, product page and header.** Additive;
nothing to change for a 3.3.1 caller. A minor release: eleven components and their types are new
public names (`check:api`), and five existing components gain options. Each new component has its
own subpath; the look and the behaviour mirror the parts storefront that ran on `@ahmetilhn/hanui`,
redrawn with this library's tokens (light and dark), its labels and its link component.

### Added

- **`FacetSidebar`** (`/facet-sidebar`): the filter column — a heading with "clear all (n)", sticky
  below `--ui-header-height` and scrolling inside itself; at tablet width and below it is hidden
  and the same sections open in a start-edge `Drawer` (`isDrawerOpen`) with clear and apply
  (`applyLabel`, "128 ürünü göster") buttons, closed by itself when the window widens.
- **`FacetSection`** (`/facet-section`): one collapsible filter group on `Disclosure` — `checkbox`,
  `radio`, `link` (the current one `aria-current="page"`) or `range` mode (two `MoneyInput`s in
  minor units, applied by a button or Enter), counts in tabular figures, a selection badge read as
  text, "show more" after `visibleCount` (a selected option is never folded away), a search field
  above `searchThreshold` (case- and accent-free), a clear button, or custom `children`. An option
  with `count: 0` that is not selected is disabled. Opens by itself while it holds a selection.
- **`AppliedFilters`** (`/applied-filters`): removable chips with their group ("Marka: Bosch"),
  `extraCount` for filters without a chip, "clear all"; focus moves to the chip that takes a
  removed one's place. Draws nothing when nothing is applied.
- **`FilterToolbar`** (`/filter-toolbar`): result count (a skeleton while loading), the
  narrow-screen filter button with its badge, sort, view (`table` / `cards`), density
  (`comfortable` / `compact`), page size — each shown when its props are given — and a slot for the
  app's own controls; optionally sticky.
- **`SortableList`** (`/sortable-list`): reordering by pointer drag or keyboard, without a library —
  a handle per item, Space grabs, arrows / Home / End move, Space drops, Escape cancels, Tab drops;
  every step announced; `onReorder` once, on the drop; `moveTo(index)` for "make cover";
  `layout="grid"` for image tiles. The arithmetic (`moveItem`, `nearestIndex`) is a pure helper.
- **`CodeText`** (`/code-text`): a calm inline code for part and OEM numbers (mono, tabular,
  no surface, select-all on click), optional copy with `labels.copyField`. Server-drawable unless
  copyable.
- **`BrandLockup`** (`/brand-lockup`): a client's mark — logo or an initial tile, name, tagline,
  three sizes, optionally the home link. Server-drawable.
- **`StickyActionBar`** (`/sticky-action-bar`): the page's main action kept in reach — a bottom bar
  on a phone, a docked bar on a wider screen — shown once its target has been scrolled past
  (`IntersectionObserver`; hidden on the server and without one), inert while hidden, and writing
  `--ui-sticky-bar-height` while shown.
- **`CompareTray`** (`/compare-tray`): the items picked for comparison in a tray fixed above the
  sticky bar — name chips with remove, "2/4", clear, compare as a link or an action, disabled with
  its reason below `minItems`.
- **`ProductCarousel`** (`/product-carousel`): a showcase rail on `Carousel` — heading, "see all",
  paging arrows named with the title, snap, responsive card counts, ←/→/Home/End between cards.
- **`MegaMenu`** (`/mega-menu`): a storefront header's category navigation — panels of
  sub-category columns with icons or thumbnails, a feature slot and "see all"; opened by click, ↓
  or a resting mouse pointer; ←/→/Home/End along the bar, Escape back to the button, closed by a
  press outside or by tabbing away; a drawer of sections on a narrow screen.
- **Options.** `DataTableColumn.align` (`start` / `end` / `center`, type `DataTableColumnAlign`) and
  `isNumeric` (end-aligned tabular figures); `Carousel.itemsPerView` (type
  `CarouselItemsPerView`) and `Carousel.header`; `Gallery.placeholder` and `Gallery.hasCounter`;
  `Steps.mobileLayout="row"`; `Table variant="spec"`; `AppShellNavLink.onClick` /
  `AppShellNavItem.onClick` (an action row such as sign-out). Defaults keep the 3.3 behaviour.
- **`--ui-overline-font`.** Every overline (`overline` mixin, `Eyebrow`, sticky table heads) reads
  the family from it; the body font (mono for `Eyebrow`) otherwise.
- **Labels.** `facets`, `appliedFilters`, `filterToolbar`, `sortableList`, `compareTray`,
  `productCarousel`, `megaMenu` on `UiLabels`; each component also takes a `labels` prop.

### Budgets

- The facade 58 → 67 kB (measured 66.03 kB) and `styles.css` 28.5 → 33 kB (32.61 kB): the eleven
  components and their sheets. No page pays either figure; each import is measured on its own:
  `FacetSidebar` + `FacetSection` 9.33 kB, `FilterToolbar` 8.57 kB, `MegaMenu` 5.24 kB,
  `ProductCarousel` 3.79 kB, `CompareTray` 2.6 kB, `AppliedFilters` 2.54 kB, `SortableList`
  2.12 kB, `CodeText` 1.09 kB, `StickyActionBar` 779 B, `BrandLockup` 647 B. "DataTable with
  DataTableColumnMenu" 7 → 7.3 kB (7.04 kB, the alignment classes); the table alone stays under
  3.3 kB (3.25 kB). Public API 217 → 250 names.

### Tests

- One suite per component (behaviour, keyboard, labels, focus after removal, pointer drag with
  measured boxes, the observer), the pure helpers, an axe scan of every new component in the
  scenario book and of the open states (drawer, panel), and the options. New files are held at
  100% coverage.

## [3.3.1] - 2026-11-28

**A dark page prints light.** A fix; nothing to change for a 3.3.0 caller. An application that
switched the theme to light before its own print button can drop that workaround.

### Fixed

- **Printing a dark page put light text on white paper.** Ctrl/Cmd+P printed the dark tokens.
  `tokens.css` now ends its themes with an `@media print` rule that redeclares the light theme and
  `color-scheme: light` for `:root:not([data-theme="light"])` and `[data-theme="dark"]`, as
  specific as the dark rules and after them: on paper `data-theme`, the stored choice and
  `prefers-color-scheme` all resolve to light, islands included. Generated by the token generator
  like the rest of the file; a test checks that every themed token maps to its light value.
- **The brand surface printed as a block of ink** (or, with background graphics off, as white text
  on white paper). On paper `BrandSurface` drops its cobalt fill, gradient, glow, dot grid and
  artwork and prints as a region framed in `border-strong` with `text`. What sits on it takes its
  page colours: `Eyebrow` (`text-2`, `border-strong` rules), the `ON_BRAND` button (`text` label
  and `border-strong` frame) and a `brand` `StatStrip` (no deep fill, `text` / `text-2`).

## [3.3.0] - 2026-11-28

**Print styles and a totals list, asked for by the parts portal.** Additive; nothing to change for
a 3.2.1 caller. A minor release because `TotalsList` adds public names (`check:api` records it).

### Added

- **`TotalsList`** (`@handijitcom/ui/totals-list`, type `TotalsListItem`): the "label → amount"
  totals of a cart, an order or an invoice as a native `<dl>`. Labels at the start, amounts at the
  end in tabular figures so the digits line up; an amount may be a `Price` (a negative discount
  too), text or an inline `Badge` ("Ücretsiz"); an `isTotal` row is emphasized below a divider.
  Items have `DescriptionList`'s `term` / `description` shape: the portal's `Panel` +
  `DescriptionList` totals switch with the import and one flag. `SummaryCard` stays a link card.
- **Print styles.** `AppShell` hides the sidebar, the top bar and the skip link and gives the
  content the full width. `Drawer`, `Modal` (and the dialogs on it), `BottomSheet`, `Popover`
  and the toasts never print. `DataTable` and `Table` print every row: no scroll box, cap or
  sticky header/column, the header repeated on each page, rows never broken across pages;
  `DataTable`'s column menu, bulk bar and windowing spacers are hidden.
- **A virtualized `DataTable` renders all of its rows while printing** (`beforeprint` or the
  `print` media query, rendered synchronously; `afterprint` restores the window). Headless PDF
  renderers that skip `beforeprint` are covered in the README.

### Budgets

- `styles.css` 28 → 28.5 kB (measured 28.22 kB: the print rules and the totals sheet); "only
  DataTable" 3 → 3.3 kB (3.15 kB: `usePrinting` and the table's print rules); new "only
  TotalsList" 500 B (358 B). The facade stays at 57 kB (56.95 kB).

### Tests

- `__tests__/styles/print.test.ts` compiles the stylesheets and checks each `@media print` rule
  (and the totals' alignment); `usePrinting`, the printing `DataTable` and `TotalsList` have unit
  tests; `TotalsList` is in the axe and gallery registries.

## [3.2.1] - 2026-11-28

**Defects found on the parts portal's screens.** Fixes and small additive props; nothing to change
for a 3.2.0 caller except the lira's place in `Price` (see Changed).

### Fixed

- **`AppShell` sidebar stopped short of a long page.** Its background and rule were painted by the
  viewport-tall sticky box, so they ended under the first screen (visible in a full-page view of a
  long list). The sidebar column now stretches to the page's height and paints them; an inner box
  is the sticky part (`position: sticky; top: 0; height: 100dvh`) with the brand, the links (which
  scroll on their own) and the toggle.
- **`AppShell` brand.** A brand link of an icon and a name (`<TextLink><Icon />Name</TextLink>`) had
  no gap between them; the brand slot (sidebar and drawer) now lines them up a gap apart.
  Following the brand link inside the narrow-window drawer now closes the drawer, as a nav link
  does.
- **`Gallery` arrows** were drawn squeezed and overlapping in a pill at the main image's
  bottom-left corner: `.iconButton`'s `position: relative` (same specificity, later in
  `styles.css`) beat the arrows' one-class `position: absolute`, so they fell into the flow under
  the image. They are now round 40px `IconButton`s centred on the image's left and right edges,
  shown on hover or focus under a mouse and always on touch; the full-screen view's arrows are the
  same buttons on the viewport's edges.
- **`Tabs` cut off on a narrow screen** with nothing saying that the strip went on. The strip fades
  out at each edge that hides tabs, a round scroll button sits on that edge under a mouse (out of
  the tab order, hidden from screen readers: the arrow keys already move through the tabs), and the
  selected tab is kept in view, now on the first paint too, by scrolling the strip only (until
  3.2.0 `scrollIntoView` was skipped on mount because it also scrolled the page).
- **`Breadcrumb` ran to the screen's edge on mobile** (a scrolling strip). At tablet-portrait width
  and below it stays on one line inside its box: a trail of more than three crumbs folds the
  middle ones into a "…" button that unfolds the whole trail (focus moves to the first revealed
  crumb), and the current page is cut with an ellipsis, its full text in `title`. No horizontal
  page overflow.
- **Subpath named exports were missing at run time.** `@handijitcom/ui/app-shell` declared
  `AppShellNav`, `AppShellNavGroup` and `AppShellNavItem` in its `.d.ts`, but its JavaScript
  (`import` and `require`) exported only `default`: under `preserveModules` a module that is not an
  entry keeps only what another module imports from it. Every component subpath is now a build
  entry, so it carries its full signature. The convention is unchanged and now documented: a
  subpath's **default export is its component, its parts and types are named exports**, as on the
  main entry (`import AppShell, { AppShellNav } from '@handijitcom/ui/app-shell'`), in Node, Vitest
  and bundlers alike. `npm run build` (`build-exports.mjs --check`) imports every subpath in both
  formats and fails on a missing name.

### Changed

- **`Price` writes "₺" before the amount**, as `@handijitcom/tr` `formatLira` does:
  "₺2.649,57", a negative "-₺0,05", no space (3.2.0: "2.649,57₺"). Any other symbol or code stays
  after the amount. The new `currencyPosition: 'prefix' | 'suffix'` (type `PriceCurrencyPosition`)
  overrides the default; `currencyPosition="suffix"` restores the 3.2.0 rendering.

### Added

- **Case opt-out for labels set in capitals by CSS.** Under `lang="tr"` the browser writes
  "Mann-Filter" as "MANN-FİLTER"; a brand or a proper name must not be capitalised by CSS.
  Capitals stay the default (3.x compatibility): `Eyebrow` `isUppercase={false}`, `PageHeader`
  `isEyebrowUppercase={false}`, `SectionHeader` `isOverlineUppercase={false}`, and the SCSS mixin
  `overline-as-written` (after `overline`) keep the text as written, with normal tracking.
- **`Breadcrumb` `expandLabel`** and **`UiLabels.breadcrumbExpand`**: the "…" button's name
  ("Tüm yolu göster"). Optional; without it the button is named by the crumbs it hides.

### Size

- Whole facade 55.54 → 56.59 kB (budget 56 → 57 kB); `styles.css` 27.18 → 27.86 kB (27.5 → 28
  kB): `Tabs`' fade, scroll buttons and strip-only scrolling, `Breadcrumb`'s fold, `Price`'s
  placement, the case opt-outs. `AppShell` + navigation 5.43 → 5.49 kB, its stylesheet 2.05 → 2.12
  kB; `Gallery` 3.38 kB (unchanged).
- Public API 214 → 215 names (`PriceCurrencyPosition`); SCSS API 214 → 215 (`overline-as-written`).

## [3.2.0] - 2026-11-28

**The application shell.** Every signed-in panel and desktop program was writing its own sidebar
frame; `AppShell` is that frame, on its own subpath. Additive: nothing changes for a 3.1 caller.

### Added

- **`AppShell`** (`@handijitcom/ui/app-shell`): `brand`, `navigation`, `sidebarFooter` (sidebar);
  `title`, `search`, `actions` (sticky top bar); the content in `<main>`. The sidebar (232px)
  collapses to a 56px icon rail: `isCollapsed` / `onCollapsedChange`, uncontrolled with
  `isDefaultCollapsed`; the consumer persists it. Below the tablet width it is a `Drawer` opened by
  a menu button, closed by a followed link or when the window grows. Skip link to `<main>` (no
  hash change), `header` / `nav` / `main` landmarks. Publishes `--app-sidebar-width` on `<html>`
  in CSS (for `ToastPortal`'s `inset`) and `--ui-header-height` (the top bar's measured height,
  read by the sticky components). Light and dark from the tokens; compact metrics.
- **`AppShellNav`**, **`AppShellNavItem`**, **`AppShellNavGroup`**: sections of links with icon,
  label and count (`badge`, "99+" above 99, read through `labels.appShell.badge`), the current
  page as `aria-current="page"` from `currentPath` (the longest matching `href`) or `isActive`,
  passive rows, nested groups that open and close (open while they hold the current page). Links
  render through `UiProvider`'s `linkComponent`; `linkProps` pass router props on. Types
  `AppShellNavLink`, `AppShellNavSection`, `AppShellNavProps`, `AppShellNavItemProps`,
  `AppShellNavGroupProps`, `AppShellLabels`.
- **`UserMenu`** (`@handijitcom/ui/user-menu`): avatar, name and `meta` opening a `Menu` of
  `MenuItem`s; only the avatar below the mobile width (the name is still read).
- **Labels** (`UiLabels.appShell`): `skipToContent`, `navigation`, `openNavigation`, `collapse`,
  `expand`, `badge`, `userMenu`.

### Size

- Whole facade 52.97 → 55.54 kB (budget 53.5 → 56 kB); `styles.css` 25.59 → 27.18 kB (26 → 27.5
  kB). What a page pays: `AppShell` + `AppShellNav` 5.43 kB, `UserMenu` 3.9 kB, the shell's
  stylesheet 2.05 kB.
- Public API 203 → 214 names (`scripts/api-baseline.txt`).

## [3.1.0] - 2026-11-27

**Dense data and ordering for a parts portal.** `DataTable` gains a data mode with column state, a
column menu (`DataTableColumnMenu`), density, keyboard rows and virtualization; four new
components arrive, each on its own subpath. Additive: nothing changes for a 3.0 caller.

### Added

- **`DataTable` data mode** (opt-in; children mode is unchanged and ignores these props):
  `rows` + `DataTableColumn.render(row, index)`, `getRowKey`; `columnState` /
  `onColumnStateChange` (`DataTableColumnState = { order, hidden }`, uncontrolled when omitted) and
  `DataTableColumn.isAlwaysVisible`; the `columnMenu` slot, drawn in a toolbar above the table;
  `density: 'compact' | 'comfortable'`; `onRowActivate` turns on
  keyboard row navigation (↑ ↓ Home End move a roving active row, Enter or a click activates; a
  click on a cell's own control does not); `isVirtualized` + `rowHeight` (36 compact / 48
  comfortable) draw only the rows in view with `aria-rowcount` / `aria-rowindex`, spacer rows and
  the sticky header, in a box capped by `hasViewportCap` or `--ui-data-table-max-height` (480px).
  New types `DataTableColumnState`, `DataTableDensity`; `DataTableColumn` takes the row type
  (`DataTableColumn<T = unknown>`).
- **`DataTableColumnMenu`** (`@handijitcom/ui/data-table-column-menu`): the column menu of a
  data-mode `DataTable` (visibility checkboxes, move up / down, in a `Popover`), passed as
  `columnMenu={<DataTableColumnMenu />}`. It edits the table's `columnState`, controlled or not;
  `labels` (`DataTableColumnMenuLabels`) override `UiLabels.dataTable`. A module of its own, so a
  `DataTable` without a menu does not bundle `Popover`, `Checkbox` and `IconButton`.
- **`Gallery`** (`@handijitcom/ui/gallery`): main image, thumbnails (roving focus, ← → Home End),
  hover zoom toward the pointer, a full-screen modal view with keys, swipe and click-to-zoom.
  `renderImage` is the platform adapter (`next/image`, an Electron loader); `index` /
  `onIndexChange` optional. Types `GalleryImage`, `GalleryImageVariant`,
  `GalleryRenderImageProps`, `GalleryLabels`.
- **`TreeSelect`** (`@handijitcom/ui/tree-select`): ARIA tree with expand / collapse, single or
  multiple choice (`isMultiple`), search that keeps matches with their opened ancestors, the APG
  keyboard (↑ ↓ ← → Home End Enter Space). Types `TreeSelectNode`, `TreeSelectProps`,
  `TreeSelectLabels`.
- **`NotificationCenter`** (`@handijitcom/ui/notification-center`): bell with an unread badge
  (99+), a panel grouped by day (today, yesterday, then the date), read / unread, "mark all read",
  "mark read", empty state. Presentational. Types `NotificationItem`, `NotificationCenterLabels`.
- **`BulkPasteInput`** (`@handijitcom/ui/bulk-paste-input`) and the pure **`parseBulkPaste`**:
  a pasted spreadsheet copy, CSV or list → `{ code, quantity, line }` rows and invalid lines with
  their reason; quantities in the data contract's grammar; `defaultQuantity`,
  `isMergingDuplicates`. The root entry exports the parser from a non-client module, callable on
  the server. Types `BulkPasteRow`, `BulkPasteResult`, `BulkPasteInvalidLine`,
  `BulkPasteInvalidReason`, `BulkPasteOptions`, `BulkPasteLabels`.
- **Labels** (`UiLabels`): `dataTable.columns / moveUp / moveDown`, `gallery.*`, `treeSelect.*`,
  `notificationCenter.*`, `bulkPaste.*`. As every label, given on the provider or as a prop; the
  README shows the Turkish set.

### Size

- Whole facade 45.45 → 52.97 kB (budget 46 → 53.5 kB); `styles.css` 24.22 → 25.59 kB (25 → 26 kB).
  What a page pays is its import: `DataTable` alone 2.85 kB (3.0: no data mode), with
  `DataTableColumnMenu` 6.66 kB, `Gallery` 3.38, `TreeSelect` 2.61, `NotificationCenter` 5.71,
  `BulkPasteInput` 2.03, `parseBulkPaste` 0.52 kB.
- Public API 179 → 203 names (`scripts/api-baseline.txt`).

## [3.0.0] - 2026-11-27

**Cobalt, coral and ink.** The palette is the brand's three colours plus red for danger: cobalt is
the interface and the brand surface, coral the conversion action, ink (`#091122`) and its lightness
steps every neutral. The navy band, the success and warning families, violet and magenta leave;
the chart series become tints of cobalt, coral and ink. A design test now fails on any hue outside
cobalt, coral and danger red. 2.0.0 and 2.0.1 were published with the navy band, so this is a
major; nothing removed is kept as an alias. Migration below, line by line.

### Breaking

- **Palette (`@handijitcom/ui/design`).** Removed: the scales `success`, `warning`, `violet`,
  `magenta` (`--hd-<scale>-*`, `scales.*`, `hues.*`, `ChromaticScaleName` members) and the colour
  roles `success-bg/-fg/-line/-solid/-on-solid`, `warning-bg/-fg/-line/-solid/-on-solid`,
  `band-bg`, `band-deep`, `band-line`, `band-line-strong`, `band-text`, `band-text-2`,
  `band-focus`, `band-edge`. `StatusName` is `'danger' | 'info'`. The neutral scale `slate` is
  renamed **`ink`** (`--hd-slate-*` → `--hd-ink-*`, `scales.slate` → `scales.ink`,
  `ScaleToken` `slate-*` → `ink-*`; values unchanged). Static tokens 180 → 136; colours per theme
  63 → 46; effects per theme 20 → 16.
- **Band effects → brand surface effects.** `band-gradient-from/-to/-hold`, `band-glow`,
  `band-glow-alpha`, `band-dot`, `band-dot-alpha/-cell/-radius`, `band-blueprint-from/-to/-hold/
-stroke`, `band-accent-glow` are replaced by `brand-surface-*` (below). `effectValues[theme].band`
  → `effectValues[theme].brandSurface`; the recipe `band` → `brandSurface`; types
  `BandEffectValues` / `BandRecipe` → `BrandSurfaceEffectValues` / `BrandSurfaceRecipe`.
- **Chart series.** `chart-1…6` are cobalt 600, coral 600, ink 500, cobalt 900, coral 800, ink 950
  in light and cobalt 400, coral 400, ink 0, cobalt 600, coral 600, ink 500 in dark: the six steps
  of the three brand colours at 3:1 or more on every light (dark) ground that lie furthest apart
  (17.9 / 20.2 ΔE at the closest pair; the gate is 10). Series 4–6 repeat the hues of 1–3 in another
  lightness: over three series, label directly or add markers or dash patterns.
- **Components renamed** (2.0.x names removed): `Band` → `BrandSurface`, `BandBlueprint` →
  `BrandBlueprint`, `BandBlueprintShape` → `BrandBlueprintShape`, `BandSide` →
  `BrandSurfaceSide`, subpath `@handijitcom/ui/band` → `@handijitcom/ui/brand-surface`,
  `data-ui-band` → `data-ui-brand-surface`, `StatStrip variant="band"` → `variant="brand"`,
  `UIVariant.ON_BAND` → `UIVariant.ON_BRAND` (class `button--on-band` → `button--on-brand`), hooks
  `--ui-band-radius/-padding/-artwork-width` → `--ui-brand-surface-radius/-padding/-artwork-width`.
- **The brand surface is cobalt.** `BrandSurface` draws `primary` with white on it, deepening to
  `brand-surface-deep` (cobalt 800); white sheens (6%), white dots, a white blueprint with the coral
  dot. All text on it is white (there is no secondary text colour), the focus ring is white, and
  it has no edge in either theme. `ON_BRAND` is a white frame with a white label that hovers to
  `brand-surface-deep`.
- **Colour-only tones.** `Badge` `tone`: `success`, `warning` removed, `ink` added (`neutral ·
ink · info · danger`). `StatusDot` `tone`: `neutral · info · ink · danger`. `Progress` and
  `ProgressCircle` `tone`: `brand · ink · danger`. `CalendarEventTone` (events and resources):
  `neutral · primary · ink · danger · info`.
- **SCSS API.** `$success-*`, `$warning-*` (10) and `$band-*` (18) are removed; `tint()` takes
  `danger · info · ink · neutral` (`tint(success)` / `tint(warning)` fail the build). The inverse
  aliases now read `--hd-ink-*`.
- **Recoloured, same API:** `Alert`, `Toast`, `Modal` and `ConfirmDialog` keep their `success` and
  `warning` values, drawn in cobalt (`tint(info)`) and ink (`tint(ink)`), told apart by their icon;
  `Timeline` done marks, `CopyField` copied state, `Rating` / `RatingInput` stars and a positive
  `Stat` trend are cobalt; a `DataTable` warning row, a `TagInput` duplicate and a `Textarea` near
  its limit are ink; `Avatar` buckets 1 and 2 are ink and cobalt fills, the brand medallion is
  cobalt with a white mark; `CodeBlock` strings and literals are `accent-text`, inserted lines
  `primary-text`; `ToolCall` status dots are `info` / `ink`.

### Added

- Colour role `brand-surface-deep` (cobalt 800, both themes) and effects `brand-surface-hold`
  (55%), `brand-surface-line` (white at 0.24), `brand-surface-glow-alpha` (0.06),
  `brand-surface-dot-alpha` (0.22), `brand-surface-dot-cell` (22px), `brand-surface-dot-radius`
  (1.6px), `brand-surface-blueprint-hold` (70%), `brand-surface-blueprint-fill-alpha` (0.16),
  `brand-surface-blueprint-stroke-alpha` (0.4), `brand-surface-accent-glow`. SCSS: `$brand-surface-*`
  (7 names).
- `tint(ink)`: the emphatic neutral (`bg-raised` + `border-strong` + `text`); `Badge tone="ink"`.
- Gates: white text on `brand-surface-deep` ≥ 7:1 (10.05), the white ring on `primary` and
  `brand-surface-deep` ≥ 3:1 (5.03, 10.05), white text over a glow's centre ≥ 4.5:1 (4.58),
  `primary` on the page ≥ 3:1 (4.86 light, 3.83 dark), `accent-text` on every surface; the palette
  test (only cobalt, coral, danger red and ink neutrals). `check:contrast`: 100 pairs per theme.

### Migration

| 2.0.x                                                                              | 3.0.0                                                                                                |
| ---------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------- |
| `import { Band, BandBlueprint } from '@handijitcom/ui'` (or `/band`)               | `import { BrandSurface, BrandBlueprint } from '@handijitcom/ui'` (or `/brand-surface`)               |
| `BandBlueprintShape`, `BandSide`                                                   | `BrandBlueprintShape`, `BrandSurfaceSide`                                                            |
| `<StatStrip variant="band">`                                                       | `<StatStrip variant="brand">`                                                                        |
| `UIVariant.ON_BAND`                                                                | `UIVariant.ON_BRAND`                                                                                 |
| `[data-ui-band]` (an application's own band)                                       | `[data-ui-brand-surface]`                                                                            |
| `--ui-band-radius`, `--ui-band-padding`, `--ui-band-artwork-width`                 | `--ui-brand-surface-radius`, `--ui-brand-surface-padding`, `--ui-brand-surface-artwork-width`        |
| `--hd-band-bg`, `$band-bg`, `band-gradient-from`                                   | `--hd-primary` / `$primary` (the surface is cobalt)                                                  |
| `--hd-band-deep`, `$band-deep`, `band-gradient-to`                                 | `--hd-brand-surface-deep` / `$brand-surface-deep`                                                    |
| `--hd-band-text`, `--hd-band-text-2`, `--hd-band-focus`                            | `--hd-on-primary` (white; no secondary text colour on the surface)                                   |
| `--hd-band-line`, `--hd-band-line-strong`, `band-dot`, `band-blueprint-stroke`     | `--hd-brand-surface-line` (hairlines); `on-primary` at an opacity for imagery                        |
| `--hd-band-edge`                                                                   | nothing: cobalt needs no edge on either page                                                         |
| `band-gradient-hold`, `band-glow-alpha`, `band-dot-*`, `band-blueprint-*`          | `brand-surface-hold`, `brand-surface-glow-alpha`, `brand-surface-dot-*`, `brand-surface-blueprint-*` |
| `band-glow` (cobalt on navy)                                                       | white at `brand-surface-glow-alpha` (0.06)                                                           |
| `band-accent-glow`, `$band-accent-glow`                                            | `brand-surface-accent-glow`, `$brand-surface-accent-glow`                                            |
| `effectValues.light.band`, `band` (recipe), `BandEffectValues`, `BandRecipe`       | `effectValues.light.brandSurface`, `brandSurface`, `BrandSurfaceEffectValues`, `BrandSurfaceRecipe`  |
| `--hd-success-bg/-fg/-line`, `$success-*`, `tint(success)`                         | `--hd-info-bg/-fg/-line`, `$info-*`, `tint(info)` (cobalt, with a check icon)                        |
| `--hd-success-solid`, `--hd-success-on-solid`                                      | `--hd-primary`, `--hd-on-primary`                                                                    |
| `--hd-warning-bg/-fg/-line`, `$warning-*`, `tint(warning)`                         | `--hd-bg-raised` / `--hd-text` / `--hd-border-strong`, `tint(ink)` (with a warning icon)             |
| `--hd-warning-solid`, `--hd-warning-on-solid`                                      | `--hd-text`, `--hd-bg-surface` (ink fill)                                                            |
| `--hd-success-*` / `--hd-warning-*` scale steps, `--hd-violet-*`, `--hd-magenta-*` | the role that says what it is for (above); a raw step: `cobalt-*`, `coral-*` or `ink-*`              |
| `--hd-slate-<step>`, `scales.slate`, `slate-<step>`                                | `--hd-ink-<step>`, `scales.ink`, `ink-<step>` (same values)                                          |
| `<Badge tone="success">`                                                           | `<Badge tone="info">`                                                                                |
| `<Badge tone="warning">`                                                           | `<Badge tone="ink">`                                                                                 |
| `<StatusDot tone="success">` / `tone="warning"`                                    | `tone="info"` / `tone="ink"`                                                                         |
| `<Progress tone="success">` / `tone="warning"`                                     | `tone="brand"` (or omit) / `tone="ink"`                                                              |
| `CalendarEvent` / `CalendarResource` `tone: 'success'` / `'warning'`               | `tone: 'info'` / `tone: 'ink'`                                                                       |
| `<Alert tone="success">`, `toast.success()`, `Modal tone="warning"` …              | unchanged; drawn in cobalt and ink                                                                   |
| `--hd-chart-1…6` (cobalt, coral, green, amber, magenta, violet)                    | same names, new values (tints of cobalt, coral, ink); over three series add labels or patterns       |

`check:api`: the main entry still has 179 names (four renamed); the SCSS API has 214 (−28, +7).

## [2.0.1] — 2026-11-27

### Fixed

- **`Band` and `BandBlueprint` render as server components.** 2.0.0 marked the module
  `'use client'` because of `useId`, but `useId` runs in a server component too; the directive made
  every band a hydration boundary and shipped its code and the `band` tokens to the browser
  (measured on handijit.com: service page 169.8 → 167.8 KB gz). The ids are unchanged. The
  client-boundary test now treats `useId` as server-safe.

## [2.0.0] - 2026-11-27

**No cyan, and the brand band is part of the system.** Turquoise leaves the palette: the brand is
cobalt (the interface), coral (the conversion action) and the navy band, on neutrals and the
status colours; a design test now fails on any hue between 170° and 240°. The band that every
application drew by hand (hero, closing call, footer, share image) is a component with its own
tokens. Nothing removed is kept as an alias. Migration below, line by line.

### Breaking

- **Turquoise is removed from `@handijitcom/ui/design`.** The `turquoise` hue and scale
  (`--hd-turquoise-50` … `-950`, `hues.turquoise`, `scales.turquoise`, the `'turquoise'` member of
  `ChromaticScaleName` / `HueName`) and the colour roles `highlight`, `on-highlight`,
  `highlight-soft`, `highlight-text` (both themes; CSS, SCSS `$hd-*`, JSON, TypeScript
  `ColorToken`) are gone. Static tokens 191 → 180; colours per theme 65 → 63.
- **`chart-3` is green**, no longer turquoise: `success` 600 / 400 (`#159358` light, `#3ad184`
  dark). Measured with `deltaE` and `contrast`: the only family of the palette at least 16 ΔE from
  every other series in both themes (16.6 light, 20.1 dark; the gate is 10) and at least 3.63:1 on
  the light backgrounds. Red sat 6.6–8 ΔE from coral and magenta, a second amber or violet step
  under 12 ΔE from its own series, and a new hue would have added a scale. A chart names its series
  in a legend, so the shared hue never says "success" alone.
- **`Badge tone="highlight"`** is removed (`BadgeTone` loses the member).
- **SCSS API** (`@handijitcom/ui/scss`): `$highlight`, `$on-highlight`, `$highlight-soft`,
  `$highlight-text` and the `tint(highlight)` tone are removed (`tint()` fails the build on it).
- **`Avatar`**: the `brand` medallion draws a white mark (`band-text`) instead of a turquoise one;
  initials bucket 3 is `primary-text` in `bg-inset` instead of the turquoise tint. A name keeps its
  bucket (still six).
- **`CodeBlock`**: type names are the text colour at medium weight instead of `highlight-text`.
- **`$focus`** (SCSS) is `var(--ui-ring-color, var(--hd-focus))`: a surface can set the ring of its
  descendants (`Band` does). A stylesheet that declares `--ui-ring-color` for another purpose now
  recolours rings.

### Added

- **Band tokens** in `@handijitcom/ui/design`, composed from existing colours, the same in both
  themes:
  - colours `band-focus` (`#ffffff`, the ring on the band) and `band-edge` (`band-bg` in light,
    `band-line` in dark, where navy is 1.24:1 on the page);
  - effects `band-gradient-from`, `band-gradient-to`, `band-gradient-hold` (55%), `band-glow`
    (`primary`), `band-glow-alpha` (0.5), `band-dot` (`band-line-strong`), `band-dot-alpha` (0.7),
    `band-dot-cell` (22px), `band-dot-radius` (1.6px), `band-blueprint-from` (`band-line`),
    `band-blueprint-to` (`band-bg`), `band-blueprint-hold` (60%), `band-blueprint-stroke`
    (`band-line-strong`), `band-accent-glow` (`0 8px 24px -10px` coral at 0.45). Effects per theme
    6 → 20;
  - `effectValues[theme].band` (hex and numbers, for an Open Graph image or Electron) and the
    `band` recipe (`BandRecipe`: the geometry an SVG attribute needs); types `BandEffectValues`,
    `BandRecipe`, `GradientStop`.
- **Gates**: `band-focus` and `accent` on `band-bg` / `band-deep` ≥ 3:1 (15.53 / 18.33, 5.07 / 5.98),
  `band-text` ≥ 7:1 and `band-text-2` ≥ 4.5:1 over the centre of a glow (8.95, 5.85), `band-edge`
  on `bg-page` ≥ 1.25:1, and no hue in the cyan range. `check:contrast`: 124 pairs per theme.
- **`Band`** (`@handijitcom/ui/band`): the navy surface with its imagery as inline SVG (gradient,
  glows, faded dot grid; ids from `useId`, `aria-hidden`; never a CSS gradient). Props `as`
  (`section` default · `div` · `header` · `footer` · `aside`), `glow` and `dots` (`BandSide`:
  `start` · `end` · `both` · `none`; defaults `both` / `end`), `artwork` (decorative, bottom end,
  from the tablet width up), `footer` (full width under the content), `aria-label`,
  `aria-labelledby`, `id`, `className`, `testId`. Sets `band-focus` as every descendant's ring
  (`--ui-ring-color`) and `data-ui-band` for what sits on it; a hairline edge in dark; the imagery
  is dropped in forced colours. Hooks `--ui-band-radius`, `--ui-band-padding`,
  `--ui-band-artwork-width`.
- **`BandBlueprint`**: a supergraphic in the blueprint style (`shape: BandBlueprintShape` —
  `viewBox`, `body`, optional `dot`; `logos.mark` fits): gradient fill, `band-line-strong`
  outline, the coral dot of the logo.
- **`Eyebrow`** (`@handijitcom/ui/eyebrow`): mono capital label framed by thin rules; `align`
  (`EyebrowAlign`: `start` · `center`), `as` (`p` · `span` · `div`). Takes the band's colours on a
  band. Hook `--ui-eyebrow-tracking`.
- **`StatStrip`** (`@handijitcom/ui/stat-strip`): a list of facts (`items: StatStripItem[]`,
  `{ value, label }`) with thin dividers; `variant` (`StatStripVariant`: `page` · `band`, the deep
  strip at the foot of the band), `aria-label`.
- **`Button` `ACCENT` on the band** glows softly (`band-accent-glow`); every other button, and
  `ACCENT` anywhere else, stays flat.
- SCSS: `$band-focus`, `$band-edge`, `$band-gradient-from`, `$band-gradient-to`, `$band-glow`,
  `$band-glow-alpha`, `$band-dot`, `$band-dot-alpha`, `$band-blueprint-from`, `$band-blueprint-to`,
  `$band-blueprint-stroke`, `$band-accent-glow`.
- Guards: the band components on the colour footprint allow-list with their reasons, the turquoise
  names barred from coming back, `Band`, `Eyebrow`, `StatStrip` and `src/design` held at 100%
  coverage, size budgets for `Band` (1.4 kB) and its CSS (0.78 kB).

### Changed

- The main entry's size budget is 46 kB (was 44): measured 45.44 kB with the band. The band is not
  a sub-entry: a sub-entry is one client bundle, while `Eyebrow` and `StatStrip` render on the
  server; per-component modules keep the cost on the page that draws it.

### Migration

Work through the table; every row is old → new.

| 1.x                                                                   | 2.0.0                                                                                                        |
| --------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------ |
| `<Badge tone="highlight">Yeni</Badge>` (a "New" mark)                 | `<Badge tone="info">Yeni</Badge>`                                                                            |
| `<Badge tone="highlight">Canlı</Badge>` (a "Live" state)              | `<Badge tone="success">Canlı</Badge>`, or `<StatusDot tone="success" label="Canlı" isPulsing />`             |
| `<Badge tone="highlight" variant="solid">`                            | `tone="info" variant="solid"` (cobalt fill, white text)                                                      |
| `--hd-highlight`, `$hd-highlight`, `$highlight` (a fill or graphic)   | `--hd-primary` / `$primary` for an interface mark; `--hd-success-solid` for a live state                     |
| `--hd-on-highlight`, `$on-highlight`                                  | `--hd-on-primary` / `$on-primary` (or `success-on-solid` with `success-solid`)                               |
| `--hd-highlight-soft`, `$highlight-soft`                              | `--hd-info-bg` / `$info-bg` (or `success-bg`)                                                                |
| `--hd-highlight-text`, `$highlight-text`                              | `--hd-info-fg` / `$info-fg` (or `success-fg`)                                                                |
| `@include tint(highlight)`                                            | `@include tint(info)` (or `tint(success)`)                                                                   |
| `--hd-turquoise-<step>`, `scales.turquoise[step]`, `hues.turquoise`   | the token that says what it is for (above); a raw step: `cobalt-<step>` or `success-<step>`                  |
| `themes[theme].highlight*`, `ColorToken` `'highlight'` …              | `themes[theme].info-*` / `primary` (TypeScript flags every use)                                              |
| `--hd-chart-3` turquoise (`#158e8a` / `#3acac6`)                      | the same name, now green (`#159358` / `#3ad184`): nothing to change; recheck a legend that said "turquoise"  |
| an application band: `background: var(--hd-band-bg)` + hand-drawn SVG | `<Band>` (+ `BandBlueprint`, `Eyebrow`, `StatStrip variant="band"`); delete the local imagery                |
| `--hd-focus: var(--hd-band-text)` declared inside an application band | nothing: `Band` sets `--ui-ring-color` (`band-focus`); a band of your own sets `--ui-ring-color` instead     |
| a coral CTA on the band with a hand-made glow                         | `<Button variant={UIVariant.ACCENT}>` inside `Band` (or under `[data-ui-band]`)                              |
| an Open Graph image reading `palette['band-bg']` … for its gradient   | `effectValues.light.band` (`gradient`, `glow`, `dots`, `blueprint`, `accentGlow`) and `band` for the numbers |

`check:api`: the main entry has 179 names (+9: `Band`, `BandBlueprint`, `BandBlueprintShape`,
`BandSide`, `Eyebrow`, `EyebrowAlign`, `StatStrip`, `StatStripItem`, `StatStripVariant`); the SCSS
API 235 (−4, +12).

## [1.1.1] - 2026-11-26

### Fixed

- The headers of the generated `tokens.css`, `fonts.css` and `tokens.scss` name `@handijitcom/ui/design`
  instead of the retired `@handijit/design`.

## [1.1.0] - 2026-11-26

The design tokens are now part of this package; `@handijit/design` is no longer a dependency.

### Added

- `@handijitcom/ui/design`: the design tokens' JavaScript API (tokens, themes, colour helpers,
  `THEME_BOOT_SCRIPT`, `THEME_BOOT_SCRIPT_HASH`), built from `src/design`.
- `@handijitcom/ui/tokens.css`, `fonts.css`, `tokens.scss`, `tokens.json`, `fonts/*`, `logos/*`.
- `docs/design.md`: the token reference.

### Migration

- `import … from '@handijit/design'` → `import … from '@handijitcom/ui/design'`.
- `@handijit/design/tokens.css` → `@handijitcom/ui/tokens.css` (the same for `fonts.css`,
  `tokens.scss`, `tokens.json`, `fonts/*`, `logos/*`).
- Remove `@handijit/design` from the application's dependencies.

## [1.0.0] - 2026-11-26

First release under the `@handijitcom` npm organization. The package was previously published as `@handijit/ui` (last version 2.5.0); the API is unchanged, only the package name and the version line reset.

### Changed

- Package name: `@handijit/ui` → `@handijitcom/ui`.
- CI/CD follows the Han Dijit standard (`ci.yml`, `publish.yml`).

## [2.5.0] — 2026-11-13

**What Teknik Servis's day plan needs from the calendar** (EKRAN_OZETI §3.7): a resource header
that turns to the warning tone at 80% of the day's capacity, and the morning, noon and evening
bands beside the hour blocks. Additive only; a calendar without the new props draws as in 2.4.

### Added

- **`CalendarResource.detail`** — a second header line under the label ("7 / 8 iş · %88").
- **`CalendarResource.tone`** — tints the resource's column header with the event tones
  (`warning` for a technician near capacity); `data-tone` on the header. Never alone: the reason
  goes in `detail`.
- **`Calendar` `renderResource(resource)`** — draws the header of a resource column instead of
  its label and detail (an icon, a fill bar); the tone tint stays.
- **`Calendar` `bands`** and the type **`CalendarBand`** (`{ label, start: 'HH:MM', end }`) —
  named stretches of the day drawn as a labelled strip beside the hours (the hours column widens
  to 4.75rem, still `--ui-calendar-gutter`) and a shaded stretch across every column, under the
  events; clipped to the drawn hours, they catch no click or drop.

## [2.4.0] — 2026-11-13

**What the pilot programs need from the component library**: number fields that hold the data
contract's scaled integers, and a calendar. Additive only; nothing is renamed, removed or changes
behaviour.

### Added

- **`ScaledInput`, `MoneyInput`, `QuantityInput`, `RateInput`, `PercentInput`** (main entry, a
  subpath each): number fields that take and give a **scaled integer** (`value: number | null`,
  `onChange(value: number | null)`), never a float. `MoneyInput` takes the currency's
  `minorDigits` (`Kurus`) and a `currency` suffix; `QuantityInput` stores `Qty4` and takes the
  unit's `unitDigits` and a `unit` suffix; `RateInput` stores `Rate6` (at least four places at
  rest); `PercentInput` stores `Pct2` with the `%` before the number; `ScaledInput` takes any
  `scaleDigits` (`Price4`, `Ppm`) with `maxFractionDigits` and `minFractionDigits`. All take
  `min` (0 by default: no minus sign) and `max`, `Field`'s contract, `ref`, `size`,
  `prefix`/`suffix`. The text is read digit by digit with the grammar of app-kit's
  `parseDecimal` (`helpers/scaled-number.helper.ts`, pinned by the same vectors); a keystroke the
  field cannot hold is refused, nothing is rounded. Grouped at rest ("1.234,50"), plain and
  selected while focused.
- **`@handijit/ui/calendar`** — a new entry with **`Calendar`** and its types (`CalendarDay`,
  `CalendarEvent`, `CalendarEventChange`, `CalendarEventTone`, `CalendarResource`,
  `CalendarSlot`, `CalendarView`); styles in `@handijit/ui/calendar.css`. A time grid of days or
  of days and resources, or a month; events moved (into another column) and stretched with the
  pointer, snapped to `slotMinutes`, with a preview and `Escape`; the same with the keyboard
  (roving focus, arrows between events, ⌘/Ctrl + arrows to move, ⌘/Ctrl ⇧ ↑ ↓ to stretch, the
  move announced); a click on an empty slot (`onSlotSelect`), a drop from outside
  (`onExternalDrop`), the day of a month cell and its "+N" (`onDaySelect`). Controlled: a change
  stands when `events` carries it. Times are wall clock text, days come from the caller.
- **`labels.calendar`**: `instructions`, `cancelled`, `more(count)`, `moved(title, when)`.
- **Guards**: the new files are held at 100% coverage (`jest.config.mjs`); the calendar's budgets
  of the pilots as a test (a week of 500 lessons under 300 ms, a day of 20 resources and 200 jobs
  under 500 ms; measured 40–100 ms and 16–30 ms in jsdom); size budgets for the calendar entry
  (5.92 kB), `calendar.css` (2.05 kB) and `MoneyInput` alone (2.02 kB). The main entry grows from
  41.31 to 42.55 kB of its 44 kB.

### Fixed

- **The data contract gate passes on this package** (`program-tools verify contract`, 11/11): the
  SQL keyword list of `CodeBlock`'s highlighter read `insert into values` and the gate took it for
  a write to an unprefixed table `values`. The words are a set; `into` moved, the colouring is
  unchanged.

## [2.3.1] — 2026-11-11

Repository hygiene; the code and styles are those of 2.3.0. 2.3.0 was not published to npm, so
this is the first release of the 2.3 line and carries everything listed under 2.3.0.

### Fixed

- **No machine-specific file in the repository.** `.claude/launch.json` (a local launch
  configuration with an absolute path and the name of an unrelated private project) was tracked; it
  is removed and `.claude/` is ignored.
- **No private project names in the notes and tests.** The design contract (`CLAUDE.md`), the 2.3.0
  entry below, one SCSS comment, one end-to-end test comment, two chat tests and the playground
  named the applications the measurements were taken in; they now describe them (“a chat
  application”, “a desktop program”). The playground's `AppBar` brand is “Acme Chat”, and its four
  visual baselines are redrawn.

### Added

- **`__tests__/public-hygiene.test.ts`**: every file `git ls-files` lists is scanned for an
  absolute path into one machine (a home directory, a temporary folder) and for a denylist of
  private names, kept as SHA-256 digests so the test does not publish them; `.claude/` must stay
  untracked and ignored.

## [2.3.0] — 2026-11-11

**What the first desktop program needed.** The gaps found while building a desktop program
(Electron, a sidebar, keyboard-first), each of which had a workaround in the program. Everything is
additive except three behaviours, listed under "Changed" with the line that restores the old one.

### Added

- **`ToastHub` / `ToastPortal` `placement`**: `bottom-end` (default), `bottom-start`,
  `bottom-center`, `top-end`, `top-start`, `top-center`. `start` and `end` follow the writing
  direction. New types `ToastPlacement` and `ToastInset`.
- **`ToastHub` / `ToastPortal` `inset`**: `{ top, bottom, inlineStart, inlineEnd }` as CSS lengths
  (`'232px'`, `'var(--app-sidebar-width)'`), the stack's distance from the window's edges. An
  application with a sidebar keeps its notices over the content. Written as `--ui-toast-inset-*`
  on the stack (an inline `style`, covered by `style-src-attr 'unsafe-inline'`).
- **`ToastPortal` passes every `ToastHub` prop** (`placement`, `inset`, `closeLabel`,
  `regionLabel`, `className`); it took none.
- **`hasOpenSurface({ includeTransient: true })`**: also counts a visible toast and an open
  tooltip, for a page-level `Escape` listener (both still take that key first).
- **`Popover` `initialFocus`**, **`Modal` `initialFocus`**, **`Drawer` `initialFocus`**: a ref to
  the element that takes the focus on open (inside the surface). Order: `initialFocus`, then
  `data-ui-autofocus`, then the first focusable element (the close button skipped). React's
  `autoFocus` cannot do this inside them: it runs before the dialog is shown.
- **`Combobox` `size="sm"`**: 32px, the box of `Select size="sm"` and `Input size="sm"` from the
  same mixin. At each size the three controls are one height (measured in Chromium: 40px and
  32px).

### Changed

- **A visible toast and an open tooltip are no longer open surfaces.** `hasOpenSurface()` counts
  only what takes the keyboard: modal dialogs (`Modal`, `Drawer`, `BottomSheet`, `ConfirmDialog`,
  `PromptDialog`), the `CommandPalette` and an open `Popover`. In 2.2 ⌘K and every shortcut that
  asks `hasOpenSurface()` were dead for the 4–8 seconds a notice stayed on screen. `Escape` is
  unchanged: one stack, the newest surface closes first, the key is marked (`defaultPrevented`).
  Old answer: `hasOpenSurface({ includeTransient: true })`.
- **Toasts stand at the bottom end at every width.** 2.2 centred them below 1025px, where they
  covered a sidebar and took its clicks. Centred notices: `placement="bottom-center"`.
- **`Modal` and `Drawer` keep a first text field focused on a desktop.** 2.2 pulled the focus back
  to the `<dialog>` on every device to avoid an on-screen keyboard nobody asked for; the guard now
  runs only on a touch screen (`(hover: none) and (pointer: coarse)`) and never after an
  `initialFocus`. `BottomSheet` keeps it everywhere.

### Fixed

- **`Popover` gives its first focus once it is placed.** The surface is hidden until
  `usePositioning` has measured it and the browser ignores `focus()` on a hidden element, so the
  keyboard stayed on the trigger (measured in Chromium; jsdom cannot see it). A later re-placement
  (scroll, resize) does not take the focus back.
- **Tab no longer falls out of a `Popover`.** Past the last element the focus goes to the stop
  after the trigger, before the first it goes back to the trigger; the popover closes and
  `onOpenChange(false)` fires once. The surface is portalled to the end of `<body>`, so the
  browser's own order left the page.
- **`Popover` gives the focus back to the trigger only when it would be lost.** On close the focus
  returns when it was inside the surface or fell to `<body>` with it; a user who tabbed away or
  clicked into a field keeps it there.
- **`Modal` and `Drawer` close the dialog before giving the focus back.** Outside an open modal
  dialog nothing can take the focus; the return worked only through the browser's own dialog
  focus restore.
- **`Combobox`'s clear button is 24px** (was 22px): the visible box meets WCAG 2.5.8 by itself, as
  axe measures it. The 44px tap area is unchanged.
- **The placeholder of an `isTechnical` `Input` is drawn in the body font**, without the letter
  spacing. It is an instruction ("Barkod okutun"), and in monospace with 0.06em it ran about a
  third wider and was cut short in a 320px scan field. The typed value stays monospace.
- **`PromptInput`'s `Escape`** asks `hasOpenSurface({ includeTransient: true })`: a visible toast
  still takes the key before the stream is stopped, as in 2.2.

### Migration

Nothing has to change to update. To drop the workarounds this release makes unnecessary:

1. **Toasts beside a sidebar.** Replace a class that moved the stack (`inset-inline-start`,
   `align-items`) with props:
   `<ToastPortal inset={{ inlineStart: '232px' }} />` (or `ToastHub` with the same props). The
   default placement is already `bottom-end`.
2. **Shortcuts.** Replace a home-made "is a dialog open" check
   (`document.querySelector('dialog[open], [role="dialog"]')`) with `hasOpenSurface()`. It also
   answers for the command palette and an open `Popover`, and no longer for a toast or a tooltip.
   A page-level `Escape` listener writes
   `event.defaultPrevented || hasOpenSurface({ includeTransient: true })`.
3. **Opening focus.** Replace `setTimeout`/`requestAnimationFrame` focus calls and `autoFocus` in
   a `Modal`, `Drawer` or `Popover` with `initialFocus={ref}` (or `data-ui-autofocus` on the
   element). With a text field first, nothing at all: on a desktop it keeps the focus now.
4. **Popover Tab handling.** Delete a `keydown` handler that closed the popover and refocused the
   trigger on Tab from the last control.
5. **Small combobox.** Replace a stylesheet override of the trigger (`min-height: 32px`,
   `padding-block: 0`) with `size="sm"`.
6. **A test** that expected `hasOpenSurface()` to be `true` while only a toast or a tooltip was
   open asks `hasOpenSurface({ includeTransient: true })`.

## [2.2.0] — 2026-11-10

**Form fields speak `Field`'s contract.** The gaps found while building `@handijit/forms` 1.0 and
the desktop template, each of which needed a workaround in a binder. Everything is additive;
three things look or behave differently and are listed under "Changed".

### Added

- **`Checkbox`, `Switch`, `Radio` `error`**: the message under the label (`role="alert"`, the
  danger icon), `aria-invalid` and the `aria-describedby` link. An invalid box, radio or switch
  track draws the danger edge of an invalid field, also from a passed `aria-invalid`.
- **`Field` `id`** (the control's id; the messages take `<id>-error` and `<id>-hint`) and a
  `ReactNode` `label`.
- **`id`, `aria-invalid`, `aria-describedby`, `required`** on `QuantityStepper`,
  `SegmentedControl`, `ChipGroup`, `RangeSlider`, `RatingInput` and `DateRange`, so
  `{...props}` from `Field` links the error and hint. Where each lands: the number box, the
  `radiogroup`, the group, the low thumb (`<id>-high` on the high one) and both thumbs, the
  `<fieldset>`, the start field (`<id>-end`) and both fields; the table is in the README ("Form
  fields"). `QuantityStepper` and `SegmentedControl` draw the danger edge when invalid.
- **`Select`**: `value` can be `null` (the placeholder shows); `onBlur`; a `ref` to the trigger.
- **`Combobox`**: `onBlur`; a `ref` to the trigger. `onBlur` fires when focus leaves the whole
  control, not when it moves between the trigger, the search box and the options, nor while the
  bottom sheet is open.
- **`isReadOnly`** on `Select`, `Combobox`, `QuantityStepper`, `SegmentedControl`, `ChipGroup`,
  `RangeSlider`, `RatingInput`, `DateRange` and `TagInput`: the value stays focusable and readable
  (`aria-readonly` where the role has it, native `readOnly` on the text boxes), nothing changes
  it. A read-only `Select` / `Combobox` draws no caret and no clear button; a read-only
  `TagInput` no remove buttons.
- **`isDisabled`** on `SegmentedControl` and `ChipGroup`: every item at once.
- **`TagInput` `value`** (the name every other field uses) and **`duplicateLabel`** (also
  `labels.tagInput.duplicate` on `UiProvider`) for the "already in the list" announcement.
- **`Progress` / `ProgressCircle` `aria-labelledby`** as the alternative to `label`, for a bar
  named by text already on screen. One of the two is required (`ProgressNameProps`).
- **`@mixin field-error`** in `@handijit/ui/scss`: the error message of a control, as `Field`
  and the choice controls draw it. The SCSS API is 227 names.
- **`npm run check:types`** in `verify`: the built declarations compiled as a `nodenext`
  consumer, ES modules and CommonJS, with `skipLibCheck` off.

### Fixed

- **The declarations resolve under `moduleResolution: "node16"` / `"nodenext"`.** Relative imports
  in the emitted `.d.ts` had no extension (and the sub-entries kept the `@/` source alias), so
  Node's resolution found nothing and a consumer got `any` for the props, silently under
  `skipLibCheck`. Every specifier now names the file (`./Spinner.js`, `./Spinner/index.js`), and
  each `.d.ts` has a `.d.cts` twin: the `require` condition of every `exports` entry points at it
  (`{ import: { types, default }, require: { types, default } }`), so a CommonJS consumer is no
  longer told the package is ESM-only. `attw --pack`: green for `node16` and `bundler` on every
  entry (was "Internal resolution error" and "Masquerading as ESM").
- **A passed `aria-describedby` no longer drops the hint** of `Checkbox`, `Switch` and `Radio`:
  the description is the error, the hint and the passed ids, in that order, each id once (a
  passed list that already names the hint, as `@handijit/forms` 1.0 builds it, does not repeat
  it).
- **`Alert`'s `action` no longer squeezes the text in a narrow container.** The action sits in
  the body beside the text while the text keeps at least 16rem, and moves under it, aligned with
  the text, below that. The phone-only rule is gone; the wrap is the rule at every width.
- **`Button isLoading` no longer renders an empty `role="status"`.** The spinner is decorative;
  the button announces the wait with `aria-busy`.
- **`Combobox`**: pressing an option keeps the focus in the search box (or on the trigger when
  the search is hidden) instead of dropping it on `<body>` before the choice arrives.

### Changed

- **`Spinner label=""`** draws a decorative spinner (`aria-hidden`, no `role="status"`). It drew
  an empty live region, which never announced anything; a test querying `getByRole('status')`
  for an empty-label spinner no longer finds one.
- **`Alert`**: the action is inside the body element (after a new `alert__text` wrapper), not a
  third child of the alert. The class names are hashed CSS-module names, so only a test or
  stylesheet that walked the DOM structure notices.
- **`exports`**: every JavaScript entry nests its types per condition (`import.types` → `.d.ts`,
  `require.types` → `.d.cts`) instead of one top-level `types`. Bundlers and TypeScript resolve
  the same files as before for ES modules.

### Deprecated

- **`TagInput.values`** → `value`. Both work until 3.0.

### Deferred to 3.0

- **`Button` defaults to `type="button"`.** Today a `Button` without `type` inside a `<form>`
  submits, as an HTML `<button>` does, and applications rely on it. Changing the default would
  turn those buttons into dead ones without a type error, so it waits for a major. Until then,
  write `type="button"` on every non-submit `Button` inside a form.
- **`TagInput.duplicateLabel` without a Turkish fallback**: 2.2 keeps the 2.0 text
  (`"<value> zaten ekli"`) when neither the prop nor the provider gives one; 3.0 asks for the label
  like every other text.
- **`TagInput.values`** is removed.

## [2.1.1] — 2026-11-10

### Fixed

- **`SegmentedControl` draws the chosen segment above its track in dark too.** The segment was
  filled with `bg-surface`, which is a step DARKER than the `bg-raised` track in the dark theme,
  so the choice looked pressed into the control. It is now `bg-overlay`: white on the light
  track, a step lighter on the dark one. A test holds both the declaration and the order of the
  two tokens in each theme.

## [2.1.0] — 2026-11-10

**The edge of a form control is 3:1, and `IconButton` has the variants of `Button`.** Nothing is
renamed or removed. Two things look different after the update: every form control has a darker
resting edge, and `IconButton variant="outline"` is cobalt.

> **`IconButton variant="outline"` changed colour.** In 2.0 it was a neutral frame, while `Button`
> `OUTLINE` was the cobalt one, so the two variants of the same name did not match. It is now the
> cobalt frame of `Button` `OUTLINE`. **Migration, one line: use `variant="secondary"` for the
> neutral look.**

### Requires

- **`@handijit/design ^1.1.0`** (was `^1.0.0`). The control edge is design 1.1's `border-control`;
  with design 1.0 the custom property does not exist and a field is drawn without a border.

### Added

- **`IconButton` `secondary`**: the neutral framed button, the colours of `Button` `SECONDARY` in
  every state (resting, hover, pressed, disabled). `IconButtonVariant` is now `ghost` ·
  `secondary` · `outline` · `solid` · `accent` · `danger`.
- **`$border-control`** in `@handijit/ui/scss` (`var(--hd-border-control)`): the resting edge of a
  form control, for an application that draws a control of its own. The SCSS API is 226 names.

### Changed

- **`IconButton` `outline`** is the cobalt frame of `Button` `OUTLINE` (see above). The library's
  own chrome moved to `secondary` and stays neutral: the arrows of `Carousel`, the stop button of
  `PromptInput`, the scroll-to-latest button of `ChatThread` (and the arrows of `Pagination`, which
  draw their own colours and look as before). Their glyph is `text` (was `text-2`), and a disabled
  `Carousel` arrow or stop button has the disabled look of `Button` `SECONDARY` (`bg-disabled`, no
  frame).
- **The resting edge of every form control is `border-control`** (WCAG 1.4.11, 3:1 against the
  background it sits on; `border-strong` was 1.5:1 in light and 2.1:1 in dark). Fields: `Input`,
  `PasswordInput`, `Textarea`, `Select`, `Combobox`, `DateField`, `DateRange`, `TagInput`,
  `QuantityStepper`, `PromptInput`. Choices: `Checkbox`, `Radio`, `TableCheckbox`, the indicator of
  `RadioCard`, the off track of `Switch`, the frame of `SegmentedControl`. The drop zone of
  `FileUpload`. Separators, cards, table rules and popups keep `border` / `border-strong`.
- **A field on hover** mixes its edge 40% towards `text` (was `border-strong`, 30%), so hover is
  still a visible step from the darker resting edge. Focus, invalid and disabled are unchanged.
- `Checkbox`, `Radio` and the off track of `Switch` were already above 3:1 (`text-3`); they take
  the same role as the fields and are a little lighter than in 2.0.
- `check:contrast` gates `border-control` against every surface and `bg-disabled`: 127 pairs per
  theme, 254 in total.

### Fixed

- **`Radio`: a group with nothing chosen is no longer drawn with every option selected.**
  `:indeterminate` matches each radio of an unanswered group, and the shared style filled it. Only
  `:checked` fills a radio now; `Checkbox` keeps its mixed state.

## [2.0.0] — 2026-11-10

**The library draws with the tokens of `@handijit/design` and owns none.** Han Dijit's site, staff
panel and desktop programs share one theme (cobalt, coral, turquoise; light and dark), defined once
in `@handijit/design`. Until 1.x this library generated its own palette (`--ui-*`, an OKLCH recipe,
a token build step) and carried roles named after a parts shop (`cart`, `oem`, `off`, `sale`). All
of that is gone: component styles read `--hd-*`, the theme switch is design's `data-theme`
contract, and the roles have the names of the design system.

Nothing in 1.x is kept as an alias. An application moves in one step, with the tables below.

### Breaking

- **Tokens.** `@handijit/ui/styles.css` and `base.css` no longer declare a palette. The application
  loads `@handijit/design/tokens.css` once (and `fonts.css` for Archivo, Inter and IBM Plex Mono).
  Every `--ui-*` design token is removed; component-private hooks (`--ui-button-radius`,
  `--ui-chip-*`, `--ui-badge-*`, `--ui-stat-*`, `--ui-header-height`, `--ui-sheet-height`, …) keep
  their names.
- **Peer dependencies.** `@handijit/design ^1.0.0` is new. `@handijit/utils` moves from `^1.0.0` to
  `^2.0.0`.
- **Theme contract.** `data-ui-theme` → `data-theme`; the stored choice lives in
  `localStorage["hd-theme"]`; the attribute always carries the resolved theme (`light` or `dark`),
  also when the user follows the system. `data-ui-density` and the compact density are removed.
- **Theme API.** `initUi`, `applyThemeConfig`, `buildThemeCss`, `resolveTokens`, the theme objects
  and their types are removed. `UiProvider` lost `theme` and renders no `<style>`. A brand override
  is a plain `--hd-*` declaration in the application's stylesheet.
- **Variants and tones.** `UIVariant.CART` → `ACCENT`, `LIGHT` → `SOFT`, `DARK` → `ON_BAND`;
  `IconButton` `cart` → `accent`; `Badge` tones `oem`, `alt`, `sale`, `action`, `link` are removed;
  chart and legend tones `cat-*` / `series-*` → `chart-1…6`.
- **SCSS API** (`@use '@handijit/ui/scss' as ui`). 128 variables renamed or removed, 7 kept their
  name with a different meaning, `for-dark` removed, `heading()` takes a role.
- **Sizes.** Buttons are 28 / 32 / 40 / 48px tall (were 30 / 36 / 44 / 52). Fields are 40px with
  15px text on a desktop pointer and 44px with 16px text on a narrow or touch screen (were always
  44px / 16px). Dense fields (`input-sm`) are 32px (were 36px). Touch targets stay 44px through the
  invisible `tap-target` area.
- **Select and Combobox** open a bottom sheet only when the viewport is at most 640px wide **and**
  the pointer is coarse. A desktop window, however narrow, gets the anchored dropdown. In 1.x the
  rule was width alone.
- **Layers.** z-index values are design's: dropdown 1000, overlay 1100, modal 1200, popover 1300,
  toast 1400, tooltip 1500 (were 200 – 500). An application layer that had to sit above or below
  the library needs a new number, or better, a `--hd-z-*` token.
- **Disabled controls.** A disabled `Button`, `IconButton` and `Switch` draw design's disabled pair
  (`text-disabled` on `bg-disabled`: 2.06:1 in light, 2.28:1 in dark). 1.x gated the label of a
  disabled control at 4.5:1; WCAG 1.4.3 exempts disabled controls, and `check:contrast` now prints
  the number without failing on it. A disabled field keeps readable text (`text-3` on `bg-raised`).

### Added

- `UIVariant.ACCENT`: the coral conversion button (download, try, subscribe). Coral appears on
  `Button` and `IconButton` and nowhere else; a test holds that line.
- `UiThemeScript` takes `nonce` and inlines design's boot script unchanged, so a policy can also
  allow it by hash: `THEME_BOOT_SCRIPT_HASH`. `THEME_BOOT_SCRIPT`, `THEME_BOOT_SCRIPT_HASH` and
  `THEME_STORAGE_KEY` are re-exported from `@handijit/design`.
- `SHEET_MEDIA_QUERY`: the media query of the sheet rule above.
- `useUiTheme()` stores the choice where the boot script reads it; `UiThemeState` is its return
  type. `useUiTokens()` takes design token names (`'chart-1'`, `'border'`), typed by design's
  `TokenName`.
- SCSS: `type($role)` (a whole design type role), `block-title`, `choice-control($shape)`,
  `$state-hover` / `$state-pressed` (state layers that work on any surface), `$focus`,
  `$focus-halo`, `$focus-inset`, the `$primary-*`, `$accent-*`, `$highlight-*`, `$success-*`,
  `$warning-*`, `$danger-*`, `$info-*`, `$chart-1…6`, `$bg-*`, `$inverse-*` families and the
  `$z-*` layers of the design package.
- `Badge` tone `highlight` (turquoise: new, live).
- Guard tests: every `--hd-*` name the library writes exists in the installed design package, no
  stylesheet carries a literal colour or declares a token, coral / turquoise / band stay inside
  their components, and no 1.x role name comes back.

### Fixed

- Floating surfaces (menu, popover, select and combobox lists, dialog, drawer, command palette,
  toast) sit on `bg-overlay`, which is lighter than the page in dark mode; in 1.x a dark dropdown
  was the colour of the card under it.
- Checkbox and radio are drawn with tokens instead of an embedded image, so the mark follows the
  theme; forced-colours mode gets the native control.
- Hover and pressed states are a text-colour layer, visible on every surface in both themes.
- Slider, progress and switch tracks are visible in dark mode.

### Migration from 1.x

Work through the steps in order. Each table is old → new.

#### 1. Dependencies

```sh
npm install @handijit/ui@^2.0.0 @handijit/design@^1.0.0 @handijit/utils@^2.0.0
```

`@handijit/design` is a peer dependency: the application installs it, so the page has one copy of
the tokens no matter how many packages draw with them.

#### 2. Stylesheets

Stylesheet paths of this package did not change (`styles.css`, `base.css`,
`components/*/style.css`, `chat.css`, `charts.css`, `scss`). What changed is that the tokens are a
separate import, **before** the library's:

```ts
import '@handijit/design/tokens.css'; // every --hd-* token, light and dark
import '@handijit/design/fonts.css'; // optional: Archivo, Inter, IBM Plex Mono
import '@handijit/ui/styles.css';
```

Without `tokens.css` every component renders without colour, radius and spacing.

#### 3. Theme attribute, storage and boot script

| 1.x                                                                 | 2.0                                                                                                                                                        |
| ------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `<html data-ui-theme="dark">`                                       | `<html data-theme="dark">`                                                                                                                                 |
| `[data-ui-theme='dark'] .x { … }`                                   | `[data-theme='dark'] .x { … }`                                                                                                                             |
| no attribute = follow the system                                    | the boot script and `useUiTheme` write the resolved theme; without either, `tokens.css` still follows `prefers-color-scheme`                               |
| `<UiThemeScript storageKey="theme" />`                              | `<UiThemeScript />` or `<UiThemeScript nonce={nonce} />`; the key is always `hd-theme`                                                                     |
| the application's own storage key                                   | `localStorage["hd-theme"]` (`THEME_STORAGE_KEY`), values `light` / `dark`, absent = system. Copy a stored choice over once if it must survive the upgrade. |
| `data-ui-density="compact"`, `COMPACT_DENSITY`, `DENSITY_ATTRIBUTE` | removed, no replacement                                                                                                                                    |
| `THEME_ATTRIBUTE` (`'data-ui-theme'`)                               | `THEME_ATTRIBUTE` (`'data-theme'`), re-exported from design                                                                                                |
| `<style id="ui-theme-overrides">`                                   | no longer rendered                                                                                                                                         |

Content-Security-Policy: pass the request nonce to `UiThemeScript`, or add
`THEME_BOOT_SCRIPT_HASH` (`'sha256-…'`, already quoted for the header) to `script-src`. The library
injects nothing else: no `<style>` element, no other script.

#### 4. Theme overrides

| 1.x                                                                          | 2.0                                                                                                              |
| ---------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| `initUi({ theme, colorScheme, density })`                                    | delete the call; see the rows below                                                                              |
| `<UiProvider theme={{ light: { link: '#0a58ca' } }}>`                        | `:root { --hd-primary-text: #0a58ca; }` in the application's stylesheet (per theme: `[data-theme='dark'] { … }`) |
| `applyThemeConfig(config)`, `buildThemeCss(config)`, `resolveTokens(config)` | removed; write `--hd-*` declarations                                                                             |
| `LIGHT_THEME`, `DARK_THEME`                                                  | `themes.light`, `themes.dark` from `@handijit/design`                                                            |
| `DEFAULT_FONTS`, `UiFonts`                                                   | `--hd-font-display`, `--hd-font-body`, `--hd-font-mono`                                                          |
| `METRIC_TOKENS`, `UiMetrics`, `UiMetricToken`                                | `radii`, `spacing`, `typography`, `motion` from `@handijit/design`                                               |
| `UiToken`, `UiThemeTokens`, `UiResolvedTokens`                               | `TokenName` from `@handijit/design`                                                                              |
| `UiThemeConfig`, `InitUiOptions`, `UiDensity`                                | removed                                                                                                          |
| `useUi().theme`                                                              | removed; `useUi()` returns `linkComponent` and `labels`                                                          |
| `useUiTokens(['series-1', 'border'])`                                        | `useUiTokens(['chart-1', 'border'])`: design token names without `--hd-`                                         |
| `setScheme('system')` removed the attribute                                  | removes the stored key and writes the system's theme to the attribute                                            |

#### 5. Variants, tones and props

| Component                      | 1.x                                                  | 2.0                                                                                        |
| ------------------------------ | ---------------------------------------------------- | ------------------------------------------------------------------------------------------ |
| `Button`                       | `UIVariant.CART`                                     | `UIVariant.ACCENT`                                                                         |
| `Button`                       | `UIVariant.LIGHT`                                    | `UIVariant.SOFT`                                                                           |
| `Button`                       | `UIVariant.DARK`                                     | `UIVariant.ON_BAND`                                                                        |
| `Button`                       | `PRIMARY`, `SECONDARY`, `OUTLINE`, `GHOST`, `DANGER` | unchanged names; `PRIMARY` is cobalt, `OUTLINE` a cobalt frame, `GHOST` link-coloured text |
| `IconButton`                   | `variant="cart"`                                     | `variant="accent"`                                                                         |
| `Badge`                        | `tone="oem"`                                         | `tone="info"`                                                                              |
| `Badge`                        | `tone="alt"`                                         | `tone="highlight"`                                                                         |
| `Badge`                        | `tone="sale"`                                        | `tone="danger" variant="solid"` (a discount) or `tone="success"` (a positive change)       |
| `Badge`                        | `tone="action"`                                      | `tone="info" variant="solid"`                                                              |
| `Badge`                        | `tone="link"`                                        | `tone="info"`                                                                              |
| charts, `Legend`, `SegmentBar` | `tone="cat-1"` … `"cat-5"`                           | `"chart-1"` … `"chart-5"`                                                                  |
| charts, `Legend`, `SegmentBar` | `tone="series-1"`                                    | `"chart-1"`                                                                                |
| charts, `Legend`, `SegmentBar` | `tone="series-2"`                                    | `"chart-6"`                                                                                |
| `UiThemeScript`                | `storageKey` (required)                              | removed; `nonce` (optional) added                                                          |
| `UiProvider`                   | `theme`                                              | removed                                                                                    |

`UISize` kept its four members; the heights changed (see Breaking).

#### 6. Removed and added exports of `@handijit/ui`

Removed: `COMPACT_DENSITY`, `DARK_THEME`, `DEFAULT_FONTS`, `DENSITY_ATTRIBUTE`, `InitUiOptions`,
`LIGHT_THEME`, `METRIC_TOKENS`, `UiDensity`, `UiFonts`, `UiMetricToken`, `UiMetrics`,
`UiResolvedTokens`, `UiThemeConfig`, `UiThemeTokens`, `UiToken`, `applyThemeConfig`,
`buildThemeCss`, `initUi`, `resolveTokens` (replacements in step 4).

Added: `SHEET_MEDIA_QUERY`, `THEME_BOOT_SCRIPT`, `THEME_BOOT_SCRIPT_HASH`, `THEME_STORAGE_KEY`,
`UiThemeState`.

`@handijit/ui/chat` and `@handijit/ui/charts` export the same names as in 1.0.0.

#### 7. Custom properties and SCSS variables

In 1.x every SCSS variable `$name` was `var(--ui-name)`, so one table serves both: a stylesheet that
wrote `var(--ui-action)` follows the row of `$action` and writes the custom property of the third
column.

**Rename in a single pass.** Seven names exist on both sides with different meanings
(`$radius-sm`, `$radius-md`, `$radius-lg`, `$space-8`, `$font-size-body`, `$z-base`, `$z-raised`);
applying the rows one after another would rename a value twice.

| 1.x (`$name` and `--ui-name`) | 2.0 SCSS variable    | 2.0 custom property          | Note                                                                                  |
| ----------------------------- | -------------------- | ---------------------------- | ------------------------------------------------------------------------------------- |
| `$action`                     | `$primary`           | `--hd-primary`               |                                                                                       |
| `$action-active`              | `$primary-active`    | `--hd-primary-active`        |                                                                                       |
| `$action-hover`               | `$primary-hover`     | `--hd-primary-hover`         |                                                                                       |
| `$action-line`                | `$primary`           | `--hd-primary`               | the primary fill has no separate line                                                 |
| `$action-soft`                | `$bg-disabled`       | `--hd-bg-disabled`           | the disabled fill                                                                     |
| `$alt-bg`                     | `$highlight-soft`    | `--hd-highlight-soft`        |                                                                                       |
| `$alt-fg`                     | `$highlight-text`    | `--hd-highlight-text`        |                                                                                       |
| `$alt-line`                   | `$highlight`         | `--hd-highlight`             |                                                                                       |
| `$bad-bg`                     | `$danger-bg`         | `--hd-danger-bg`             |                                                                                       |
| `$bad-fg`                     | `$danger-fg`         | `--hd-danger-fg`             |                                                                                       |
| `$bad-line`                   | `$danger-line`       | `--hd-danger-line`           |                                                                                       |
| `$band-accent`                | `$highlight`         | `--hd-highlight`             |                                                                                       |
| `$band-fg`                    | `$band-text`         | `--hd-band-text`             |                                                                                       |
| `$band-fg-2`                  | `$band-text-2`       | `--hd-band-text-2`           |                                                                                       |
| `$band-fg-3`                  | `$band-text-2`       | `--hd-band-text-2`           |                                                                                       |
| `$band-hover`                 | `$band-line`         | `--hd-band-line`             |                                                                                       |
| `$breakpoint-desktop`         | `$breakpoint-xl`     | — (SCSS only)                |                                                                                       |
| `$breakpoint-mobile`          | `$breakpoint-sm`     | — (SCSS only)                |                                                                                       |
| `$breakpoint-tablet`          | `$breakpoint-lg`     | — (SCSS only)                |                                                                                       |
| `$breakpoint-tablet-portrait` | `$breakpoint-md`     | — (SCSS only)                |                                                                                       |
| `$cart`                       | `$accent`            | `--hd-accent`                |                                                                                       |
| `$cart-active`                | `$accent-active`     | `--hd-accent-active`         |                                                                                       |
| `$cart-hover`                 | `$accent-hover`      | `--hd-accent-hover`          |                                                                                       |
| `$cart-soft`                  | `$bg-disabled`       | `--hd-bg-disabled`           | the disabled fill                                                                     |
| `$cat-1`                      | `$chart-1`           | `--hd-chart-1`               |                                                                                       |
| `$cat-2`                      | `$chart-2`           | `--hd-chart-2`               |                                                                                       |
| `$cat-3`                      | `$chart-3`           | `--hd-chart-3`               |                                                                                       |
| `$cat-4`                      | `$chart-4`           | `--hd-chart-4`               |                                                                                       |
| `$cat-5`                      | `$chart-5`           | `--hd-chart-5`               |                                                                                       |
| `$danger-solid-hover`         | —                    | —                            | no token; `color-mix(in oklab, #{ui.$danger-solid} 88%, black)` is what `Button` uses |
| `$duration-instant`           | `$duration-fast`     | `--hd-duration-fast`         |                                                                                       |
| `$duration-normal`            | `$duration-base`     | `--hd-duration-base`         |                                                                                       |
| `$ease-in-out`                | `$ease-standard`     | `--hd-ease-standard`         |                                                                                       |
| `$ease-out`                   | `$ease-standard`     | `--hd-ease-standard`         | or `$ease-enter` for something that appears                                           |
| `$ease-spring`                | `$ease-standard`     | `--hd-ease-standard`         | no overshoot curve in the design                                                      |
| `$font-heading`               | `$font-display`      | `--hd-font-display`          |                                                                                       |
| `$font-size-2xl`              | `$font-size-h2`      | `--hd-type-h2-size`          |                                                                                       |
| `$font-size-2xs`              | `$font-size-caption` | `--hd-type-caption-size`     | 12px; the design has nothing smaller                                                  |
| `$font-size-3xl`              | `$font-size-h2`      | `--hd-type-h2-size`          | or `$font-size-h1`                                                                    |
| `$font-size-4xl`              | `$font-size-h1`      | `--hd-type-h1-size`          |                                                                                       |
| `$font-size-base`             | `$font-size-body`    | `--hd-type-body-size`        |                                                                                       |
| `$font-size-body`             | `$font-size-lead`    | `--hd-type-lead-size`        | 17px; `$font-size-body` is now 15px                                                   |
| `$font-size-lg`               | `$font-size-h4`      | `--hd-type-h4-size`          |                                                                                       |
| `$font-size-sm`               | `$font-size-small`   | `--hd-type-small-size`       |                                                                                       |
| `$font-size-xl`               | `$font-size-h3`      | `--hd-type-h3-size`          |                                                                                       |
| `$font-size-xs`               | `$font-size-caption` | `--hd-type-caption-size`     |                                                                                       |
| `$font-steps`                 | `$type-roles`        | — (SCSS only)                | the list of type roles                                                                |
| `$font-ui`                    | `$font-body`         | `--hd-font-body`             |                                                                                       |
| `$footer-bg`                  | `$bg-raised`         | `--hd-bg-raised`             |                                                                                       |
| `$glass`                      | `$bg-overlay`        | `--hd-bg-overlay`            | opaque; the design has no translucent surface                                         |
| `$glass-solid`                | `$bg-overlay`        | `--hd-bg-overlay`            |                                                                                       |
| `$glow-1`                     | —                    | —                            | removed, no replacement: decorative glows are gone                                    |
| `$glow-2`                     | —                    | —                            | removed, no replacement                                                               |
| `$glow-cart`                  | —                    | —                            | removed, no replacement                                                               |
| `$green-accent`               | `$success-solid`     | `--hd-success-solid`         |                                                                                       |
| `$green-accent-hover`         | `$success-solid`     | `--hd-success-solid`         | one success fill                                                                      |
| `$leading-relaxed`            | `$leading-normal`    | `--hd-type-body-line-height` |                                                                                       |
| `$link`                       | `$primary-text`      | `--hd-primary-text`          |                                                                                       |
| `$link-hover`                 | `$primary-text`      | `--hd-primary-text`          | the hover is an underline, not a second colour                                        |
| `$media-bg`                   | `$bg-inset`          | `--hd-bg-inset`              |                                                                                       |
| `$nav-bg`                     | `$bg-surface`        | `--hd-bg-surface`            | a plain surface; `$band-*` is the cobalt brand band                                   |
| `$nav-bg-2`                   | `$bg-raised`         | `--hd-bg-raised`             |                                                                                       |
| `$nav-fg`                     | `$text`              | `--hd-text`                  |                                                                                       |
| `$nav-fg-2`                   | `$text-2`            | `--hd-text-2`                |                                                                                       |
| `$nav-fg-3`                   | `$text-3`            | `--hd-text-3`                |                                                                                       |
| `$nav-hover`                  | `$state-hover`       | — (SCSS only)                |                                                                                       |
| `$nav-line`                   | `$border`            | `--hd-border`                |                                                                                       |
| `$nav-line-strong`            | `$border-strong`     | `--hd-border-strong`         |                                                                                       |
| `$oem-bg`                     | `$info-bg`           | `--hd-info-bg`               |                                                                                       |
| `$oem-fg`                     | `$info-fg`           | `--hd-info-fg`               |                                                                                       |
| `$oem-line`                   | `$info-line`         | `--hd-info-line`             |                                                                                       |
| `$off-bg`                     | `$bg-raised`         | `--hd-bg-raised`             | the "off" role is the neutral tone                                                    |
| `$off-fg`                     | `$text-2`            | `--hd-text-2`                |                                                                                       |
| `$off-line`                   | `$border`            | `--hd-border`                |                                                                                       |
| `$ok-bg`                      | `$success-bg`        | `--hd-success-bg`            |                                                                                       |
| `$ok-fg`                      | `$success-fg`        | `--hd-success-fg`            |                                                                                       |
| `$ok-line`                    | `$success-line`      | `--hd-success-line`          |                                                                                       |
| `$on-action`                  | `$on-primary`        | `--hd-on-primary`            |                                                                                       |
| `$on-action-soft`             | `$text-disabled`     | `--hd-text-disabled`         | text on the disabled fill                                                             |
| `$on-cart`                    | `$on-accent`         | `--hd-on-accent`             |                                                                                       |
| `$on-danger`                  | `$danger-on-solid`   | `--hd-danger-on-solid`       |                                                                                       |
| `$on-green`                   | `$success-on-solid`  | `--hd-success-on-solid`      |                                                                                       |
| `$on-scrim`                   | `$inverse-text`      | `--hd-slate-50`              | light text on a dark, theme-independent backdrop                                      |
| `$on-selected`                | `$on-primary`        | `--hd-on-primary`            |                                                                                       |
| `$on-shell`                   | `$inverse-text`      | `--hd-slate-50`              |                                                                                       |
| `$on-shell-2`                 | `$inverse-text-2`    | `--hd-slate-300`             |                                                                                       |
| `$on-shell-danger`            | `$inverse-danger`    | `--hd-danger-300`            |                                                                                       |
| `$page`                       | `$bg-page`           | `--hd-bg-page`               |                                                                                       |
| `$radius-lg`                  | `$radius-md`         | `--hd-radius-md`             | 12px → 14px                                                                           |
| `$radius-md`                  | `$radius-sm`         | `--hd-radius-sm`             | 8px → 10px                                                                            |
| `$radius-sm`                  | `$radius-xs`         | `--hd-radius-xs`             | 6px stays 6px                                                                         |
| `$radius-xl`                  | `$radius-lg`         | `--hd-radius-lg`             |                                                                                       |
| `$red-accent`                 | `$danger-solid`      | `--hd-danger-solid`          |                                                                                       |
| `$ring`                       | `$focus-halo`        | — (SCSS only)                | the 3px focus halo of fields                                                          |
| `$ring-color`                 | `$focus`             | `--hd-focus`                 | the 2px focus outline                                                                 |
| `$ring-danger`                | `$danger-halo`       | — (SCSS only)                |                                                                                       |
| `$ring-ok`                    | —                    | —                            | removed, no replacement: a valid field has no halo                                    |
| `$sale-bg`                    | `$danger-solid`      | `--hd-danger-solid`          | the "sale" role is `Badge tone="danger" variant="solid"`                              |
| `$sale-fg`                    | `$danger-on-solid`   | `--hd-danger-on-solid`       |                                                                                       |
| `$scrim-soft`                 | `$scrim`             | `--hd-scrim`                 |                                                                                       |
| `$selected`                   | `$primary`           | `--hd-primary`               |                                                                                       |
| `$selected-active`            | `$primary-active`    | `--hd-primary-active`        |                                                                                       |
| `$selected-hover`             | `$primary-hover`     | `--hd-primary-hover`         |                                                                                       |
| `$selected-line`              | `$primary-line`      | `--hd-primary-line`          |                                                                                       |
| `$selected-tint`              | `$primary-soft`      | `--hd-primary-soft`          |                                                                                       |
| `$series-1`                   | `$chart-1`           | `--hd-chart-1`               |                                                                                       |
| `$series-2`                   | `$chart-6`           | `--hd-chart-6`               |                                                                                       |
| `$shadow-lg`                  | `$shadow-2`          | `--hd-shadow-2`              |                                                                                       |
| `$shadow-md`                  | `$shadow-2`          | `--hd-shadow-2`              |                                                                                       |
| `$shadow-sm`                  | `$shadow-1`          | `--hd-shadow-1`              |                                                                                       |
| `$shadow-xl`                  | `$shadow-3`          | `--hd-shadow-3`              |                                                                                       |
| `$shadow-xs`                  | `$shadow-1`          | `--hd-shadow-1`              |                                                                                       |
| `$shell`                      | `$inverse-bg`        | `--hd-slate-900`             |                                                                                       |
| `$shell-2`                    | `$inverse-bg-2`      | `--hd-slate-800`             |                                                                                       |
| `$shell-3`                    | `$inverse-bg-2`      | `--hd-slate-800`             |                                                                                       |
| `$shell-line`                 | `$inverse-line`      | `--hd-slate-700`             |                                                                                       |
| `$skeleton-a`                 | `$bg-disabled`       | `--hd-bg-disabled`           | use `@include ui.skeleton`                                                            |
| `$skeleton-b`                 | `$border`            | `--hd-border`                | use `@include ui.skeleton`                                                            |
| `$space-7`                    | `$space-10`          | `--hd-space-10`              |                                                                                       |
| `$space-8`                    | `$space-12`          | `--hd-space-12`              | up to 64px → 48px                                                                     |
| `$space-9`                    | `$space-16`          | `--hd-space-16`              |                                                                                       |
| `$space-scale`                | —                    | —                            | removed with the density setting                                                      |
| `$star`                       | `$warning-solid`     | `--hd-warning-solid`         |                                                                                       |
| `$surface`                    | `$bg-surface`        | `--hd-bg-surface`            |                                                                                       |
| `$surface-2`                  | `$bg-raised`         | `--hd-bg-raised`             |                                                                                       |
| `$surface-3`                  | `$bg-inset`          | `--hd-bg-inset`              |                                                                                       |
| `$surface-inset`              | `$bg-inset`          | `--hd-bg-inset`              |                                                                                       |
| `$track`                      | `$bg-inset`          | `--hd-bg-inset`              |                                                                                       |
| `$tracking-logo`              | —                    | —                            | removed, no replacement: the logo is an asset of `@handijit/design`                   |
| `$type-scale`                 | —                    | —                            | removed with the density setting                                                      |
| `$warn-bg`                    | `$warning-bg`        | `--hd-warning-bg`            |                                                                                       |
| `$warn-fg`                    | `$warning-fg`        | `--hd-warning-fg`            |                                                                                       |
| `$warn-line`                  | `$warning-line`      | `--hd-warning-line`          |                                                                                       |
| `$z-base`                     | `$z-raised`          | `--hd-z-raised`              | 1; `$z-base` is now 0                                                                 |
| `$z-raised`                   | `$z-sticky`          | `--hd-z-sticky`              | a sticky layer; `$z-raised` is now 1                                                  |

Names that stayed and now carry the design value (no edit needed, but the pixels moved):

| Variable                                                                                                                                    | 1.x                                        | 2.0                                              |
| ------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------ | ------------------------------------------------ |
| `$space-1` … `$space-6`                                                                                                                     | 4, 8, then fluid up to 12 / 16 / 24 / 32px | 4, 8, 12, 16, 20, 24px (`$space-8` is 32px)      |
| `$radius-xs`                                                                                                                                | 4px                                        | 6px                                              |
| `$radius-pill`                                                                                                                              | 999px                                      | 999px                                            |
| `$container-max-width`                                                                                                                      | 1360px                                     | 1280px (`$breakpoint-xl`)                        |
| `$duration-fast` / `$duration-slow`                                                                                                         | 140ms / 320ms                              | 120ms / 320ms                                    |
| `$z-dropdown` / `$z-toast` / `$z-tooltip`                                                                                                   | 200 / 500 / 450                            | 1000 / 1400 / 1500                               |
| `$font-size-control`                                                                                                                        | at least 16px                              | at least 16px (unchanged rule, design body size) |
| `$weight-*`, `$leading-*`, `$tracking-tight`, `$tracking-snug`                                                                              | constants                                  | the design type tokens                           |
| `$text`, `$text-2`, `$text-3`, `$border`, `$border-strong`, `$scrim`, `$band-bg`, `$band-line`, `$danger-solid`, `$font-body`, `$font-mono` | `var(--ui-…)`                              | `var(--hd-…)` of the same name                   |

Custom properties without an SCSS twin:

| 1.x                                                           | 2.0                                                             |
| ------------------------------------------------------------- | --------------------------------------------------------------- |
| `--ui-font-size-<step>`                                       | `--hd-type-<role>-size` (roles in the table above)              |
| `--ui-syntax-keyword`, `-name`, `-number`, `-string`, `-type` | removed; `CodeBlock` colours its tokens from the design palette |
| `--ui-anim-*`                                                 | unchanged (`$anim-*`)                                           |

#### 8. Mixins

| 1.x                                                                               | 2.0                                                                                                                   |
| --------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| `@include ui.for-dark { … }`                                                      | removed. Tokens change with the theme; for a rule that really differs, `[data-theme='dark'] & { … }`                  |
| `@include ui.heading(4xl)`                                                        | `@include ui.heading(h1)`                                                                                             |
| `@include ui.heading(3xl)`, `heading(2xl)`                                        | `@include ui.heading(h2)`                                                                                             |
| `@include ui.heading(xl)` (the default)                                           | `@include ui.heading(h3)` (the default)                                                                               |
| `@include ui.heading(lg)`                                                         | `@include ui.heading(h4)`                                                                                             |
| `@include ui.heading(base)`, `(sm)`, `(xs)`, `(2xs)`, `(body)`                    | `@include ui.block-title`, or `@include ui.type(body)` / `type(small)` / `type(caption)` / `type(lead)` plus a weight |
| `heading($step, $weight)`                                                         | the second argument is gone: the role carries its weight                                                              |
| `@include ui.tint(oem)`                                                           | `@include ui.tint(info)`                                                                                              |
| `@include ui.tint(alt)`                                                           | `@include ui.tint(highlight)`                                                                                         |
| `@include ui.tint(info)` (neutral in 1.x)                                         | `tint(info)` is cobalt now; for the old look use `tint(neutral)`                                                      |
| `tint(<unknown>)` fell back to neutral                                            | a compile error                                                                                                       |
| `interactive-surface($hover: $surface-2, $pressed: $surface-3)`                   | the defaults are `$state-hover` / `$state-pressed`                                                                    |
| `card($radius: $radius-lg)`, `panel($radius: $radius-lg)`                         | default `$radius-md` (14px)                                                                                           |
| `muted($size: $font-size-sm)`, `technical-text(…)`, `money($size: $font-size-lg)` | defaults `$font-size-small`, `$font-size-small`, `$font-size-h4`                                                      |
| `focus-ring($color: $ring-color)`                                                 | default `$focus`                                                                                                      |
| `bottom-sheet($duration: $duration-normal)`                                       | default `$duration-base`                                                                                              |

New: `type($role)`, `block-title`, `choice-control($shape)`.

#### 9. Check the result

- Search the application for `--ui-`, `data-ui-`, `ui.$` followed by a name of the first column,
  and the removed exports; nothing should be left except component hooks.
- Sass fails on a removed variable or an unknown `heading` / `tint` argument, and TypeScript on a
  removed export, variant or tone, so a clean build covers most of the list. Custom properties are
  the exception: a misspelt `var(--hd-…)` is silently dropped, so search for them.
- Look at one screen in both themes at desktop and phone width.

## [1.0.0] — 2026-11-07 — `@handijit/ui`

**Paket ve marka adı değişti.** `@ahmetilhn/hanui` (son sürüm 5.6.3) handijit organizasyonuna taşındı:
npm adı `@handijit/ui`, depo `github.com/handijit/ui`, sürüm 1.0.0'dan başlar. İç adlar da yeni
markayı taşır: CSS sınıf öneki `ui-` (eski `hanui-`), token'lar `--ui-*` (eski `--hanui-*`), katman
`@layer ui`, öznitelikler `data-ui-theme` / `data-ui-density`, bileşen ve kanca adları `UiProvider`,
`UiThemeScript`, `initUi`, `useUi`, `useUiTheme`, `useUiTokens`, tipler `Ui*` (eski `Hanui*`),
`<style id="ui-theme-overrides">`, keyframes `ui-*`, SCSS `@use '@handijit/ui/scss' as ui`. Eski
adlara takma ad yok. Eşlik eden paket: `@ahmetilhn/handy-utils` → `@handijit/utils` (peer bağımlılık).

Aşağıdaki maddeler 5.6.3'ten bu sürüme gelen teknik değişikliklerdir (6.0.0 adıyla hazırlanmış, 1.0.0
olarak yayımlanmıştır).

Bir **paketleme** sürümü: bileşen API'si değişmedi (`check:api`: 177 + 30 + 22 + 253 ad aynı),
kırılan şey paketin dosya düzeni, `'use client'` sınırı ve CSS'in nasıl indiği. Gerekçe: tek
dosyalık 5.x paketi tüketicide (Next 16, Turbopack) bileşen düzeyinde ağaçtan sarsılamıyor, her
`Button`/`Chip` bir hidrasyon sınırı oluyor ve `turbopackModuleFragments` tek dosyayı ~2.000 halkalık
bir değerlendirme zincirine bölüp tarayıcı yığınını taşırıyordu (handijit.com ölçümü, Kasım 2026).

### Kırıcı

- **Bileşen başına modül.** `build/index.js` tek dosya değil, `src/` ağacının birebir çıktısı:
  `build/components/Button/index.js`, `build/hooks/usePositioning.js`… Cephe `build/index.js`
  yalnızca yeniden dışa aktarım taşır. Paket içi derin yollar (`@handijit/ui/build/…`) **hâlâ
  kapalı**; her bileşenin resmî alt yolu var: `@handijit/ui/button`, `/chip-group`,
  `/combobox`… (68 alt yol; `node scripts/build-exports.mjs` üretir, `--check` doğrular).
- **`'use client'` dosya başına.** Kanca, tarayıcı API'si ya da kendi olay işleyicisi olmayan 18
  bileşen yönergesiz: `Alert`, `Badge`, `Button`, `Card` (+`CardBody/Footer/Media/Overlay`), `Chip`,
  `Divider`, `EmptyState`, `IconButton`, `Kbd`, `PageHeader`, `Panel` (+`PanelForm/Row`), `Progress`
  (+`ProgressCircle`), `SectionHeader`, `Skeleton` (+`SkeletonCard/Rows/Table`), `StatusDot`,
  `SummaryCard`, `TextLink`, `Tile`. Sunucu bileşeninden doğrudan çizilirler; istemciye JS inmez.
  Diğer her bileşen, kanca ve tema bağlamı yönergeli kalır. Nöbetçi: `__tests__/client-boundary.test.ts`.
  - Sonuç: 5.x'te "paket `'use client'` olduğu için sunucu bileşeni @handijit/ui enum'unu değer olarak içe
    aktaramaz" kısıtı kalktı (`UIVariant`, `UISize` sunucuda da içe aktarılır).
  - `Button`/`IconButton` bağlantı dalı (`href`) artık `UiLink`e işlev prop'u geçirmez: pasif
    bağlantı (`disabled` / `isLoading`) `aria-disabled` + `tabIndex=-1` + `pointer-events: none`
    ile durdurulur, tüketicinin `onClick`i yalnızca etkinken iletilir. Öncesinde `preventDefault`
    çağıran bir sarmalayıcı işlev vardı; sunucu bileşeninden çizimde RSC serileştirmesi düşerdi.
  - `Breadcrumb`, `Stat`, `Steps`, `Spinner`, `Field` sağlayıcı metinlerini (`useUi`) okuduğu için
    **istemci kalır** — metinleri zorunlu prop yapmak sağlayıcıya güvenen tüketicide erişilebilirlik
    metnini düşürürdü.
- **CSS bileşen başına dosyada; JS CSS içe aktarmaz.** `build/components/<Ad>/style.css` (bileşen
  başına), `build/base.css` (token'lar, kutu modeli, `@keyframes` — 3,4 kB gz) ve `build/styles.css`
  (TAM paket, 5.x ile aynı kullanım) üretilir; alt yollar `./styles.css`, `./base.css`,
  `./components/*/style.css`. Tüketici CSS'i **tek dosya** olarak alır: ya `styles.css`, ya da
  `base.css` + kullandığı bileşenlerin `style.css` dosyalarını kendi derlemesinde birleştirerek.
  - Neden modül kendi CSS'ini getirmiyor (ölçüldü, handijit.com, Next 16.4.5 / Turbopack): modüllerin
    `import './style.css'` taşıdığı denemede Turbopack her istemci sınırının CSS'ini ayrı dosyaya koydu;
    render-blocking CSS 6 → 12–15 dosya ve LCP yavaş 4G'de 1,9 → 2,5 s (bayt 46,7 → 33,3 kB
    azalmasına rağmen). `turbopackModuleFragments` açıkken aynı içe aktarımlar çıktıdan tamamen
    düşüyordu; esbuild ise erişilemeyen modüllerin CSS'ini de topluyordu. Üç paketleyicide üç farklı
    davranış: CSS'in nasıl ineceği tüketicinin açık kararı olarak kalır.
  - Alt girişler (`chat.css`, `charts.css`) değişmedi: `styles.css`ten (ya da `base.css`ten) sonra içe
    aktarılır.
- **Tipler dosya başına.** `build/index.d.ts` toplanmış tek dosya değil; her modülün yanında
  `index.d.ts`. `import type { … } from '@handijit/ui'` aynı çalışır.
- **`Combobox` tetikleyicisi `role="combobox"`** (`Select` ile aynı): `aria-expanded`,
  `aria-controls` (kapalıyken de), `aria-invalid` ve `aria-required` tetikleyicide. Arama kutusu
  artık `role="combobox"` DEĞİL, metin kutusu (`aria-autocomplete="list"`, `aria-controls`,
  `aria-activedescendant` textbox rolünde geçerli — ARIA 1.2): panel açıkken sayfada tek combobox.
  Testte `getByRole('button', { name: placeholder })` → `getByRole('combobox', …)`; arama kutusu
  `getByRole('textbox', { name: searchPlaceholder })`. Gerekçe: düğme rolünde `aria-invalid`
  tanımsızdı ve form hatasında ilk hatalı alana odaklanılamıyordu (eksen taraması, handijit.com D-12).

### Eklenen

- **Bileşen değişkenleri** — tüketicinin `:root`a yazdığı, bileşenin `var(--ui-…, varsayılan)`
  ile okuduğu CSS özel özellikleri. Token sözleşmesine (`LIGHT_THEME`/`DARK_THEME`, 110 ad) girmez;
  `check-contrast` ve tema testleri değişmedi. Liste `README.md` → "Bileşen değişkenleri".
  `--ui-ring-width/offset`, `--ui-placeholder`, `--ui-scrim-blur`,
  `--ui-button-{radius,weight,tracking,wrap}`,
  `--ui-chip-{bg,line,fg,radius,weight,selected-bg,selected-line,selected-fg,selected-weight}`,
  `--ui-badge-{font,weight,tracking,transform,radius}` (+ 5.x'ten `bg/line/fg`),
  `--ui-stat-{label-font,label-size,label-weight,label-tracking,label-transform,value-font,value-weight,value-tracking,unit-font,unit-size,unit-tracking,unit-transform}`,
  `--ui-tab-weight`, `--ui-radio-card-{line,radius}`. Ölçüldü: handijit.com'un 497 satırlık
  `_ui-overrides.scss` dosyasının ~80 satırı (odak halkası, düğme, çip, rozet, istatistik, seçim
  kartı, yer tutucu) bu değişkenlerle `:root`ta 25 satıra iner.
- **`Select size="sm"`** 36 px kutuyu büyütmeden görünmez `::after` ile 44 px dokunma alanı
  (WCAG 2.5.8; `Chip` ile aynı kurgu). Nöbetçi listesi `__tests__/styles/tap-targets.test.ts`.
- `npm run exports` / `check:exports` — `exports` haritası üreteci ve doğrulayıcısı (`build`in son
  adımı).

### Düzeltilen

- `CommandPalette` girdisi `font-size-control` (≥ 16 px): iOS Safari küçük metin alanına odaklanınca
  sayfayı yakınlaştırıp yana kaydırıyordu.
- 5.x'te yönergesiz kalmış ama kanca kullanan 16 bileşene (`Avatar`, `Breadcrumb`, `Checkbox`,
  `DataTable`, `Directory`, `Field`, `FilterBar`, `Input`, `PasswordInput`, `Price`, `Radio`,
  `RadioCard`, `Rating`, `Spinner`, `TableCheckbox`, `ToastPortal`) `'use client'` yazıldı — tek
  dosyada bunun önemi yoktu, dosya başına çıktıda sunucu bileşeni sayılıp ilk kancada düşerlerdi.

### Ölçüm — tüketicide (handijit.com, Next 16.4.5 / Turbopack, `SITE_ENV=production`, gz)

| Hizmet sayfası                               | hanui 5.6.3                   | ui 1.0.0                                                                              |
| -------------------------------------------- | ----------------------------- | ------------------------------------------------------------------------------------- |
| Toplam JS (check-bundle)                     | 191,8 kB                      | **162,1 kB**                                                                          |
| @handijit/ui içeren istemci parçaları        | 39,7 kB                       | 27,8 kB (Combobox, Modal, Drawer, Toast, palet… istemci bileşenlerinin kullandıkları) |
| Render-blocking CSS (`styles.css` tek dosya) | 6 dosya, 46,7 kB (hanui 22,6) | 6 dosya (ui 24,0)                                                                     |

Denenen ve geri alınan: modüllerin CSS'i kendilerinin getirmesi → 12 dosya, 33,3 kB, LCP (yavaş 4G,
Lighthouse medyan) 1,9 s → 2,5 s. Tek dosya ile LCP ölçümü tüketici raporunda.

### Ölçüm (`size-limit`, gz)

|                                 | hanui 5.6.3 | ui 1.0.0       |
| ------------------------------- | ----------- | -------------- |
| yalnızca `Button` (JS)          | 5,12 kB     | **1,33 kB**    |
| yalnızca `Badge` (JS)           | 4,33 kB     | **0,45 kB**    |
| tüm paket (cephe)               | 42,05 kB    | 43,29 kB       |
| `styles.css` (tam)              | 23,07 kB    | 24,22 kB       |
| `base.css` + `Button/style.css` | —           | 3,41 + 1,30 kB |

### `@ahmetilhn/hanui` 5.x'ten geçiş

0. Bağımlılık: `npm rm @ahmetilhn/hanui @ahmetilhn/handy-utils && npm i @handijit/ui @handijit/utils`;
   içe aktarımlarda paket adı, kodda `Hanui*` → `Ui*`, `useHanui*` → `useUi*`, `initHanui` → `initUi`;
   CSS'te `hanui-` → `ui-`, `--hanui-` → `--ui-`, `@layer hanui` → `@layer ui`, `data-hanui-*` →
   `data-ui-*`; SCSS'te `@use '@handijit/ui/scss' as ui`.

1. `import '@handijit/ui/styles.css'` aynen kalır (tek dosya). Alt küme isteyen tüketici
   `@handijit/ui/base.css` + `@handijit/ui/components/<Ad>/style.css` dosyalarını kendi derlemesinde
   TEK dosyaya birleştirir (bkz. yukarıdaki ölçüm: dosya sayısı LCP'yi bayttan çok etkiliyor).
2. Testlerde `Combobox` tetikleyicisini `combobox`, arama kutusunu `textbox` rolüyle sor.
3. Next.js App Router: `experimental.optimizePackageImports: ['@handijit/ui']` — cephe saf;
   içe aktarım bileşen dosyasına kısa devre yapılır. Sunucu bileşenlerinden yönergesiz bileşenler
   doğrudan içe aktarılır; `Client*` sarmalayıcıları yalnızca istemci bileşenleri için gerekir.
   ⚠ `experimental.turbopackModuleFragments` KAPALI kalır: açıkken Turbopack yan etkisiz sayılan
   modüllerin CSS içe aktarımlarını düşürüyor (ölçüldü, Next 16.4.5: @handijit/ui CSS'i çıktıda hiç yok;
   `optimizePackageImports` açık ya da kapalı fark etmiyor). Bileşen başına modülle parçalara gerek
   de kalmadı: ağaç sarsma modül düzeyinde (handijit.com hizmet sayfası toplam JS 191,8 → 162,1 kB).
4. Bağlantı düğmesinde `isLoading`/`disabled` iken `onClick`in çağrılmamasına güveniyorsan davranış
   aynı; `preventDefault`e güveniyorsan artık `pointer-events: none` + `tabIndex=-1` ile sağlanır.
5. Test ortamı değişmez: JS çıktısı CSS içe aktarmadığı için Node ESM modülleri doğrudan yükler.

[Unreleased]: https://github.com/handijit/ui/compare/v2.3.1...HEAD
[2.3.1]: https://github.com/handijit/ui/compare/v2.2.0...v2.3.1
[2.3.0]: https://github.com/handijit/ui/compare/v2.2.0...v2.3.1
[2.2.0]: https://github.com/handijit/ui/compare/v2.1.1...v2.2.0
[2.1.1]: https://github.com/handijit/ui/compare/v2.1.0...v2.1.1
[2.1.0]: https://github.com/handijit/ui/compare/v2.0.0...v2.1.0
[2.0.0]: https://github.com/handijit/ui/releases/tag/v2.0.0
[1.0.0]: https://www.npmjs.com/package/@handijit/ui/v/1.0.0
