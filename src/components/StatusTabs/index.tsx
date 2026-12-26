'use client';

import { type CSSProperties, type FC, type KeyboardEvent, memo, useRef } from 'react';

import { cx } from '../../helpers/class-name.helper';
import { formatNumber } from '../../helpers/format.helper';
import { stripKey } from '../../helpers/scroll.helper';
import type { UiLinkExtraProps } from '../../types/link.type';
import UiLink from '../Link';
import ScrollStrip from '../ScrollStrip';

import styles from './index.module.scss';

export type StatusTabItem = {
  id: string;
  /** The state, in the user's words ("Onay bekliyor"); the last tab is "Tümü". */
  label: string;
  /**
   * How many records the tab holds; shown, 0 included. `null` while it is not known (4.2: the list
   * is loading or failed): no count is drawn, never a false "0", and its room is kept (4.23), so the
   * tabs stay where they are when it comes. Left out, the tab has no count and no room for one.
   */
  count?: number | null;
  /**
   * 4.23.1: how many digits the count's room holds, two at least. A list that had 340 records when it
   * was last open gives 3, so the tab does not widen when the count comes. Only room, never a number.
   */
  countDigits?: number;
  /**
   * 4.10: the address of the tab's view (`/panel/gelirler?durum=acik`). Given on every tab and
   * without `onChange`, the tabs are links — a plain string, so a server component can pass it
   * (a `buildHref` function cannot cross into this client component).
   */
  href?: string;
};

/** A tab of the link mode without `buildHref`: its address is its own. */
export type StatusTabLinkItem = StatusTabItem & { href: string };

type BaseProps = {
  /** The selected tab. */
  activeId: string;
  /** The strip's accessible name ("İş emri durumları"). */
  ariaLabel: string;
  className?: string;
  testId?: string;
};

type ButtonProps = BaseProps & {
  /** 2–6 tabs (TASARIM §3), the last one "Tümü". */
  items: readonly StatusTabItem[];
  onChange: (id: string) => void;
  /** The id of the list the tabs filter (its `aria-controls`). */
  controls?: string;
  buildHref?: never;
  linkProps?: never;
};

type LinkProps = BaseProps & {
  items: readonly StatusTabItem[];
  /**
   * 4.9: the address of a tab's view — a list filtered by its URL (`?durum=acik`). The tabs are
   * links in a `nav` then, drawn through `UiProvider`'s `linkComponent`; the chosen one carries
   * `aria-current="page"`.
   */
  buildHref: (id: string) => string;
  /** Extra props for the router's link (`{ scroll: false }`). */
  linkProps?: UiLinkExtraProps;
  onChange?: never;
  controls?: never;
};

type HrefProps = BaseProps & {
  /** 4.10: every tab carries its `href`; works from a server component (no function prop). */
  items: readonly StatusTabLinkItem[];
  /** Extra props for the router's link (`{ scroll: false }`); plain values only. */
  linkProps?: UiLinkExtraProps;
  buildHref?: never;
  onChange?: never;
  controls?: never;
};

type Props = ButtonProps | LinkProps | HrefProps;

/** The room of so many digits, with half a digit for each point between the thousands ("1.250"). */
const roomOf = (digits: number): number => digits + Math.floor((digits - 1) / 3) / 2;

const Count: FC<{ item: StatusTabItem }> = ({ item }) =>
  item.count === undefined ? null : (
    <span
      className={styles.tabs__slot}
      style={
        item.countDigits !== undefined && item.countDigits > 2
          ? ({ '--ui-status-tab-digits': roomOf(item.countDigits) } as CSSProperties)
          : undefined
      }
    >
      {item.count !== null && (
        <span className={styles.tabs__count}>{formatNumber(item.count)}</span>
      )}
    </span>
  );

/** The label: `data-label` draws it once more, bold and unseen, so the chosen tab is no wider. */
const Label: FC<{ children: string }> = ({ children }) => (
  <span className={styles.tabs__label} data-label={children}>
    {children}
  </span>
);

/**
 * The counted status tabs of a list (3.25, TASARIM §3): every tab shows its count, the arrows move
 * between the tabs and select (a filter applies at once). Under it, in the same place on every
 * list, the search box. With `href` on every tab (4.10, from a server component too) or `buildHref`
 * (4.9) the tabs are links to filtered addresses instead.
 * @example <StatusTabs ariaLabel="Durum" items={[{ id: 'open', label: 'Açık', count: 4 }, { id: 'all', label: 'Tümü', count: 12 }]} activeId={tab} onChange={setTab} />
 * @example <StatusTabs ariaLabel="Durum" items={[{ id: 'open', label: 'Açık', count: 4, href: '?durum=acik' }, { id: 'all', label: 'Tümü', count: 12, href: '?' }]} activeId="open" linkProps={{ scroll: false }} />
 */
const StatusTabs: FC<Props> = ({
  items,
  activeId,
  onChange,
  ariaLabel,
  controls,
  buildHref,
  linkProps,
  className,
  testId,
}) => {
  const listRef = useRef<HTMLDivElement>(null);

  /* Link mode: `buildHref` (4.9) or each tab's own `href` (4.10); `onChange` means buttons. */
  if (buildHref || !onChange)
    return (
      <ScrollStrip
        as="nav"
        ariaLabel={ariaLabel}
        contentKey={stripKey(activeId, items)}
        isWheelScrolled
        className={cx(styles.tabs, className)}
        listClassName={styles.tabs__list}
        testId={testId}
      >
        {items.map(item => {
          const isActive = item.id === activeId;
          return (
            <UiLink
              key={item.id}
              href={buildHref ? buildHref(item.id) : (item as StatusTabLinkItem).href}
              aria-current={isActive ? 'page' : undefined}
              className={cx(styles.tabs__tab, isActive && styles['tabs__tab--active'])}
              {...linkProps}
            >
              <Label>{item.label}</Label>
              <Count item={item} />
            </UiLink>
          );
        })}
      </ScrollStrip>
    );

  const select = onChange;

  const move = (event: KeyboardEvent<HTMLDivElement>) => {
    const index = items.findIndex(item => item.id === activeId);
    const last = items.length - 1;
    const next =
      event.key === 'ArrowRight'
        ? (index + 1) % items.length
        : event.key === 'ArrowLeft'
          ? (index - 1 + items.length) % items.length
          : event.key === 'Home'
            ? 0
            : event.key === 'End'
              ? last
              : -1;
    if (next < 0) return;
    event.preventDefault();
    const target = items[next] as StatusTabItem;
    select(target.id);
    listRef.current?.querySelectorAll<HTMLButtonElement>('[role="tab"]')[next]?.focus();
  };

  return (
    <ScrollStrip
      listRef={listRef}
      ariaLabel={ariaLabel}
      contentKey={stripKey(activeId, items)}
      isWheelScrolled
      className={cx(styles.tabs, className)}
      listClassName={styles.tabs__list}
      testId={testId}
      onKeyDown={move}
    >
      {items.map(item => {
        const isActive = item.id === activeId;
        return (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={isActive}
            aria-controls={controls}
            tabIndex={isActive ? 0 : -1}
            className={cx(styles.tabs__tab, isActive && styles['tabs__tab--active'])}
            onClick={() => select(item.id)}
          >
            <Label>{item.label}</Label>
            <Count item={item} />
          </button>
        );
      })}
    </ScrollStrip>
  );
};

export default /*#__PURE__*/ memo(StatusTabs) as typeof StatusTabs;
