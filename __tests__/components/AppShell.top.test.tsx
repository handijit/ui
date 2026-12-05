import { act, fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { ComponentProps, ReactNode } from 'react';

import AppShell, {
  AppShellNav,
  AppShellNavGroup,
  AppShellNavItem,
  type AppShellNavSection,
} from '@/components/AppShell';
import AppShellContext from '@/components/AppShell/context';
import { resetLabelWarnings } from '@/helpers/label.helper';
import UiProvider from '@/theme/UiProvider';
import { LABELS } from '@tests/fixtures/labels';

/* Neutral sample data: a top layout with links, a group holding the current page and a passive row. */
const SECTIONS: AppShellNavSection[] = [
  {
    id: 'main',
    label: 'Main',
    items: [
      { id: 'home', label: 'Home', href: '/', icon: <svg /> },
      {
        id: 'library',
        label: 'Library',
        icon: <svg />,
        badge: 2,
        items: [
          { id: 'books', label: 'Books', href: '/library/books' },
          { id: 'music', label: 'Music', href: '/library/music' },
          {
            id: 'archive',
            label: 'Archive',
            items: [{ id: 'old', label: 'Old', href: '/library/archive/old' }],
          },
        ],
      },
    ],
  },
  {
    id: 'more',
    items: [
      { id: 'reports', label: 'Reports', href: '/reports', icon: <svg />, badge: 5 },
      { id: 'soon', label: 'Soon', icon: <svg /> },
      { id: 'contact', label: 'Contact', href: '/contact' },
    ],
  },
];

/* A ResizeObserver that the test fires by hand. */
let observers: { callback: ResizeObserverCallback; targets: Element[]; disconnect: jest.Mock }[] =
  [];
const installResizeObserver = () => {
  observers = [];
  window.ResizeObserver = class {
    entry: (typeof observers)[number];
    constructor(callback: ResizeObserverCallback) {
      this.entry = { callback, targets: [], disconnect: jest.fn() };
      observers.push(this.entry);
    }
    observe(target: Element) {
      this.entry.targets.push(target);
    }
    unobserve() {}
    disconnect() {
      this.entry.disconnect();
    }
  } as unknown as typeof ResizeObserver;
};
const fireResize = () =>
  act(() => observers.forEach(({ callback }) => callback([], {} as ResizeObserver)));

/* Layout for jsdom: widths and heights by element. */
type Box = { width?: number; height?: number };
const mockLayout = (boxOf: (element: HTMLElement) => Box) =>
  jest.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(function (
    this: Element,
  ) {
    const { width = 0, height = 0 } = boxOf(this as HTMLElement);
    return { width, height, top: 0, left: 0, right: width, bottom: height, x: 0, y: 0 } as DOMRect;
  });

const renderTop = (
  props: Partial<ComponentProps<typeof AppShell>> = {},
  currentPath = '/library/music',
  sections = SECTIONS,
) =>
  render(
    <UiProvider labels={LABELS}>
      <AppShell
        layout="top"
        brand={<a href="/">Brand</a>}
        navigation={<AppShellNav sections={sections} currentPath={currentPath} />}
        search={<span>search</span>}
        actions={<span>actions</span>}
        utilityBar={{ start: <span>phone</span>, end: <a href="/help">Help</a> }}
        announcement={<p>notice</p>}
        {...props}
      >
        <h1>Page</h1>
      </AppShell>
    </UiProvider>,
  );

const menuRow = () => screen.getAllByRole('navigation', { name: 'Ana menü' })[0];

beforeEach(() => {
  resetLabelWarnings();
  delete (window as { ResizeObserver?: unknown }).ResizeObserver;
  jest.spyOn(window, 'scrollTo').mockImplementation(() => {});
});

describe('AppShell layout="top"', () => {
  it('draws the utility strip, the header row, the menu row, the announcement and the content', () => {
    const { container } = renderTop();
    const banner = screen.getByRole('banner');

    expect(container.firstElementChild).toHaveClass('shell', 'shell--top');
    expect(screen.queryByRole('complementary')).not.toBeInTheDocument();
    const utility = banner.querySelector('.bar') as HTMLElement;
    expect(utility).toHaveAttribute('data-theme', 'dark');
    expect(utility).toHaveTextContent('phone');
    expect(utility).toHaveTextContent('Help');
    expect(within(banner).getByRole('link', { name: 'Brand' })).toBeInTheDocument();
    expect(banner).toHaveTextContent('search');
    expect(banner).toHaveTextContent('actions');
    expect(banner).not.toContainElement(menuRow());
    expect(container.querySelector('.shell__announcement')).toHaveTextContent('notice');
    expect(screen.getByRole('main')).toHaveTextContent('Page');
    expect(screen.getByRole('link', { name: 'İçeriğe atla' })).toBeInTheDocument();
  });

  it('leaves out the strip, the announcement and the empty slots', () => {
    const { container } = renderTop({
      utilityBar: {},
      announcement: undefined,
      brand: undefined,
      search: undefined,
      actions: undefined,
    });

    expect(container.querySelector('.bar')).toBeNull();
    expect(container.querySelector('.shell__announcement')).toBeNull();
    expect(container.querySelector('.shell__header-brand')).toBeNull();
    expect(container.querySelector('.shell__header-search')).toBeNull();
  });

  it('draws the strip with only one side given', () => {
    const { container } = renderTop({ utilityBar: { end: <span>end only</span> } });

    expect(container.querySelector('.bar')).toHaveTextContent('end only');
  });

  it('draws the sections as one row of items, icon above the label, section titles left out', () => {
    renderTop();
    const row = menuRow();

    expect(within(row).queryByText('Main')).not.toBeInTheDocument();
    const home = within(row).getByRole('link', { name: 'Home' });
    expect(home).toHaveClass('nav__item--top', 'nav__item--stacked');
    expect(home).toHaveAttribute('data-ui-top-item');
    expect(within(row).getByRole('link', { name: /Reports/ })).toHaveTextContent('5');
    const passive = row.querySelector('.nav__row > ul:not([aria-hidden]) [aria-disabled]');
    expect(passive).toHaveTextContent('Soon');
    expect(passive).toHaveClass('nav__item--top');
  });

  it('draws the items inline with navItemLayout="inline"', () => {
    renderTop({ navItemLayout: 'inline' });

    expect(within(menuRow()).getByRole('link', { name: 'Home' })).toHaveClass('nav__item--inline');
  });

  it('marks the current page, and the group that holds it', () => {
    renderTop();
    const group = within(menuRow()).getByRole('button', { name: /Library/ });

    expect(group).toHaveAttribute('aria-current', 'true');
    expect(group).toHaveClass('nav__item--active');
    expect(group).toHaveAttribute('aria-expanded', 'false');
    expect(within(menuRow()).getByRole('link', { name: 'Home' })).not.toHaveAttribute(
      'aria-current',
    );
  });

  it('opens a group as a dropdown of links, and a followed link closes it', async () => {
    renderTop();
    const group = within(menuRow()).getByRole('button', { name: /Library/ });

    await userEvent.click(group);
    expect(group).toHaveAttribute('aria-expanded', 'true');
    const dropdown = screen.getByRole('dialog', { name: 'Library' });
    const music = within(dropdown).getByRole('link', { name: 'Music' });
    expect(music).toHaveAttribute('aria-current', 'page');
    expect(music).not.toHaveClass('nav__item--top');

    music.addEventListener('click', event => event.preventDefault());
    await userEvent.click(music);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('opens a dropdown with ↓ and moves through its links with ↓, ↑, Home and End', async () => {
    renderTop();
    const group = within(menuRow()).getByRole('button', { name: /Library/ });
    group.focus();

    fireEvent.keyDown(group, { key: 'Enter' });
    expect(group).toHaveAttribute('aria-expanded', 'false');
    fireEvent.keyDown(group, { key: 'ArrowDown' });
    expect(group).toHaveAttribute('aria-expanded', 'true');
    fireEvent.keyDown(group, { key: 'ArrowDown' });
    expect(group).toHaveAttribute('aria-expanded', 'true');

    const dropdown = screen.getByRole('dialog', { name: 'Library' });
    const list = dropdown.querySelector('ul') as HTMLElement;
    const books = within(dropdown).getByRole('link', { name: 'Books' });
    const music = within(dropdown).getByRole('link', { name: 'Music' });
    /* The nested group's closed links are skipped; its own button is a stop. */
    const archive = within(dropdown).getByRole('button', { name: 'Archive' });

    books.focus();
    fireEvent.keyDown(list, { key: 'ArrowDown' });
    expect(music).toHaveFocus();
    fireEvent.keyDown(list, { key: 'End' });
    expect(archive).toHaveFocus();
    fireEvent.keyDown(list, { key: 'ArrowDown' });
    expect(books).toHaveFocus();
    fireEvent.keyDown(list, { key: 'ArrowUp' });
    expect(archive).toHaveFocus();
    fireEvent.keyDown(list, { key: 'Home' });
    expect(books).toHaveFocus();
    fireEvent.keyDown(list, { key: 'ArrowUp' });
    expect(archive).toHaveFocus();
    fireEvent.keyDown(list, { key: 'x' });
    expect(archive).toHaveFocus();

    /* Keys inside the portalled dropdown do not move along the bar. */
    fireEvent.keyDown(archive, { key: 'ArrowRight' });
    expect(archive).toHaveFocus();
  });

  it('moves along the bar with ←, →, Home and End, wrapping at the ends', () => {
    renderTop();
    const row = menuRow();
    const home = within(row).getByRole('link', { name: 'Home' });
    const library = within(row).getByRole('button', { name: /Library/ });
    const contact = within(row).getByRole('link', { name: 'Contact' });

    home.focus();
    fireEvent.keyDown(home, { key: 'ArrowRight' });
    expect(library).toHaveFocus();
    fireEvent.keyDown(library, { key: 'ArrowLeft' });
    expect(home).toHaveFocus();
    fireEvent.keyDown(home, { key: 'ArrowLeft' });
    expect(contact).toHaveFocus();
    fireEvent.keyDown(contact, { key: 'ArrowRight' });
    expect(home).toHaveFocus();
    fireEvent.keyDown(home, { key: 'End' });
    expect(contact).toHaveFocus();
    fireEvent.keyDown(contact, { key: 'Home' });
    expect(home).toHaveFocus();
    fireEvent.keyDown(home, { key: 'Tab' });
    expect(home).toHaveFocus();

    /* A key on the row itself (not an item) is not the bar's. */
    fireEvent.keyDown(row, { key: 'ArrowRight' });
    expect(home).toHaveFocus();
  });

  it('moves the items that do not fit into "More", measured on the hidden copy', async () => {
    installResizeObserver();
    mockLayout(element => {
      if (element.classList.contains('nav__row')) return { width: 300 };
      if (element.dataset.uiMeasure === 'item') return { width: 100 };
      if (element.dataset.uiMeasure === 'more') return { width: 80 };
      return {};
    });
    renderTop({}, '/contact');
    const row = menuRow();
    const mirror = row.querySelector('.nav__mirror') as HTMLElement;

    expect(mirror).toHaveAttribute('aria-hidden', 'true');
    expect(within(row).getAllByRole('listitem').length).toBeGreaterThan(0);
    /* 80 + 100 + 100 ≤ 300: two items and "More". */
    expect(within(row).getByRole('link', { name: 'Home' })).toBeInTheDocument();
    const more = within(row).getByRole('button', { name: 'Daha fazla' });
    expect(more).toHaveAttribute('aria-current', 'true');
    expect(within(row).queryByRole('link', { name: 'Contact' })).not.toBeInTheDocument();

    await userEvent.click(more);
    const dropdown = screen.getByRole('dialog', { name: 'Daha fazla' });
    expect(within(dropdown).getByRole('link', { name: 'Contact' })).toHaveAttribute(
      'aria-current',
      'page',
    );
    expect(within(dropdown).getByRole('link', { name: /Reports/ })).toBeInTheDocument();
    await userEvent.keyboard('{Escape}');

    /* The row grows: everything fits again, gaps counted. */
    mirror.style.columnGap = '4px';
    mockLayout(element => {
      if (element.classList.contains('nav__row')) return { width: 516 };
      if (element.dataset.uiMeasure === 'item') return { width: 100 };
      return { width: 80 };
    });
    fireResize();
    expect(within(row).queryByRole('button', { name: 'Daha fazla' })).not.toBeInTheDocument();
    expect(within(row).getByRole('link', { name: 'Contact' })).toBeInTheDocument();
  });

  it('ignores a resize callback that arrives after the menu unmounted (3.18)', () => {
    installResizeObserver();
    mockLayout(() => ({ width: 100 }));
    const { unmount } = renderTop();
    const callbacks = observers.map(({ callback }) => callback);
    unmount();

    expect(() => callbacks.forEach(callback => callback([], {} as ResizeObserver))).not.toThrow();
  });

  it('does not mark "More" when the current page is among the visible items', () => {
    installResizeObserver();
    mockLayout(element => {
      if (element.classList.contains('nav__row')) return { width: 300 };
      return { width: element.dataset.uiMeasure ? 100 : 0 };
    });
    renderTop({}, '/');

    expect(within(menuRow()).getByRole('link', { name: 'Home' })).toHaveAttribute(
      'aria-current',
      'page',
    );
    expect(within(menuRow()).getByRole('button', { name: 'Daha fazla' })).not.toHaveAttribute(
      'aria-current',
    );
  });

  it('measures again when the entries change, not when the same entries come again', () => {
    installResizeObserver();
    const { rerender } = renderTop();
    const navObservers = () => observers.filter(({ targets }) => targets.length === 2);
    const count = navObservers().length;

    const again = (sections: AppShellNavSection[]) =>
      rerender(
        <UiProvider labels={LABELS}>
          <AppShell layout="top" navigation={<AppShellNav sections={sections} />}>
            <h1>Page</h1>
          </AppShell>
        </UiProvider>,
      );
    again(SECTIONS.map(section => ({ ...section })));
    const afterSame = navObservers().length;
    again([{ id: 'only', items: [{ id: 'one', label: 'One', href: '/one' }] }]);

    expect(navObservers().length).toBeGreaterThan(afterSame);
    expect(afterSame).toBeGreaterThanOrEqual(count);
  });

  it('draws hand-composed rows and groups in the row too', async () => {
    const onSignOut = jest.fn();
    render(
      <UiProvider labels={LABELS}>
        <AppShell
          layout="top"
          navigation={
            <AppShellNav>
              <AppShellNavItem label="Profile" href="/profile" isActive />
              <AppShellNavItem label="Sign out" onClick={onSignOut} />
              <AppShellNavGroup label="Settings" testId="settings">
                <AppShellNavItem label="Privacy" href="/privacy" />
              </AppShellNavGroup>
            </AppShellNav>
          }
        >
          <h1>Page</h1>
        </AppShell>
      </UiProvider>,
    );
    const row = menuRow();

    expect(within(row).getByRole('link', { name: 'Profile' })).toHaveAttribute(
      'aria-current',
      'page',
    );
    const signOut = within(row).getByRole('button', { name: 'Sign out' });
    expect(signOut).toHaveAttribute('data-ui-top-item');
    await userEvent.click(signOut);
    expect(onSignOut).toHaveBeenCalledTimes(1);
    const settings = within(row).getByRole('button', { name: 'Settings' });
    expect(settings).not.toHaveAttribute('aria-current');
    expect(screen.getByTestId('settings')).toContainElement(settings);
    await userEvent.click(settings);
    expect(screen.getByRole('dialog', { name: 'Settings' })).toHaveTextContent('Privacy');
  });

  it('a followed dropdown link also tells the shell around it (a drawer closes)', async () => {
    const onNavigate = jest.fn();
    render(
      <UiProvider labels={LABELS}>
        <AppShellContext.Provider
          value={{ isCollapsed: false, orientation: 'horizontal', onNavigate }}
        >
          <AppShellNav
            sections={[
              {
                id: 's',
                items: [{ id: 'g', label: 'Group', items: [{ id: 'a', label: 'A', href: '/a' }] }],
              },
            ]}
          />
        </AppShellContext.Provider>
      </UiProvider>,
    );

    await userEvent.click(screen.getByRole('button', { name: 'Group' }));
    const link = within(screen.getByRole('dialog')).getByRole('link', { name: 'A' });
    link.addEventListener('click', event => event.preventDefault());
    await userEvent.click(link);

    expect(onNavigate).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('draws the vertical navigation in the drawer of a narrow window', async () => {
    renderTop();
    await userEvent.click(screen.getByRole('button', { name: 'Menüyü aç' }));
    const drawer = screen.getByRole('dialog', { name: 'Ana menü' });

    expect(within(drawer).getByText('Main')).toBeInTheDocument();
    expect(within(drawer).getByRole('link', { name: 'Home' })).not.toHaveClass('nav__item--top');
    expect(within(drawer).getByRole('button', { name: /Library/ })).toHaveAttribute(
      'aria-expanded',
      'true',
    );
  });

  it('publishes the sticky band: the menu row, or the header row below the tablet width', () => {
    installResizeObserver();
    let menuHeight = 56;
    mockLayout(element => {
      if (element.classList.contains('bar')) return { height: 32 };
      if (element.classList.contains('shell__masthead')) return { height: 96 };
      if (element.classList.contains('shell__menubar')) return { height: menuHeight };
      return {};
    });
    const { container, unmount } = renderTop();
    const root = document.documentElement;
    const shell = container.firstElementChild as HTMLElement;

    expect(root.style.getPropertyValue('--ui-header-height')).toBe('56px');
    expect(shell.style.getPropertyValue('--app-utility-height')).toBe('32px');

    menuHeight = 0;
    fireResize();
    expect(root.style.getPropertyValue('--ui-header-height')).toBe('64px');

    unmount();
    expect(root.style.getPropertyValue('--ui-header-height')).toBe('');
  });

  it('measures a header without a strip', () => {
    installResizeObserver();
    mockLayout(element =>
      element.classList.contains('shell__masthead') ? { height: 52 } : { height: 0 },
    );
    renderTop({ utilityBar: undefined });

    expect(document.documentElement.style.getPropertyValue('--ui-header-height')).toBe('52px');
  });
});

describe('AppShell layout switch', () => {
  it('keeps the side layout the default and measures the right bar after a switch', () => {
    installResizeObserver();
    const wrap = (layout?: 'side' | 'top'): ReactNode => (
      <UiProvider labels={LABELS}>
        <AppShell layout={layout} navigation={<AppShellNav sections={SECTIONS} />}>
          <h1>Page</h1>
        </AppShell>
      </UiProvider>
    );
    const { rerender } = render(wrap());

    expect(screen.getByRole('complementary')).toBeInTheDocument();
    rerender(wrap('top'));
    expect(screen.queryByRole('complementary')).not.toBeInTheDocument();
    rerender(wrap('side'));
    expect(screen.getByRole('complementary')).toBeInTheDocument();
    expect(observers.at(-1)?.targets).toContain(screen.getByRole('banner'));
  });
});
