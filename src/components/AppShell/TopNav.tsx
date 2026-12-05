'use client';

import {
  type KeyboardEvent,
  type ReactNode,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';

import { ChevronDown, ThreeDots } from 'react-bootstrap-icons';

import { countFittingItems } from '../../helpers/app-shell.helper';
import { cx } from '../../helpers/class-name.helper';
import { resolveLabel } from '../../helpers/label.helper';
import Popover from '../Popover';
import CountBadge from './CountBadge';
import AppShellContext, {
  type AppShellContextValue,
  type AppShellNavItemLayout,
  useAppShell,
  useAppShellLabels,
} from './context';
import type { AppShellNavLink } from './Nav';

import styles from './index.module.scss';

const TOP_ITEM = '[data-ui-top-item]';

const widthOf = (element: Element): number => element.getBoundingClientRect().width;

/** The focusable links and buttons of a list that are not inside a closed group. */
const focusableIn = (root: HTMLElement, selector: string): HTMLElement[] =>
  [...root.querySelectorAll<HTMLElement>(selector)].filter(
    element => element.matches('a, button:not(:disabled)') && !element.closest('[hidden]'),
  );

/**
 * ↑/↓ move between the links of a dropdown, Home/End jump to its ends. Tab still walks them in
 * order: the dropdown is a disclosure of links, not an ARIA menu.
 */
const moveInList = (event: KeyboardEvent<HTMLElement>) => {
  const keys = ['ArrowDown', 'ArrowUp', 'Home', 'End'];
  if (!keys.includes(event.key)) return;

  const items = focusableIn(event.currentTarget, 'a, button');
  const current = items.indexOf(document.activeElement as HTMLElement);
  const last = items.length - 1;
  const next = {
    ArrowDown: current >= last ? 0 : current + 1,
    ArrowUp: current <= 0 ? last : current - 1,
    Home: 0,
    End: last,
  }[event.key as 'ArrowDown'];

  event.preventDefault();
  items[next]?.focus();
};

const itemClass = (layout: AppShellNavItemLayout, isGroup: boolean, isCurrent = false): string =>
  cx(
    styles.nav__item,
    styles['nav__item--top'],
    styles[`nav__item--${layout}`],
    isGroup && styles['nav__item--group'],
    isCurrent && styles['nav__item--active'],
  );

type NavDropdownProps = {
  label: string;
  icon?: ReactNode;
  badge?: number;
  /** The current page is one of its links: the item is marked like a current link. */
  isCurrent: boolean;
  children: ReactNode;
  className?: string;
  testId?: string;
};

/**
 * A top menu item that opens its links in a dropdown (3.14), on `Popover`: click, Enter, Space or
 * ↓ open it and focus its first link; Escape, a click outside, Tab past its end or a followed link
 * close it. The trigger says `aria-expanded`, and `aria-current="true"` when it holds the page.
 */
export const NavDropdown = ({
  label,
  icon,
  badge,
  isCurrent,
  children,
  className,
  testId,
}: NavDropdownProps) => {
  const { itemLayout = 'stacked', onNavigate, labels } = useAppShell();
  const [isOpen, setIsOpen] = useState(false);

  /* Inside, the links are a plain vertical list; following one closes the dropdown (and a drawer). */
  const context = useMemo<AppShellContextValue>(
    () => ({
      isCollapsed: false,
      orientation: 'vertical',
      labels,
      onNavigate: () => {
        setIsOpen(false);
        onNavigate?.();
      },
    }),
    [labels, onNavigate],
  );

  const handleTriggerKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (event.key !== 'ArrowDown' || isOpen) return;
    event.preventDefault();
    setIsOpen(true);
  };

  return (
    <li className={className} data-testid={testId}>
      <Popover
        label={label}
        isOpen={isOpen}
        onOpenChange={setIsOpen}
        className={styles.nav__dropdown}
        trigger={
          <button
            type="button"
            className={itemClass(itemLayout, true, isCurrent)}
            aria-current={isCurrent ? 'true' : undefined}
            data-ui-top-item=""
            onKeyDown={handleTriggerKeyDown}
          >
            {icon && (
              <span aria-hidden className={styles.nav__icon}>
                {icon}
              </span>
            )}
            {badge !== undefined && badge > 0 && <CountBadge count={badge} />}
            <span className={styles.nav__caption}>
              <span className={styles.nav__label}>{label}</span>
              <ChevronDown
                aria-hidden
                className={cx(styles.nav__chevron, isOpen && styles['nav__chevron--open'])}
              />
            </span>
          </button>
        }
      >
        <AppShellContext.Provider value={context}>
          <ul className={styles.nav__list} onKeyDown={moveInList}>
            {children}
          </ul>
        </AppShellContext.Provider>
      </Popover>
    </li>
  );
};

