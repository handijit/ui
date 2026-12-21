import { LABELS } from '../fixtures/labels';
import { act, fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { type ComponentProps, useState } from 'react';

import {
  Calendar,
  type CalendarDay,
  type CalendarEvent,
  type CalendarEventChange,
  type CalendarResource,
} from '@/calendar';
import { UiProvider } from '@/index';
import { axe } from '@tests/support/axe';

/*
 * THE TIMELINE — resources as rows, days as columns. jsdom has no layout: the box of the days is
 * given (400 px wide: a day is 100 px; its height is the lines' own, 16 px to a rem).
 */

beforeAll(() => {
  const globals = window as unknown as Record<string, unknown>;
  globals.PointerEvent ??= class extends MouseEvent {};
  globals.DragEvent ??= class extends MouseEvent {};
});
afterEach(() => jest.restoreAllMocks());

const DAYS: CalendarDay[] = [
  { date: '2026-11-09', label: 'Pazartesi 9 Kasım', shortLabel: 'Pzt 9' },
  { date: '2026-11-10', label: 'Salı 10 Kasım', shortLabel: 'Sal 10', isToday: true },
  { date: '2026-11-11', label: 'Çarşamba 11 Kasım', shortLabel: 'Çar 11' },
  { date: '2026-11-12', label: 'Perşembe 12 Kasım', shortLabel: 'Per 12', isOff: true },
];

const FLEET: CalendarResource[] = [
  { id: 'v1', label: '34 ABC 123', detail: 'Fiat Egea', group: 'Ekonomi' },
  { id: 'v2', label: '34 DEF 456', group: 'Ekonomi', tone: 'warning' },
  { id: 'v3', label: '34 GHJ 789', group: 'Orta' },
];

const RENTALS: CalendarEvent[] = [
  {
    id: 'k1',
    title: 'Ahmet',
    start: '2026-11-05T10:00',
    end: '2026-11-10T10:00',
    resourceId: 'v1',
  },
  { id: 'k2', title: 'Ayşe', start: '2026-11-10T14:00', end: '2026-11-12T11:00', resourceId: 'v1' },
  {
    id: 'k3',
    title: 'Mehmet',
    start: '2026-11-11T09:00',
    end: '2026-11-15T09:00',
    resourceId: 'v2',
    isLocked: true,
    isCancelled: true,
  },
  {
    id: 'k4',
    title: 'Bakımda',
    start: '2026-11-09T08:00',
    end: '2026-11-10T18:00',
    resourceId: 'v3',
    isBackground: true,
  },
];

type Options = Partial<ComponentProps<typeof Calendar>> & {
  initial?: readonly CalendarEvent[];
  onChange?: (change: CalendarEventChange) => void;
};

const Controlled = ({ initial = RENTALS, onChange, ...rest }: Options) => {
  const [events, setEvents] = useState(initial);

  return (
    <Calendar
      label="Kiralama takvimi"
      view="timeline"
      days={DAYS}
      resources={FLEET}
      events={events}
      onEventChange={change => {
        onChange?.(change);
        setEvents(current =>
          current.map(event =>
            event.id === change.id && event.resourceId === change.fromResourceId
              ? { ...event, start: change.start, end: change.end, resourceId: change.resourceId }
              : event,
          ),
        );
      }}
      {...rest}
    />
  );
};

const draw = (options: Options = {}, labels = LABELS) =>
  render(
    <UiProvider labels={labels}>
      <Controlled {...options} />
    </UiProvider>,
  );

const bar = (name: RegExp) => screen.getByRole('button', { name });
const track = (name: string) =>
  screen.getByRole('group', { name }).querySelector('.line__track') as HTMLElement;

const layout = { left: 0, clientHeight: 0 };
const mockLayout = (clientHeight = 0) => {
  layout.left = 0;
  layout.clientHeight = clientHeight;
  jest.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(function (
    this: HTMLElement,
  ) {
    const lines = this.closest<HTMLElement>('.lines');
    const height = lines ? Number.parseFloat(lines.style.height) * 16 : 0;
    return { left: layout.left, top: 0, width: 400, height } as DOMRect;
  });
  jest
    .spyOn(HTMLElement.prototype, 'clientHeight', 'get')
    .mockImplementation(() => layout.clientHeight);
};
const pointer = (type: string, x: number, y: number) =>
  act(() => {
    window.dispatchEvent(new MouseEvent(type, { clientX: x, clientY: y, bubbles: true }));
  });

describe('Calendar — timeline', () => {
  it('a row per resource under its group; a bar read by its title, days, times and resource', () => {
    const { container } = draw();

    expect([...container.querySelectorAll('.group, .line__label')].map(e => e.textContent)).toEqual(
      ['Ekonomi', '34 ABC 123', '34 DEF 456', 'Orta', '34 GHJ 789'],
    );
    expect(screen.getByText('Fiat Egea')).toHaveAttribute('title', 'Fiat Egea');
    expect(container.querySelector('.line__head[data-tone="warning"]')).toHaveClass(
      'resource--warning',
    );
    expect(bar(/Ayşe/)).toHaveAccessibleName(
      'Ayşe , Salı 10 Kasım 14:00 – Perşembe 12 Kasım 11:00 , 34 ABC 123',
    );
    expect(screen.getByText('Ayşe')).toHaveAttribute(
      'title',
      'Ayşe, Salı 10 Kasım 14:00 – Perşembe 12 Kasım 11:00',
    );
    expect(bar(/Ayşe/).style.getPropertyValue('--ui-calendar-start')).toBe(
      `${((1440 + 840) / 5760) * 100}%`,
    );
    /* Out of the drawn days: read by its date, that end open and without a handle. */
    expect(bar(/Ahmet/)).toHaveAccessibleName(/05\.11\.2026 10:00 – Salı 10 Kasım 10:00/);
    expect(bar(/Ahmet/)).toHaveClass('event--from-before');
    expect(bar(/Mehmet/)).toHaveAccessibleName(/^İptal: Mehmet/);
    expect(bar(/Mehmet/)).toHaveClass('event--to-after', 'event--cancelled');
    expect(bar(/Mehmet/).querySelector('.event__handle')).toBeNull();
    /* Today and the day off, in the header and down the rows. */
    expect(container.querySelector('[aria-current="date"]')).toHaveTextContent('Salı 10 Kasım');
    expect(container.querySelectorAll('.day--today, .day--off')).toHaveLength(2);
  });

  it('a background stretch is read, not a button; nothing to focus gives the box the focus', () => {
    const { container } = draw({ initial: RENTALS.slice(3) });

    expect(screen.queryByRole('button')).toBeNull();
    expect(container.querySelector('.background')).toHaveTextContent(
      'Pazartesi 9 Kasım 08:00 – Salı 10 Kasım 18:00 Bakımda',
    );
    expect(screen.getByRole('region', { name: 'Kiralama takvimi' })).toHaveAttribute(
      'tabindex',
      '0',
    );
  });

  it('draws nothing but its box without resources; the caller may draw a resource and a body', () => {
    const { container, unmount } = draw({ resources: undefined });
    expect(container.querySelector('.line')).toBeNull();
    unmount();

    draw({ renderResource: one => `Araç ${one.label}`, renderEvent: one => `${one.title}!` });
    expect(screen.getByText('Araç 34 ABC 123')).toBeInTheDocument();
    expect(bar(/Ayşe!/)).toBeInTheDocument();
  });

  it('reads its own instructions, or those of the grid', () => {
    const { unmount } = draw();
    const group = () => screen.getByRole('group', { name: 'Kiralama takvimi' });
    expect(group()).toHaveAccessibleDescription(/^Oklarla gezinin/);
    unmount();

    draw({}, { ...LABELS, calendar: { ...LABELS.calendar, timelineInstructions: 'Yana kayar.' } });
    expect(group()).toHaveAccessibleDescription('Yana kayar.');
  });

  it('arrows: ← → along the row, ↑ ↓ to the nearest bar of the next row; Enter opens', async () => {
    const user = userEvent.setup();
    const onEventOpen = jest.fn();
    draw({ onEventOpen });

    await user.tab();
    expect(bar(/Ahmet/)).toHaveFocus();
    await user.keyboard('{ArrowRight}');
    expect(bar(/Ayşe/)).toHaveFocus();
    await user.keyboard('{ArrowDown}{Enter}');
    expect(bar(/Mehmet/)).toHaveFocus();
    expect(onEventOpen).toHaveBeenCalledWith('k3');
    await user.keyboard('{ArrowUp}');
    expect(bar(/Ayşe/)).toHaveFocus();
  });

  it('⌘ arrows move by a day or a row, ⌘ ⇧ → lengthens; the focus follows, the place is read', async () => {
    jest.spyOn(window, 'requestAnimationFrame').mockImplementation(callback => {
      callback(0);
      return 0;
    });
    const user = userEvent.setup();
    const onChange = jest.fn();
    draw({ onChange });

    act(() => bar(/Ayşe/).focus());
    await user.keyboard('{Meta>}{ArrowLeft}{/Meta}');
    expect(onChange).toHaveBeenLastCalledWith({
      id: 'k2',
      start: '2026-11-09T14:00',
      end: '2026-11-11T11:00',
      resourceId: 'v1',
      fromResourceId: 'v1',
    });

    await user.keyboard('{Control>}{ArrowDown}{/Control}');
    expect(onChange).toHaveBeenLastCalledWith(
      expect.objectContaining({ resourceId: 'v2', fromResourceId: 'v1' }),
    );
    expect(bar(/Ayşe/)).toHaveFocus();
    expect(document.getElementById('ui-live-region-polite')).toHaveTextContent(
      'Ayşe taşındı: 34 DEF 456, Pazartesi 9 Kasım 14:00 – Çarşamba 11 Kasım 11:00',
    );

    await user.keyboard('{Meta>}{Shift>}{ArrowRight}{/Shift}{/Meta}');
    expect(onChange).toHaveBeenLastCalledWith(
      expect.objectContaining({ start: '2026-11-09T14:00', end: '2026-11-12T11:00' }),
    );

    /* Locked: it stays. */
    onChange.mockClear();
    act(() => bar(/Mehmet/).focus());
    await user.keyboard('{Meta>}{ArrowLeft}{/Meta}');
    expect(onChange).not.toHaveBeenCalled();
  });

  it('dragging moves a bar over days and rows, its off-screen start with it; Escape gives up', async () => {
    mockLayout();
    const onChange = jest.fn();
    const { container } = draw({ onChange });

    /* Row 1 begins at 1.75rem, row 2 at 4.25rem = 68px. */
    fireEvent.pointerDown(bar(/Ahmet/), { button: 0, clientX: 50, clientY: 40 });
    await pointer('pointermove', 150, 80);
    const preview = container.querySelector('.preview') as HTMLElement;
    expect(preview).toHaveTextContent('06.11.2026 – Çar 11');
    expect(preview.closest('[role="group"]')).toHaveAccessibleName('34 DEF 456');
    expect(bar(/Ahmet/)).toHaveClass('event--dragging');

    fireEvent.keyDown(document.body, { key: 'Escape' });
    expect(container.querySelector('.preview')).toBeNull();
    expect(onChange).not.toHaveBeenCalled();

    /* The box scrolled a day sideways under a still pointer: the bar goes that day further. */
    fireEvent.pointerDown(bar(/Ahmet/), { button: 0, clientX: 50, clientY: 40 });
    layout.left = -100;
    await pointer('pointermove', 50, 80);
    await pointer('pointerup', 50, 80);
    expect(onChange).toHaveBeenCalledWith({
      id: 'k1',
      start: '2026-11-06T10:00',
      end: '2026-11-11T10:00',
      resourceId: 'v2',
      fromResourceId: 'v1',
    });
  });

  it('the handle at its end stretches a bar in its own row', async () => {
    mockLayout();
    const onChange = jest.fn();
    draw({ onChange });

    const handle = bar(/Ahmet/).querySelector('.event__handle') as HTMLElement;
    fireEvent.pointerDown(handle, { button: 0, clientX: 140, clientY: 40 });
    await pointer('pointermove', 240, 100);
    await pointer('pointerup', 240, 100);
    expect(onChange).toHaveBeenCalledWith({
      id: 'k1',
      start: '2026-11-05T10:00',
      end: '2026-11-11T10:00',
      resourceId: 'v1',
      fromResourceId: 'v1',
    });
  });

  it('a click on an empty day gives that day of the row; a drop from outside gives its data too', () => {
    mockLayout();
    const onSlotSelect = jest.fn();
    const onExternalDrop = jest.fn();
    draw({ onSlotSelect, onExternalDrop });

    fireEvent.click(track('34 GHJ 789'), { clientX: 399 });
    const slot = { start: '2026-11-12T00:00', end: '2026-11-13T00:00', resourceId: 'v3' };
    expect(onSlotSelect).toHaveBeenCalledWith(slot);

    /* A click on a bar is not one on the day under it. */
    fireEvent.click(bar(/Ayşe/), { clientX: 200 });
    expect(onSlotSelect).toHaveBeenCalledTimes(1);

    const dataTransfer = { getData: () => 'job-1', dropEffect: 'none' };
    const over = new DragEvent('dragover', { bubbles: true, cancelable: true });
    Object.assign(over, { dataTransfer });
    fireEvent(track('34 GHJ 789'), over);
    expect(over.defaultPrevented).toBe(true);
    expect(dataTransfer.dropEffect).toBe('move');
    const drop = new DragEvent('drop', { bubbles: true, cancelable: true, clientX: 350 });
    Object.assign(drop, { dataTransfer });
    fireEvent(track('34 GHJ 789'), drop);
    expect(onExternalDrop).toHaveBeenCalledWith({ ...slot, data: 'job-1' });
  });

  it('a row with no size gives its first day; without handlers a click and a drop do nothing', () => {
    const onSlotSelect = jest.fn();
    const { unmount } = draw({ onSlotSelect });
    fireEvent.click(track('34 GHJ 789'), { clientX: 399 });
    expect(onSlotSelect).toHaveBeenCalledWith(
      expect.objectContaining({ start: '2026-11-09T00:00' }),
    );
    unmount();

    draw({ onEventChange: undefined });
    fireEvent.click(track('34 GHJ 789'));
    expect(document.querySelector('.event__handle')).toBeNull();
  });

  it('has no axe violation', async () => {
    const { container } = draw({ onSlotSelect: () => {} });
    expect(await axe(container)).toHaveNoViolations();
  });
});

describe('Calendar — timeline of many rows', () => {
  const many = Array.from({ length: 200 }, (_, index) => ({
    id: `v${index}`,
    label: `Araç ${index}`,
  }));
  /* A bar in the first row and one far below. */
  const far = [
    { ...RENTALS[1], resourceId: 'v0' },
    { ...RENTALS[1], id: 'far', title: 'Uzak', resourceId: 'v150' },
  ];
  const drawnRows = () => screen.getAllByRole('group').length - 1;
  const scroller = (container: HTMLElement) =>
    container.querySelector('.scroller--timeline') as HTMLElement;

  it('only the rows near the visible ones are drawn, and scrolling brings the next', () => {
    mockLayout(400);
    const { container } = draw({ resources: many, initial: far });

    /* 25rem in sight, a step of 10rem beyond, 2.5rem a row. */
    expect(drawnRows()).toBe(16);
    expect(screen.queryByRole('group', { name: 'Araç 100' })).toBeNull();

    scroller(container).scrollTop = 100 * 40;
    fireEvent.scroll(scroller(container));
    expect(screen.getByRole('group', { name: 'Araç 100' })).toBeInTheDocument();
    /* The row of the one event in the tab order stays: Tab still finds the calendar. */
    expect(bar(/Ayşe/)).toHaveAttribute('tabindex', '0');
    expect(screen.queryByRole('group', { name: 'Araç 1' })).toBeNull();
  });

  it('an arrow reaches a bar whose row is not drawn yet', async () => {
    const user = userEvent.setup();
    mockLayout(400);
    draw({ resources: many, initial: far });

    await user.tab();
    expect(screen.queryByRole('button', { name: /Uzak/ })).toBeNull();
    await user.keyboard('{ArrowDown}');
    expect(bar(/Uzak/)).toHaveFocus();
    expect(within(screen.getByRole('group', { name: 'Araç 150' })).getByText('Uzak')).toBeVisible();
  });

  it('measures again when the box changes its size, and stops when it goes', () => {
    const globals = window as unknown as Record<string, unknown>;
    const before = globals.ResizeObserver;
    const disconnect = jest.fn();
    let resized = () => {};
    globals.ResizeObserver = class {
      constructor(callback: () => void) {
        resized = callback;
      }
      observe = () => {};
      disconnect = disconnect;
    };
    mockLayout(400);
    const { unmount } = draw({ resources: many });
    layout.clientHeight = 800;
    act(() => resized());
    expect(drawnRows()).toBe(24);

    unmount();
    expect(disconnect).toHaveBeenCalled();
    globals.ResizeObserver = before;
  });
});
