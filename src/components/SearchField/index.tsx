'use client';

import {
  type ChangeEvent,
  type FocusEvent,
  type FormEvent,
  type KeyboardEvent,
  memo,
  type ReactNode,
  useEffect,
  useId,
  useRef,
  useState,
} from 'react';

import { Search, XLg } from 'react-bootstrap-icons';

import { cx } from '../../helpers/class-name.helper';
import { named } from '../../helpers/component.helper';
import { resolveFormatter, resolveLabel } from '../../helpers/label.helper';
import { useUi } from '../../theme/context';
import type { UiLinkExtraProps } from '../../types/link.type';
import type { Formatter } from '../../types/theme.type';
import IconButton from '../IconButton';
import Kbd from '../Kbd';
import UiLink from '../Link';
import Spinner from '../Spinner';

import styles from './index.module.scss';

/** One suggestion: a part number, a product, a category, a vehicle type. */
export type SearchFieldItem = {
  id: string;
  label: string;
  /** One line under the label ("IVECO · 428959612"). */
  description?: string;
  href: string;
  /** A small icon before the label. */
  icon?: ReactNode;
  /** A 32px thumbnail (an `<img alt="">`); wins over `icon`. */
  image?: ReactNode;
  linkProps?: UiLinkExtraProps;
};

/** A titled group of suggestions ("Parça numaraları", "Ürünler", "Kategoriler"). */
export type SearchFieldGroup = {
  id: string;
  label: string;
  items: SearchFieldItem[];
};

export type SearchFieldLabels = {
  /** The clear button ("Aramayı temizle"). */
  clear: string;
  /** Read and shown while suggestions load ("Aranıyor…"). */
  loading: string;
  /** Read when suggestions arrive, e.g. `count => count + ' öneri'`. */
  results: Formatter<[count: number]>;
};

type Props = {
  /** The field's accessible name ("Parça ara"); not shown — the placeholder and icon say it. */
  label: string;
  /** The query parameter of the GET form; default `q`. */
  name?: string;
  /** The results page the form submits to (`/arama`); the current page by default. */
  action?: string;
  /** Controlled query. */
  query?: string;
  /** Uncontrolled starting query (the `q` of the current results page). */
  defaultQuery?: string;
  /** Called as the query changes — after `debounceMs` of quiet when that is given. */
  onQueryChange?: (query: string) => void;
  /** Waits this long after the last keystroke before `onQueryChange`. Default 0 (every change). */
  debounceMs?: number;
  placeholder?: string;
  /** The suggestions; empty groups are not drawn. */
  groups?: SearchFieldGroup[];
  /** The text marked in each label; the typed query by default. */
  highlight?: string;
  isLoading?: boolean;
  /** Shown in the panel when a query has no suggestion ("Sonuç yok"). */
  emptyMessage?: ReactNode;
  /** Under the suggestions: "Tüm sonuçları gör". */
  footer?: ReactNode;
  /** A suggestion was chosen (before its link navigates). */
  onSelect?: (item: SearchFieldItem, group: SearchFieldGroup) => void;
  /**
   * The form is submitted with the typed query (Enter without a chosen suggestion). Call
   * `event.preventDefault()` to route it yourself; otherwise the browser loads `action?name=query`.
   */
  onSubmit?: (query: string, event: FormEvent<HTMLFormElement>) => void;
  /** "/" and Ctrl/⌘ K focus the field; a "/" hint shows while it is empty. */
  hasShortcut?: boolean;
  /** `md` 40px (default), `lg` 48px for a storefront header. */
  size?: 'md' | 'lg';
  /**
   * `outline` (default): the bordered field. `filled` (4.6): a borderless field on the well's grey
   * (`bg-inset`), as a storefront header draws it; on focus it turns to the surface with the
   * focus border and halo, so the focus stays as visible as the outline's.
   */
  variant?: 'outline' | 'filled';
  labels?: Partial<SearchFieldLabels>;
  id?: string;
  className?: string;
  testId?: string;
};

type Entry = { item: SearchFieldItem; group: SearchFieldGroup };

const isEditable = (target: EventTarget | null): boolean =>
  target instanceof HTMLElement &&
  (target.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName));

/** The label with the first match of `term` marked (Turkish case rules: "i" finds "İ"). */
const highlighted = (label: string, term: string): ReactNode => {
  const needle = term.trim().toLocaleLowerCase('tr');
  const start = needle ? label.toLocaleLowerCase('tr').indexOf(needle) : -1;
  if (start < 0) return label;

  return (
    <>
      {label.slice(0, start)}
      <mark className={styles.option__mark}>{label.slice(start, start + needle.length)}</mark>
      {label.slice(start + needle.length)}
    </>
  );
};

