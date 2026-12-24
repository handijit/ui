'use client';

import {
  type FC,
  type KeyboardEvent,
  memo,
  type ReactNode,
  useEffect,
  useId,
  useRef,
  useState,
} from 'react';

import { isDefined } from '@handijitcom/utils';

import { cx } from '../../helpers/class-name.helper';
import { isFormShortcut } from '../../helpers/form-keys.helper';
import { stripKey } from '../../helpers/scroll.helper';
import ScrollStrip from '../ScrollStrip';

import styles from './index.module.scss';

export type TabItem = {
  id: string;
  label: string;
  /** Etiketin yanında gösterilen sayı. */
  count?: number;
  /** Sekmenin paneli. */
  content?: ReactNode;
};

/**
 * `line` (default) a strip of tabs over a rule; the panel sits on whatever is around it. `card`
 * (3.7) the strip and the panel on ONE surface — a framed card whose header is the strip, so the
 * tabs read as the panel's own headings and not as a separate band above it.
 */
export type TabsVariant = 'line' | 'card';

/** `md` 13px tabs for panels and forms (default); `lg` 15px tabs for a page section (a product page). */
export type TabsSize = 'md' | 'lg';

type Props = {
  items: TabItem[];
  variant?: TabsVariant;
  size?: TabsSize;
  /**
   * Renders every tab's panel and hides the unselected ones (`hidden`) instead of drawing only the
   * selected one (3.7). The content is in the server HTML — for search engines and in-page find —
   * and switching tabs keeps each panel's state. Default `false`: panels are drawn when selected.
   */
  isEveryPanelRendered?: boolean;
  /**
   * Keeps the selected tab in the address bar's hash (`#<tab id>`, 3.7): a link to `#specs` opens
   * that tab, the back button's hash change follows, and choosing a tab replaces the hash without a
   * new history entry or a jump.
   */
  isHashSynced?: boolean;
  /** Kontrolsüz kullanımda açılışta seçili sekme. */
  defaultTabId?: string;
  /** Kontrollü kullanım: seçili sekme çağıranın durumunda. */
  activeId?: string;
  onChange?: (id: string) => void;
  /** Sekme çubuğunun erişilebilir adı. */
  ariaLabel?: string;
  /** Ok tuşu yalnızca ODAĞI taşır; seçim `Enter`/`Space` ile yapılır. */
  isManualActivation?: boolean;
  className?: string;
  testId?: string;
};

/**
 * Sekmeler. One mark for the selected tab: a 2px straight line under it (`nav-indicator`, 3.7).
 * @example <Tabs variant="card" size="lg" isEveryPanelRendered isHashSynced items={[{ id: 'specs', label: 'Teknik özellikler', content: <SpecTable … /> }]} />
 */
