'use client';

import {
  type MouseEvent,
  type ReactNode,
  memo,
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from 'react';

import { ChevronDoubleLeft, List } from 'react-bootstrap-icons';

import { ABOVE_TABLET_MEDIA_QUERY } from '../../constants/breakpoint.constants';
import { cx } from '../../helpers/class-name.helper';
import { clampTitle } from '../../helpers/text.helper';
import { named } from '../../helpers/component.helper';
import { resolveLabel } from '../../helpers/label.helper';
import { useUi } from '../../theme/context';
import Drawer from '../Drawer';
import IconButton from '../IconButton';
import UtilityBar from '../UtilityBar';
import AppShellContext, {
  type AppShellContextValue,
  type AppShellLabels,
  type AppShellNavItemLayout,
} from './context';

import styles from './index.module.scss';

export {
  AppShellNav,
  AppShellNavGroup,
  AppShellNavItem,
  type AppShellNavGroupProps,
  type AppShellNavItemProps,
  type AppShellNavLink,
  type AppShellNavProps,
  type AppShellNavSection,
} from './Nav';
export type { AppShellLabels, AppShellNavItemLayout } from './context';

/** The shell's arrangement (3.14): a sidebar, or a header with a menu row under it. */
export type AppShellLayout = 'side' | 'top';

/**
 * The thin strip above the header of `layout="top"` (3.14): content at its start and its end. Drawn
 * with `UtilityBar` (3.15), which a page without the shell uses on its own.
 */
export type AppShellUtilityBar = {
  start?: ReactNode;
  end?: ReactNode;
};

type Props = {
  /**
   * 3.14 — `side` (the default): a sidebar, a top bar and the content. `top`: a utility strip, a
   * header row (brand, a wide search, actions), a horizontal menu row and the full-width content.
   * The same `navigation` (`AppShellNav`) draws itself as a sidebar or as a row.
   */
  layout?: AppShellLayout;
  /** The top of the sidebar: the logo or the product's name (usually a link home). */
  brand?: ReactNode;
  /** The sidebar's navigation, usually `<AppShellNav>`; drawn again in the narrow-window drawer. */
  navigation: ReactNode;
  /**
   * Above the collapse toggle: settings, help, version. Drawn again under the navigation in the
   * narrow-window drawer: nothing else leads there once the sidebar is gone.
   */
  sidebarFooter?: ReactNode;
  /** The top bar's start: the page title or a `Breadcrumb`. */
  title?: ReactNode;
  /** The top bar's middle: a search field or a command palette trigger. */
  search?: ReactNode;
  /** The top bar's end: `NotificationCenter`, `UserMenu`… */
  actions?: ReactNode;
  /** 3.14, `layout="top"` only: the thin dark strip above the header (contact, language, links). */
  utilityBar?: AppShellUtilityBar;
  /**
   * 3.14, `layout="top"` only: a full-width row under the menu row, drawn only when given — a
   * `Ticker`, an `Alert`.
   */
  announcement?: ReactNode;
  /** 3.14, `layout="top"` only: a menu item's icon above its label (default) or before it. */
  navItemLayout?: AppShellNavItemLayout;
  /** The page. */
  children: ReactNode;
  /**
   * Whether the sidebar offers its collapse toggle (4.1). Default true. False draws the full
   * sidebar always, as the approved canvas does (a 1280px window fits it); the drawer below the
   * tablet width stays.
   */
  isCollapsible?: boolean;
  /** The sidebar shows icons only. Controlled; uncontrolled when omitted. Persist it yourself. */
  isCollapsed?: boolean;
  /** The first state of an uncontrolled sidebar. */
  isDefaultCollapsed?: boolean;
  onCollapsedChange?: (isCollapsed: boolean) => void;
  labels?: Partial<AppShellLabels>;
  className?: string;
  testId?: string;
};

/**
 * The frame of a signed-in panel (3.2): a sidebar that collapses to icons (a drawer below the
 * tablet width), a sticky top bar and the content. Presentational and router-agnostic: links go
 * through `UiProvider`'s `linkComponent`, the current path comes from `AppShellNav.currentPath`.
 *
 * It publishes two lengths on `<html>`: `--app-sidebar-width` (CSS, for `ToastPortal`'s `inset`)
 * and `--ui-header-height` (the top bar's height, read by the sticky components).
 */
const AppShell = ({
  layout = 'side',
  brand,
  navigation,
  sidebarFooter,
  title,
  search,
  actions,
  utilityBar,
  announcement,
  navItemLayout = 'stacked',
  children,
  isCollapsed,
  isDefaultCollapsed = false,
  onCollapsedChange,
  isCollapsible = true,
  labels: labelProps,
  className,
  testId,
}: Props) => {
  const { labels: config } = useUi();
  const text = { ...config?.appShell, ...labelProps };
  const mainId = useId();
  const mainRef = useRef<HTMLElement>(null);
  const topbarRef = useRef<HTMLElement>(null);
  const shellRef = useRef<HTMLDivElement>(null);
  const utilityRef = useRef<HTMLDivElement>(null);
  const headerRef = useRef<HTMLElement>(null);
  const menubarRef = useRef<HTMLDivElement>(null);

  const [uncontrolledCollapsed, setUncontrolledCollapsed] = useState(isDefaultCollapsed);
  const collapsed = isCollapsible && (isCollapsed ?? uncontrolledCollapsed);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  const setCollapsed = useCallback(
    (next: boolean) => {
      if (isCollapsed === undefined) setUncontrolledCollapsed(next);
      onCollapsedChange?.(next);
    },
    [isCollapsed, onCollapsedChange],
  );

  const closeDrawer = useCallback(() => setIsDrawerOpen(false), []);
  const expandSidebar = useCallback(() => setCollapsed(false), [setCollapsed]);

  /* The window grew past the tablet width with the drawer open: the sidebar is back, close it. */
  useEffect(() => {
    if (!isDrawerOpen) return;
    const query = window.matchMedia(ABOVE_TABLET_MEDIA_QUERY);
    if (query.matches) {
      setIsDrawerOpen(false);
      return;
    }

    const handleChange = (event: MediaQueryListEvent) => {
      if (event.matches) setIsDrawerOpen(false);
    };
    query.addEventListener('change', handleChange);
    return () => query.removeEventListener('change', handleChange);
  }, [isDrawerOpen]);

  /* Sticky components (`DataTable` captions, `DirectoryGroup`) stop below the sticky top bar. */
  useEffect(() => {
    const topbar = topbarRef.current;
    if (!topbar || typeof ResizeObserver === 'undefined') return;

    const root = document.documentElement;
    const observer = new ResizeObserver(([entry]) =>
      root.style.setProperty('--ui-header-height', `${entry.contentRect.height}px`),
    );
    observer.observe(topbar);

    return () => {
      observer.disconnect();
      root.style.removeProperty('--ui-header-height');
    };
  }, [layout]);

  /*
   * 3.14, `layout="top"`: the menu row is the sticky band above the tablet width, the header row
   * (the utility strip scrolled away above it) below it, where the menu row is in the drawer. The
   * band's height goes to `--ui-header-height`; the strip's to `--app-utility-height` on the shell,
   * the header's negative sticky offset.
   */
  useEffect(() => {
    const header = headerRef.current;
    if (!header || typeof ResizeObserver === 'undefined') return;

    const shell = shellRef.current as HTMLDivElement;
    const menubar = menubarRef.current as HTMLDivElement;
    const root = document.documentElement;
    const update = () => {
      const utility = utilityRef.current?.getBoundingClientRect().height ?? 0;
      const menu = menubar.getBoundingClientRect().height;
      const band = menu > 0 ? menu : header.getBoundingClientRect().height - utility;
      shell.style.setProperty('--app-utility-height', `${utility}px`);
      root.style.setProperty('--ui-header-height', `${band}px`);
    };

    const observer = new ResizeObserver(update);
    observer.observe(header);
    observer.observe(menubar);
    update();

    return () => {
      observer.disconnect();
      root.style.removeProperty('--ui-header-height');
    };
  }, [layout]);

  /* A hash link would be read as a route by a hash router (Electron): focus the content instead. */
  const handleSkip = (event: MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault();
    mainRef.current?.focus();
  };

  const handleDrawerBrandClick = (event: MouseEvent<HTMLDivElement>) => {
    if ((event.target as Element).closest('a')) closeDrawer();
  };

  const sidebarContext = useMemo<AppShellContextValue>(
    () => ({ isCollapsed: collapsed, onExpandSidebar: expandSidebar, labels: labelProps }),
    [collapsed, expandSidebar, labelProps],
  );
  const drawerContext = useMemo<AppShellContextValue>(
    () => ({ isCollapsed: false, onNavigate: closeDrawer, labels: labelProps }),
    [closeDrawer, labelProps],
  );
  const menuRowContext = useMemo<AppShellContextValue>(
    () => ({
      isCollapsed: false,
      orientation: 'horizontal',
      itemLayout: navItemLayout,
      labels: labelProps,
    }),
    [navItemLayout, labelProps],
  );

  const navigationLabel = resolveLabel('AppShell.labels.navigation', text.navigation);
  const toggleLabel = collapsed
    ? resolveLabel('AppShell.labels.expand', text.expand)
    : resolveLabel('AppShell.labels.collapse', text.collapse);

  const skipLink = (
    <a href={`#${mainId}`} className={styles.shell__skip} onClick={handleSkip}>
      {resolveLabel('AppShell.labels.skipToContent', text.skipToContent)}
    </a>
  );

  const menuButton = (
    <IconButton
      icon={<List aria-hidden />}
      label={resolveLabel('AppShell.labels.openNavigation', text.openNavigation)}
      className={styles['shell__menu-button']}
      aria-expanded={isDrawerOpen}
      onClick={() => setIsDrawerOpen(true)}
    />
  );

  const content = (
    <main ref={mainRef} id={mainId} tabIndex={-1} className={styles.shell__content}>
      {children}
    </main>
  );

  const drawer = (
    <Drawer
      isOpen={isDrawerOpen}
      onClose={closeDrawer}
      title={navigationLabel}
      side="start"
      size="sm"
      className={styles.shell__drawer}
    >
      {/* Drawn only while open: a closed dialog must not hold a second navigation landmark. */}
      {isDrawerOpen && (
        <AppShellContext.Provider value={drawerContext}>
          {brand && (
            /* The brand is usually a link home: following it closes the drawer like a nav link. */
            <div className={styles['shell__drawer-brand']} onClick={handleDrawerBrandClick}>
              {brand}
            </div>
          )}
          {navigation}
          {sidebarFooter && <div className={styles['shell__drawer-footer']}>{sidebarFooter}</div>}
        </AppShellContext.Provider>
      )}
    </Drawer>
  );

  if (layout === 'top')
    return (
      <div
        ref={shellRef}
        className={cx(styles.shell, styles['shell--top'], className)}
        data-testid={testId}
      >
        {skipLink}

        <header ref={headerRef} className={styles.shell__masthead}>
          {/* 3.15: the standalone strip; a dark island, drawn only with `start` or `end`. */}
          <UtilityBar ref={utilityRef} start={utilityBar?.start} end={utilityBar?.end} />
          <div className={styles['shell__header-row']}>
            {menuButton}
            {brand && <div className={styles['shell__header-brand']}>{brand}</div>}
            {search && <div className={styles['shell__header-search']}>{search}</div>}
            {actions && <div className={styles.shell__actions}>{actions}</div>}
          </div>
        </header>

        <div ref={menubarRef} className={styles.shell__menubar}>
          <AppShellContext.Provider value={menuRowContext}>{navigation}</AppShellContext.Provider>
        </div>

        {announcement && <div className={styles.shell__announcement}>{announcement}</div>}

        {content}
        {drawer}
      </div>
    );

  return (
    <div
      className={cx(styles.shell, collapsed && styles['shell--collapsed'], className)}
      data-testid={testId}
    >
      {skipLink}

      {/*
        The column paints the background and the rule down the whole page; the inner box is the
        sticky, viewport-tall part that holds the brand, the scrolling links and the toggle (3.2.1).
      */}
      <aside className={styles.shell__sidebar}>
        <div className={styles['shell__sidebar-inner']}>
          {brand && <div className={styles.shell__brand}>{brand}</div>}
          <AppShellContext.Provider value={sidebarContext}>
            <div className={styles.shell__navigation}>{navigation}</div>
          </AppShellContext.Provider>
          <div className={styles.shell__footer}>
            {sidebarFooter}
            {isCollapsible && (
              <IconButton
                icon={<ChevronDoubleLeft aria-hidden className={styles.shell__toggle} />}
                label={toggleLabel}
                size="sm"
                className={styles['shell__toggle-button']}
                onClick={() => setCollapsed(!collapsed)}
              />
            )}
          </div>
        </div>
      </aside>

      <div className={styles.shell__frame}>
        <header ref={topbarRef} className={styles.shell__topbar}>
          {menuButton}
          {title && (
            <div className={styles.shell__title} title={clampTitle(title)}>
              {title}
            </div>
          )}
          {search && <div className={styles.shell__search}>{search}</div>}
          {actions && <div className={styles.shell__actions}>{actions}</div>}
        </header>

        {content}
      </div>

      {drawer}
    </div>
  );
};

export default /*#__PURE__*/ memo(/*#__PURE__*/ named(AppShell, 'AppShell')) as typeof AppShell;