/**
 * SearchField (3.9) — a storefront's search: a search field (icon, clear button, no caret) in a
 * GET form that works without JavaScript, with grouped suggestions in a raised panel under it.
 * A combobox: ↑/↓ move through every group, Enter opens the active suggestion or submits the
 * query, Escape closes the panel and then clears the field; a press outside or leaving it closes.
 * @example
 * <SearchField label="Parça ara" action="/arama" placeholder="Parça no, ürün, araç tipi"
 *   groups={groups} isLoading={isLoading} onQueryChange={setQuery} debounceMs={200}
 *   emptyMessage="Sonuç yok" footer={<TextLink href={`/arama?q=${query}`}>Tüm sonuçları gör</TextLink>} hasShortcut />
 */
const SearchField = ({
  label,
  name = 'q',
  action,
  query: controlled,
  defaultQuery = '',
  onQueryChange,
  debounceMs = 0,
  placeholder,
  groups = [],
  highlight,
  isLoading = false,
  emptyMessage,
  footer,
  onSelect,
  onSubmit,
  hasShortcut = false,
  size = 'md',
  variant = 'outline',
  labels: labelProps,
  id,
  className,
  testId,
}: Props) => {
  const { labels: config } = useUi();
  const text = config?.searchField;
  const baseId = useId();
  const inputId = id ?? `${baseId}-input`;
  const listId = `${baseId}-list`;
  const rootRef = useRef<HTMLFormElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const timerRef = useRef<number | undefined>(undefined);

  const [own, setOwn] = useState(defaultQuery);
  const [isOpen, setIsOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const value = controlled ?? own;

  const entries: Entry[] = groups.flatMap(group => group.items.map(item => ({ item, group })));
  const hasQuery = value.trim() !== '';
  const isEmpty = !isLoading && entries.length === 0;
  const isShown =
    isOpen &&
    hasQuery &&
    (isLoading || entries.length > 0 || emptyMessage !== undefined || footer !== undefined);
  const optionId = (index: number) => `${baseId}-option-${index}`;

  useEffect(() => () => window.clearTimeout(timerRef.current), []);

  /* Other suggestions are other rows: the highlighted place would mean one never looked at (4.18.7). */
  const entriesKey = entries.map(({ item }) => item.id).join('\n');
  useEffect(() => setActiveIndex(-1), [entriesKey]);

  /* A press outside the field and its panel closes the panel. */
  useEffect(() => {
    if (!isOpen) return;

    const handlePointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setIsOpen(false);
    };
    document.addEventListener('pointerdown', handlePointerDown);

    return () => document.removeEventListener('pointerdown', handlePointerDown);
  }, [isOpen]);

  /* "/" (outside another field) and Ctrl/⌘ K bring the focus here. */
  useEffect(() => {
    if (!hasShortcut) return;

    const handleKeyDown = (event: globalThis.KeyboardEvent) => {
      const isCommand = (event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k';
      const isSlash =
        event.key === '/' && !event.metaKey && !event.ctrlKey && !isEditable(event.target);
      if (!isCommand && !isSlash) return;

      event.preventDefault();
      inputRef.current?.focus();
    };
    document.addEventListener('keydown', handleKeyDown);

    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [hasShortcut]);

  const change = (next: string) => {
    if (controlled === undefined) setOwn(next);
    setActiveIndex(-1);
    window.clearTimeout(timerRef.current);
    if (debounceMs > 0)
      timerRef.current = window.setTimeout(() => onQueryChange?.(next), debounceMs);
    else onQueryChange?.(next);
  };

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    setIsOpen(true);
    change(event.target.value);
  };

  const clear = () => {
    change('');
    inputRef.current?.focus();
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      setIsOpen(true);
      if (entries.length === 0) return;
      const step = event.key === 'ArrowDown' ? 1 : -1;
      setActiveIndex(current =>
        current < 0 && step < 0
          ? entries.length - 1
          : (current + step + entries.length) % entries.length,
      );
      return;
    }

    if (event.key === 'Enter' && isShown && activeIndex >= 0) {
      /* The suggestion's own link navigates (through the app's router link, when it has one). */
      event.preventDefault();
      document.getElementById(optionId(activeIndex))?.click();
      return;
    }

    if (event.key === 'Escape') {
      if (isShown) {
        event.preventDefault();
        setIsOpen(false);
        setActiveIndex(-1);
      } else if (value !== '') {
        event.preventDefault();
        change('');
      }
    }
  };

  /* Leaving the field and its panel (Tab) closes the panel. */
  const handleBlur = (event: FocusEvent<HTMLFormElement>) => {
    if (!rootRef.current?.contains(event.relatedTarget as Node | null)) setIsOpen(false);
  };

  const term = highlight ?? value;
  let index = -1;

  return (
    <form
      ref={rootRef}
      role="search"
      method="get"
      action={action}
      className={cx(
        styles.search,
        styles[`search--${size}`],
        variant === 'filled' && styles['search--filled'],
        className,
      )}
      data-testid={testId}
      onSubmit={event => onSubmit?.(value, event)}
      onBlur={handleBlur}
    >
      <div className={styles.search__field}>
        <Search aria-hidden className={styles.search__icon} />
        <input
          ref={inputRef}
          id={inputId}
          type="search"
          name={name}
          value={value}
          placeholder={placeholder}
          aria-label={label}
          role="combobox"
          aria-autocomplete="list"
          aria-expanded={isShown}
          aria-controls={isShown ? listId : undefined}
          aria-activedescendant={isShown && activeIndex >= 0 ? optionId(activeIndex) : undefined}
          aria-keyshortcuts={hasShortcut ? '/ Control+K Meta+K' : undefined}
          autoComplete="off"
          enterKeyHint="search"
          className={styles.search__input}
          onChange={handleChange}
          onFocus={() => setIsOpen(true)}
          onClick={() => setIsOpen(true)}
          onKeyDown={handleKeyDown}
        />
        {value !== '' ? (
          <IconButton
            icon={<XLg aria-hidden />}
            label={resolveLabel('SearchField.labels.clear', labelProps?.clear, text?.clear)}
            size="sm"
            className={styles.search__clear}
            onClick={clear}
          />
        ) : (
          hasShortcut && <Kbd keys={['/']} aria-hidden className={styles.search__hint} />
        )}
      </div>

      <span role="status" className={styles.srOnly}>
        {isShown &&
          (isLoading
            ? resolveLabel('SearchField.labels.loading', labelProps?.loading, text?.loading)
            : resolveFormatter(
                'SearchField.labels.results',
                labelProps?.results ?? text?.results,
                entries.length,
              ))}
      </span>

      {isShown && (
        <div className={styles.panel}>
          {entries.length > 0 && (
            <div id={listId} role="listbox" aria-label={label} className={styles.panel__list}>
              {groups
                .filter(group => group.items.length > 0)
                .map(group => (
                  <div
                    key={group.id}
                    role="group"
                    aria-labelledby={`${baseId}-group-${group.id}`}
                    className={styles.group}
                  >
                    <span id={`${baseId}-group-${group.id}`} className={styles.group__label}>
                      {group.label}
                    </span>
                    {group.items.map(item => {
                      index += 1;
                      const position = index;
                      const isActive = position === activeIndex;

                      return (
                        <UiLink
                          {...item.linkProps}
                          key={item.id}
                          id={optionId(position)}
                          href={item.href}
                          role="option"
                          aria-selected={isActive}
                          tabIndex={-1}
                          className={cx(styles.option, isActive && styles['option--active'])}
                          /* The focus stays in the field: the list is driven from there. */
                          onMouseDown={(event: { preventDefault: () => void }) =>
                            event.preventDefault()
                          }
                          onMouseMove={() => setActiveIndex(position)}
                          onClick={() => {
                            onSelect?.(item, group);
                            setIsOpen(false);
                          }}
                        >
                          {(item.image ?? item.icon) && (
                            <span
                              aria-hidden
                              className={cx(
                                styles.option__media,
                                item.image !== undefined && styles['option__media--image'],
                              )}
                            >
                              {item.image ?? item.icon}
                            </span>
                          )}
                          <span className={styles.option__text}>
                            <span className={styles.option__label} title={item.label}>
                              {highlighted(item.label, term)}
                            </span>
                            {item.description && (
                              <span className={styles.option__description} title={item.description}>
                                {item.description}
                              </span>
                            )}
                          </span>
                        </UiLink>
                      );
                    })}
                  </div>
                ))}
            </div>
          )}

          {isLoading && (
            <p className={styles.panel__state}>
              <Spinner size="sm" label="" />
              {resolveLabel('SearchField.labels.loading', labelProps?.loading, text?.loading)}
            </p>
          )}
          {isEmpty && emptyMessage !== undefined && (
            <p className={styles.panel__state}>{emptyMessage}</p>
          )}
          {footer !== undefined && <div className={styles.panel__footer}>{footer}</div>}
        </div>
      )}
    </form>
  );
};

export default /*#__PURE__*/ memo(
  /*#__PURE__*/ named(SearchField, 'SearchField'),
) as typeof SearchField;