const Tabs: FC<Props> = ({
  items,
  variant = 'line',
  size = 'md',
  isEveryPanelRendered = false,
  isHashSynced = false,
  defaultTabId,
  activeId: controlledId,
  onChange,
  ariaLabel,
  isManualActivation,
  className,
  testId,
}) => {
  const baseId = useId();
  const [uncontrolledId, setUncontrolledId] = useState(defaultTabId ?? items[0]?.id);

  const isControlled = isDefined(controlledId);
  const activeId = isControlled ? controlledId : uncontrolledId;

  const activeIndex = items.findIndex(item => item.id === activeId);
  /* Manuel kipte ODAKLANAN sekme ile SECILI sekme ayrisir. */
  const [focusIndex, setFocusIndex] = useState(activeIndex < 0 ? 0 : activeIndex);
  const active = items[activeIndex] ?? items[0];

  /*
   * 1. COKME: `items` kisaldiginda indeks kirpilmiyordu.
   * ⚠ `focusIndex` HAM OKUNMAZ — iki ayri ariza uretiyordu.
   */
  const safeFocusIndex =
    focusIndex >= 0 && focusIndex < items.length ? focusIndex : Math.max(activeIndex, 0);

  useEffect(() => {
    /* Secim degistiginde odak da ona hizalanir. */
    setFocusIndex(activeIndex < 0 ? 0 : activeIndex);
  }, [activeIndex]);

  const select = (id: string) => {
    if (!isControlled) setUncontrolledId(id);
    onChange?.(id);
    if (isHashSynced) window.history.replaceState(window.history.state, '', `#${id}`);
  };

  /*
   * The hash picks the tab on arrival and when it changes (a link to `#specs`, the back button). It
   * is read after mounting, so the server and the first client render agree on the default tab.
   */
  const latest = useRef({ items, activeId, isControlled, onChange });
  latest.current = { items, activeId, isControlled, onChange };

  useEffect(() => {
    if (!isHashSynced) return;

    const followHash = () => {
      const current = latest.current;
      const id = decodeURIComponent(window.location.hash.slice(1));
      if (id === current.activeId || !current.items.some(item => item.id === id)) return;

      if (!current.isControlled) setUncontrolledId(id);
      current.onChange?.(id);
    };

    followHash();
    window.addEventListener('hashchange', followHash);

    return () => window.removeEventListener('hashchange', followHash);
  }, [isHashSynced]);

  /** Ok tuşlarıyla gezinme; başta/sonda döner. */
  const handleKeyDown = (event: KeyboardEvent) => {
    if (isFormShortcut(event)) return;
    if (isManualActivation && (event.key === 'Enter' || event.key === ' ')) {
      event.preventDefault();
      const focused = items[safeFocusIndex];
      if (focused) select(focused.id);
      return;
    }

    const offset = event.key === 'ArrowRight' ? 1 : event.key === 'ArrowLeft' ? -1 : 0;
    if (offset === 0) return;

    event.preventDefault();
    const next =
      ((isManualActivation ? safeFocusIndex : activeIndex) + offset + items.length) % items.length;

    setFocusIndex(next);
    if (!isManualActivation) select(items[next].id);

    /*
     * Odak HER IKI kipte de tasinir: manuel kipte seciliyle odaklanan sekme ayrisiyor ve `tabindex`
     * odaklanani izlemek zorunda.
     */
    document.getElementById(`${baseId}-tab-${items[next].id}`)?.focus();
  };

  if (items.length === 0) return null;

  /*
   * Panelsiz kullanimda `aria-controls` VERILMEZ: var olmayan bir kimligi isaret etmek ekran
   * okuyucuda kirik bir bag uretir.
   */
  const hasPanel = isDefined(active?.content);
  const hasPanelOf = (item: TabItem) =>
    isEveryPanelRendered ? isDefined(item.content) : item.id === active.id && hasPanel;

  return (
    <div
      className={cx(
        styles.tabs,
        styles[`tabs--${variant}`],
        size === 'lg' && styles['tabs--lg'],
        className,
      )}
      data-testid={testId}
    >
      <ScrollStrip
        className={styles.tabs__bar}
        listClassName={styles.tabs__list}
        ariaLabel={ariaLabel}
        contentKey={stripKey(active.id, items)}
        onKeyDown={handleKeyDown}
      >
        {items.map(item => {
          const isActive = item.id === active.id;

          return (
            <button
              key={item.id}
              id={`${baseId}-tab-${item.id}`}
              type="button"
              role="tab"
              aria-selected={isActive}
              /* ⚠ YALNIZCA SECILI SEKMEDE. */
              aria-controls={hasPanelOf(item) ? `${baseId}-panel-${item.id}` : undefined}
              // Yalnızca seçili sekme sekme sırasında; gezinme ok tuşlarıyla.
              /*
               * Donen `tabindex` ODAKLANANI izler: manuel kipte secili sekme ile odaklanan sekme
               * ayri ve Tab'in geri donecegi yer odaklanan olmali.
               */
              tabIndex={
                (isManualActivation ? items[safeFocusIndex]?.id === item.id : isActive) ? 0 : -1
              }
              className={cx(styles.tabs__tab, isActive && styles['tabs__tab--active'])}
              onClick={() => select(item.id)}
            >
              <span className={styles.tabs__label} data-label={item.label}>
                {item.label}
              </span>
              {isDefined(item.count) && <span className={styles.tabs__count}>{item.count}</span>}
            </button>
          );
        })}
      </ScrollStrip>

      {(isEveryPanelRendered ? items : [active]).filter(hasPanelOf).map(item => (
        <div
          key={item.id}
          id={`${baseId}-panel-${item.id}`}
          role="tabpanel"
          aria-labelledby={`${baseId}-tab-${item.id}`}
          className={styles.tabs__panel}
          hidden={item.id !== active.id}
          tabIndex={0}
        >
          {item.content}
        </div>
      ))}
    </div>
  );
};

export default /*#__PURE__*/ memo(Tabs) as typeof Tabs;
