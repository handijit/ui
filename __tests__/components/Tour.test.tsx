import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { useState } from 'react';

import Tour, { type TourStep } from '@/components/Tour';
import TourMotion, { TOUR_MOTION_SECONDS } from '@/components/TourMotion';
import UiProvider from '@/theme/UiProvider';
import { resetModalStack } from '@/helpers/focus.helper';
import { mockViewport, PHONE } from '@tests/support/viewport';

const LABELS = {
  next: 'İleri',
  back: 'Geri',
  finish: 'Bitir',
  skip: 'Turu geç',
  progress: (current: number, total: number) => `${current} / ${total}`,
};

const STEPS: TourStep[] = [
  { id: 'one', target: '#one', title: 'Birinci', content: 'Birinci adım.' },
  { id: 'two', target: '#two', title: 'İkinci', content: 'İkinci adım.', placement: 'top' },
  { id: 'three', target: null, title: 'Üçüncü', content: 'Ortada.' },
];

const box = (top: number, left: number, width: number, height: number): DOMRect =>
  ({ top, left, width, height, bottom: top + height, right: left + width }) as DOMRect;

/* The page under the tour: targets with a box; `hidden` ones are not drawn. */
const page = (ids: string[], hidden: string[] = []) => {
  document.body.innerHTML = '';
  const opener = document.createElement('button');
  opener.textContent = 'Aç';
  document.body.append(opener);
  for (const id of ids) {
    const element = document.createElement('div');
    element.id = id;
    if (hidden.includes(id)) element.hidden = true;
    element.getBoundingClientRect = () => box(100, 100, 200, 40);
    document.body.append(element);
  }
  opener.focus();
  return opener;
};

let restoreVisibility: () => void;

beforeEach(() => {
  resetModalStack();
  window.innerWidth = 1280;
  window.innerHeight = 800;
  const original = Object.getOwnPropertyDescriptor(Element.prototype, 'checkVisibility');
  Object.defineProperty(Element.prototype, 'checkVisibility', {
    configurable: true,
    value(this: Element) {
      return !this.hasAttribute('hidden');
    },
  });
  restoreVisibility = () => {
    if (original) Object.defineProperty(Element.prototype, 'checkVisibility', original);
    else delete (Element.prototype as { checkVisibility?: unknown }).checkVisibility;
  };
});

afterEach(() => {
  restoreVisibility();
  jest.restoreAllMocks();
});

const card = () => screen.getByRole('dialog');

