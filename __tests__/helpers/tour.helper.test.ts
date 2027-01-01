import {
  findPresentStep,
  isInFixedLayer,
  isTargetPresent,
  padRect,
  placeTourCard,
  resolveTourTarget,
  revealTarget,
  spotlightOf,
} from '@/helpers/tour.helper';

const VIEWPORT = { width: 1000, height: 800 };
const CARD = { width: 300, height: 200 };

const rect = (top: number, left: number, width: number, height: number): DOMRect =>
  ({ top, left, width, height, bottom: top + height, right: left + width }) as DOMRect;

afterEach(() => {
  document.body.innerHTML = '';
  document.documentElement.style.removeProperty('--ui-header-height');
});

describe('resolveTourTarget', () => {
  it('finds a selector, calls a getter and gives null for no target', () => {
    document.body.innerHTML = '<div id="a"></div>';
    const element = document.getElementById('a');

    expect(resolveTourTarget('#a')).toBe(element);
    expect(resolveTourTarget(() => element)).toBe(element);
    expect(resolveTourTarget(null)).toBeNull();
  });

  it('gives null for nothing found, an invalid selector or a throwing getter', () => {
    expect(resolveTourTarget('#missing')).toBeNull();
    expect(resolveTourTarget(() => undefined)).toBeNull();
    expect(resolveTourTarget('[[[')).toBeNull();
    expect(
      resolveTourTarget(() => {
        throw new Error('gone');
      }),
    ).toBeNull();
  });
});

describe('isTargetPresent', () => {
  it('asks checkVisibility where the browser has it', () => {
    const element = document.createElement('div');
    document.body.append(element);
    const check = jest.fn(() => false);
    Object.defineProperty(element, 'checkVisibility', { value: check });

    expect(isTargetPresent(element)).toBe(false);
    check.mockReturnValue(true);
    expect(isTargetPresent(element)).toBe(true);
  });

  it('falls back to the element having a box', () => {
    const element = document.createElement('div');
    document.body.append(element);
    Object.defineProperty(element, 'checkVisibility', { value: undefined });

    expect(isTargetPresent(element)).toBe(false);
    Object.defineProperty(element, 'getClientRects', { value: () => [rect(0, 0, 10, 10)] });
    expect(isTargetPresent(element)).toBe(true);
  });

  it('is false for null and for an element out of the document', () => {
    expect(isTargetPresent(null)).toBe(false);
    expect(isTargetPresent(document.createElement('div'))).toBe(false);
  });
});

describe('findPresentStep', () => {
  const present = [false, true, false, true];

  it('walks forward and back from an index', () => {
    expect(findPresentStep(present, 0, 1)).toBe(1);
    expect(findPresentStep(present, 2, 1)).toBe(3);
    expect(findPresentStep(present, 2, -1)).toBe(1);
  });

  it('gives -1 past either end', () => {
    expect(findPresentStep(present, 0, -1)).toBe(-1);
    expect(findPresentStep(present, 4, 1)).toBe(-1);
    expect(findPresentStep([], 0, 1)).toBe(-1);
  });
});

describe('padRect', () => {
  it('grows the box on every side', () => {
    expect(padRect(rect(10, 20, 30, 40), 8)).toEqual({
      top: 2,
      left: 12,
      width: 46,
      height: 56,
    });
  });
});

