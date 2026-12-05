import { act, fireEvent, render, screen, within } from '@testing-library/react';
import type { ComponentProps } from 'react';

import HeroSlider, { type HeroSlide } from '@/components/HeroSlider';
import { resetLabelWarnings } from '@/helpers/label.helper';
import UiProvider from '@/theme/UiProvider';
import { LABELS } from '@tests/fixtures/labels';

const SLIDES: HeroSlide[] = [
  {
    id: 'one',
    image: {
      src: '/wide-1.jpg',
      narrowSrc: '/narrow-1.jpg',
      alt: 'A bright workspace',
      width: 1600,
      height: 600,
    },
    href: '/spring',
    content: (
      <>
        <h2>Spring arrivals</h2>
        <a href="/spring/all">See all</a>
      </>
    ),
  },
  { id: 'two', image: { src: '/wide-2.jpg', alt: 'A quiet library' } },
  { id: 'three', image: { src: '/wide-3.jpg', alt: 'A city at night' }, href: '/night' },
];

/* `prefers-reduced-motion`, fixed for one test. */
const mockReducedMotion = (matches: boolean) =>
  Object.assign(window, {
    matchMedia: (query: string) => ({
      matches,
      media: query,
      addEventListener: () => {},
      removeEventListener: () => {},
    }),
  });

let intersect: (isIntersecting: boolean) => void = () => {};
const disconnect = jest.fn();
const installIntersectionObserver = () => {
  window.IntersectionObserver = class {
    constructor(callback: IntersectionObserverCallback) {
      intersect = isIntersecting =>
        act(() =>
          callback([{ isIntersecting } as IntersectionObserverEntry], {} as IntersectionObserver),
        );
    }
    observe() {}
    unobserve() {}
    disconnect = disconnect;
  } as unknown as typeof IntersectionObserver;
};

const renderSlider = (props: Partial<ComponentProps<typeof HeroSlider>> = {}) =>
  render(
    <UiProvider labels={LABELS}>
      <HeroSlider slides={SLIDES} interval={5000} testId="hero" {...props} />
    </UiProvider>,
  );

const slides = () => screen.getAllByRole('group', { hidden: true });
const currentIndex = () => slides().findIndex(slide => !slide.hasAttribute('inert'));
const advance = (ms: number) => act(() => jest.advanceTimersByTime(ms));

const originalMatchMedia = window.matchMedia;

/* jsdom has no `PointerEvent`: without it the swipe's `clientX` would be lost. */
if (typeof window.PointerEvent === 'undefined')
  Object.assign(window, { PointerEvent: class PointerEvent extends MouseEvent {} });

beforeEach(() => {
  resetLabelWarnings();
  jest.useFakeTimers();
  mockReducedMotion(false);
  delete (window as { IntersectionObserver?: unknown }).IntersectionObserver;
});

afterEach(() => {
  window.matchMedia = originalMatchMedia;
  Object.defineProperty(document, 'visibilityState', { configurable: true, value: 'visible' });
});