describe('Tour', () => {
  it('draws the first step as a named dialog with progress, a spotlight and focus inside', () => {
    page(['one', 'two']);
    render(<Tour steps={STEPS} isOpen onClose={() => {}} labels={LABELS} testId="tour" />);

    const dialog = card();
    expect(dialog).toHaveAccessibleName('Birinci');
    expect(dialog).toHaveAccessibleDescription('Birinci adım.');
    expect(dialog).toHaveAttribute('aria-modal', 'true');
    expect(dialog).toHaveStyle({ visibility: 'visible' });
    expect(dialog).toHaveAttribute('data-side', 'bottom');
    expect(screen.getByText('1 / 3')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Geri' })).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'İleri' })).toHaveFocus();
    expect(document.querySelector('.tour__spotlight')).toHaveStyle({
      top: '92px',
      left: '92px',
      width: '216px',
      height: '56px',
    });
  });

  it('steps forward and back by buttons and arrows, then finishes on the centred card', () => {
    page(['one', 'two']);
    const onClose = jest.fn();
    const onStepChange = jest.fn();
    render(
      <Tour steps={STEPS} isOpen onClose={onClose} onStepChange={onStepChange} labels={LABELS} />,
    );

    fireEvent.click(screen.getByRole('button', { name: 'İleri' }));
    expect(card()).toHaveAccessibleName('İkinci');
    expect(onStepChange).toHaveBeenLastCalledWith(1, STEPS[1]);

    fireEvent.keyDown(card(), { key: 'ArrowLeft' });
    expect(card()).toHaveAccessibleName('Birinci');

    fireEvent.keyDown(card(), { key: 'ArrowRight' });
    fireEvent.click(screen.getByRole('button', { name: 'Geri' }));
    expect(card()).toHaveAccessibleName('Birinci');
    fireEvent.keyDown(card(), { key: 'ArrowLeft' });
    expect(card()).toHaveAccessibleName('Birinci');

    fireEvent.keyDown(card(), { key: 'ArrowRight' });
    fireEvent.keyDown(card(), { key: 'ArrowRight' });
    expect(card()).toHaveAccessibleName('Üçüncü');
    expect(card()).toHaveAttribute('data-side', 'center');
    expect(document.querySelector('.tour__scrim')).toBeInTheDocument();
    expect(screen.getByText('3 / 3')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Bitir' }));
    expect(onClose).toHaveBeenCalledWith('finish', 2);
  });

  it('turns the arrows round in a right-to-left page', () => {
    page(['one', 'two']);
    render(<Tour steps={STEPS} isOpen onClose={() => {}} labels={LABELS} className="rtl" />);
    const dialog = card();
    jest
      .spyOn(window, 'getComputedStyle')
      .mockImplementation(
        () => ({ direction: 'rtl', getPropertyValue: () => '' }) as unknown as CSSStyleDeclaration,
      );

    fireEvent.keyDown(dialog, { key: 'ArrowLeft' });
    expect(card()).toHaveAccessibleName('İkinci');
  });

  it('closes with skip and Escape and gives focus back', () => {
    const opener = page(['one', 'two']);
    const onClose = jest.fn();
    const Harness = () => {
      const [isOpen, setIsOpen] = useState(true);
      return (
        <Tour
          steps={STEPS}
          isOpen={isOpen}
          onClose={reason => {
            onClose(reason);
            setIsOpen(false);
          }}
          labels={LABELS}
        />
      );
    };
    const { rerender } = render(<Harness />);

    fireEvent.click(screen.getByRole('button', { name: 'Turu geç' }));
    expect(onClose).toHaveBeenCalledWith('skip');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(opener).toHaveFocus();

    rerender(<Harness key="again" />);
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(onClose).toHaveBeenLastCalledWith('escape');
  });

  it('leaves focus where it moved on its own', () => {
    page(['one', 'two']);
    const other = document.createElement('input');
    document.body.append(other);
    const { rerender } = render(<Tour steps={STEPS} isOpen onClose={() => {}} labels={LABELS} />);
    other.focus();
    rerender(<Tour steps={STEPS} isOpen={false} onClose={() => {}} labels={LABELS} />);

    expect(other).toHaveFocus();
  });

  it('keeps Tab inside the card', () => {
    page(['one', 'two']);
    render(<Tour steps={STEPS} isOpen defaultStepIndex={1} onClose={() => {}} labels={LABELS} />);
    const skip = screen.getByRole('button', { name: 'Turu geç' });
    const next = screen.getByRole('button', { name: 'İleri' });

    fireEvent.keyDown(card(), { key: 'Tab' });
    expect(skip).toHaveFocus();
    fireEvent.keyDown(card(), { key: 'Tab', shiftKey: true });
    expect(next).toHaveFocus();
    fireEvent.keyDown(card(), { key: 'Tab', shiftKey: true });
    expect(next).toHaveFocus();
    card().focus();
    fireEvent.keyDown(card(), { key: 'Tab', shiftKey: true });
    expect(next).toHaveFocus();
    fireEvent.keyDown(card(), { key: 'Enter' });
    expect(next).toHaveFocus();
  });

  it('skips a missing or hidden target, out of the count, and tells a controlled caller', () => {
    page(['two'], []);
    const onStepChange = jest.fn();
    const Harness = () => {
      const [index, setIndex] = useState(0);
      return (
        <Tour
          steps={STEPS}
          isOpen
          stepIndex={index}
          onStepChange={next => {
            onStepChange(next);
            setIndex(next);
          }}
          onClose={() => {}}
          labels={LABELS}
        />
      );
    };
    render(<Harness />);

    expect(onStepChange).toHaveBeenCalledWith(1);
    expect(card()).toHaveAccessibleName('İkinci');
    expect(screen.getByText('1 / 2')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Geri' })).not.toBeInTheDocument();
  });

  it('goes back when the requested step and the rest are missing, and draws nothing with none', () => {
    page(['one'], []);
    const steps = STEPS.slice(0, 2);
    const { rerender } = render(
      <Tour steps={steps} isOpen stepIndex={1} onClose={() => {}} labels={LABELS} />,
    );
    expect(card()).toHaveAccessibleName('Birinci');

    document.getElementById('one')?.setAttribute('hidden', '');
    rerender(<Tour steps={[...steps]} isOpen stepIndex={0} onClose={() => {}} labels={LABELS} />);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('follows a target that a late row pushes down', async () => {
    page(['one', 'two']);
    render(<Tour steps={STEPS} isOpen onClose={() => {}} labels={LABELS} />);
    const spotlight = document.querySelector('.tour__spotlight');
    expect(spotlight).toHaveStyle({ top: '92px' });

    const target = document.querySelector('#one') as HTMLElement;
    target.getBoundingClientRect = () => box(260, 100, 200, 40);
    target.before(document.createElement('div'));
    await waitFor(() => expect(spotlight).toHaveStyle({ top: '252px' }));

    target.getBoundingClientRect = () => box(300, 100, 200, 40);
    fireEvent(document.body, new Event('transitionend', { bubbles: true }));
    await waitFor(() => expect(spotlight).toHaveStyle({ top: '292px' }));
  });

  it('resolves again when the target leaves the page', () => {
    page(['one', 'two']);
    const frames: FrameRequestCallback[] = [];
    jest.spyOn(window, 'requestAnimationFrame').mockImplementation(callback => {
      frames.push(callback);
      return frames.length;
    });
    render(<Tour steps={STEPS} isOpen onClose={() => {}} labels={LABELS} />);

    document.getElementById('one')?.remove();
    fireEvent.scroll(document);
    fireEvent.scroll(document);
    act(() => frames.forEach(frame => frame(0)));

    expect(card()).toHaveAccessibleName('İkinci');
  });

  it('follows resizing and the observed boxes; lets an interactive target through', () => {
    page(['one', 'two']);
    const observed: Element[] = [];
    const disconnect = jest.fn();
    class Observer {
      constructor(private readonly callback: () => void) {}
      observe(element: Element) {
        observed.push(element);
        this.callback();
      }
      disconnect = disconnect;
    }
    Object.defineProperty(window, 'ResizeObserver', { configurable: true, value: Observer });
    Object.defineProperty(window, 'visualViewport', {
      configurable: true,
      value: { addEventListener: jest.fn(), removeEventListener: jest.fn() },
    });
    const cancel = jest.spyOn(window, 'cancelAnimationFrame');
    const steps: TourStep[] = [
      { ...STEPS[0], isTargetInteractive: true, spotlightPadding: 0, actionLabel: 'Devam' },
    ];

    const { unmount } = render(<Tour steps={steps} isOpen onClose={() => {}} labels={LABELS} />);
    expect(observed).toEqual([card(), document.getElementById('one')]);
    expect(card()).not.toHaveAttribute('aria-modal');
    expect(screen.getByRole('button', { name: 'Devam' })).toBeInTheDocument();
    expect(document.querySelectorAll('[data-tour-block]')).toHaveLength(4);
    expect(document.querySelector('[data-tour-block="top"]')).toHaveStyle({ height: '100px' });

    fireEvent(window, new Event('resize'));
    unmount();
    expect(disconnect).toHaveBeenCalled();
    expect(cancel).toHaveBeenCalled();

    delete (window as { ResizeObserver?: unknown }).ResizeObserver;
    delete (window as { visualViewport?: unknown }).visualViewport;
  });

  it('docks the card on a phone, at the top for a low target', () => {
    mockViewport(PHONE);
    page(['one', 'two']);
    document.getElementById('two')!.getBoundingClientRect = () => box(700, 10, 100, 40);
    render(<Tour steps={STEPS} isOpen onClose={() => {}} labels={LABELS} />);

    expect(card()).toHaveClass('tour__card--docked', 'tour__card--docked-bottom');
    fireEvent.click(screen.getByRole('button', { name: 'İleri' }));
    expect(card()).toHaveClass('tour__card--docked-top');
    expect(card()).toHaveAttribute('data-side', 'docked-top');
  });

  it('follows a change of the phone query and holds still with reduced motion', () => {
    const listeners: ((event: MediaQueryListEvent) => void)[] = [];
    Object.defineProperty(window, 'matchMedia', {
      writable: true,
      value: (query: string) => ({
        matches: query.includes('reduce'),
        addEventListener: (_: string, listener: (event: MediaQueryListEvent) => void) =>
          listeners.push(listener),
        removeEventListener: () => {},
      }),
    });
    page(['one', 'two']);
    const { unmount } = render(
      <Tour steps={STEPS} isOpen onClose={() => {}} labels={LABELS} testId="tour" />,
    );
    expect(screen.getByTestId('tour')).toHaveClass('tour--still');

    act(() => listeners.forEach(listener => listener({ matches: true } as MediaQueryListEvent)));
    expect(card()).toHaveClass('tour__card--docked');
    unmount();
  });

  it('works without matchMedia', () => {
    const original = window.matchMedia;
    Object.defineProperty(window, 'matchMedia', { writable: true, value: undefined });
    page(['one', 'two']);
    render(<Tour steps={STEPS} isOpen onClose={() => {}} labels={LABELS} />);

    expect(card()).not.toHaveClass('tour__card--docked');
    Object.defineProperty(window, 'matchMedia', { writable: true, value: original });
  });

  it('reads its labels from the provider and restarts uncontrolled at the default step', () => {
    page(['one', 'two']);
    const Harness = ({ isOpen }: { isOpen: boolean }) => (
      <UiProvider labels={{ tour: LABELS }}>
        <Tour steps={STEPS} isOpen={isOpen} onClose={() => {}} />
      </UiProvider>
    );
    const { rerender } = render(<Harness isOpen />);
    fireEvent.click(screen.getByRole('button', { name: 'İleri' }));
    expect(card()).toHaveAccessibleName('İkinci');

    rerender(<Harness isOpen={false} />);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    rerender(<Harness isOpen />);
    expect(card()).toHaveAccessibleName('Birinci');
  });

  it('draws nothing while closed', () => {
    page(['one']);
    render(<Tour steps={STEPS} isOpen={false} onClose={() => {}} labels={LABELS} />);

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });
});

/* 4.7: tours across the program's screens, their loops, and the marks a check reads. */
describe('the mark on what a step shows (4.23)', () => {
  const marked = () =>
    [...document.querySelectorAll('[data-ui-tour-target]')].map(element => element.id);

  it('moves with the steps and goes with the tour', () => {
    page(['one', 'two']);
    const draw = (isOpen: boolean) => (
      <Tour steps={STEPS} isOpen={isOpen} onClose={() => {}} labels={LABELS} />
    );
    const { rerender } = render(draw(true));
    expect(marked()).toEqual(['one']);

    fireEvent.click(screen.getByRole('button', { name: 'İleri' }));
    expect(marked()).toEqual(['two']);
    fireEvent.click(screen.getByRole('button', { name: 'İleri' }));
    expect(marked()).toEqual([]);

    fireEvent.click(screen.getByRole('button', { name: 'Geri' }));
    expect(marked()).toEqual(['two']);
    rerender(draw(false));
    expect(marked()).toEqual([]);
  });
});

describe('Tour across screens (4.7)', () => {
  it('brings a step’s screen up, waits for its target, then shows it', () => {
    jest.useFakeTimers();
    page(['one']);
    const later = (): void => {
      window.setTimeout(() => {
        const element = document.createElement('div');
        element.id = 'later';
        element.getBoundingClientRect = () => box(100, 100, 200, 40);
        document.body.append(element);
      }, 500);
    };
    const prepareFirst = jest.fn();
    const steps: TourStep[] = [
      { id: 'one', target: '#one', title: 'Birinci', content: 'Bir.', onEnter: prepareFirst },
      { id: 'later', target: '#later', title: 'Sonra', content: 'Başka ekran.', onEnter: later },
    ];
    render(<Tour steps={steps} isOpen onClose={() => {}} labels={LABELS} testId="tour" />);
    expect(prepareFirst).toHaveBeenCalledTimes(1);
    /* The second step's screen is not up yet: it still counts. */
    expect(screen.getByText('1 / 2')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'İleri' }));
    act(() => {
      jest.advanceTimersByTime(600);
    });
    expect(card()).toHaveAccessibleName('Sonra');
    expect(screen.getByTestId('tour')).toHaveAttribute('data-tour-step', 'later');
    expect(screen.getByTestId('tour')).toHaveAttribute('data-tour-missing', '');
    jest.useRealTimers();
  });

  it('marks a step whose target never comes as missing and goes on', () => {
    jest.useFakeTimers();
    page(['one', 'three']);
    const steps: TourStep[] = [
      { id: 'one', target: '#one', title: 'Birinci', content: 'Bir.' },
      { id: 'gone', target: '#gone', title: 'Yok', content: 'Hiç gelmez.', onEnter: () => {} },
      { id: 'hidden', target: '#hidden', title: 'Gizli', content: 'Yok.' },
      { id: 'three', target: '#three', title: 'Üçüncü', content: 'Var.' },
    ];
    render(<Tour steps={steps} isOpen onClose={() => {}} labels={LABELS} testId="tour" />);
    fireEvent.click(screen.getByRole('button', { name: 'İleri' }));
    act(() => {
      jest.advanceTimersByTime(3100);
    });
    expect(card()).toHaveAccessibleName('Üçüncü');
    expect(screen.getByTestId('tour')).toHaveAttribute('data-tour-missing', 'gone hidden');
    expect(screen.getByRole('button', { name: 'Bitir' })).toHaveAttribute('data-tour-forward');
    jest.useRealTimers();
  });

  it('counts a step ahead until it is reached: it shows when its screen came, else is marked', () => {
    page(['one']);
    const steps: TourStep[] = [
      { id: 'one', target: '#one', title: 'Birinci', content: 'Bir.' },
      { id: 'two', target: '#two', title: 'İkinci', content: 'Önceki adımın ekranında.' },
      { id: 'three', target: '#three', title: 'Üçüncü', content: 'Hiç gelmez.' },
    ];
    render(<Tour steps={steps} isOpen onClose={() => {}} labels={LABELS} testId="tour" />);
    expect(screen.getByText('1 / 3')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'İleri' })).toHaveAttribute('data-tour-forward');

    const two = document.createElement('div');
    two.id = 'two';
    two.getBoundingClientRect = () => box(100, 200, 200, 40);
    document.body.append(two);
    fireEvent.click(screen.getByRole('button', { name: 'İleri' }));
    expect(card()).toHaveAccessibleName('İkinci');
    expect(screen.getByText('2 / 3')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'İleri' }));
    expect(card()).toHaveAccessibleName('İkinci');
    expect(screen.getByTestId('tour')).toHaveAttribute('data-tour-missing', 'three');
    expect(screen.getByText('2 / 2')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Bitir' })).toHaveAttribute('data-tour-forward');
  });

  it('shows a step’s loop beside its text', () => {
    page(['one']);
    render(
      <Tour
        steps={[
          {
            id: 'one',
            target: '#one',
            title: 'Sürükle',
            content: 'İşi ustaya sürükleyin.',
            animation: <TourMotion variant="drag" testId="motion" />,
          },
        ]}
        isOpen
        onClose={() => {}}
        labels={LABELS}
      />,
    );
    const motion = screen.getByTestId('motion');
    expect(motion.parentElement?.className).toContain('tour__body--motion');
    expect(motion).toHaveAttribute('aria-hidden', 'true');
  });
});

