'use client';

import { type FC, type KeyboardEvent, memo, useRef } from 'react';

import { cx } from '../../helpers/class-name.helper';

import styles from './index.module.scss';

export type StatusTabItem = {
  id: string;
  /** The state, in the user's words ("Onay bekliyor"); the last tab is "Tümü". */
  label: string;
  /**
   * How many records the tab holds; shown, 0 included. `null` (or left out) while it is not known
   * (4.2: the list is loading or failed): no count is drawn, never a false "0".
   */
  count?: number | null;
};

type Props = {
  /** 2–6 tabs (TASARIM §3), the last one "Tümü". */
  items: readonly StatusTabItem[];
  /** The selected tab. */
  activeId: string;
  onChange: (id: string) => void;
  /** The strip's accessible name ("İş emri durumları"). */
  ariaLabel: string;
  /** The id of the list the tabs filter (its `aria-controls`). */
  controls?: string;
  className?: string;
  testId?: string;
};

/**
 * The counted status tabs of a list (3.25, TASARIM §3): every tab shows its count, the arrows move
 * between the tabs and select (a filter applies at once). Under it, in the same place on every
 * list, the search box.
 * @example <StatusTabs ariaLabel="Durum" items={[{ id: 'open', label: 'Açık', count: 4 }, { id: 'all', label: 'Tümü', count: 12 }]} activeId={tab} onChange={setTab} />
 */
const StatusTabs: FC<Props> = ({
  items,
  activeId,
  onChange,
  ariaLabel,
  controls,
  className,
  testId,
}) => {
  const listRef = useRef<HTMLDivElement>(null);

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
    onChange(target.id);
    listRef.current?.querySelectorAll<HTMLButtonElement>('[role="tab"]')[next]?.focus();
  };

  return (
    <div
      ref={listRef}
      role="tablist"
      aria-label={ariaLabel}
      className={cx(styles.tabs, className)}
      data-testid={testId}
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
            onClick={() => onChange(item.id)}
          >
            <span className={styles.tabs__label}>{item.label}</span>
            {item.count !== undefined && item.count !== null && (
              <span className={styles.tabs__count}>{item.count}</span>
            )}
          </button>
        );
      })}
    </div>
  );
};

export default /*#__PURE__*/ memo(StatusTabs) as typeof StatusTabs;
