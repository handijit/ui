import { act, fireEvent, render, screen } from '@testing-library/react';
import { useState } from 'react';

import Tour, { type TourStep } from '@/components/Tour';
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