describe('TourMotion (4.7)', () => {
  it.each(['click', 'drag', 'type', 'print'] as const)(
    'draws %s as a silent loop of 2–6 s',
    kind => {
      const { container } = render(<TourMotion variant={kind} seconds={9} />);
      const svg = container.querySelector('svg') as SVGElement;
      expect(svg).toHaveAttribute('data-tour-motion', kind);
      expect(svg.style.getPropertyValue('--ui-tour-motion-duration')).toBe('6s');
      expect(svg.getAttribute('class')).toContain(`motion--${kind}`);
    },
  );

  it('holds still with reduced motion and keeps a short loop to two seconds', () => {
    jest.spyOn(window, 'matchMedia').mockImplementation(
      query =>
        ({
          matches: query.includes('reduce'),
          media: query,
          addEventListener: () => {},
          removeEventListener: () => {},
        }) as unknown as MediaQueryList,
    );
    const { container } = render(<TourMotion variant="click" seconds={1} />);
    const svg = container.querySelector('svg') as SVGElement;
    expect(svg.getAttribute('class')).toContain('motion--still');
    expect(svg.style.getPropertyValue('--ui-tour-motion-duration')).toBe('2s');
    expect(TOUR_MOTION_SECONDS).toEqual({ min: 2, max: 6 });
  });
});

