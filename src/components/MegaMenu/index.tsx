'use client';

import {
  type CSSProperties,
  type FocusEvent,
  type KeyboardEvent,
  memo,
  type PointerEvent,
  type ReactNode,
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';

import { ChevronDown, ThreeDots } from 'react-bootstrap-icons';

import { countFittingItems } from '../../helpers/app-shell.helper';
import { cx } from '../../helpers/class-name.helper';
import { named } from '../../helpers/component.helper';
import { FOCUSABLE_SELECTOR } from '../../helpers/focus.helper';
import { resolveFormatter, resolveLabel } from '../../helpers/label.helper';
import { useUi } from '../../theme/context';
import type { UiLinkExtraProps } from '../../types/link.type';
import type { Formatter } from '../../types/theme.type';
import Disclosure from '../Disclosure';
import Drawer from '../Drawer';
import UiLink from '../Link';

import styles from './index.module.scss';

/** A sub-category link of a panel column. */
export type MegaMenuLink = {
  id: string;
  label: string;
  href: string;
  /** A small icon before the label. */
  icon?: ReactNode;
  /** A thumbnail before the label (an `<img alt="">`); wins over `icon`. */
  image?: ReactNode;
  /** A short line under the label. */
  description?: string;
  /** Products in the sub-category (3.7): at the link's end in secondary tabular figures. */
  count?: number;
  linkProps?: UiLinkExtraProps;
};

/** One column of a panel: a titled group of links ("Fren sistemi"). */
export type MegaMenuColumn = {
  id: string;
  title?: string;
  /** Makes the title a link to the group's page. */
  href?: string;
  links: MegaMenuLink[];
};

/** A top-level category: a link, or a button that opens a panel when it has `columns`. */
export type MegaMenuItem = {
  id: string;
  label: string;
  /** The category's page: the item's link, or the panel's "see all" link. */
  href?: string;
  icon?: ReactNode;
  columns?: MegaMenuColumn[];
  /** A slot at the panel's end: a campaign card, a featured brand. */
  feature?: ReactNode;
  /** The current section of the site. */
  isActive?: boolean;
  linkProps?: UiLinkExtraProps;
};

export type MegaMenuLabels = {
  navigation: string;
  menu: string;
  seeAll: Formatter<[label: string]>;
  /** The dropdown of the items that do not fit on the bar (`hasOverflowMenu`). */
  more: string;
};

type Props = {
  items: MegaMenuItem[];
  /** The landmark's name; `labels.megaMenu.navigation` by default. */
  label?: string;
  /**
   * Narrow screens: the categories in a `Drawer` from the start edge, each one a section that
   * opens in place. The bar itself is hidden at tablet width and below; the app's menu button
   * opens the drawer.
   */
  isDrawerOpen?: boolean;
  onDrawerClose?: () => void;
  /**
   * 3.19: the bar stays one row. The items that do not fit move, from the end, into a "More"
   * dropdown that lists them as the drawer does (a link, or a section that opens in place). Off
   * by default: the items wrap to a second line.
   */
  hasOverflowMenu?: boolean;
  labels?: Partial<MegaMenuLabels>;
  className?: string;
  testId?: string;
};

/* A pointer resting this long on a category opens it; leaving for this long closes it. */
const OPEN_DELAY = 120;
const CLOSE_DELAY = 200;

const hasPanel = (item: Pick<MegaMenuItem, 'columns'>): boolean => (item.columns?.length ?? 0) > 0;

/** The "More" item's id among the top-level ids (`openId`, `data-ui-mega-top`). */
const MORE_ID = '__more';

const widthOf = (element: Element): number => element.getBoundingClientRect().width;

/** A panel never has more than three columns; a lone group splits its links up to that. */
const MAX_COLUMNS = 3;
/** Links per column before a lone group continues in the next column. */
const LINKS_PER_COLUMN = 8;

/** How many columns a panel (at least one group) lays out: one per group, or a lone group split. */
const columnCountOf = (columns: MegaMenuColumn[]): number =>
  columns.length > 1
    ? Math.min(columns.length, MAX_COLUMNS)
    : Math.min(Math.ceil(columns[0].links.length / LINKS_PER_COLUMN), MAX_COLUMNS) || 1;

/**
 * A storefront header's category navigation (3.4): top-level categories, a panel of sub-category
 * columns (with icons or thumbnails and a feature slot) under each, opened by click, keyboard or a
 * resting pointer; a drawer of sections on a narrow screen. 3.7: the panel is as wide as its
 * content (one to three columns, a lone long group split into them, never an empty column), hangs
 * under its category, and links carry their product `count`. A disclosure navigation, not an ARIA
 * menu: the links are links, Tab moves through them, ←/→ move along the bar, Escape closes.
 */
const MegaMenu = ({
  items,
  label,
  isDrawerOpen = false,
  onDrawerClose,
  hasOverflowMenu = false,
  labels: labelProps,
  className,
  testId,
}: Props) => {
  const { labels: config } = useUi();
  const text = config?.megaMenu;
  const baseId = useId();
  const navRef = useRef<HTMLElement>(null);
  const timerRef = useRef<number | undefined>(undefined);
  const [openId, setOpenId] = useState<string | null>(null);
  const barRef = useRef<HTMLUListElement>(null);
  const mirrorRef = useRef<HTMLUListElement>(null);
  const [fitCount, setFitCount] = useState(items.length);

  const navigation = resolveLabel(
    'MegaMenu.label',
    label ?? labelProps?.navigation,
    text?.navigation,
  );
  const seeAll = (item: MegaMenuItem) =>
    resolveFormatter('MegaMenu.labels.seeAll', labelProps?.seeAll ?? text?.seeAll, item.label);

  const schedule = (next: string | null, delay: number) => {
    window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => setOpenId(next), delay);
  };

  useEffect(() => () => window.clearTimeout(timerRef.current), []);

  /* A press outside the bar closes the open panel. */
  useEffect(() => {
    if (openId === null) return;

    const handlePointerDown = (event: globalThis.PointerEvent) => {
      if (!navRef.current?.contains(event.target as Node)) setOpenId(null);
    };
    document.addEventListener('pointerdown', handlePointerDown);

    return () => document.removeEventListener('pointerdown', handlePointerDown);
  }, [openId]);

  /*
   * 3.19 `hasOverflowMenu`: the widths are read on a hidden copy of the bar (every item and the
   * "More" item at their natural width) and watched with a `ResizeObserver`, as `AppShell`'s top
   * menu does; the arithmetic is `countFittingItems`. A hidden bar (tablet width) keeps them all.
   */
  const signature = items.map(item => `${item.id}:${item.label}:${hasPanel(item)}`).join('|');

  const measure = useCallback(() => {
    const bar = barRef.current;
    const mirror = mirrorRef.current;
    /* A queued ResizeObserver callback can run after the unmount has cleared the refs. */
    if (bar === null || mirror === null) return;
    const widths = [...mirror.querySelectorAll('[data-ui-measure="item"]')].map(widthOf);
    const more = widthOf(mirror.querySelector('[data-ui-measure="more"]') as Element);
    const gap = Number.parseFloat(getComputedStyle(bar).columnGap) || 0;
    setFitCount(countFittingItems(widths, widthOf(bar), more, gap));
  }, []);

  useLayoutEffect(() => {
    if (!hasOverflowMenu) return;
    measure();
    if (typeof ResizeObserver === 'undefined') return;

    const observer = new ResizeObserver(measure);
    observer.observe(barRef.current as Element);
    observer.observe(mirrorRef.current as Element);
    return () => observer.disconnect();
  }, [hasOverflowMenu, measure, signature]);

  const visibleItems = hasOverflowMenu ? items.slice(0, fitCount) : items;
  const overflowItems = hasOverflowMenu ? items.slice(fitCount) : [];
  const moreLabel = hasOverflowMenu
    ? resolveLabel('MegaMenu.labels.more', labelProps?.more, text?.more)
    : '';

  const triggerOf = (id: string) =>
    navRef.current?.querySelector<HTMLElement>(`[data-ui-mega-top="${id}"]`);

  /*
   * 3.7: the panel is as wide as its content and hangs under its own category, pushed back in when
   * it would pass the bar's end. Until 3.6 it spanned the whole bar: three links and 70% empty.
   */
  const [offset, setOffset] = useState(0);

  useLayoutEffect(() => {
    if (openId === null) return;

    /*
     * Only a category with a panel (or "More") opens; mounted, its trigger is the button before
     * it. One that has just moved into "More" has no panel of its own left.
     */
    const panel = document.getElementById(`${baseId}-${openId}`);
    if (panel === null) return;
    const nav = navRef.current as HTMLElement;
    const trigger = panel.previousElementSibling as HTMLElement;

    const bar = nav.getBoundingClientRect();
    const start = trigger.getBoundingClientRect();
    const isRtl = getComputedStyle(nav).direction === 'rtl';
    const fromStart = isRtl ? bar.right - start.right : start.left - bar.left;
    setOffset(Math.max(0, Math.min(fromStart, bar.width - panel.offsetWidth)));
  }, [openId, baseId]);

  const close = (id: string) => {
    window.clearTimeout(timerRef.current);
    setOpenId(null);
    triggerOf(id)?.focus();
  };

  /* ←/→/Home/End along the top level; ↓ opens a panel and enters it; Escape closes it. */
  const handleKeyDown = (
    event: KeyboardEvent<HTMLElement>,
    item: Pick<MegaMenuItem, 'id' | 'columns'>,
  ) => {
    const target = event.target as HTMLElement;

    if (event.key === 'Escape' && openId === item.id) {
      event.preventDefault();
      close(item.id);
      return;
    }

    if (target.dataset.uiMegaTop === undefined) return;

    if (event.key === 'ArrowDown' && (hasPanel(item) || item.id === MORE_ID)) {
      event.preventDefault();
      setOpenId(item.id);
      /* The panel is shown by this render: enter it once it is in the tree. */
      window.requestAnimationFrame(() =>
        document
          .getElementById(`${baseId}-${item.id}`)
          ?.querySelector<HTMLElement>(FOCUSABLE_SELECTOR)
          ?.focus(),
      );
      return;
    }

    /* The keys come from inside the navigation, so it is in the tree. */
    const nav = navRef.current as HTMLElement;
    const tops = [...nav.querySelectorAll<HTMLElement>('[data-ui-mega-top]')];
    const index = tops.indexOf(target);
    const forward = document.dir === 'rtl' ? 'ArrowLeft' : 'ArrowRight';
    const backward = document.dir === 'rtl' ? 'ArrowRight' : 'ArrowLeft';
    const next =
      event.key === forward
        ? (index + 1) % tops.length
        : event.key === backward
          ? (index - 1 + tops.length) % tops.length
          : event.key === 'Home'
            ? 0
            : event.key === 'End'
              ? tops.length - 1
              : -1;
    if (next === -1) return;

    event.preventDefault();
    if (openId !== null) setOpenId(null);
    tops[next].focus();
  };

  const handlePointerEnter = (event: PointerEvent<HTMLElement>, id: string | null) => {
    if (event.pointerType === 'mouse') schedule(id, OPEN_DELAY);
  };

  const handlePointerLeave = (event: PointerEvent<HTMLElement>) => {
    if (event.pointerType === 'mouse') schedule(null, CLOSE_DELAY);
  };

  /* Tabbing out of the navigation closes the panel behind it. */
  const handleBlur = (event: FocusEvent<HTMLElement>) => {
    if (!navRef.current?.contains(event.relatedTarget as Node | null)) setOpenId(null);
  };

  const renderLink = (link: MegaMenuLink, onNavigate?: () => void) => (
    <li key={link.id}>
      <UiLink {...link.linkProps} href={link.href} className={styles.link} onClick={onNavigate}>
        {(link.image ?? link.icon) && (
          <span
            aria-hidden
            className={cx(
              styles.link__media,
              link.image !== undefined && styles['link__media--image'],
            )}
          >
            {link.image ?? link.icon}
          </span>
        )}
        <span className={styles.link__text}>
          <span className={styles.link__label}>{link.label}</span>
          {link.description && <span className={styles.link__description}>{link.description}</span>}
        </span>
        {link.count !== undefined && <span className={styles.link__count}>{link.count}</span>}
      </UiLink>
    </li>
  );

  /* `scope` keeps the ids of the bar's panel, the "More" list and the drawer's copy apart. */
  const renderColumns = (
    item: MegaMenuItem,
    scope: 'bar' | 'more' | 'drawer',
    onNavigate?: () => void,
  ) =>
    item.columns?.map(column => {
      const headingId = `${baseId}-${scope}-${item.id}-${column.id}`;
      /* A lone long group flows into the panel's columns; several groups take one column each. */
      const isSplit = scope === 'bar' && item.columns?.length === 1 && columnCountOf([column]) > 1;

      return (
        <div key={column.id} className={cx(styles.column, isSplit && styles['column--split'])}>
          {column.title && (
            <p id={headingId} className={styles.column__title}>
              {column.href ? (
                <UiLink href={column.href} className={styles.column__link} onClick={onNavigate}>
                  {column.title}
                </UiLink>
              ) : (
                column.title
              )}
            </p>
          )}
          <ul
            className={styles.column__list}
            aria-labelledby={column.title ? headingId : undefined}
          >
            {column.links.map(link => renderLink(link, onNavigate))}
          </ul>
        </div>
      );
    });

  const closeDrawer = () => onDrawerClose?.();

  /* The drawer's list: a link per plain item, a section that opens in place per panel. */
  const renderSections = (
    list: MegaMenuItem[],
    scope: 'more' | 'drawer',
    onNavigate: () => void,
  ) => (
    <ul className={cx(styles.drawer, scope === 'more' && styles['drawer--more'])}>
      {list.map(item =>
        hasPanel(item) ? (
          <li key={item.id}>
            <Disclosure variant="plain" summary={item.label} isDefaultOpen={item.isActive}>
              <div className={styles.drawer__section}>
                {item.href && (
                  <UiLink
                    {...item.linkProps}
                    href={item.href}
                    className={styles.panel__all}
                    onClick={onNavigate}
                  >
                    {seeAll(item)}
                  </UiLink>
                )}
                {renderColumns(item, scope, onNavigate)}
              </div>
            </Disclosure>
          </li>
        ) : (
          <li key={item.id}>
            <UiLink
              {...item.linkProps}
              href={item.href ?? '#'}
              className={styles.drawer__link}
              aria-current={item.isActive ? 'page' : undefined}
              onClick={onNavigate}
            >
              {item.label}
            </UiLink>
          </li>
        ),
      )}
    </ul>
  );

  const closeMore = () => {
    window.clearTimeout(timerRef.current);
    setOpenId(null);
  };
  const isMoreOpen = openId === MORE_ID;
  const moreId = `${baseId}-${MORE_ID}`;

  return (
    <>
      <nav
        ref={navRef}
        aria-label={navigation}
        className={cx(styles.menu, hasOverflowMenu && styles['menu--single-row'], className)}
        data-testid={testId}
        onBlur={handleBlur}
      >
        <ul ref={barRef} className={styles.menu__bar}>
          {visibleItems.map(item => {
            const isOpen = openId === item.id;
            const panelId = `${baseId}-${item.id}`;

            if (!hasPanel(item))
              return (
                <li
                  key={item.id}
                  className={styles.menu__entry}
                  onPointerEnter={event => handlePointerEnter(event, null)}
                >
                  <UiLink
                    {...item.linkProps}
                    href={item.href ?? '#'}
                    data-ui-mega-top={item.id}
                    className={cx(styles.top, item.isActive && styles['top--active'])}
                    aria-current={item.isActive ? 'page' : undefined}
                    onKeyDown={(event: KeyboardEvent<HTMLElement>) => handleKeyDown(event, item)}
                  >
                    {item.icon && (
                      <span aria-hidden className={styles.top__icon}>
                        {item.icon}
                      </span>
                    )}
                    <span className={styles.top__label} data-label={item.label}>
                      {item.label}
                    </span>
                  </UiLink>
                </li>
              );

            return (
              <li
                key={item.id}
                className={styles.menu__entry}
                onPointerEnter={event => handlePointerEnter(event, item.id)}
                onPointerLeave={handlePointerLeave}
                onKeyDown={event => handleKeyDown(event, item)}
              >
                <button
                  type="button"
                  data-ui-mega-top={item.id}
                  className={cx(
                    styles.top,
                    item.isActive && styles['top--active'],
                    isOpen && styles['top--open'],
                  )}
                  aria-expanded={isOpen}
                  aria-controls={panelId}
                  onClick={() => {
                    window.clearTimeout(timerRef.current);
                    setOpenId(isOpen ? null : item.id);
                  }}
                >
                  {item.icon && (
                    <span aria-hidden className={styles.top__icon}>
                      {item.icon}
                    </span>
                  )}
                  <span className={styles.top__label} data-label={item.label}>
                    {item.label}
                  </span>
                  <ChevronDown aria-hidden className={styles.top__chevron} />
                </button>

                <div
                  id={panelId}
                  className={styles.panel}
                  hidden={!isOpen}
                  style={
                    {
                      '--ui-mega-offset': `${isOpen ? offset : 0}px`,
                      '--ui-mega-columns': columnCountOf(item.columns as MegaMenuColumn[]),
                    } as CSSProperties
                  }
                >
                  <div className={styles.panel__columns}>{renderColumns(item, 'bar')}</div>
                  {item.feature && <div className={styles.panel__feature}>{item.feature}</div>}
                  {item.href && (
                    <UiLink {...item.linkProps} href={item.href} className={styles.panel__all}>
                      {seeAll(item)}
                    </UiLink>
                  )}
                </div>
              </li>
            );
          })}

          {overflowItems.length > 0 && (
            <li
              className={styles.menu__entry}
              onPointerEnter={event => handlePointerEnter(event, MORE_ID)}
              onPointerLeave={handlePointerLeave}
              onKeyDown={event => handleKeyDown(event, { id: MORE_ID })}
            >
              <button
                type="button"
                data-ui-mega-top={MORE_ID}
                className={cx(
                  styles.top,
                  overflowItems.some(item => item.isActive) && styles['top--active'],
                  isMoreOpen && styles['top--open'],
                )}
                aria-expanded={isMoreOpen}
                aria-controls={moreId}
                onClick={() => {
                  window.clearTimeout(timerRef.current);
                  setOpenId(isMoreOpen ? null : MORE_ID);
                }}
              >
                <span aria-hidden className={styles.top__icon}>
                  <ThreeDots />
                </span>
                <span className={styles.top__label} data-label={moreLabel}>
                  {moreLabel}
                </span>
                <ChevronDown aria-hidden className={styles.top__chevron} />
              </button>

              <div
                id={moreId}
                className={cx(styles.panel, styles['panel--more'])}
                hidden={!isMoreOpen}
                style={{ '--ui-mega-offset': `${isMoreOpen ? offset : 0}px` } as CSSProperties}
              >
                {renderSections(overflowItems, 'more', closeMore)}
              </div>
            </li>
          )}
        </ul>

        {/* The measuring copy: every item and the "More" item, unseen and unread. */}
        {hasOverflowMenu && (
          <div aria-hidden className={styles.menu__measure}>
            <ul ref={mirrorRef} className={styles.menu__mirror}>
              {items.map(item => (
                <li key={item.id} data-ui-measure="item" className={styles.menu__entry}>
                  <span className={styles.top}>
                    {item.icon && <span className={styles.top__icon}>{item.icon}</span>}
                    {item.label}
                    {hasPanel(item) && <ChevronDown className={styles.top__chevron} />}
                  </span>
                </li>
              ))}
              <li data-ui-measure="more" className={styles.menu__entry}>
                <span className={styles.top}>
                  <span className={styles.top__icon}>
                    <ThreeDots />
                  </span>
                  {moreLabel}
                  <ChevronDown className={styles.top__chevron} />
                </span>
              </li>
            </ul>
          </div>
        )}
      </nav>

      {/* Drawn only while open, like `FacetSidebar`'s drawer. */}
      {isDrawerOpen && (
        <Drawer
          isOpen
          onClose={closeDrawer}
          title={resolveLabel('MegaMenu.labels.menu', labelProps?.menu, text?.menu)}
          side="start"
          size="sm"
        >
          <nav aria-label={navigation}>{renderSections(items, 'drawer', closeDrawer)}</nav>
        </Drawer>
      )}
    </>
  );
};

export default /*#__PURE__*/ memo(/*#__PURE__*/ named(MegaMenu, 'MegaMenu')) as typeof MegaMenu;
