import { act, fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import MegaMenu, { type MegaMenuItem } from '@/components/MegaMenu';
import { resetModalStack } from '@/helpers/focus.helper';
import UiProvider from '@/theme/UiProvider';
import { axe } from '@tests/support/axe';
import { LABELS } from '@tests/fixtures/labels';

class TestPointerEvent extends MouseEvent {
  pointerType: string;

  constructor(type: string, init: MouseEventInit & { pointerType?: string } = {}) {
    super(type, init);
    this.pointerType = init.pointerType ?? 'mouse';
  }
}

beforeAll(() => {
  Object.defineProperty(window, 'PointerEvent', { configurable: true, value: TestPointerEvent });
});

beforeEach(() => {
  resetModalStack();
  jest.spyOn(window, 'scrollTo').mockImplementation(() => {});
  jest.spyOn(window, 'requestAnimationFrame').mockImplementation(callback => {
    callback(0);
    return 0;
  });
});

const ITEMS: MegaMenuItem[] = [
  {
    id: 'fren',
    label: 'Fren',
    href: '/fren',
    isActive: true,
    feature: <p>Kampanya kartı</p>,
    columns: [
      {
        id: 'balata',
        title: 'Balata',
        href: '/fren/balata',
        links: [
          { id: 'on', label: 'Ön balata', href: '/fren/on', icon: <svg /> },
          {
            id: 'arka',
            label: 'Arka balata',
            href: '/fren/arka',
            image: <img src="a.png" alt="" />,
            description: 'Seramik',
          },
        ],
      },
      { id: 'disk', links: [{ id: 'disk', label: 'Disk', href: '/fren/disk' }] },
    ],
  },
  {
    id: 'filtre',
    label: 'Filtre',
    icon: <svg />,
    columns: [
      {
        id: 'yag',
        title: 'Yağ',
        links: [{ id: 'yag', label: 'Yağ filtresi', href: '/filtre/yag' }],
      },
    ],
  },
  { id: 'kampanya', label: 'Kampanyalar', href: '/kampanya', icon: <svg /> },
  { id: 'yeni', label: 'Yeni', isActive: true },
];

const renderMenu = (props: Partial<React.ComponentProps<typeof MegaMenu>> = {}) =>
  render(
    <UiProvider labels={LABELS}>
      <button type="button">Dışarı</button>
      <MegaMenu items={ITEMS} testId="menu" {...props} />
    </UiProvider>,
  );

const panelOf = (name: string) =>
  document.getElementById(
    screen.getByRole('button', { name }).getAttribute('aria-controls') ?? '',
  ) as HTMLElement;

describe('MegaMenu', () => {
  it('is a named navigation of category buttons and links', async () => {
    renderMenu();

    const nav = screen.getByRole('navigation', { name: 'Kategoriler' });
    expect(within(nav).getByRole('button', { name: 'Fren' })).toHaveAttribute(
      'aria-expanded',
      'false',
    );
    expect(within(nav).getByRole('link', { name: 'Kampanyalar' })).toHaveAttribute(
      'href',
      '/kampanya',
    );
    expect(within(nav).getByRole('link', { name: 'Yeni' })).toHaveAttribute('aria-current', 'page');
    expect(panelOf('Fren')).not.toBeVisible();
    expect(await axe(document.body)).toHaveNoViolations();
  });

  it('opens a panel of columns on click, with the feature and "see all", and closes it again', async () => {
    renderMenu();
    const trigger = screen.getByRole('button', { name: 'Fren' });

    await userEvent.click(trigger);
    expect(trigger).toHaveAttribute('aria-expanded', 'true');
    const panel = panelOf('Fren');
    expect(panel).toBeVisible();
    expect(within(panel).getByRole('list', { name: 'Balata' })).toBeInTheDocument();
    expect(within(panel).getByRole('link', { name: 'Balata' })).toHaveAttribute(
      'href',
      '/fren/balata',
    );
    expect(within(panel).getByRole('link', { name: 'Arka balata Seramik' })).toHaveAttribute(
      'href',
      '/fren/arka',
    );
    expect(within(panel).getByText('Kampanya kartı')).toBeInTheDocument();
    expect(within(panel).getByRole('link', { name: 'Tüm Fren' })).toHaveAttribute('href', '/fren');
    expect(await axe(document.body)).toHaveNoViolations();

    await userEvent.click(trigger);
    expect(trigger).toHaveAttribute('aria-expanded', 'false');
  });

  it('opens with ↓ into the panel, closes with Escape back on the button', () => {
    renderMenu();
    const trigger = screen.getByRole('button', { name: 'Filtre' });
    trigger.focus();

    fireEvent.keyDown(trigger, { key: 'ArrowDown' });
    expect(screen.getByRole('link', { name: 'Yağ filtresi' })).toHaveFocus();
    expect(panelOf('Filtre')).not.toHaveTextContent('Tüm');

    fireEvent.keyDown(document.activeElement as Element, { key: 'Escape' });
    expect(trigger).toHaveAttribute('aria-expanded', 'false');
    expect(trigger).toHaveFocus();
  });

  it('moves along the top level with ←/→/Home/End and closes the open panel', async () => {
    renderMenu();
    const fren = screen.getByRole('button', { name: 'Fren' });
    await userEvent.click(fren);

    fireEvent.keyDown(fren, { key: 'ArrowRight' });
    expect(screen.getByRole('button', { name: 'Filtre' })).toHaveFocus();
    expect(fren).toHaveAttribute('aria-expanded', 'false');

    fireEvent.keyDown(document.activeElement as Element, { key: 'End' });
    expect(screen.getByRole('link', { name: 'Yeni' })).toHaveFocus();
    fireEvent.keyDown(document.activeElement as Element, { key: 'ArrowRight' });
    expect(fren).toHaveFocus();
    fireEvent.keyDown(fren, { key: 'ArrowLeft' });
    expect(screen.getByRole('link', { name: 'Yeni' })).toHaveFocus();
    fireEvent.keyDown(document.activeElement as Element, { key: 'Home' });
    expect(fren).toHaveFocus();

    fireEvent.keyDown(fren, { key: 'a' });
    expect(fren).toHaveFocus();
    /* ↓ on a plain link does nothing; Escape with nothing open does nothing. */
    const link = screen.getByRole('link', { name: 'Kampanyalar' });
    link.focus();
    fireEvent.keyDown(link, { key: 'ArrowDown' });
    fireEvent.keyDown(link, { key: 'Escape' });
    expect(link).toHaveFocus();
  });

  it('mirrors ←/→ in a right-to-left page', () => {
    document.dir = 'rtl';
    renderMenu();
    const fren = screen.getByRole('button', { name: 'Fren' });
    fren.focus();

    fireEvent.keyDown(fren, { key: 'ArrowLeft' });
    expect(screen.getByRole('button', { name: 'Filtre' })).toHaveFocus();
    fireEvent.keyDown(document.activeElement as Element, { key: 'ArrowRight' });
    expect(fren).toHaveFocus();
    document.dir = '';
  });

  it('ignores keys from inside a panel other than Escape', async () => {
    renderMenu();
    await userEvent.click(screen.getByRole('button', { name: 'Fren' }));
    const link = screen.getByRole('link', { name: 'Disk' });
    link.focus();

    fireEvent.keyDown(link, { key: 'ArrowRight' });
    expect(link).toHaveFocus();
  });

  it('opens on a resting mouse pointer, closes when it leaves, and ignores touch', () => {
    jest.useFakeTimers();
    renderMenu();
    const entry = screen.getByRole('button', { name: 'Fren' }).parentElement as HTMLElement;

    fireEvent.pointerEnter(entry, { pointerType: 'touch' });
    act(() => jest.advanceTimersByTime(300));
    expect(screen.getByRole('button', { name: 'Fren' })).toHaveAttribute('aria-expanded', 'false');

    fireEvent.pointerEnter(entry, { pointerType: 'mouse' });
    act(() => jest.advanceTimersByTime(150));
    expect(screen.getByRole('button', { name: 'Fren' })).toHaveAttribute('aria-expanded', 'true');

    fireEvent.pointerLeave(entry, { pointerType: 'touch' });
    act(() => jest.advanceTimersByTime(300));
    expect(screen.getByRole('button', { name: 'Fren' })).toHaveAttribute('aria-expanded', 'true');

    /* Resting on a plain link closes the open panel. */
    fireEvent.pointerEnter(
      screen.getByRole('link', { name: 'Kampanyalar' }).parentElement as HTMLElement,
      {
        pointerType: 'mouse',
      },
    );
    act(() => jest.advanceTimersByTime(150));
    expect(screen.getByRole('button', { name: 'Fren' })).toHaveAttribute('aria-expanded', 'false');

    fireEvent.pointerEnter(entry, { pointerType: 'mouse' });
    act(() => jest.advanceTimersByTime(150));
    fireEvent.pointerLeave(entry, { pointerType: 'mouse' });
    act(() => jest.advanceTimersByTime(250));
    expect(screen.getByRole('button', { name: 'Fren' })).toHaveAttribute('aria-expanded', 'false');
    jest.useRealTimers();
  });

  it('closes on a press outside and when focus leaves the navigation', async () => {
    renderMenu();
    const trigger = screen.getByRole('button', { name: 'Fren' });

    await userEvent.click(trigger);
    fireEvent.pointerDown(screen.getByRole('link', { name: 'Ön balata' }));
    expect(trigger).toHaveAttribute('aria-expanded', 'true');
    fireEvent.pointerDown(document.body);
    expect(trigger).toHaveAttribute('aria-expanded', 'false');

    await userEvent.click(trigger);
    fireEvent.blur(trigger, { relatedTarget: screen.getByRole('link', { name: 'Ön balata' }) });
    expect(trigger).toHaveAttribute('aria-expanded', 'true');
    fireEvent.blur(trigger, { relatedTarget: screen.getByRole('button', { name: 'Dışarı' }) });
    expect(trigger).toHaveAttribute('aria-expanded', 'false');
  });

  it('lists the categories in a drawer, the current one open, and closes it on a link', async () => {
    const onDrawerClose = jest.fn();
    renderMenu({ isDrawerOpen: true, onDrawerClose, label: 'Ürünler' });

    const dialog = screen.getByRole('dialog', { name: 'Menü' });
    const nav = within(dialog).getByRole('navigation', { name: 'Ürünler' });
    expect(within(nav).getByRole('link', { name: 'Ön balata' })).toBeInTheDocument();
    expect(within(nav).getByRole('link', { name: 'Yeni' })).toHaveAttribute('aria-current', 'page');
    expect(await axe(document.body)).toHaveNoViolations();

    await userEvent.click(within(nav).getByRole('link', { name: 'Tüm Fren' }));
    await userEvent.click(within(nav).getByRole('link', { name: 'Kampanyalar' }));
    await userEvent.click(within(nav).getByRole('link', { name: 'Balata' }));
    expect(onDrawerClose).toHaveBeenCalledTimes(3);
  });

  it('works without a close handler and takes its own labels', async () => {
    renderMenu({
      isDrawerOpen: true,
      labels: { menu: 'Kategoriler', seeAll: label => `${label} hepsi` },
    });

    const dialog = screen.getByRole('dialog', { name: 'Kategoriler' });
    await userEvent.click(within(dialog).getByRole('link', { name: 'Fren hepsi' }));
    expect(dialog).toBeInTheDocument();
  });

  it('clears its pointer timer when unmounted', () => {
    jest.useFakeTimers();
    const { unmount } = renderMenu();
    fireEvent.pointerEnter(
      screen.getByRole('button', { name: 'Fren' }).parentElement as HTMLElement,
      {
        pointerType: 'mouse',
      },
    );

    unmount();
    expect(() => act(() => jest.advanceTimersByTime(300))).not.toThrow();
    jest.useRealTimers();
  });
});

describe('MegaMenu panel layout (3.7)', () => {
  const rect = (left: number, width: number) =>
    ({
      left,
      right: left + width,
      width,
      top: 0,
      bottom: 40,
      height: 40,
      x: left,
      y: 0,
    }) as DOMRect;

  const LONG: MegaMenuItem[] = [
    {
      id: 'motor',
      label: 'Motor',
      columns: [
        {
          id: 'parcalar',
          links: Array.from({ length: 20 }, (_, index) => ({
            id: `p${index}`,
            label: `Parça ${index}`,
            href: `/motor/${index}`,
            count: index,
          })),
        },
      ],
    },
    {
      id: 'kabin',
      label: 'Kabin',
      columns: ['a', 'b', 'c', 'd'].map(id => ({
        id,
        title: id,
        links: [{ id, label: `Bağlantı ${id}`, href: `/kabin/${id}` }],
      })),
    },
  ];

  it('writes each link count at its end', async () => {
    render(<MegaMenu items={LONG} label="Kategoriler" labels={{ menu: 'Menü', seeAll: l => l }} />);
    await userEvent.click(screen.getByRole('button', { name: 'Motor' }));

    expect(screen.getByRole('link', { name: 'Parça 7 7' })).toBeInTheDocument();
  });

  it('splits a lone long group into up to three columns, one column per group otherwise', async () => {
    render(<MegaMenu items={LONG} label="Kategoriler" labels={{ menu: 'Menü', seeAll: l => l }} />);

    const motor = panelOf('Motor');
    expect(motor.style.getPropertyValue('--ui-mega-columns')).toBe('3');
    expect(motor.querySelector('.column')).toHaveClass('column--split');

    const kabin = panelOf('Kabin');
    expect(kabin.style.getPropertyValue('--ui-mega-columns')).toBe('3');
    expect(kabin.querySelector('.column--split')).toBeNull();
  });

  it('counts a short lone group as one column and an empty panel as one', () => {
    const items: MegaMenuItem[] = [
      { id: 'a', label: 'A', columns: [{ id: 'x', links: [{ id: 'l', label: 'L', href: '/' }] }] },
      { id: 'b', label: 'B', columns: [{ id: 'y', links: [] }] },
    ];
    render(
      <MegaMenu items={items} label="Kategoriler" labels={{ menu: 'Menü', seeAll: l => l }} />,
    );

    expect(panelOf('A').style.getPropertyValue('--ui-mega-columns')).toBe('1');
    expect(panelOf('B').style.getPropertyValue('--ui-mega-columns')).toBe('1');
  });

  it.each([
    ['ltr', 300, 300],
    ['ltr', 900, 600],
    ['rtl', 900, 20],
  ] as const)(
    'hangs the panel under its category (%s, trigger at %ipx → %ipx)',
    async (dir, left, offset) => {
      const navRect = jest
        .spyOn(HTMLElement.prototype, 'getBoundingClientRect')
        .mockImplementation(function (this: HTMLElement) {
          return this.tagName === 'NAV' ? rect(0, 1000) : rect(left, 80);
        });
      const width = jest.spyOn(HTMLElement.prototype, 'offsetWidth', 'get').mockReturnValue(400);
      render(
        <MegaMenu items={LONG} label="Kategoriler" labels={{ menu: 'Menü', seeAll: l => l }} />,
      );
      screen.getByRole('navigation').style.direction = dir;
      await userEvent.click(screen.getByRole('button', { name: 'Motor' }));

      expect(panelOf('Motor').style.getPropertyValue('--ui-mega-offset')).toBe(`${offset}px`);
      expect(panelOf('Kabin').style.getPropertyValue('--ui-mega-offset')).toBe('0px');

      navRect.mockRestore();
      width.mockRestore();
    },
  );
});

describe('MegaMenu hasOverflowMenu (3.19)', () => {
  /* A ResizeObserver that the test fires by hand. */
  let callbacks: ResizeObserverCallback[] = [];
  let barWidth = 300;

  beforeEach(() => {
    callbacks = [];
    barWidth = 300;
    window.ResizeObserver = class {
      constructor(callback: ResizeObserverCallback) {
        callbacks.push(callback);
      }
      observe() {}
      unobserve() {}
      disconnect() {}
    } as unknown as typeof ResizeObserver;
    /* Every item is 100px wide, "More" 80px, the bar `barWidth`. */
    jest.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(function (
      this: Element,
    ) {
      const measure = (this as HTMLElement).dataset?.uiMeasure;
      const width = this.classList.contains('menu__bar')
        ? barWidth
        : measure === 'item'
          ? 100
          : measure === 'more'
            ? 80
            : 0;
      return {
        width,
        height: 40,
        top: 0,
        left: 0,
        right: width,
        bottom: 40,
        x: 0,
        y: 0,
      } as DOMRect;
    });
  });

  afterEach(() => {
    delete (window as { ResizeObserver?: unknown }).ResizeObserver;
  });

  const resizeTo = (width: number) => {
    barWidth = width;
    act(() => callbacks.forEach(callback => callback([], {} as ResizeObserver)));
  };
  const bar = () => screen.getByTestId('menu').querySelector('.menu__bar') as HTMLElement;

  it('wraps by default: no "More", no measuring copy', () => {
    renderMenu();

    expect(screen.queryByRole('button', { name: 'Diğer' })).not.toBeInTheDocument();
    expect(screen.getByTestId('menu')).not.toHaveClass('menu--single-row');
    expect(screen.getByTestId('menu').querySelector('.menu__measure')).toBeNull();
  });

  it('keeps one row: the items that do not fit go, from the end, into "More"', async () => {
    renderMenu({ hasOverflowMenu: true });
    const more = screen.getByRole('button', { name: 'Diğer' });

    expect(screen.getByTestId('menu')).toHaveClass('menu--single-row');
    expect(within(bar()).getByRole('button', { name: 'Fren' })).toBeInTheDocument();
    expect(within(bar()).getByRole('button', { name: 'Filtre' })).toBeInTheDocument();
    expect(more).toHaveAttribute('aria-expanded', 'false');
    /* The current page ("Yeni") is inside: "More" carries the active mark. */
    expect(more).toHaveClass('top--active');
    expect(screen.getByTestId('menu').querySelector('.menu__measure')).toHaveAttribute(
      'aria-hidden',
      'true',
    );

    await userEvent.click(more);
    const panel = panelOf('Diğer');
    expect(more).toHaveAttribute('aria-expanded', 'true');
    expect(panel).toBeVisible();
    expect(within(panel).getByRole('link', { name: 'Kampanyalar' })).toHaveAttribute(
      'href',
      '/kampanya',
    );
    expect(within(panel).getByRole('link', { name: 'Yeni' })).toHaveAttribute(
      'aria-current',
      'page',
    );
    expect(await axe(document.body)).toHaveNoViolations();
    await userEvent.click(more);
    expect(more).toHaveAttribute('aria-expanded', 'false');
    await userEvent.click(more);

    const link = within(panel).getByRole('link', { name: 'Kampanyalar' });
    link.addEventListener('click', event => event.preventDefault());
    await userEvent.click(link);
    expect(more).toHaveAttribute('aria-expanded', 'false');
  });

  it('measures again on resize, and a hidden bar keeps every item', () => {
    renderMenu({ hasOverflowMenu: true });
    expect(screen.getByRole('button', { name: 'Diğer' })).toBeInTheDocument();

    resizeTo(1000);
    expect(screen.queryByRole('button', { name: 'Diğer' })).not.toBeInTheDocument();
    expect(within(bar()).getByRole('link', { name: 'Kampanyalar' })).toBeInTheDocument();

    resizeTo(0);
    expect(screen.queryByRole('button', { name: 'Diğer' })).not.toBeInTheDocument();
  });

  it('lists a category with a panel as a section that opens in place', async () => {
    barWidth = 100;
    renderMenu({ hasOverflowMenu: true, labels: { more: 'Daha' } });
    await userEvent.click(screen.getByRole('button', { name: 'Daha' }));
    const panel = panelOf('Daha');

    /* The current category's section starts open, as in the drawer; the others closed. */
    const fren = within(panel).getByText('Fren').closest('details') as HTMLDetailsElement;
    expect(fren.open).toBe(true);
    expect(within(fren).getByRole('link', { name: 'Tüm Fren' })).toHaveAttribute('href', '/fren');
    const section = within(panel).getByText('Filtre').closest('details') as HTMLDetailsElement;
    expect(section.open).toBe(false);
    await userEvent.click(within(section).getByText('Filtre'));
    expect(section.open).toBe(true);
    expect(within(section).getByText('Yağ filtresi').closest('a')).toHaveAttribute(
      'href',
      '/filtre/yag',
    );
  });

  it("is on the bar's keys: → reaches it, ↓ enters its list, Escape returns", () => {
    renderMenu({ hasOverflowMenu: true });
    const filtre = screen.getByRole('button', { name: 'Filtre' });
    const more = screen.getByRole('button', { name: 'Diğer' });

    filtre.focus();
    fireEvent.keyDown(filtre, { key: 'ArrowRight' });
    expect(more).toHaveFocus();

    fireEvent.keyDown(more, { key: 'ArrowDown' });
    expect(more).toHaveAttribute('aria-expanded', 'true');
    const first = within(panelOf('Diğer')).getByRole('link', { name: 'Kampanyalar' });
    expect(first).toHaveFocus();

    fireEvent.keyDown(first, { key: 'Escape' });
    expect(more).toHaveAttribute('aria-expanded', 'false');
    expect(more).toHaveFocus();
  });

  it('opens on a resting mouse pointer', () => {
    jest.useFakeTimers();
    renderMenu({ hasOverflowMenu: true });
    const more = screen.getByRole('button', { name: 'Diğer' });

    fireEvent.pointerEnter(more.parentElement as HTMLElement, { pointerType: 'mouse' });
    act(() => jest.advanceTimersByTime(200));
    expect(more).toHaveAttribute('aria-expanded', 'true');
    jest.useRealTimers();
  });

  it('measures once without a ResizeObserver', () => {
    delete (window as { ResizeObserver?: unknown }).ResizeObserver;
    renderMenu({ hasOverflowMenu: true });

    expect(screen.getByRole('button', { name: 'Diğer' })).toBeInTheDocument();
  });

  it('opens nothing when a category moves into "More" while the pointer rests on it', () => {
    jest.useFakeTimers();
    barWidth = 1000;
    renderMenu({ hasOverflowMenu: true });
    fireEvent.pointerEnter(
      screen.getByRole('button', { name: 'Fren' }).parentElement as HTMLElement,
      { pointerType: 'mouse' },
    );

    resizeTo(100);
    expect(() => act(() => jest.advanceTimersByTime(200))).not.toThrow();
    expect(screen.getByRole('button', { name: 'Diğer' })).toHaveAttribute('aria-expanded', 'false');
    jest.useRealTimers();
  });

  it('survives an open category moving into "More" and a resize after unmount', async () => {
    barWidth = 1000;
    const { unmount } = renderMenu({ hasOverflowMenu: true });
    await userEvent.click(screen.getByRole('button', { name: 'Fren' }));

    expect(() => resizeTo(100)).not.toThrow();
    expect(within(bar()).queryByRole('button', { name: 'Fren' })).not.toBeInTheDocument();

    unmount();
    expect(() => resizeTo(300)).not.toThrow();
  });
});