describe('spotlightOf', () => {
  /* A page that scrolls (0–600) over a bar (600–800); the window is 1000 × 800. */
  const spotlight = (
    target: DOMRect,
    { look = 'overflow-x: auto; overflow-y: auto', height = 2000, width = 1000, layer = '' } = {},
  ) => {
    window.innerWidth = 1000;
    window.innerHeight = 800;
    document.body.innerHTML = `<div id="page" style="${look}"><div style="${layer}"><i id="t"></i></div></div>`;
    const scroller = document.getElementById('page') as HTMLElement;
    scroller.getBoundingClientRect = () => rect(0, 0, 1000, 600);
    Object.defineProperties(scroller, {
      clientHeight: { value: 600 },
      clientWidth: { value: 1000 },
      scrollHeight: { value: height },
      scrollWidth: { value: width },
    });
    const element = document.getElementById('t') as HTMLElement;
    element.getBoundingClientRect = () => target;

    return spotlightOf(element, 8);
  };
  const whole = (target: DOMRect) => padRect(target, 8);

  it('is the box of a target seen whole with room around it, also at the edge', () => {
    for (const target of [rect(100, 100, 200, 40), rect(560, 0, 1000, 40)])
      expect(spotlight(target)).toEqual(whole(target));
  });

  it('ends where the page does for a target longer than it, not on the bar under it', () => {
    expect(spotlight(rect(100, 20, 900, 1050))).toEqual({
      top: 92,
      left: 12,
      width: 916,
      height: 508,
    });
    expect(spotlight(rect(-500, 20, 900, 2000))).toEqual({
      top: 0,
      left: 12,
      width: 916,
      height: 600,
    });
    expect(spotlight(rect(100, -50, 1200, 40), { width: 2000 })).toEqual({
      top: 92,
      left: 0,
      width: 1000,
      height: 56,
    });
  });

  it('ends at the window where no box scrolls, and leaves out the one behind a fixed layer', () => {
    const tall = rect(100, 20, 900, 1050);
    const toWindow = { top: 92, left: 12, width: 916, height: 708 };
    expect(spotlight(tall, { height: 600 })).toEqual(toWindow);
    expect(spotlight(tall, { look: '' })).toEqual(toWindow);
    expect(spotlight(tall, { layer: 'position: fixed' })).toEqual(toWindow);
  });

  it('follows a target that is still on its way into sight', () => {
    for (const target of [
      rect(900, 20, 90, 40),
      rect(-90, 20, 90, 40),
      rect(20, 1200, 90, 40),
      rect(20, -200, 90, 40),
    ])
      expect(spotlight(target)).toEqual(whole(target));
  });
});

describe('placeTourCard', () => {
  it('centres the card without a hole', () => {
    expect(placeTourCard(null, CARD, VIEWPORT, 'bottom')).toEqual({
      top: 300,
      left: 350,
      side: 'center',
    });
  });

  it('keeps a card larger than the screen at the start edges', () => {
    expect(placeTourCard(null, { width: 2000, height: 2000 }, VIEWPORT, 'bottom')).toEqual({
      top: 12,
      left: 12,
      side: 'center',
    });
  });

  it('takes the preferred side when it fits, centred on the cross axis', () => {
    const hole = { top: 100, left: 400, width: 200, height: 40 };

    expect(placeTourCard(hole, CARD, VIEWPORT, 'bottom')).toEqual({
      top: 152,
      left: 350,
      side: 'bottom',
    });
  });

  it('turns to the opposite side when the preferred one has no room', () => {
    const hole = { top: 700, left: 400, width: 200, height: 40 };

    expect(placeTourCard(hole, CARD, VIEWPORT, 'bottom')).toEqual({
      top: 488,
      left: 350,
      side: 'top',
    });
  });

  it('places beside a tall target and clamps the cross axis', () => {
    const hole = { top: 0, left: 20, width: 200, height: 800 };

    expect(placeTourCard(hole, CARD, VIEWPORT, 'left')).toEqual({
      top: 300,
      left: 232,
      side: 'right',
    });
    expect(
      placeTourCard({ top: 0, left: 700, width: 200, height: 800 }, CARD, VIEWPORT, 'bottom'),
    ).toEqual({ top: 300, left: 388, side: 'left' });
  });

  it('clamps the cross axis to the screen edge', () => {
    const hole = { top: 100, left: 0, width: 40, height: 40 };

    expect(placeTourCard(hole, CARD, VIEWPORT, 'bottom').left).toBe(12);
  });

  it('goes over a target as large as the screen, at the freer end', () => {
    const high = { top: -100, left: 0, width: 1000, height: 700 };
    const low = { top: 200, left: 0, width: 1000, height: 700 };

    expect(placeTourCard(high, CARD, VIEWPORT, 'bottom')).toEqual({
      top: 588,
      left: 350,
      side: 'over',
    });
    expect(placeTourCard(low, CARD, VIEWPORT, 'top')).toEqual({ top: 12, left: 350, side: 'over' });
    expect(
      placeTourCard(high, { width: 300, height: 900 }, VIEWPORT, 'bottom', { margin: 4, gap: 4 })
        .top,
    ).toBe(4);
  });
});