/*
 * 4.7.3 guards (the tour animations must differ and never look broken). The pointer
 * drew at the corner: a CSS transform on a shape replaces its `transform` attribute. So moving
 * parts are groups, each variant draws its own scene, nothing carries an id, and the still frame
 * stops every loop.
 */
describe('TourMotion drawings (4.7.3)', () => {
  const KINDS = ['click', 'drag', 'type', 'print'] as const;
  const scss = readFileSync(
    join(__dirname, '../../src/components/TourMotion/index.module.scss'),
    'utf8',
  );
  /** Classes the stylesheet animates (a rule with `animation:` directly inside). */
  const animated = [...scss.matchAll(/^\.([\w-]+)\s*\{[^}]*?animation:(?!\s*none)/gm)].map(
    match => match[1],
  );
  const moving = [...scss.matchAll(/^\s*@for[^{]*\{\s*\.([\w-]+)--#\{\$i\}/gm)].map(m => m[1]);
  const markup = (kind: (typeof KINDS)[number]) =>
    render(<TourMotion variant={kind} />).container.querySelector('svg') as SVGElement;

  it('draws a different scene for each variant', () => {
    const scenes = KINDS.map(kind => markup(kind).innerHTML);
    expect(new Set(scenes).size).toBe(KINDS.length);
  });

  it('uses no ids, so two loops on one page share nothing', () => {
    const { container } = render(
      <>
        {KINDS.map(kind => (
          <TourMotion key={kind} variant={kind} />
        ))}
        <TourMotion variant="click" />
      </>,
    );
    expect(container.querySelectorAll('svg [id], svg defs, svg use')).toHaveLength(0);
    expect(container.innerHTML).not.toMatch(/url\(#|href="#/);
  });

  it('moves only groups: no animated class sits on a shape placed by `transform`', () => {
    expect(animated.length).toBeGreaterThan(4);
    for (const kind of KINDS) {
      for (const element of markup(kind).querySelectorAll('[transform]')) {
        const classes = (element.getAttribute('class') ?? '').split(' ');
        expect(classes.filter(name => animated.includes(name))).toEqual([]);
      }
    }
  });

  // 4.7.5 (coordinator, 16 Dec): square glyphs read as a password field; typed text is words.
  it('types words, not a row of squares, and the caret follows each word', () => {
    const svg = markup('type');
    const words = [...svg.querySelectorAll('.glyph')].map(word => ({
      width: Number(word.getAttribute('width')),
      height: Number(word.getAttribute('height')),
    }));
    expect(words.length).toBeGreaterThan(3);
    for (const word of words) expect(word.width).toBeGreaterThan(word.height);
    expect(new Set(words.map(word => word.width)).size).toBeGreaterThan(2);
    const caret = svg.querySelector('.caretMove') as SVGGElement;
    const stops = words.map((_, index) =>
      parseFloat(caret.style.getPropertyValue(`--ui-tour-caret-${index}`)),
    );
    expect(stops.every((stop, index) => index === 0 || stop > (stops[index - 1] as number))).toBe(
      true,
    );
  });

  it('stops every loop in the still frame and with the system preference', () => {
    const still = scss.slice(scss.indexOf('.motion--still {'));
    const reduced = scss.slice(scss.indexOf('@include reduced-motion {'));
    for (const name of [...animated, ...moving]) {
      expect(still).toContain(`.${name}`);
      expect(reduced).toContain(`.${name}`);
    }
    expect(moving).toEqual(['glyph']);
  });
});
