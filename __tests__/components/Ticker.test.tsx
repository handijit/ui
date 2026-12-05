import { act, fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { ComponentProps } from 'react';

import Ticker, { type TickerItem } from '@/components/Ticker';
import { resetLabelWarnings } from '@/helpers/label.helper';
import UiProvider from '@/theme/UiProvider';
import { LABELS } from '@tests/fixtures/labels';

const ITEMS: TickerItem[] = [
  { id: 'a', label: 'Opening hours change next week', href: '/news/hours' },
  { id: 'b', label: 'New help pages are online' },
  { id: 'c', label: 'Maintenance on Sunday night', href: '/news/maintenance' },
];

/* A `prefers-reduced-motion` answer that can change, with its listeners. */
const mockReducedMotion = (initial: boolean) => {
  let matches = initial;
  const listeners = new Set<(event: { matches: boolean }) => void>();
  Object.assign(window, {
    matchMedia: (query: string) => ({
      get matches() {
        return matches;
      },
      media: query,
      addEventListener: (_: string, listener: (event: { matches: boolean }) => void) =>
        listeners.add(listener),
      removeEventListener: (_: string, listener: (event: { matches: boolean }) => void) =>
        listeners.delete(listener),
    }),
  });

  return {
    change(next: boolean) {
      matches = next;
      act(() => listeners.forEach(listener => listener({ matches: next })));
    },
    listeners,
  };
};

let resize: ResizeObserverCallback = () => {};
const installResizeObserver = (width: number) => {
  jest
    .spyOn(Element.prototype, 'getBoundingClientRect')
    .mockReturnValue({ width, height: 20 } as DOMRect);
  window.ResizeObserver = class {
    constructor(callback: ResizeObserverCallback) {
      resize = callback;
    }
    observe() {}
    unobserve() {}
    disconnect() {}
  } as unknown as typeof ResizeObserver;
};

const renderTicker = (props: Partial<ComponentProps<typeof Ticker>> = {}) =>
  render(
    <UiProvider labels={LABELS}>
      <Ticker items={ITEMS} label="Notice" {...props} />
    </UiProvider>,
  );

const originalMatchMedia = window.matchMedia;

beforeEach(() => {
  resetLabelWarnings();
  delete (window as { ResizeObserver?: unknown }).ResizeObserver;
  mockReducedMotion(false);
});

afterEach(() => {
  window.matchMedia = originalMatchMedia;
});

describe('Ticker', () => {
  it('draws nothing without items', () => {
    const { container } = renderTicker({ items: [] });

    expect(container).toBeEmptyDOMElement();
  });

  it('is a region named by its badge, holding the notices as one list', () => {
    renderTicker();
    const region = screen.getByRole('region', { name: 'Notice' });

    expect(within(region).getByText('Notice')).toHaveClass('badge--danger', 'badge--solid');
    const list = within(region).getByRole('list');
    expect(within(list).getAllByRole('listitem')).toHaveLength(3);
    expect(
      within(list).getByRole('link', { name: 'Opening hours change next week' }),
    ).toHaveAttribute('href', '/news/hours');
    /* The moving copy is decoration: hidden from speech and out of the tab order. */
    const copy = region.querySelector('ul[aria-hidden="true"]') as HTMLElement;
    expect(within(copy).getAllByRole('link', { hidden: true })[0]).toHaveAttribute(
      'tabindex',
      '-1',
    );
    expect(region.querySelector('[aria-live]')).toBeNull();
  });

  it('uses the provider name without a badge, and another tone', () => {
    renderTicker({ label: undefined });

    expect(screen.getByRole('region', { name: 'Duyurular' })).toBeInTheDocument();
    expect(screen.queryByText('Notice')).not.toBeInTheDocument();

    renderTicker({ tone: 'info' });
    expect(screen.getByText('Notice')).toHaveClass('badge--info');
  });

  it('starts moving once measured, at a duration set by its width and speed', () => {
    installResizeObserver(600);
    renderTicker({ speed: 100, testId: 'ticker' });
    act(() => resize([], {} as ResizeObserver));
    const ticker = screen.getByTestId('ticker');
    const track = ticker.querySelector('.ticker__track') as HTMLElement;

    expect(ticker).toHaveClass('ticker--ready');
    expect(track.style.getPropertyValue('--ui-ticker-duration')).toBe('6s');
  });

  it('does not move before it is measured', () => {
    renderTicker({ testId: 'ticker' });

    expect(screen.getByTestId('ticker')).not.toHaveClass('ticker--ready');
    expect(
      (screen.getByTestId('ticker').querySelector('.ticker__track') as HTMLElement).style.length,
    ).toBe(0);
  });

  it('pauses with the button, under the pointer and while a notice has focus', async () => {
    renderTicker({ testId: 'ticker' });
    const ticker = screen.getByTestId('ticker');
    const viewport = ticker.querySelector('.ticker__viewport') as HTMLElement;

    await userEvent.click(screen.getByRole('button', { name: 'Duraklat' }));
    expect(ticker).toHaveClass('ticker--paused');
    await userEvent.click(screen.getByRole('button', { name: 'Oynat' }));
    expect(ticker).not.toHaveClass('ticker--paused');

    fireEvent.pointerEnter(viewport);
    expect(ticker).toHaveClass('ticker--paused');
    fireEvent.pointerLeave(viewport);
    expect(ticker).not.toHaveClass('ticker--paused');

    const first = screen.getByRole('link', { name: 'Opening hours change next week' });
    const last = screen.getByRole('link', { name: 'Maintenance on Sunday night' });
    act(() => first.focus());
    expect(ticker).toHaveClass('ticker--paused');
    act(() => last.focus());
    expect(ticker).toHaveClass('ticker--paused');
    act(() => screen.getByRole('button', { name: 'Duraklat' }).focus());
    expect(ticker).not.toHaveClass('ticker--paused');
  });

  describe('with reduced motion', () => {
    beforeEach(() => {
      jest.useFakeTimers();
      mockReducedMotion(true);
    });

    it('shows one notice at a time, the next after the interval, and pauses', () => {
      installResizeObserver(600);
      renderTicker({ interval: 3000, testId: 'ticker' });
      const ticker = screen.getByTestId('ticker');
      const items = within(screen.getByRole('list')).getAllByRole('listitem');

      expect(ticker).toHaveClass('ticker--rotate');
      expect(ticker).not.toHaveClass('ticker--ready');
      expect(ticker.querySelector('ul[aria-hidden="true"]')).toBeNull();
      expect(items[0]).toHaveClass('ticker__item--current');

      act(() => jest.advanceTimersByTime(3000));
      expect(items[1]).toHaveClass('ticker__item--current');
      act(() => jest.advanceTimersByTime(6000));
      expect(items[0]).toHaveClass('ticker__item--current');

      fireEvent.click(screen.getByRole('button', { name: 'Duraklat' }));
      act(() => jest.advanceTimersByTime(9000));
      expect(items[0]).toHaveClass('ticker__item--current');
      fireEvent.click(screen.getByRole('button', { name: 'Oynat' }));
      act(() => jest.advanceTimersByTime(3000));
      expect(items[1]).toHaveClass('ticker__item--current');
    });

    it('shows the notice that takes the focus', () => {
      renderTicker();
      const items = within(screen.getByRole('list')).getAllByRole('listitem');

      act(() => screen.getByRole('link', { name: 'Maintenance on Sunday night' }).focus());
      expect(items[2]).toHaveClass('ticker__item--current');
    });

    it('keeps a single notice still, without a pause button', () => {
      renderTicker({ items: [ITEMS[1]] });

      expect(screen.queryByRole('button')).not.toBeInTheDocument();
    });

    it('keeps the shown notice within the list when it shrinks', () => {
      const { rerender } = renderTicker({ interval: 1000 });
      act(() => jest.advanceTimersByTime(2000));

      rerender(
        <UiProvider labels={LABELS}>
          <Ticker items={ITEMS.slice(0, 1)} label="Notice" />
        </UiProvider>,
      );
      expect(screen.getByRole('listitem')).toHaveClass('ticker__item--current');
    });

    it('starts scrolling when the setting is turned off', () => {
      const media = mockReducedMotion(true);
      renderTicker({ testId: 'ticker' });
      expect(screen.getByTestId('ticker')).toHaveClass('ticker--rotate');

      media.change(false);
      expect(screen.getByTestId('ticker')).not.toHaveClass('ticker--rotate');
    });
  });

  it('works without matchMedia', () => {
    Object.assign(window, { matchMedia: undefined });
    renderTicker({ testId: 'ticker' });

    expect(screen.getByTestId('ticker')).not.toHaveClass('ticker--rotate');
  });

  it('warns once per missing label', () => {
    const error = jest.spyOn(console, 'error').mockImplementation(() => {});
    render(<Ticker items={ITEMS} />);

    expect(error).toHaveBeenCalledWith(expect.stringContaining('Ticker.labels.label'));
    expect(error).toHaveBeenCalledWith(expect.stringContaining('Ticker.labels.pause'));
  });

  it('prop labels win over the provider', () => {
    renderTicker({ labels: { pause: 'Stop' } });

    expect(screen.getByRole('button', { name: 'Stop' })).toBeInTheDocument();
  });
});
