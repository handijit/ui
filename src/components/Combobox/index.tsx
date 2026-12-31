'use client';

import {
  type ChangeEvent,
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
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react';

import { createPortal } from 'react-dom';
import { CaretDownFill, Search, XLg } from 'react-bootstrap-icons';

import { SHEET_MEDIA_QUERY } from '../../constants/breakpoint.constants';
import { cx } from '../../helpers/class-name.helper';
import { named } from '../../helpers/component.helper';
import { isFormShortcut } from '../../helpers/form-keys.helper';
import { assignRef } from '../../helpers/ref.helper';
import { resolveLabel } from '../../helpers/label.helper';
import { isSameText, matchesSearch } from '../../helpers/text.helper';
import useAnnounce from '../../hooks/useAnnounce';
import useAnsweredSearch from '../../hooks/useAnsweredSearch';
import useListboxNavigation from '../../hooks/useListboxNavigation';
import useMediaMatch from '../../hooks/useMediaMatch';
import usePortalSurface from '../../hooks/usePortalSurface';
import usePositioning from '../../hooks/usePositioning';
import useVirtualList from '../../hooks/useVirtualList';
import { useUi } from '../../theme/context';
import BottomSheet from '../BottomSheet';
import Spinner from '../Spinner';

import {
  OPTION_HEIGHT,
  SEARCH_DEBOUNCE_MS,
  TYPED_ROW,
  UNMATCHED,
  VIRTUAL_THRESHOLD,
} from '../../constants/combobox.constants';
import { ComboboxOption, ComboboxProps } from '../../types/combobox.type';

import styles from './index.module.scss';
import Option from './option';

/*
 * Tipler `types/`e tasindi ama BURADAN da disa aciliyor: cagiranlar (uygulamalar ve testler)
 * `@handijitcom/ui/components/Combobox` yolundan aliyordu…
 */
export type { ComboboxLabels, ComboboxOption, ComboboxProps } from '../../types/combobox.type';

/** The words 4.32 brought, for an application whose labels do not hold them yet. */
const WORDS = {
  matchCount: (count: number) => `${count} sonuç`,
  unmatched: UNMATCHED,
  create: (text: string) => `Yeni ekle: ${text}`,
};

/** The row that opens a new record. */
const CREATE = `${TYPED_ROW}new`;
const isListed = ({ value }: ComboboxOption): boolean => !value.startsWith(TYPED_ROW);

const matches = ({ label, description }: ComboboxOption, needle: string): boolean =>
  matchesSearch(description ? `${label} | ${description}` : label, needle);

/**
 * The one row a text left in the box means: written alike, or the only one there is. A row that takes
 * the text as it is (`searchCell freeLabel`) is meant only where the list has none.
 */
const meantBy = <T extends string>(
  options: ComboboxOption<T>[],
  term: string,
): ComboboxOption<T> | undefined => {
  const rows = options.filter(option => !option.isDisabled && option.value !== CREATE);
  const listed = rows.filter(isListed);
  const found = listed.length > 0 ? listed : rows;
  const same = found.filter(option => isSameText(option.label, term));
  const meant = same.length > 0 ? same : found;
  return meant.length === 1 ? meant[0] : undefined;
};

/** Writes a text as the user would: whoever listens to the box hears it. */
const write = (box: HTMLInputElement, text: string): void => {
  const { set } = Object.getOwnPropertyDescriptor(
    HTMLInputElement.prototype,
    'value',
  ) as PropertyDescriptor;
  set?.call(box, text);
  box.dispatchEvent(new Event('input', { bubbles: true }));
};

/** The window lost the focus, not the box: the element stays the page's active one. */
const isWindowBlur = (event: FocusEvent<HTMLElement>): boolean =>
  event.target === document.activeElement;

/**
 * Aranabilir seçim kutusu: the box itself is typed in and its list is filtered under it (4.32).
 * `ref` reaches the box: the element to focus for an error.
 *
 * | Key | Closed | Open |
 * | --- | --- | --- |
 * | A letter | opens the list, in place of the value | filters the list |
 * | Enter | opens the list | chooses the highlighted option |
 * | Space | opens the list | a space in the text |
 * | Up, Down | opens the list | moves the highlight |
 * | Escape | gives a text that is no option back for the value before it | the same, and closes |
 * | Tab | goes on | takes the row the arrows reached, or the one row the text means; goes on |
 * | Ctrl/Cmd+Enter | left to the form (its main action) | as Enter |
 *
 * On a narrow touch screen the box opens a bottom sheet with a search box of its own.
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
    onUnmatchedChange,
    text: freeText,
    onTextChange,
    onCreate,
    isDisabled,
    isReadOnly,
    isClearable,
    icon,
    size = 'md',
    align = 'start',
    type,
    autoFocus,
    id,
    required,
    className,
    testId,
    'aria-describedby': describedBy,
    'aria-invalid': isInvalid,
  }: ComboboxProps<T>,
  ref: ForwardedRef<HTMLElement>,
) => {
  const { labels: config } = useUi();
  const announce = useAnnounce();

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
  const words = { ...WORDS, ...config?.combobox, ...labels };

  const generatedId = useId();
  const baseId = id ?? generatedId;
  const listboxId = `${baseId}-listbox`;
  const hintId = `${baseId}-unmatched`;

  const rootRef = useRef<HTMLDivElement>(null);
  const boxRef = useRef<HTMLInputElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  /* The caller's `ref` and the inner one hold the same box. */
  const setBox = useCallback(
    (node: HTMLInputElement | null) => {
      boxRef.current = node;
      assignRef(ref, node);
    },
    [ref],
  );

  /** The text is the caller's value: nothing has to be one of the list. */
  const isFree = freeText !== undefined;
  /* A sheet only on a narrow TOUCH screen; a desktop window gets the dropdown at any width. */
  const isTouchScreen = useMediaMatch(SHEET_MEDIA_QUERY) && !isFree;
  const [openMode, setOpenMode] = useState<'popover' | 'sheet' | null>(null);
  /*
   * The user went on to the next field before the answer came: the panel is gone, the search still
   * runs and its row is taken without calling the focus back (4.18.10).
   */
  const [hasLeft, setHasLeft] = useState(false);
  const shownMode = hasLeft ? null : openMode;
  const isOpen = shownMode !== null;
  /** What was typed since the value was shown; `null` while the box shows the value. */
  const [typed, setTyped] = useState<string | null>(null);
  /** The box was left with a text that is none of the list. */
  const [isUnmatched, setIsUnmatched] = useState(false);
  /** The value such a text took the place of: Escape gives it back. */
  const lost = useRef<{ value: T; label: string | null } | null>(null);
  /** The free text from before the typing, for Escape. */
  const before = useRef<string | null>(null);
  const term = (typed ?? '').trim();

  // Sunucu araması sırasında seçili kayıt listeden düşebilir; etiketi hatırlarız ki kutu
  // boşalmasın.
  const [cachedLabel, setCachedLabel] = useState<string | null>(null);
  const selectedOption = options.find(option => option.value === value) ?? null;

  useEffect(() => {
    if (selectedOption) setCachedLabel(selectedOption.label);
    else if (value === null) setCachedLabel(null);
  }, [selectedOption, value]);

  // Değer null kalıyorsa ("Satır ekle" seçicisi) hatırlanan etiket yoktur: alan hep boş görünür.
  const displayLabel = selectedOption?.label ?? (value === null ? null : cachedLabel);

  const listKey = useMemo(
    () => (onSearch ? options.map(option => `${option.value}\n${option.label}`).join('\n') : ''),
    [options, onSearch],
  );
  const { isAnswered, isCertain, askNow } = useAnsweredSearch({
    /* A free text's list opens on what stands in the box. */
    term: isFree ? freeText : (typed ?? ''),
    isActive: openMode !== null,
    onSearch,
    isLoading,
    listKey,
    /* A free text's list is asked for as it opens; typing waits for a pause. */
    delayMs: isFree && typed === null ? 0 : SEARCH_DEBOUNCE_MS,
  });

  const visibleOptions = useMemo(() => {
    // Sunucu araması: gelen liste zaten filtrelidir, tekrar filtrelenmez.
    const found =
      onSearch || term === '' ? options : options.filter(option => matches(option, term));
    const isNew = onCreate && term !== '' && isAnswered && isCertain;
    if (!isNew || found.some(option => isSameText(option.label, term))) return found;
    return [...found, { value: CREATE as T, label: words.create(term) }];
    // eslint-disable-next-line react-hooks/exhaustive-deps -- `words` is new on every render
  }, [options, term, onSearch, onCreate, isAnswered, isCertain]);

  /*
   * A form keeps its chosen record on top of a list that does not hold it; that row is no answer to
   * what was typed.
   */
  const isAnswer = (option: ComboboxOption<T>): boolean =>
    !onSearch || option.value !== value || matches(option, term);
  /*
   * The row Enter takes: the selected one until something is typed, then the first row found. A
   * free text needs none: only the arrows reach a row.
   */
  const firstIndex = isFree
    ? -1
    : term === ''
      ? Math.max(
          options.findIndex(option => option.value === value),
          0,
        )
      : visibleOptions.findIndex(isAnswer);
  /** The text whose answer decides: Enter takes its first row, a box left the one row it means. */
  const [wish, setWish] = useState<{ term: string; isLeaving: boolean } | null>(null);
  /* The highlighted row was reached with the arrows: the user means that one, not the first. */
  const hasMoved = useRef(false);

  const isWaitingRef = useRef(false);
  const tellWaiting = (isWaiting: boolean) => {
    if (isWaitingRef.current === isWaiting) return;
    isWaitingRef.current = isWaiting;
    onWaitingChange?.(isWaiting);
  };
  useEffect(() => tellWaiting(wish !== null));

  const close = useCallback(() => {
    setOpenMode(null);
    setHasLeft(false);
    setWish(null);
    hasMoved.current = false;
  }, []);

  const markUnmatched = (next: string | null) => {
    if ((next !== null) === isUnmatched) return;
    setIsUnmatched(next !== null);
    onUnmatchedChange?.(next);
  };

  /** The box shows its value again. */
  const settle = () => {
    close();
    setTyped(null);
    markUnmatched(null);
    lost.current = null;
    before.current = null;
  };

  const open = () => {
    if (isDisabled || isReadOnly) return;
    /*
     * Panel acilinca etkin secenek SECILI olan olur (kancanin `initialIndex`i); kullanici listeyi
     * bastan taramak zorunda kalmaz.
     */
    setOpenMode(isTouchScreen ? 'sheet' : 'popover');
    setHasLeft(false);
    setWish(null);
  };

  const selectOption = (option: ComboboxOption<T>) => {
    if (option.isDisabled) return;
    if (option.value === CREATE) {
      close();
      onCreate?.(term);
      return;
    }
    setCachedLabel(option.label);
    settle();
    onChange(option.value);
  };

  const clearSelection = () => {
    settle();
    setCachedLabel(null);
    onChange(null);
  };

  const setText = (next: string, event: ChangeEvent<HTMLInputElement>) => {
    if (isFree) {
      before.current ??= freeText;
      onTextChange?.(next, event);
    }
    setTyped(next);
    markUnmatched(null);
    setWish(null);
    hasMoved.current = false;
    setActiveIndex(isFree ? -1 : 0);
  };

  /** Escape: the value from before the typing. */
  const giveBack = () => {
    const { current: last } = lost;
    if (before.current !== null) write(boxRef.current as HTMLInputElement, before.current);
    settle();
    if (last === null) return;
    setCachedLabel(last.label);
    onChange(last.value);
  };

  /** The text stays, and stops being the value it took the place of. */
  const keepUnmatched = () => {
    close();
    if (value !== null) lost.current = { value, label: displayLabel };
    markUnmatched(term);
    if (value !== null) onChange(null);
  };

  /** Going on to another field settles what was typed; what no answer is there for yet, later. */
  const leave = () => {
    if (openMode !== 'popover' || hasLeft) return;
    if (isFree || typed === null) {
      close();
      setTyped(null);
      before.current = null;
    } else if (term === '') {
      if (isClearable && value !== null) clearSelection();
      else settle();
    } else if (wish !== null) {
      setHasLeft(true);
    } else if (isAnswered) {
      const option = meantBy(visibleOptions.filter(isAnswer), term);
      if (option && (isCertain || matches(option, term))) selectOption(option);
      else keepUnmatched();
    } else {
      setWish({ term, isLeaving: true });
      setHasLeft(true);
      tellWaiting(true);
      askNow();
    }
  };
  const leaveRef = useRef(leave);
  leaveRef.current = leave;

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
      leaveRef.current();
    };

    document.addEventListener('mousedown', handlePointerDown);
    return () => document.removeEventListener('mousedown', handlePointerDown);
  }, [shownMode]);

  /* The sheet took the focus: it comes back to the box, unless the page moved it elsewhere. */
  const lastModeRef = useRef(shownMode);
  useEffect(() => {
    const focused = document.activeElement;
    const isFree = focused === document.body || rootRef.current?.contains(focused);
    if (lastModeRef.current === 'sheet' && !isOpen && isFree) boxRef.current?.focus();
    lastModeRef.current = shownMode;
  }, [isOpen, shownMode]);

  /*
   * The value stands selected while the box has the focus, so typing takes its place: when the
   * focus comes, and after a choice.
   */
  const selectText = () => {
    if (!isTouchScreen) boxRef.current?.select();
  };
  useLayoutEffect(() => {
    if (!isFree && typed === null && document.activeElement === boxRef.current) selectText();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only when the value shown changes
  }, [typed === null, displayLabel]);

  /*
   * A free text with nothing found has no list to show: what is typed is as good as a row. The panel is
   * placed when it is drawn, which is after the answer, not when the field opens.
   */
  const hasPanel = shownMode === 'popover' && !(isFree && visibleOptions.length === 0);

  /* PANEL SABIT KONUMLU, MUTLAK DEGIL — gerekce SCSS'te (`.combobox__panel`). */
  const positioning = usePositioning(boxRef, panelRef, {
    side: 'bottom',
    align,
    isOpen: hasPanel,
  });

  /*
   * Panel BODY'e (ya da icinde bulundugu acik `<dialog>`a) portallanir; gerekce
   * `hooks/usePortalSurface.ts`.
   */
  const portal = usePortalSurface(hasPanel, boxRef, panelRef);

  /* The panel does not narrow while the text typed leaves shorter names. */
  const [widest, setWidest] = useState(0);
  useEffect(() => {
    const width = shownMode === 'popover' ? (panelRef.current?.offsetWidth ?? 0) : 0;
    setWidest(before => (width === 0 ? 0 : Math.max(before, width)));
  }, [shownMode, positioning.anchorWidth, visibleOptions]);

  /* KLAVYE MODELI `useListboxNavigation`da — `Select`le AYNI kanca. */
  const { activeIndex, setActiveIndex, listRef, handleKeyDown } =
    useListboxNavigation<HTMLUListElement>({
      count: visibleOptions.length,
      isOpen,
      initialIndex: isFree ? -1 : Math.max(firstIndex, 0),
      onSelect: index => {
        const option = visibleOptions[index];
        if (option) selectOption(option);
      },
      onClose: close,
    });
  const activeOption = visibleOptions[activeIndex];

  /* A new answer is read from its first row. */
  useEffect(() => {
    if (!onSearch || !isOpen) return;
    hasMoved.current = false;
    setActiveIndex(isFree ? -1 : Math.max(firstIndex, 0));
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only when the list changes
  }, [listKey]);

  /* The answer came: the wish is granted if it has a row, and dropped if it does not. */
  useEffect(() => {
    if (wish === null || !isAnswered) return;
    const option = wish.isLeaving
      ? meantBy(visibleOptions.filter(isAnswer), wish.term)
      : visibleOptions[firstIndex];
    const isRow = option && !option.isDisabled && option.value !== CREATE;
    if (isRow && (isCertain || matches(option, wish.term))) selectOption(option);
    else if (hasLeft && (isCertain || wish.isLeaving)) keepUnmatched();
    else if (isCertain) setWish(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- the functions are new on every render
  }, [wish, isAnswered, isCertain, visibleOptions, firstIndex]);

  /* Eyes see the list get shorter; a screen reader is told how many rows are left. */
  const matchCount = visibleOptions.filter(isListed).length;
  const isTold = isOpen && term !== '' && isAnswered;
  useEffect(() => {
    if (isTold) announce(words.matchCount(matchCount));
    // eslint-disable-next-line react-hooks/exhaustive-deps -- `words` is new on every render
  }, [isTold, term, matchCount, announce]);

  /* The value was set from outside while a text that is no option stood in the box. */
  useEffect(() => {
    if (value !== null && isUnmatched) settle();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only when the value changes
  }, [value]);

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
    if (isVirtual) scrollToIndex(Math.max(activeIndex, 0));
  }, [activeIndex, isVirtual, scrollToIndex]);

  /*
   * Iki kanca da AYNI ` `e baglanir: biri etkin secenegi gorunur tutuyor, digeri kaydirmayi
   * olcuyor.
   */
  const attachList = (node: HTMLUListElement | null) => {
    listRef.current = node;
    scrollRef.current = node;
  };

  /** Enter in the open list. */
  const handleEnter = (event: KeyboardEvent<HTMLElement>) => {
    if (isFree && !activeOption) {
      /* No row was reached: the key is the form's. */
      close();
      return;
    }
    /*
     * A barcode reader is a fast hand too: its Enter comes before the answer to the code, while
     * the rows of the text before it are still drawn (4.18.7). A row reached with the arrows was
     * seen, as a pressed one is: it is taken at once.
     */
    const isSeen =
      !onSearch ||
      term === '' ||
      hasMoved.current ||
      (isAnswered && (isCertain ? firstIndex >= 0 : activeOption && matches(activeOption, term)));
    if (isSeen) {
      handleKeyDown(event);
      return;
    }
    event.preventDefault();
    if (isAnswered && isCertain) return;
    setWish({ term, isLeaving: false });
    askNow();
  };

  /** A key while the list is open, in the box or in the sheet's search box. */
  const handleOpenKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    if (event.nativeEvent.isComposing) return;
    switch (event.key) {
      case 'ArrowDown':
      case 'ArrowUp':
        hasMoved.current = true;
        handleKeyDown(event);
        break;
      case 'Enter':
        handleEnter(event);
        break;
      case 'Escape':
        event.preventDefault();
        /* The list's own: the dialog around it stays (`useListboxNavigation`). */
        event.stopPropagation();
        giveBack();
        break;
      case 'Tab':
        /* The default move goes on, and `leave` runs when the focus does. */
        if (hasMoved.current && activeOption) selectOption(activeOption);
        else if (shownMode === 'sheet') settle();
        break;
      default:
        break;
    }
  };

  const handleBoxKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    if (isOpen) {
      handleOpenKeyDown(event);
      return;
    }
    if (isFormShortcut(event) || event.nativeEvent.isComposing) return;
    if (event.key === 'Escape' && isUnmatched) {
      event.preventDefault();
      event.stopPropagation();
      giveBack();
      return;
    }
    /* A free text keeps its spaces, and its Enter is the form's. */
    const isOpening =
      event.key === 'ArrowDown' ||
      event.key === 'ArrowUp' ||
      (!isFree && (event.key === 'Enter' || (event.key === ' ' && typed === null)));
    if (!isOpening) return;
    event.preventDefault();
    open();
  };

  /*
   * 2.2 `onBlur`: React's focus events bubble through the portal, so the root hears the box, the
   * clear button AND the panel. Focus moving between them, or into the open sheet, is not a blur.
   */
  const openModeRef = useRef(shownMode);
  openModeRef.current = shownMode;
  const handleBlur = (event: FocusEvent<HTMLElement>) => {
    if (openModeRef.current === 'sheet' || isWindowBlur(event)) return;
    const next = event.relatedTarget;
    if (
      next instanceof Node &&
      (rootRef.current?.contains(next) || panelRef.current?.contains(next))
    )
      return;
    leaveRef.current();
    onBlur?.(event);
  };

  /** The press now going on brought the focus: it selects the text. */
  const isEntering = useRef(false);
  const handleBoxClick = () => {
    if (isFree ? isEntering.current : !isOpen && typed === null) selectText();
    isEntering.current = false;
    if (!isOpen) open();
  };

  const isBusy = Boolean(isLoading) && (isOpen || wish !== null);
  const hasClear =
    isClearable && (displayLabel !== null || Boolean(freeText)) && !isDisabled && !isReadOnly;
  const activeId = isOpen && activeOption ? `${baseId}-option-${activeIndex}` : undefined;

  const renderList = (isSheet: boolean) => {
    /* Cizilen dilim. */
    const slice = visibleOptions.slice(range.start, range.end);

    return (
      <ul
        ref={attachList}
        id={listboxId}
        role="listbox"
        aria-labelledby={`${baseId}-name`}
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

          return (
            <Option
              key={option.value}
              id={`${baseId}-option-${index}`}
              index={index}
              setSize={isVirtual ? visibleOptions.length : undefined}
              option={option}
              term={option.value === CREATE ? '' : term}
              isActive={index === activeIndex}
              isChosen={option.value === value}
              onReach={() => {
                if (!isFree) setActiveIndex(index);
              }}
              onTake={() => selectOption(option)}
            />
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
      <div
        className={cx(
          styles.combobox__box,
          size === 'sm' && styles['combobox__box--sm'],
          Boolean(icon) && styles['combobox__box--icon'],
          (hasClear || isBusy) && styles['combobox__box--clearable'],
          isFree && styles['combobox__box--plain'],
        )}
        data-value={displayLabel ?? labels.placeholder}
        /* Not on the input: a title there counts as its label. */
        title={typed === null && !isFree ? (displayLabel ?? undefined) : undefined}
      >
        {icon && (
          <span className={styles.combobox__leadingIcon} aria-hidden>
            {icon}
          </span>
        )}

        <input
          ref={setBox}
          id={baseId}
          type={type ?? 'text'}
          className={cx(
            styles.combobox__trigger,
            size === 'sm' && styles['combobox__trigger--sm'],
            isOpen && styles['combobox__trigger--open'],
            (isInvalid || isUnmatched) && styles['combobox__trigger--invalid'],
            isReadOnly && styles['combobox__trigger--readOnly'],
          )}
          value={isFree ? freeText : ((shownMode === 'sheet' ? null : typed) ?? displayLabel ?? '')}
          placeholder={labels.placeholder}
          disabled={isDisabled}
          readOnly={isReadOnly || isSearchHidden}
          /* The sheet has the search box: a finger on this one must not raise the keyboard. */
          inputMode={isTouchScreen ? 'none' : undefined}
          autoComplete="off"
          spellCheck={false}
          autoFocus={autoFocus}
          role="combobox"
          aria-haspopup="listbox"
          aria-autocomplete="list"
          aria-expanded={isOpen && (hasPanel || shownMode === 'sheet')}
          aria-controls={listboxId}
          aria-activedescendant={shownMode === 'popover' ? activeId : undefined}
          /* The name is the label alone (3.23), never "label value"; the value is the box's own. */
          aria-labelledby={`${baseId}-name`}
          aria-describedby={cx(describedBy, isUnmatched && hintId) || undefined}
          aria-invalid={isInvalid || isUnmatched || undefined}
          data-ui-unreadable={isUnmatched ? '' : undefined}
          aria-required={required || undefined}
          aria-readonly={isReadOnly || undefined}
          onChange={event => {
            setText(event.target.value, event);
            if (!isOpen) open();
          }}
          onFocus={() => {
            if (isFree || typed === null) selectText();
          }}
          onMouseDown={event => {
            isEntering.current = document.activeElement !== event.currentTarget;
            /*
             * A press on a text that stands selected drops the selection AFTER the click, and what is
             * typed next would be added to the value. The focus is here already: nothing is lost.
             */
            if (!isEntering.current && !isFree && !isOpen && typed === null) event.preventDefault();
          }}
          onClick={handleBoxClick}
          onKeyDown={handleBoxKeyDown}
        />

        {isBusy ? (
          <span className={styles.combobox__busy}>
            <Spinner size="sm" label="" />
          </span>
        ) : (
          /* Not a tab stop: an emptied box gives the value up too, and Tab goes to the next field. */
          hasClear && (
            <button
              type="button"
              tabIndex={-1}
              className={styles.combobox__clear}
              aria-label={text.clear}
              onMouseDown={event => event.preventDefault()}
              onClick={() => {
                clearSelection();
                boxRef.current?.focus();
              }}
            >
              <XLg aria-hidden />
            </button>
          )
        )}

        {/* A read-only combobox does not open, a free text needs no list: no caret promising one. */}
        {!isReadOnly && !isFree && (
          <CaretDownFill
            aria-hidden
            className={cx(styles.combobox__chevron, isOpen && styles['combobox__chevron--open'])}
          />
        )}
      </div>

      {isUnmatched && (
        <p id={hintId} className={styles.combobox__hint}>
          {words.unmatched}
        </p>
      )}

      {/* Masaüstü: kutuya yapışan panel — DOM'da kökün değil portalın içinde. */}
      {hasPanel &&
        portal.container &&
        createPortal(
          <div
            ref={panelRef}
            className={styles.combobox__panel}
            {...portal.attributes}
            /* The focus stays in the box: a press on a row or the scrollbar is no leaving it. */
            onMouseDown={event => event.preventDefault()}
            style={{
              ...positioning.style,
              ...portal.style,
              /*
               * Panel kutuyla EN AZ ayni genislikte: sabit konum + portal onu kapsayicidan
               * kopardigi icin genislik artik miras alinmiyor.
               */
              minWidth: Math.max(positioning.anchorWidth, widest) || undefined,
              /* Ilk karede olcu yok; yanlis yerde bir kare parlamasin. */
              visibility: positioning.isPositioned ? undefined : 'hidden',
            }}
          >
            {renderList(false)}
          </div>,
          portal.container,
        )}

      {/*
        Dar ekran: alt sayfa. Yapışkan panel telefonda klavye açılınca sıkışıyor
        ve uzun listenin alt ucu ekranın dışında kalıyordu. Arama `toolbar`
        yuvasında: başlığın altında sabit kalır, liste altında kayar.
      */}
      {shownMode === 'sheet' && (
        <BottomSheet
          title={label ?? labels.placeholder}
          closeLabel={labels.closeLabel ?? config?.close}
          onClose={settle}
          toolbar={
            isSearchHidden ? undefined : (
              <div className={styles.combobox__search}>
                <Search aria-hidden className={styles.combobox__searchIcon} />
                <input
                  type="text"
                  className={styles.combobox__searchInput}
                  value={typed ?? ''}
                  placeholder={text.search}
                  autoComplete="off"
                  aria-autocomplete="list"
                  aria-controls={listboxId}
                  aria-activedescendant={activeId}
                  aria-label={text.search}
                  onChange={event => setText(event.target.value, event)}
                  onKeyDown={handleOpenKeyDown}
                />
                {isLoading && <Spinner size="sm" label="" />}
              </div>
            )
          }
        >
          {renderList(true)}
        </BottomSheet>
      )}
      {/* The control's name, outside the box: the reason is `Select`'s (U01, 3.23). */}
      <span id={`${baseId}-name`} hidden>
        {label ?? labels.placeholder}
      </span>
    </div>
  );
};

/* A generic component keeps its type parameter through `forwardRef` only with this cast. */
const Combobox = /*#__PURE__*/ forwardRef(ComboboxBase) as <T extends string>(
  props: ComboboxProps<T> & { ref?: Ref<HTMLElement> },
) => ReactElement;

export default /*#__PURE__*/ memo(/*#__PURE__*/ named(Combobox, 'Combobox')) as typeof Combobox;
