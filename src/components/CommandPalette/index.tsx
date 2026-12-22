'use client';

import {
  type KeyboardEvent,
  memo,
  type ReactNode,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from 'react';

import { Search } from 'react-bootstrap-icons';

import { cx } from '../../helpers/class-name.helper';
import { scrollIntoViewIfPossible } from '../../helpers/scroll.helper';
import { named } from '../../helpers/component.helper';
import { captureFocus, hasOpenSurface, isTopModal, pushModal } from '../../helpers/focus.helper';
import { matchesSearch } from '../../helpers/text.helper';
import useScrollLock from '../../hooks/useScrollLock';
import Kbd from '../Kbd';

import styles from './index.module.scss';

export type CommandItem = {
  id: string;
  label: string;
  /** Ayırt edici ikincil satır — bir komutun nereye götürdüğü. */
  description?: string;
  /** Gruplama başlığı ("Gezinme", "Eylemler"). */
  group?: string;
  icon?: ReactNode;
  /** Kısayol ipucu ("⌘K"). */
  shortcut?: string;
  onSelect: () => void;
};

type Props = {
  isOpen: boolean;
  onClose: () => void;
  items: CommandItem[];
  /** Pencerenin erişilebilir adı ("Komut paleti"). */
  label: string;
  /** Arama kutusunun yer tutucusu ve erişilebilir adı. */
  searchPlaceholder: string;
  /** Sonuç yokken yazılan metin. */
  emptyMessage: string;
  /**
   * Paleti açıp kapatan kısayol: `'mod+k'` (`mod` macOS'ta ⌘, diğerlerinde Ctrl), `'shift+/'`.
   * Başka bir kipsel yüzey açıkken yok sayılır. `onOpen` ile birlikte verilir.
   */
  hotkey?: string;
  /** Kısayol basıldığında, palet kapalıyken. */
  onOpen?: () => void;
  className?: string;
  testId?: string;
};

/** Komut paleti — klavyeyle her şeye ulaşma. */
const CommandPalette = ({
  isOpen,
  onClose,
  items,
  label,
  searchPlaceholder,
  emptyMessage,
  hotkey,
  onOpen,
  className,
  testId,
}: Props) => {
  const baseId = useId();
  const listboxId = `${baseId}-listbox`;
  const dialogRef = useRef<HTMLDialogElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const tokenRef = useRef<symbol | null>(null);
  /*
   * Secilen komut palet KAPANDIKTAN ve odak geri verildikten SONRA calisir. Once calistiginda komutun
   * actigi pencere, paletin odak iadesiyle odagini kaybediyordu (tuketici bunu
   * `requestAnimationFrame(() => setTimeout(…))` ile atlatiyordu).
   */
  const pendingRef = useRef<(() => void) | null>(null);

  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);

  const visible = useMemo(() => {
    if (query.trim() === '') return items;

    const needle = query.trim();
    return items.filter(
      item =>
        matchesSearch(item.label, needle) ||
        (item.description ? matchesSearch(item.description, needle) : false),
    );
  }, [items, query]);

  useScrollLock(isOpen);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (!isOpen) {
      if (dialog.open) dialog.close();
      return;
    }

    const restoreFocus = captureFocus();
    if (!dialog.open) dialog.showModal();

    /*
     * Arama kutusu ACILIR ACILMAZ odaklanir: paletin tek amaci yazmak. `preventScroll` — odaklanan
     * kutu ust katmanda ve iOS sayfayi kaydirmaya calisiyordu.
     */
    inputRef.current?.focus({ preventScroll: true });
    setQuery('');
    setActiveIndex(0);

    const { token, pop } = pushModal({ dialog });
    tokenRef.current = token;

    return () => {
      /* Siralama ZORUNLU: kipsel pencere acikken disaridaki oge odak alamaz. */
      if (dialog.open) dialog.close();
      pop();
      tokenRef.current = null;
      restoreFocus();

      const pending = pendingRef.current;
      pendingRef.current = null;
      pending?.();
    };
  }, [isOpen]);

  /* Kisayol: palet kapaliyken acar, acikken kapatir; baska bir yuzey acikken dokunmaz. */
  useEffect(() => {
    if (!hotkey) return;

    const parts = hotkey.toLowerCase().split('+');
    const key = parts.at(-1);
    const wants = (modifier: string) => parts.includes(modifier);
    const isMac = /Mac|iPhone|iPad/.test(navigator.platform);

    const handleKeyDown = (event: globalThis.KeyboardEvent) => {
      const isMod = isMac ? event.metaKey : event.ctrlKey;
      if (event.key.toLowerCase() !== key) return;
      if (
        wants('mod') !== isMod ||
        wants('shift') !== event.shiftKey ||
        wants('alt') !== event.altKey
      )
        return;

      if (isOpen) {
        event.preventDefault();
        onClose();
        return;
      }

      if (hasOpenSurface()) return;
      event.preventDefault();
      onOpen?.();
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [hotkey, isOpen, onClose, onOpen]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const handleCancel = (event: Event) => {
      event.preventDefault();
      if (tokenRef.current && !isTopModal(tokenRef.current)) return;
      onClose();
    };

    dialog.addEventListener('cancel', handleCancel);
    return () => dialog.removeEventListener('cancel', handleCancel);
  }, [onClose]);

  /* Etkin komut gorunur alanin disina cikmamali. */
  useEffect(() => {
    scrollIntoViewIfPossible(dialogRef.current?.querySelector(`[data-index="${activeIndex}"]`), {
      block: 'nearest',
    });
  }, [activeIndex]);

  const run = (item: CommandItem) => {
    pendingRef.current = item.onSelect;
    onClose();
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    const lastIndex = visible.length - 1;

    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault();
        setActiveIndex(current => (current >= lastIndex ? 0 : current + 1));
        break;

      case 'ArrowUp':
        event.preventDefault();
        setActiveIndex(current => (current <= 0 ? lastIndex : current - 1));
        break;

      case 'Home':
        event.preventDefault();
        setActiveIndex(0);
        break;

      case 'End':
        event.preventDefault();
        setActiveIndex(lastIndex);
        break;

      case 'Enter': {
        event.preventDefault();
        const activeCommand = visible[activeIndex];
        if (activeCommand) run(activeCommand);
        break;
      }

      default:
        break;
    }
  };

  return (
    <dialog
      ref={dialogRef}
      className={cx(styles.palette, className)}
      aria-label={label}
      data-testid={testId}
      onClick={event => event.target === dialogRef.current && onClose()}
    >
      <div className={styles.palette__search}>
        <Search aria-hidden className={styles.palette__searchIcon} />

        <input
          ref={inputRef}
          type="text"
          role="combobox"
          className={styles.palette__input}
          value={query}
          placeholder={searchPlaceholder}
          aria-label={searchPlaceholder}
          autoComplete="off"
          aria-autocomplete="list"
          aria-expanded
          aria-controls={listboxId}
          aria-activedescendant={
            visible[activeIndex] ? `${baseId}-option-${activeIndex}` : undefined
          }
          onChange={event => {
            setQuery(event.target.value);
            /* Yazmak etkin komutu BASA ceker: eski satir suzulmus listede kalmiyordu. */
            setActiveIndex(0);
          }}
          onKeyDown={handleKeyDown}
        />
      </div>

      <ul id={listboxId} role="listbox" aria-label={label} className={styles.palette__list}>
        {visible.map((item, index) => {
          /*
           * Grup basligi yalnizca DEGISTIGINDE cizilir: her satirin ustune baslik koymak listeyi
           * iki katina cikariyordu.
           */
          const isNewGroup = item.group !== undefined && item.group !== visible[index - 1]?.group;

          return (
            /* ⚠ `role="presentation"` ZORUNLU. */
            <li key={item.id} role="presentation">
              {isNewGroup && (
                /*
                 * `aria-hidden`: baslik bir SECENEK degil; listbox'in cocugu olarak okunsaydi ekran
                 * okuyucu sayimi bozuluyordu.
                 */
                <span className={styles.palette__group} aria-hidden>
                  {item.group}
                </span>
              )}

              <div
                id={`${baseId}-option-${index}`}
                role="option"
                data-index={index}
                aria-selected={index === activeIndex}
                className={cx(
                  styles.palette__item,
                  index === activeIndex && styles['palette__item--active'],
                )}
                onMouseEnter={() => setActiveIndex(index)}
                onClick={() => run(item)}
              >
                {item.icon && (
                  <span className={styles.palette__icon} aria-hidden>
                    {item.icon}
                  </span>
                )}

                <span className={styles.palette__text}>
                  <span className={styles.palette__label} title={item.label}>
                    {item.label}
                  </span>
                  {item.description && (
                    <span className={styles.palette__description} title={item.description}>
                      {item.description}
                    </span>
                  )}
                </span>

                {item.shortcut && (
                  <Kbd keys={[item.shortcut]} className={styles.palette__shortcut} aria-hidden />
                )}
              </div>
            </li>
          );
        })}

        {/* Bos durum bir SECENEK degil; o da sahipsiz kalmamali. */}
        {visible.length === 0 && (
          <li role="presentation" className={styles.palette__empty}>
            {emptyMessage}
          </li>
        )}
      </ul>
    </dialog>
  );
};

export default /*#__PURE__*/ memo(
  /*#__PURE__*/ named(CommandPalette, 'CommandPalette'),
) as typeof CommandPalette;