describe('HeroSlider', () => {
  it('draws nothing without slides', () => {
    const { container } = renderSlider({ slides: [] });

    expect(container).toBeEmptyDOMElement();
  });

  it('is a named carousel region of named slides, only the current one reachable', () => {
    renderSlider({ label: 'Highlights' });
    const region = screen.getByRole('region', { name: 'Highlights' });

    expect(region).toHaveAttribute('aria-roledescription', 'slayt gösterisi');
    expect(slides()).toHaveLength(3);
    expect(slides()[0]).toHaveAttribute('aria-roledescription', 'slayt');
    expect(slides()[0]).toHaveAccessibleName('1 / 3');
    expect(slides()[0]).not.toHaveAttribute('inert');
    expect(slides()[1]).toHaveAttribute('inert');
    expect(region.querySelector('[aria-live]')).toHaveAttribute('aria-live', 'off');
  });

  it('draws a responsive picture: a narrow source, the alt text, the first eager and the rest lazy', () => {
    renderSlider();
    const [first, second] = slides();
    const source = first.querySelector('source') as HTMLSourceElement;
    const image = within(first).getByRole('img', { hidden: true });

    expect(source).toHaveAttribute('srcset', '/narrow-1.jpg');
    expect(source).toHaveAttribute('media', '(max-width: 640px)');
    expect(image).toHaveAttribute('alt', 'A bright workspace');
    expect(image).toHaveAttribute('src', '/wide-1.jpg');
    expect(image).toHaveAttribute('loading', 'eager');
    expect(image).toHaveAttribute('width', '1600');
    expect(second.querySelector('source')).toBeNull();
    expect(second.querySelector('img')).toHaveAttribute('loading', 'lazy');
  });

  it('links a slide and draws its overlay, whose own links stay links', () => {
    renderSlider();
    const [first, second] = slides();

    expect(within(first).getByRole('link', { name: 'A bright workspace' })).toHaveAttribute(
      'href',
      '/spring',
    );
    expect(within(first).getByRole('link', { name: 'See all' })).toBeInTheDocument();
    expect(within(first).getByRole('heading', { name: 'Spring arrivals' })).toBeInTheDocument();
    expect(within(second).queryByRole('link', { hidden: true })).toBeNull();
  });

  it('writes the aspect ratio per breakpoint, filled upward', () => {
    renderSlider({ aspectRatio: { base: '1 / 1', lg: 3 } });
    const hero = screen.getByTestId('hero');

    expect(hero.style.getPropertyValue('--ui-hero-ratio-base')).toBe('1 / 1');
    expect(hero.style.getPropertyValue('--ui-hero-ratio-md')).toBe('1 / 1');
    expect(hero.style.getPropertyValue('--ui-hero-ratio-xl')).toBe('3');
  });

  it('moves with the arrows, the dots and ←/→, wrapping at the ends', () => {
    renderSlider({ isAutoplay: false });
    const hero = screen.getByTestId('hero');

    fireEvent.click(screen.getByRole('button', { name: 'Sonraki slayt' }));
    expect(currentIndex()).toBe(1);
    fireEvent.click(screen.getByRole('button', { name: 'Önceki slayt' }));
    fireEvent.click(screen.getByRole('button', { name: 'Önceki slayt' }));
    expect(currentIndex()).toBe(2);

    const dot = screen.getByRole('button', { name: '2 / 3' });
    fireEvent.click(dot);
    expect(currentIndex()).toBe(1);
    expect(dot).toHaveAttribute('aria-current', 'true');
    expect(screen.getByRole('button', { name: '1 / 3' })).not.toHaveAttribute('aria-current');

    fireEvent.keyDown(hero, { key: 'ArrowRight' });
    expect(currentIndex()).toBe(2);
    fireEvent.keyDown(hero, { key: 'ArrowLeft' });
    expect(currentIndex()).toBe(1);
    fireEvent.keyDown(hero, { key: 'Enter' });
    expect(currentIndex()).toBe(1);
    expect(hero.querySelector('[aria-live]')).toHaveAttribute('aria-live', 'polite');
  });

  it('turns the keys and the swipe round in a right-to-left page', () => {
    renderSlider({ isAutoplay: false });
    const hero = screen.getByTestId('hero');
    hero.style.direction = 'rtl';
    const viewport = hero.querySelector('.hero__viewport') as HTMLElement;

    fireEvent.keyDown(hero, { key: 'ArrowLeft' });
    expect(currentIndex()).toBe(1);
    fireEvent.pointerDown(viewport, { clientX: 300 });
    fireEvent.pointerUp(viewport, { clientX: 100 });
    expect(currentIndex()).toBe(0);
  });

  it('changes the slide on a swipe, and the swipe does not follow the link', () => {
    renderSlider({ isAutoplay: false });
    const viewport = screen.getByTestId('hero').querySelector('.hero__viewport') as HTMLElement;
    const link = within(slides()[0]).getByRole('link', { name: 'A bright workspace' });

    fireEvent.pointerDown(viewport, { clientX: 300 });
    fireEvent.pointerUp(viewport, { clientX: 100 });
    expect(currentIndex()).toBe(1);
    const swiped = new MouseEvent('click', { bubbles: true, cancelable: true });
    link.dispatchEvent(swiped);
    expect(swiped.defaultPrevented).toBe(true);

    /* A plain click after it follows the link. */
    const clicked = new MouseEvent('click', { bubbles: true, cancelable: true });
    link.addEventListener('click', event => event.stopPropagation(), { once: true });
    link.dispatchEvent(clicked);
    expect(clicked.defaultPrevented).toBe(false);

    fireEvent.pointerDown(viewport, { clientX: 100 });
    fireEvent.pointerUp(viewport, { clientX: 300 });
    expect(currentIndex()).toBe(0);

    /* Too short, cancelled, or an up without a down: nothing moves. */
    fireEvent.pointerDown(viewport, { clientX: 100 });
    fireEvent.pointerUp(viewport, { clientX: 120 });
    fireEvent.pointerDown(viewport, { clientX: 100 });
    fireEvent.pointerCancel(viewport);
    fireEvent.pointerUp(viewport, { clientX: 400 });
    expect(currentIndex()).toBe(0);
  });

  it('plays by itself, each slide its whole interval, a hand-picked one too', () => {
    renderSlider();

    advance(4999);
    expect(currentIndex()).toBe(0);
    advance(1);
    expect(currentIndex()).toBe(1);

    advance(3000);
    fireEvent.click(screen.getByRole('button', { name: '3 / 3' }));
    advance(4999);
    expect(currentIndex()).toBe(2);
    advance(1);
    expect(currentIndex()).toBe(0);
  });

  it('pauses with its button (WCAG 2.2.2) and plays again', () => {
    renderSlider();

    fireEvent.click(screen.getByRole('button', { name: 'Duraklat' }));
    advance(20000);
    expect(currentIndex()).toBe(0);
    expect(screen.getByTestId('hero').querySelector('[aria-live]')).toHaveAttribute(
      'aria-live',
      'polite',
    );

    fireEvent.click(screen.getByRole('button', { name: 'Oynat' }));
    advance(5000);
    expect(currentIndex()).toBe(1);
  });

  it('holds still under the pointer', () => {
    renderSlider();
    const hero = screen.getByTestId('hero');

    fireEvent.pointerEnter(hero);
    advance(10000);
    expect(currentIndex()).toBe(0);
    fireEvent.pointerLeave(hero);
    advance(5000);
    expect(currentIndex()).toBe(1);
  });

  it('holds still while a slide has the focus, not while a control has it', () => {
    renderSlider();
    const link = within(slides()[0]).getByRole('link', { name: 'A bright workspace' });
    const more = within(slides()[0]).getByRole('link', { name: 'See all' });

    act(() => link.focus());
    act(() => more.focus());
    advance(10000);
    expect(currentIndex()).toBe(0);

    act(() => screen.getByRole('button', { name: 'Sonraki slayt' }).focus());
    advance(5000);
    expect(currentIndex()).toBe(1);
  });

  it('holds still off screen and in a hidden tab', () => {
    installIntersectionObserver();
    const { unmount } = renderSlider();

    intersect(false);
    advance(10000);
    expect(currentIndex()).toBe(0);
    intersect(true);

    Object.defineProperty(document, 'visibilityState', { configurable: true, value: 'hidden' });
    act(() => {
      document.dispatchEvent(new Event('visibilitychange'));
    });
    advance(10000);
    expect(currentIndex()).toBe(0);

    Object.defineProperty(document, 'visibilityState', { configurable: true, value: 'visible' });
    act(() => {
      document.dispatchEvent(new Event('visibilitychange'));
    });
    advance(5000);
    expect(currentIndex()).toBe(1);

    unmount();
    expect(disconnect).toHaveBeenCalled();
  });

  it('does not play with reduced motion, and has no pause button then', () => {
    mockReducedMotion(true);
    renderSlider();

    advance(20000);
    expect(currentIndex()).toBe(0);
    expect(screen.queryByRole('button', { name: 'Duraklat' })).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Sonraki slayt' })).toBeInTheDocument();
  });

  it('a single slide has no controls and does not play', () => {
    renderSlider({ slides: SLIDES.slice(1, 2) });

    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });

  it('keeps the index within the slides when they shrink', () => {
    const { rerender } = renderSlider({ isAutoplay: false });
    fireEvent.click(screen.getByRole('button', { name: '3 / 3' }));

    rerender(
      <UiProvider labels={LABELS}>
        <HeroSlider slides={SLIDES.slice(0, 2)} isAutoplay={false} />
      </UiProvider>,
    );
    expect(currentIndex()).toBe(1);
  });

  it('warns once per missing label without a provider', () => {
    const error = jest.spyOn(console, 'error').mockImplementation(() => {});
    render(<HeroSlider slides={SLIDES} />);

    expect(error).toHaveBeenCalledWith(expect.stringContaining('HeroSlider.label'));
    expect(error).toHaveBeenCalledWith(expect.stringContaining('HeroSlider.labels.slide'));
  });
});
