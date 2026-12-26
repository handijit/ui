import { act, fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import StatusTabs, { type StatusTabItem } from '@/components/StatusTabs';

const LABELS = ['Açık', 'Onay bekleyen', 'Parça bekleyen', 'Tümü', 'İş türleri', 'Kurallar'];
const tabs = (count: number | null): StatusTabItem[] =>
  LABELS.map((label, index) => ({
    id: String(index),
    label,
    count: index < 4 ? count : undefined,
  }));

/*
 * jsdom lays nothing out: a strip 300 wide whose tabs are 100 each, 130 once their counts are in, is stubbed.
 */
const strip = { scrollLeft: 0, clientWidth: 300, tab: 100 };
const observers = new Set<() => void>();

beforeEach(() => {
  Object.assign(strip, { scrollLeft: 0, clientWidth: 300, tab: 100 });
  const isStrip = (element: Element) => element.matches('[role="tablist"], nav');
  const prototype = HTMLElement.prototype as unknown as Record<string, unknown>;
  Object.defineProperties(prototype, {
    scrollLeft: {
      configurable: true,
      get(this: HTMLElement) {
        return isStrip(this) ? strip.scrollLeft : 0;
      },
      set(this: HTMLElement, value: number) {
        const most = strip.tab * LABELS.length - strip.clientWidth;
        if (isStrip(this)) strip.scrollLeft = Math.min(Math.max(value, 0), most);
      },
    },
    clientWidth: {
      configurable: true,
      get(this: HTMLElement) {
        return isStrip(this) ? strip.clientWidth : 0;
      },
    },
    scrollWidth: {
      configurable: true,
      get(this: HTMLElement) {
        return isStrip(this) ? strip.tab * LABELS.length : 0;
      },
    },
    scrollTo: {
      configurable: true,
      writable: true,
      value(this: HTMLElement, options: ScrollToOptions) {
        this.scrollLeft = options.left ?? 0;
      },
    },
  });
  jest.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(function (
    this: Element,
  ) {
    if (isStrip(this)) return { left: 0, right: strip.clientWidth } as DOMRect;
    const index = this.parentElement ? Array.from(this.parentElement.children).indexOf(this) : 0;
    const left = index * strip.tab - strip.scrollLeft;

    return { left, right: left + strip.tab } as DOMRect;
  });
  window.ResizeObserver = class {
    private readonly run: () => void;
    constructor(callback: ResizeObserverCallback) {
      this.run = () => callback([], this as unknown as ResizeObserver);
    }
    observe() {
      observers.add(this.run);
    }
    unobserve() {}
    disconnect() {
      observers.delete(this.run);
    }
  };
});

afterEach(() => {
  const prototype = HTMLElement.prototype as unknown as Record<string, unknown>;
  for (const key of ['scrollLeft', 'clientWidth', 'scrollWidth', 'scrollTo']) delete prototype[key];
  observers.clear();
});

const chosenBox = () =>
  document.querySelector('[aria-selected="true"], [aria-current="page"]')!.getBoundingClientRect();
const expectInView = () => {
  expect(chosenBox().left).toBeGreaterThanOrEqual(0);
  expect(chosenBox().right).toBeLessThanOrEqual(strip.clientWidth);
};
const draw = (activeId: string, count: number | null = null) => (
  <StatusTabs ariaLabel="Durum" items={tabs(count)} activeId={activeId} onChange={jest.fn()} />
);
const bar = () => screen.getByRole('tablist').parentElement as HTMLElement;

/* 4.18.8: a chosen tab past the edge ("Kurallar", the last one) stood cut in half and nothing said more tabs follow. */
describe('StatusTabs — a strip that does not fit', () => {
  it('brings the chosen tab into view on the first paint and marks the edge that hides tabs', () => {
    render(draw('5'));

    expectInView();
    expect(bar()).toHaveAttribute('data-fade-start');
    expect(bar()).not.toHaveAttribute('data-fade-end');
  });

  it('follows the choice, the counts that arrive later and the window', () => {
    const { rerender } = render(draw('0'));
    expect(strip.scrollLeft).toBe(0);
    expect(bar()).toHaveAttribute('data-fade-end');

    rerender(draw('4'));
    expectInView();

    strip.tab = 130;
    rerender(draw('4', 12));
    expectInView();

    strip.clientWidth = 200;
    act(() => observers.forEach(run => run()));
    expectInView();
  });

  it('leaves the strip where the reader scrolled it while nothing in it changes', () => {
    const { rerender } = render(draw('0', 3));
    strip.scrollLeft = 200;
    rerender(draw('0', 3));

    expect(strip.scrollLeft).toBe(200);
  });

  it('scrolls with the wheel up to its end, then leaves the wheel to the page', () => {
    render(draw('0'));
    const list = screen.getByRole('tablist');

    expect(fireEvent.wheel(list, { deltaY: 120 })).toBe(false);
    expect(strip.scrollLeft).toBe(120);
    expect(fireEvent.wheel(list, { deltaY: 20, deltaMode: 1 })).toBe(false);
    expect(strip.scrollLeft).toBe(300);
    expect(fireEvent.wheel(list, { deltaY: 120 })).toBe(true);
    expect(fireEvent.wheel(list, { deltaY: -300 })).toBe(false);
    expect(strip.scrollLeft).toBe(0);
    expect(fireEvent.wheel(list, { deltaY: -120 })).toBe(true);
    /* A sideways gesture and a zoom are the browser's own. */
    expect(fireEvent.wheel(list, { deltaX: 90, deltaY: 10 })).toBe(true);
    expect(fireEvent.wheel(list, { deltaY: 90, ctrlKey: true })).toBe(true);
  });

  it('walks with the arrows and offers a mouse button at the edge', async () => {
    const onChange = jest.fn();
    render(<StatusTabs ariaLabel="Durum" items={tabs(2)} activeId="0" onChange={onChange} />);

    screen.getByRole('tab', { name: /Açık/ }).focus();
    await userEvent.keyboard('{ArrowLeft}');
    expect(onChange).toHaveBeenCalledWith('5');
    expect(screen.getByRole('tab', { name: 'Kurallar' })).toHaveFocus();

    await userEvent.click(bar().querySelector('button[aria-hidden="true"]') as HTMLElement);
    expect(strip.scrollLeft).toBe(200);
  });

  it('does the same for links', () => {
    render(
      <StatusTabs
        ariaLabel="Durum"
        items={tabs(2)}
        activeId="5"
        buildHref={id => `?durum=${id}`}
      />,
    );

    expectInView();
    expect(screen.getByRole('navigation').parentElement).toHaveAttribute('data-fade-start');
  });

  it('scrolls the other way in a right-to-left page', () => {
    const computed = window.getComputedStyle;
    jest
      .spyOn(window, 'getComputedStyle')
      .mockImplementation(element =>
        Object.assign(computed(element), { direction: 'rtl' } as Partial<CSSStyleDeclaration>),
      );
    render(draw('0'));
    const scrollTo = jest.spyOn(HTMLElement.prototype, 'scrollTo');
    fireEvent.wheel(screen.getByRole('tablist'), { deltaY: 120 });

    expect(scrollTo).toHaveBeenCalledWith({ left: -120, behavior: 'instant' });
  });
});

describe('StatusTabs — tabs that do not move (4.23)', () => {
  it('keeps the room of a count that is not known yet, and none for a tab without one', () => {
    const { rerender } = render(draw('0', null));
    const slots = () => [
      ...screen.getAllByRole('tab').map(tab => tab.querySelectorAll('.tabs__slot').length),
    ];
    const before = slots();
    expect(before.slice(0, 4)).toEqual([1, 1, 1, 1]);
    expect(before.slice(4).every(count => count === 0)).toBe(true);
    expect(screen.getAllByRole('tab')[0]).toHaveTextContent(/^\D+$/);

    rerender(draw('0', 7));
    expect(slots()).toEqual(before);
    expect(screen.getAllByRole('tab')[0]).toHaveTextContent(/7$/);
  });

  it("draws every label's bold width, chosen or not", () => {
    render(draw('0', 7));

    for (const tab of screen.getAllByRole('tab'))
      expect(tab.querySelector('[data-label]')).toHaveAttribute(
        'data-label',
        tab.querySelector('[data-label]')?.textContent ?? '',
      );
  });

  it('keeps the room of as many digits as it is told, two at least', () => {
    const digitsOf = (countDigits?: number) => {
      const { container, unmount } = render(
        <StatusTabs
          ariaLabel="Durum"
          activeId="a"
          onChange={() => undefined}
          items={[{ id: 'a', label: 'Tümü', count: null, countDigits }]}
        />,
      );
      const room = container
        .querySelector<HTMLElement>('.tabs__slot')
        ?.style.getPropertyValue('--ui-status-tab-digits');
      unmount();
      return room;
    };
    // The point between the thousands takes half a digit.
    expect([digitsOf(), digitsOf(1), digitsOf(3), digitsOf(4), digitsOf(7)]).toEqual([
      '',
      '',
      '3',
      '4.5',
      '8',
    ]);
  });

  it('writes a count with the thousands apart', () => {
    render(draw('0', 1250));
    expect(screen.getAllByRole('tab')[0]).toHaveTextContent(/1\.250$/);
  });
});
