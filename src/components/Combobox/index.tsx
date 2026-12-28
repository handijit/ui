'use client';

import {
  type FocusEvent,
  type ForwardedRef,
  forwardRef,
  type KeyboardEvent,
  memo,
  type ReactElement,
  type Ref,
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from 'react';

import { createPortal } from 'react-dom';
import { CaretDownFill, CheckLg, Search, XLg } from 'react-bootstrap-icons';

import { SHEET_MEDIA_QUERY } from '../../constants/breakpoint.constants';
import { cx } from '../../helpers/class-name.helper';
import { named } from '../../helpers/component.helper';
import { isFormShortcut } from '../../helpers/form-keys.helper';
import { assignRef } from '../../helpers/ref.helper';
import { resolveLabel } from '../../helpers/label.helper';
import { matchesSearch } from '../../helpers/text.helper';
import useAnsweredSearch from '../../hooks/useAnsweredSearch';
import useListboxNavigation from '../../hooks/useListboxNavigation';
import usePortalSurface from '../../hooks/usePortalSurface';
import usePositioning from '../../hooks/usePositioning';
import useVirtualList from '../../hooks/useVirtualList';
import { useUi } from '../../theme/context';
import BottomSheet from '../BottomSheet';
import Spinner from '../Spinner';

import {
  OPTION_HEIGHT,
  SEARCH_DEBOUNCE_MS,
  VIRTUAL_THRESHOLD,
} from '../../constants/combobox.constants';
import { ComboboxOption, ComboboxProps } from '../../types/combobox.type';

import styles from './index.module.scss';

/*
 * Tipler `types/`e tasindi ama BURADAN da disa aciliyor: cagiranlar (uygulamalar ve testler)
 * `@handijitcom/ui/components/Combobox` yolundan aliyordu…
 */
export type { ComboboxLabels, ComboboxOption, ComboboxProps } from '../../types/combobox.type';

const matches = (option: ComboboxOption, needle: string): boolean =>
  matchesSearch(option.label, needle) ||
  (option.description ? matchesSearch(option.description, needle) : false);

/**
 * Aranabilir seçim kutusu. `ref` reaches the trigger (2.2): the element to focus for an error.
 *
 * | Key | Closed | Open |
 * | --- | --- | --- |
 * | Enter | opens the list | chooses the highlighted option |
 * | Space | opens the list | a space in the search text; chooses without a search box |
 * | Up, Down | opens the list | moves the highlight |
 * | Home, End | – | the first, the last option |
 * | Escape | – | closes the list |
 * | Ctrl/Cmd+Enter | left to the form (its main action) | as Enter |
 */
const ComboboxBase = <T extends string>(
  {
    options,
    value,
    onChange,
    onBlur,
    labels,
    label,
    isSearchHidden,
    onSearch,
    isLoading,
    onWaitingChange,
    isDisabled,
    isReadOnly,
    isClearable,
    icon,
    size = 'md',
    id,
    required,
    className,
    testId,
    'aria-describedby': describedBy,
    'aria-invalid': isInvalid,
  }: ComboboxProps<T>,
  ref: ForwardedRef<HTMLButtonElement>,
) => {
  const { labels: config } = useUi();

  /* Metinler TEMBEL cozulur: cizilmeyen bir ogenin metnini istemek yanlis alarm uretiyordu */
  const text = {
    get search() {
      return resolveLabel(
        'Combobox.searchPlaceholder',
        labels.searchPlaceholder,
        config?.combobox?.searchPlaceholder,
      );
    },
    get empty() {
      return resolveLabel(
        'Combobox.emptyMessage',
        labels.emptyMessage,
        config?.combobox?.emptyMessage,
      );
    },
    get loading() {
      return resolveLabel(
        'Combobox.loadingMessage',
        labels.loadingMessage,
        config?.combobox?.loadingMessage,
      );
    },
    get clear() {
      return resolveLabel('Combobox.clearLabel', labels.clearLabel, config?.combobox?.clearLabel);
    },
  };

  const generatedId = useId();
  const baseId = id ?? generatedId;
  const listboxId = `${baseId}-listbox`;

  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  /* The caller's `ref` and the inner one hold the same trigger. */
  const setTrigger = useCallback(
    (node: HTMLButtonElement | null) => {
      triggerRef.current = node;
      assignRef(ref, node);
    },
    [ref],
  );

  /*
   * Panel NEREDE acilir: masaustunde tetikleyicinin altinda, dar ekranda ekranin dibinde bir alt
   * sayfada.
   */
  const [openMode, setOpenMode] = useState<'popover' | 'sheet' | null>(null);
  /*
   * The user pressed Enter and went on to the next field before the answer came: the panel is gone,
   * the search still runs and its row is taken without calling the focus back (4.18.10).
   */
  const [hasLeft, setHasLeft] = useState(false);
  const shownMode = hasLeft ? null : openMode;
  const isOpen = shownMode !== null;
  const [query, setQuery] = useState('');

  // Sunucu araması sırasında seçili kayıt listeden düşebilir; etiketi hatırlarız ki tetikleyici yer
  // tutucuya dönmesin.
  const [cachedLabel, setCachedLabel] = useState<string | null>(null);

  const visibleOptions = useMemo(() => {
    // Sunucu araması: gelen liste zaten filtrelidir, tekrar filtrelenmez.
    if (onSearch || query.trim() === '') return options;

    const needle = query.trim();
    return options.filter(option => matches(option, needle));
  }, [options, query, onSearch]);

  const selectedOption = options.find(option => option.value === value) ?? null;

  useEffect(() => {
    if (selectedOption) setCachedLabel(selectedOption.label);
    else if (value === null) setCachedLabel(null);
  }, [selectedOption, value]);

  // Değer null kalıyorsa ("Satır ekle" seçicisi) hatırlanan etiket yoktur: alan hep boş görünür.
  const displayLabel = selectedOption?.label ?? (value === null ? null : cachedLabel);

  const term = query.trim();
  const listKey = useMemo(
    () => (onSearch ? options.map(option => `${option.value}\n${option.label}`).join('\n') : ''),
    [options, onSearch],
  );
  const { isAnswered, isCertain, askNow } = useAnsweredSearch({
    term: query,
    isActive: openMode !== null,
    onSearch,
    isLoading,
    listKey,
    delayMs: SEARCH_DEBOUNCE_MS,
  });
  /*
   * The row Enter takes: the selected one until something is typed, then the first row found. A
   * form keeps its chosen record on top of a list that does not hold it; that row is no answer.
   */
  const firstIndex =
    onSearch && term !== ''
      ? visibleOptions.findIndex(option => option.value !== value || matches(option, term))
      : Math.max(
          options.findIndex(option => option.value === value),
          0,
        );
  /** The text whose answer's first row Enter asked for, before that answer was there. */
  const [wish, setWish] = useState<string | null>(null);
  /* The highlighted row was reached with the arrows: the user means that one, not the first. */
  const hasMoved = useRef(false);

  const close = useCallback(() => {
    setOpenMode(null);
    setHasLeft(false);
    setQuery('');
    setWish(null);
    hasMoved.current = false;
  }, []);

  /** Going on to another field: what Enter asked for is kept, the panel is not. */
  const leave = useCallback(() => {
    if (wish === null) close();
    else setHasLeft(true);
  }, [wish, close]);

  const open = useCallback(() => {
    if (isDisabled || isReadOnly) return;
    /* A sheet only on a narrow TOUCH screen; a desktop window gets the dropdown at any width. */
    setOpenMode(window.matchMedia(SHEET_MEDIA_QUERY).matches ? 'sheet' : 'popover');
    /*
     * Panel acilinca etkin secenek SECILI olan olur (kancanin `initialIndex`i); kullanici listeyi
     * bastan taramak zorunda kalmaz.
     */
    setHasLeft(false);
    setWish(null);
    setQuery('');
  }, [isDisabled, isReadOnly]);

  /*
   * Disari tiklamada kapanir. `mousedown` kullanilir: `click` beklerken kullanici surukleyerek
   * secim yaparsa panel kapanmiyordu.
   * ⚠ PANEL ARTIK KOKUN ICINDE DEGIL — portallandi. `rootRef` tek basina bakilsaydi panelin ICINE
   * yapilan `mousedown` "disari" sayilir ve panel…
   */
  useEffect(() => {
    if (shownMode !== 'popover') return;

    const handlePointerDown = (event: globalThis.MouseEvent) => {
      const target = event.target as Node;
      if (rootRef.current?.contains(target) || panelRef.current?.contains(target)) return;
      leave();
    };

    document.addEventListener('mousedown', handlePointerDown);
    return () => document.removeEventListener('mousedown', handlePointerDown);
  }, [shownMode, leave]);

  const selectOption = (option: ComboboxOption<T>) => {
    if (option.isDisabled) return;
    setCachedLabel(option.label);
    onChange(option.value);
    close();
  };

  /* Kapaninca odak TETIKLEYICIYE doner; the page moved it elsewhere: it stays there. */
  const wasOpenRef = useRef(false);
  useEffect(() => {
    const focused = document.activeElement;
    const isFree = focused === document.body || rootRef.current?.contains(focused);
    if (wasOpenRef.current && !isOpen && isFree) triggerRef.current?.focus();
    wasOpenRef.current = isOpen;
  }, [isOpen]);

  /* KLAVYE MODELI `useListboxNavigation`da — `Select`le AYNI kanca. */
  /* PANEL SABIT KONUMLU, MUTLAK DEGIL — gerekce SCSS'te (`.combobox__panel`). */
  const positioning = usePositioning(triggerRef, panelRef, {
    side: 'bottom',
    align: 'start',
    isOpen: shownMode === 'popover',
  });

  /*
   * Panel BODY'e (ya da icinde bulundugu acik `<dialog>`a) portallanir; gerekce
   * `hooks/usePortalSurface.ts`.
   */
  const portal = usePortalSurface(shownMode === 'popover', triggerRef, panelRef);

  /* The panel does not narrow while the text typed leaves shorter names. */
  const [widest, setWidest] = useState(0);
  useEffect(() => {
    const width = shownMode === 'popover' ? (panelRef.current?.offsetWidth ?? 0) : 0;
    setWidest(before => (width === 0 ? 0 : Math.max(before, width)));
  }, [shownMode, positioning.anchorWidth, visibleOptions]);

  /*
   * The search box takes the focus ONLY in the desktop panel — and only once the panel is SHOWN.
   * ⚠ STF-24 (3.4.1): the focus used to be given as soon as `openMode` changed. At that moment the
   * panel is `visibility: hidden` (not measured yet) and, inside a `<dialog>`, its top layer
   * (`popover="manual"`) is not open yet, i.e. `display: none`; a browser does not focus a hidden
   * box. The focus stayed on the trigger, typing was ignored and Enter took the first option. Like
   * `Popover` and `Menu`, this waits for `isPositioned`, and it is declared AFTER the effect of
   * `usePortalSurface` that opens the top layer.
   */
  const isPanelShown = shownMode === 'popover' && positioning.isPositioned;
  useEffect(() => {
    if (isPanelShown) inputRef.current?.focus({ preventScroll: true });
  }, [isPanelShown]);

  const { activeIndex, setActiveIndex, listRef, handleKeyDown } =
    useListboxNavigation<HTMLUListElement>({
      count: visibleOptions.length,
      isOpen,
      initialIndex: Math.max(firstIndex, 0),
      onSelect: index => {
        const option = visibleOptions[index];
        if (option) selectOption(option);
      },
      /* Odagi geri vermek kapanisi izleyen etkinin isi (bkz. `wasOpenRef`). */
      onClose: close,
    });

  /* A new answer is read from its first row. */
  useEffect(() => {
    if (!onSearch || !isOpen) return;
    hasMoved.current = false;
    setActiveIndex(Math.max(firstIndex, 0));
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only when the list changes
  }, [listKey]);

  /* The answer came: the wish is granted if it has a row, and dropped if it does not. */
  useEffect(() => {
    if (wish === null || !isAnswered) return;
    const option = visibleOptions[firstIndex];
    if (option && !option.isDisabled && (isCertain || matches(option, wish))) {
      selectOption(option);
    } else if (isCertain) {
      if (hasLeft) close();
      else setWish(null);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- `selectOption` is new on every render
  }, [wish, isAnswered, isCertain, visibleOptions, firstIndex]);

  const isWaiting = wish !== null;
  const waitingRef = useRef(isWaiting);
  useEffect(() => {
    if (waitingRef.current === isWaiting) return;
    waitingRef.current = isWaiting;
    onWaitingChange?.(isWaiting);
  }, [isWaiting, onWaitingChange]);

  /* SANALLASTIRMA — ve UC kosulu birden. */
  const hasDescriptions = visibleOptions.some(option => Boolean(option.description));
  const isVirtual =
    shownMode === 'popover' && !hasDescriptions && visibleOptions.length > VIRTUAL_THRESHOLD;

  const { scrollRef, range, scrollToIndex } = useVirtualList(visibleOptions.length, {
    rowHeight: OPTION_HEIGHT,
    isEnabled: isVirtual,
  });

  /* Etkin secenek CIZILMEMIS olabilir: `scrollIntoView` o satirda calismaz. */
  useEffect(() => {
    if (isVirtual) scrollToIndex(activeIndex);
  }, [activeIndex, isVirtual, scrollToIndex]);

  /*
   * Iki kanca da AYNI ` `e baglanir: biri etkin secenegi gorunur tutuyor, digeri kaydirmayi
   * olcuyor.
   */
  const attachList = (node: HTMLUListElement | null) => {
    listRef.current = node;
    scrollRef.current = node;
  };

  const handleInputKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    if (['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) hasMoved.current = true;
    if (event.key === 'Tab' && wish !== null) {
      /* The default move goes on. */
      leave();
      return;
    }
    if (event.key !== 'Enter' || !onSearch || term === '') {
      handleKeyDown(event);
      return;
    }
    /*
     * A barcode reader is a fast hand too: its Enter comes before the answer to the code, while
     * the rows of the text before it are still drawn (4.18.7). A row reached with the arrows was
     * seen, as a pressed one is: it is taken at once.
     */
    const active = visibleOptions[activeIndex];
    if (
      active &&
      (hasMoved.current || (isAnswered && (isCertain ? firstIndex >= 0 : matches(active, term))))
    ) {
      handleKeyDown(event);
      return;
    }
    event.preventDefault();
    if (isAnswered && isCertain) return;
    setWish(term);
    askNow();
  };

  /*
   * Olculen ariza: `handleKeyDown` YALNIZCA arama girdisine bagliydi
   * (`onKeyDown={handleInputKeyDown}`) ve `isSearchHidden` iken o girdi hic cizilmiyor.
   * ⚠ ARAMA KUTUSU GIZLIYKEN KLAVYE SOZLESMESI TETIKLEYICIYE GECER.
   */
  const handleTriggerKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    if (!isOpen) {
      if (isFormShortcut(event)) return;
      if (['ArrowDown', 'ArrowUp', 'Enter', ' '].includes(event.key)) {
        event.preventDefault();
        open();
      }
      return;
    }

    /*
     * With a search box the contract lives there: if the focus is on the trigger while the panel is
     * open, the key is sent on to the box — a typed letter lands in it, arrows and Enter work on the
     * filtered list (3.4.1). The sheet never moves the focus by itself.
     */
    if (!isSearchHidden && shownMode === 'popover')
      inputRef.current?.focus({ preventScroll: true });
    handleInputKeyDown(event);
  };

  /*
   * 2.2 `onBlur`: React's focus events bubble through the portal, so the root hears the trigger,
   * the clear button AND the panel. Focus moving between them, or into the open sheet, is not a
   * blur.
   */
  const openModeRef = useRef(shownMode);
  openModeRef.current = shownMode;
  const handleBlur = (event: FocusEvent<HTMLElement>) => {
    if (!onBlur || openModeRef.current === 'sheet') return;
    const next = event.relatedTarget;
    if (
      next instanceof Node &&
      (rootRef.current?.contains(next) || panelRef.current?.contains(next))
    )
      return;
    onBlur(event);
  };

  const clearSelection = () => {
    if (hasLeft) close();
    onChange(null);
    setCachedLabel(null);
  };

  /* Arama ve liste IKI YERDE ayni: masaustu panelinde ve alt sayfada. */
  const search = isSearchHidden ? null : (
    <div className={styles.combobox__search}>
      <Search aria-hidden className={styles.combobox__searchIcon} />
      {/*
       * 6.0: arama kutusu bir METİN KUTUSU; `role="combobox"` TETİKLEYİCİDEDİR. İki combobox
       * (tetikleyici + kutu) ekran okuyucuda iki ayrı denetim sayılıyordu. `aria-autocomplete`,
       * `aria-controls` ve `aria-activedescendant` textbox rolünde geçerli (ARIA 1.2).
       */}
      <input
        ref={inputRef}
        type="text"
        className={styles.combobox__searchInput}
        value={query}
        placeholder={text.search}
        autoComplete="off"
        aria-autocomplete="list"
        aria-controls={listboxId}
        aria-activedescendant={
          visibleOptions[activeIndex] ? `${baseId}-option-${activeIndex}` : undefined
        }
        aria-label={text.search}
        onChange={event => {
          setQuery(event.target.value);
          setWish(null);
          hasMoved.current = false;
          setActiveIndex(0);
        }}
        onKeyDown={handleInputKeyDown}
      />
      {isLoading && <Spinner size="sm" label="" />}
    </div>
  );

  const renderList = (isSheet: boolean) => {
    /* Cizilen dilim. */
    const slice = visibleOptions.slice(range.start, range.end);

    return (
      <ul
        ref={attachList}
        id={listboxId}
        role="listbox"
        aria-busy={!isAnswered || undefined}
        className={cx(
          styles.combobox__list,
          isSheet && styles['combobox__list--sheet'],
          isVirtual && styles['combobox__list--virtual'],
        )}
      >
        {/*
        Kaydirma cubugu GERCEK boyda olmali: cizilmeyen satirlarin yeri
        korunmazsa 1121 ogelik bir liste 16 satirlik bir cubuk gosterir ve
        kullanici listenin bittigini sanardi. Yukseklik ust ve alt bosluklara
        boluniyor — tek bir mutlak konumlu kutu kullanmak `<ul>`in cocuk
        sozlesmesini bozardi (`role="listbox"` yalnizca `option` bekler).
      */}
        {isVirtual && range.offset > 0 && <li aria-hidden style={{ height: range.offset }} />}

        {slice.map((option, sliceIndex) => {
          const index = range.start + sliceIndex;
          const isActive = index === activeIndex;
          const isChosen = option.value === value;

          return (
            /* ⚠ `role="option"` ` `NIN KENDISINDE. */
            <li
              key={option.value}
              id={`${baseId}-option-${index}`}
              role="option"
              data-index={index}
              /* EKRAN OKUYUCU GERCEK SAYIYI DUYMALI. */
              aria-setsize={isVirtual ? visibleOptions.length : undefined}
              aria-posinset={isVirtual ? index + 1 : undefined}
              aria-selected={isChosen}
              aria-disabled={option.isDisabled}
              className={cx(
                styles.combobox__option,
                isActive && styles['combobox__option--active'],
                isChosen && styles['combobox__option--selected'],
                option.isDisabled && styles['combobox__option--disabled'],
              )}
              // Fare imleci seçeneğin üstündeyken etkin seçenek de oraya taşınır; iki ayrı vurgu
              // kullanıcıyı şaşırtıyordu.
              onMouseEnter={() => setActiveIndex(index)}
              /*
               * 2.2: pressing an option keeps the focus where it is (the search box, or the
               * trigger when it is hidden). The option is not focusable, so the press used to drop
               * the focus on `<body>` — a blur before the choice even arrived.
               */
              onMouseDown={event => event.preventDefault()}
              onClick={() => selectOption(option)}
            >
              <span className={styles.combobox__optionText}>
                <span className={styles.combobox__optionLabel} title={option.label}>
                  {option.label}
                </span>
                {option.description && (
                  <span className={styles.combobox__optionDescription}>{option.description}</span>
                )}
              </span>

              {isChosen && <CheckLg aria-hidden className={styles.combobox__check} />}
            </li>
          );
        })}

        {isVirtual && range.end < visibleOptions.length && (
          <li aria-hidden style={{ height: range.below }} />
        )}

        {visibleOptions.length === 0 && (
          <li className={styles.combobox__empty}>{isLoading ? text.loading : text.empty}</li>
        )}
      </ul>
    );
  };

  return (
    <div
      ref={rootRef}
      className={cx(styles.combobox, className)}
      data-testid={testId}
      onBlur={handleBlur}
    >
      <button
        ref={setTrigger}
        id={baseId}
        type="button"
        className={cx(
          styles.combobox__trigger,
          size === 'sm' && styles['combobox__trigger--sm'],
          !displayLabel && styles['combobox__trigger--empty'],
          isOpen && styles['combobox__trigger--open'],
          isInvalid && styles['combobox__trigger--invalid'],
          isReadOnly && styles['combobox__trigger--readOnly'],
          isClearable &&
            displayLabel &&
            !isDisabled &&
            !isReadOnly &&
            styles['combobox__trigger--clearable'],
        )}
        disabled={isDisabled}
        /*
         * 6.0: tetikleyici `role="combobox"` (`Select` ile aynı): kapalıyken de "açılır seçim"
         * olarak duyurulur, `aria-expanded` durumu, `aria-controls` listeyi gösterir (kapalıyken
         * hedef DOM'da yok — `aria-expanded="false"` ile geçerli) ve `aria-invalid` bu rolde
         * TANIMLI olduğu için hata artık doğrudan yazılır. Düğme rolünde `aria-invalid` tanımsızdı
         * ve eksen taraması form hatasında ilk hatalı alana odaklanamıyordu (handijit.com D-12).
         */
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        aria-controls={listboxId}
        /*
         * Yerine `aria-labelledby`: kontrolun ADI (tetikleyicinin disindaki gizli span). Tetikleyicinin
         * metni combobox'in DEGERI olarak okunur (3.23; adi ad + deger yapmak U01 hatasiydi).
         * ⚠ `aria-label` KULLANILMAZ — SECILI DEGERI MASKELIYORDU. `aria-label` elemanin ICERIGININ
         * yerine gecer
         */
        aria-labelledby={`${baseId}-name`}
        aria-describedby={describedBy}
        aria-invalid={isInvalid || undefined}
        /* Tetikleyici bir `<button>`; yerel `required` yok, karsiligi bu. */
        aria-required={required || undefined}
        aria-readonly={isReadOnly || undefined}
        onClick={() => (isOpen ? close() : open())}
        onKeyDown={handleTriggerKeyDown}
      >
        {icon && (
          <span className={styles.combobox__leadingIcon} aria-hidden>
            {icon}
          </span>
        )}

        <span className={styles.combobox__value} title={displayLabel ?? labels.placeholder}>
          {displayLabel ?? labels.placeholder}
        </span>

        {/* Dolu caret — gerekcesi `Select` ile ayni. */}
        {/* A read-only combobox does not open: no caret promising a list. */}
        {!isReadOnly && (
          <CaretDownFill
            aria-hidden
            className={cx(styles.combobox__chevron, isOpen && styles['combobox__chevron--open'])}
          />
        )}
      </button>

      {/*
        TEMİZLEME DÜĞMESİ TETİKLEYİCİNİN İÇİNDE DEĞİL, KARDEŞİ.

        Önce `<button type="button">`ın içinde `role="button" tabIndex={0}` taşıyan bir
        `<span>` olarak duruyordu; dosyadaki yorum "DOM'da kardeş" diyordu ama
        kod öyle değildi. Eksen taraması bunu `nested-interactive` olarak
        bildirdi ve sonucu somut: iç içe etkileşimli öğede ekran okuyucular
        yalnızca dıştaki düğmeyi duyurur, içteki çarpıya klavyeyle ulaşılsa bile
        adı okunmaz — yani "seçimi temizle" eylemi destek teknolojisi
        kullanıcısı için YOK. Kardeş olarak çizilip tetikleyicinin üzerine
        konumlandırılıyor; görsel yer aynı, ağaçtaki yeri doğru.
      */}
      {isClearable && displayLabel && !isDisabled && !isReadOnly && (
        <button
          type="button"
          className={styles.combobox__clear}
          aria-label={text.clear}
          onClick={clearSelection}
        >
          <XLg aria-hidden />
        </button>
      )}

      {/* Masaüstü: tetikleyiciye yapışan panel — DOM'da kökün değil portalın içinde. */}
      {shownMode === 'popover' &&
        portal.container &&
        createPortal(
          <div
            ref={panelRef}
            className={styles.combobox__panel}
            {...portal.attributes}
            style={{
              ...positioning.style,
              ...portal.style,
              /*
               * Panel tetikleyiciyle EN AZ ayni genislikte: sabit konum + portal onu kapsayicidan
               * kopardigi icin genislik artik miras alinmiyor.
               */
              minWidth: Math.max(positioning.anchorWidth, widest) || undefined,
              /* Ilk karede olcu yok; yanlis yerde bir kare parlamasin. */
              visibility: positioning.isPositioned ? undefined : 'hidden',
            }}
          >
            {search}
            {renderList(false)}
          </div>,
          portal.container,
        )}

      {/*
        Dar ekran: alt sayfa. Yapışkan panel telefonda klavye açılınca sıkışıyor
        ve uzun listenin alt ucu ekranın dışında kalıyordu; arama kutusu da
        tetikleyiciyle klavyenin arasına hapsoluyordu. Arama `toolbar`
        yuvasında: başlığın altında sabit kalır, liste altında kayar.
      */}
      {shownMode === 'sheet' && (
        <BottomSheet
          title={label ?? labels.placeholder}
          closeLabel={labels.closeLabel ?? config?.close}
          onClose={close}
          toolbar={search ?? undefined}
        >
          {renderList(true)}
        </BottomSheet>
      )}
      {/* The control's name, outside the trigger: the reason is `Select`'s (U01, 3.23). */}
      <span id={`${baseId}-name`} hidden>
        {label ?? labels.placeholder}
      </span>
    </div>
  );
};

/* A generic component keeps its type parameter through `forwardRef` only with this cast. */
const Combobox = /*#__PURE__*/ forwardRef(ComboboxBase) as <T extends string>(
  props: ComboboxProps<T> & { ref?: Ref<HTMLButtonElement> },
) => ReactElement;

export default /*#__PURE__*/ memo(/*#__PURE__*/ named(Combobox, 'Combobox')) as typeof Combobox;