describe('isInFixedLayer', () => {
  it('sees a fixed or sticky ancestor', () => {
    document.body.innerHTML =
      '<header style="position: sticky"><span id="in"></span></header><main><span id="out"></span></main>';

    expect(isInFixedLayer(document.getElementById('in') as Element)).toBe(true);
    expect(isInFixedLayer(document.getElementById('out') as Element)).toBe(false);
  });
});

describe('revealTarget', () => {
  const setup = (box: DOMRect, html = '<div id="t"></div>') => {
    document.body.innerHTML = html;
    const element = document.getElementById('t') as HTMLElement;
    element.getBoundingClientRect = () => box;
    const scroll = jest.fn(function (this: HTMLElement) {
      return this.style.scrollMarginTop;
    });
    element.scrollIntoView = scroll;
    return { element, scroll };
  };

  beforeEach(() => {
    window.innerHeight = 800;
  });

  it('leaves a target already in the free part of the screen', () => {
    const { element, scroll } = setup(rect(100, 0, 100, 40));
    revealTarget(element, { isReducedMotion: false });

    expect(scroll).not.toHaveBeenCalled();
  });

  it('centres a target out of view, below the sticky header, and restores its margin', () => {
    document.documentElement.style.setProperty('--ui-header-height', '64px');
    const { element, scroll } = setup(rect(40, 0, 100, 40));
    element.style.scrollMarginTop = '4px';
    revealTarget(element, { isReducedMotion: false });

    expect(scroll).toHaveBeenCalledWith({ block: 'center', inline: 'nearest', behavior: 'smooth' });
    expect(scroll.mock.results[0].value).toBe('80px');
    expect(element.style.scrollMarginTop).toBe('4px');
  });

  it('aligns a tall target, or one above a docked card, at its top; jumps with reduced motion', () => {
    const tall = setup(rect(900, 0, 100, 1200));
    revealTarget(tall.element, { isReducedMotion: true });

    expect(tall.scroll).toHaveBeenCalledWith({
      block: 'start',
      inline: 'nearest',
      behavior: 'auto',
    });

    const docked = setup(rect(500, 0, 100, 40));
    revealTarget(docked.element, { isReducedMotion: false, bottomInset: 400 });

    expect(docked.scroll).toHaveBeenCalledWith(expect.objectContaining({ block: 'start' }));
  });

  it('brings a target from under a sticky bar of the page, not from under what is fixed (4.22.9)', () => {
    const html =
      '<main><div id="t"><i id="own"></i></div><footer style="position: sticky"><b id="bar"></b></footer></main>' +
      '<div id="tour" style="position: fixed"></div>';
    document.elementFromPoint = () => null;
    const at = (layers: (top: number) => string[]) => {
      const { element, scroll } = setup(rect(663, 0, 100, 100), html);
      document.elementsFromPoint = (_left, top) =>
        layers(top).map(id => document.getElementById(id) as Element);
      revealTarget(element, { isReducedMotion: true });
      return scroll;
    };

    expect(at(() => ['tour', 'bar', 'own', 't'])).toHaveBeenCalledWith(
      expect.objectContaining({ block: 'center' }),
    );
    expect(at(top => (top > 750 ? ['bar', 't'] : ['t']))).toHaveBeenCalled();
    expect(at(() => ['tour', 'own', 't', 'bar'])).not.toHaveBeenCalled();
    expect(at(() => ['tour', 'bar'])).not.toHaveBeenCalled();

    const tall = setup(rect(100, 0, 100, 1200), html);
    revealTarget(tall.element, { isReducedMotion: true });
    expect(tall.scroll).toHaveBeenCalledWith(expect.objectContaining({ block: 'start' }));

    Object.assign(document, { elementFromPoint: undefined });
  });

  it('scrolls the box of a fixed layer that has its own scroll, never the page', () => {
    const menu = (box: DOMRect, height = 1000) => {
      const { element, scroll } = setup(
        box,
        '<div style="position: sticky"><div id="menu" style="overflow-y: auto"><p><i id="t"></i></p></div></div>',
      );
      const scroller = document.getElementById('menu') as HTMLElement;
      scroller.getBoundingClientRect = () => rect(100, 0, 200, 600);
      Object.defineProperty(scroller, 'clientHeight', { value: 600 });
      Object.defineProperty(scroller, 'scrollHeight', { value: height });
      const scrollBy = jest.fn();
      scroller.scrollBy = scrollBy;
      return { element, scroll, scrollBy };
    };

    const under = menu(rect(780, 0, 200, 40));
    revealTarget(under.element, { isReducedMotion: true });
    expect(under.scrollBy).toHaveBeenCalledWith({ top: 400, behavior: 'auto' });
    expect(under.scroll).not.toHaveBeenCalled();

    const above = menu(rect(60, 0, 200, 40));
    revealTarget(above.element, { isReducedMotion: false });
    expect(above.scrollBy).toHaveBeenCalledWith({ top: -320, behavior: 'smooth' });

    const seen = menu(rect(300, 0, 200, 40));
    revealTarget(seen.element, { isReducedMotion: true });
    expect(seen.scrollBy).not.toHaveBeenCalled();

    const short = menu(rect(780, 0, 200, 40), 600);
    revealTarget(short.element, { isReducedMotion: true });
    expect(short.scrollBy).not.toHaveBeenCalled();
  });

  it('brings a target into every box that scrolls and cuts it off (4.35)', () => {
    const page = (
      box: DOMRect,
      { look = 'overflow-x: auto; overflow-y: auto', height = 2000, width = 800 } = {},
    ): jest.Mock => {
      const { element, scroll } = setup(
        box,
        `<div id="outer" style="${look}"><div id="inner"><i id="t"></i></div></div><footer></footer>`,
      );
      const outer = document.getElementById('outer') as HTMLElement;
      outer.getBoundingClientRect = () => rect(100, 200, 800, 600);
      Object.defineProperties(outer, {
        clientHeight: { value: 600 },
        clientWidth: { value: 800 },
        scrollHeight: { value: height },
        scrollWidth: { value: width },
      });
      revealTarget(element, { isReducedMotion: true });
      return scroll;
    };

    /* In the window, behind the bar under the box; half behind it; over the box's top. */
    expect(page(rect(733, 300, 100, 20))).toHaveBeenCalledWith(
      expect.objectContaining({ block: 'center' }),
    );
    expect(page(rect(690, 300, 100, 20))).toHaveBeenCalled();
    expect(page(rect(90, 300, 100, 20))).toHaveBeenCalled();
    /* Taller than the box, not than the window. */
    expect(page(rect(110, 300, 100, 650))).toHaveBeenCalledWith(
      expect.objectContaining({ block: 'start' }),
    );
    /* A table's column past its side. */
    expect(page(rect(300, 950, 100, 20), { width: 1500 })).toHaveBeenCalled();
    expect(page(rect(300, 150, 100, 20), { width: 1500 })).toHaveBeenCalled();

    /* Seen whole; wider than the box; a box with nothing to scroll; one that cuts nothing. */
    expect(page(rect(680, 300, 100, 20))).not.toHaveBeenCalled();
    expect(page(rect(300, 200, 1400, 20), { width: 1500 })).not.toHaveBeenCalled();
    expect(page(rect(733, 950, 100, 20), { height: 600 })).not.toHaveBeenCalled();
    expect(page(rect(733, 300, 100, 20), { look: '' })).not.toHaveBeenCalled();
  });

  it('does not scroll for a target in a fixed layer or without scrollIntoView', () => {
    const fixed = setup(
      rect(900, 0, 100, 40),
      '<div style="position: fixed"><div id="t"></div></div>',
    );
    revealTarget(fixed.element, { isReducedMotion: false });

    expect(fixed.scroll).not.toHaveBeenCalled();

    const bare = setup(rect(900, 0, 100, 40));
    Object.defineProperty(bare.element, 'scrollIntoView', { value: undefined });

    expect(() => revealTarget(bare.element, { isReducedMotion: false })).not.toThrow();
  });
});