type TopNavProps = {
  links: AppShellNavLink[];
  /** Draws one entry in the context it lands in: a top item in the row, a row in a dropdown. */
  renderLink: (link: AppShellNavLink) => ReactNode;
  /** The entry is the current page or holds it. */
  isCurrent: (link: AppShellNavLink) => boolean;
  label: string;
  children?: ReactNode;
  className?: string;
  testId?: string;
};

/**
 * The menu row of `AppShell layout="top"` (3.14): the entries side by side; those that do not fit
 * move, from the end, into a "More" dropdown. The widths are measured on a hidden copy of the row
 * (every entry, whatever fits), watched with a `ResizeObserver`; the arithmetic is
 * `countFittingItems`. ←/→ move between the items, Home/End jump to the ends.
 */
export const TopNav = ({
  links,
  renderLink,
  isCurrent,
  label,
  children,
  className,
  testId,
}: TopNavProps) => {
  const { itemLayout = 'stacked' } = useAppShell();
  const labels = useAppShellLabels();
  const rowRef = useRef<HTMLDivElement>(null);
  const mirrorRef = useRef<HTMLUListElement>(null);
  const [fitCount, setFitCount] = useState(links.length);

  /* What the copy holds: a new label or entry is measured again, a new array of the same is not. */
  const signature = links.map(link => `${link.id}:${link.label}:${link.badge ?? ''}`).join('|');

  const measure = useCallback(() => {
    /*
     * Both lists are drawn while mounted, but a ResizeObserver callback already queued can run
     * after the unmount has cleared the refs (signing out): then there is nothing to measure.
     */
    const row = rowRef.current;
    const mirror = mirrorRef.current;
    if (row === null || mirror === null) return;
    const widths = [...mirror.querySelectorAll('[data-ui-measure="item"]')].map(widthOf);
    const more = widthOf(mirror.querySelector('[data-ui-measure="more"]') as Element);
    const gap = Number.parseFloat(getComputedStyle(mirror).columnGap) || 0;
    setFitCount(countFittingItems(widths, widthOf(row), more, gap));
  }, []);

  useEffect(() => {
    measure();
    if (typeof ResizeObserver === 'undefined') return;

    const observer = new ResizeObserver(measure);
    observer.observe(rowRef.current as Element);
    observer.observe(mirrorRef.current as Element);
    return () => observer.disconnect();
  }, [measure, signature]);

  const handleKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    const target = event.target as HTMLElement;
    /* Keys from a dropdown (portalled, but bubbling through React) are the dropdown's own. */
    if (!target.matches(TOP_ITEM) || !event.currentTarget.contains(target)) return;

    const items = focusableIn(event.currentTarget, TOP_ITEM);
    const current = items.indexOf(target);
    const last = items.length - 1;
    const next = {
      ArrowRight: current >= last ? 0 : current + 1,
      ArrowLeft: current <= 0 ? last : current - 1,
      Home: 0,
      End: last,
    }[event.key];
    if (next === undefined) return;

    event.preventDefault();
    items[next].focus();
  };

  const visible = links.slice(0, fitCount);
  const hidden = links.slice(fitCount);
  const moreLabel = resolveLabel('AppShell.labels.more', labels.more);

  return (
    <nav
      aria-label={label}
      className={cx(styles.nav, styles['nav--top'], className)}
      data-testid={testId}
      onKeyDown={handleKeyDown}
    >
      <div ref={rowRef} className={styles.nav__row}>
        <ul className={styles['nav__top-list']}>
          {visible.map(renderLink)}
          {hidden.length > 0 && (
            <NavDropdown label={moreLabel} icon={<ThreeDots />} isCurrent={hidden.some(isCurrent)}>
              {hidden.map(renderLink)}
            </NavDropdown>
          )}
        </ul>

        {/* The measuring copy: every entry and the "More" item, unseen and unread. */}
        <ul ref={mirrorRef} aria-hidden className={cx(styles['nav__top-list'], styles.nav__mirror)}>
          {links.map(link => {
            const isGroup = (link.items?.length ?? 0) > 0;

            return (
              <li key={link.id} data-ui-measure="item">
                <span className={itemClass(itemLayout, isGroup)}>
                  {link.icon && <span className={styles.nav__icon}>{link.icon}</span>}
                  {link.badge !== undefined && link.badge > 0 && (
                    <span className={styles.nav__badge}>{link.badge}</span>
                  )}
                  <span className={styles.nav__caption}>
                    <span className={styles.nav__label}>{link.label}</span>
                    {isGroup && <ChevronDown className={styles.nav__chevron} />}
                  </span>
                </span>
              </li>
            );
          })}
          <li data-ui-measure="more">
            <span className={itemClass(itemLayout, true)}>
              <span className={styles.nav__icon}>
                <ThreeDots />
              </span>
              <span className={styles.nav__caption}>
                <span className={styles.nav__label}>{moreLabel}</span>
                <ChevronDown className={styles.nav__chevron} />
              </span>
            </span>
          </li>
        </ul>
      </div>

      {children && <ul className={styles['nav__top-list']}>{children}</ul>}
    </nav>
  );
};
