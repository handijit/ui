import type { KeyboardEvent, RefObject } from 'react';

export type VirtualRange = {
  /** Çizilecek ilk öğenin dizini. */
  start: number;
  /** Çizilecek son öğenin dizini (dahil DEĞİL). */
  end: number;
  /** Listenin gerçek toplam yüksekliği — kaydırma çubuğu doğru boyda olmalı. */
  totalHeight: number;
  /** Görünen ilk öğenin üstünde bırakılacak boşluk. */
  offset: number;
  /** The space to leave under the last drawn row. */
  below: number;
};

/** Duyurunun aciliyeti. */
export type AnnouncePoliteness = 'polite' | 'assertive';

export type ListboxNavigation<T extends HTMLElement = HTMLElement> = {
  activeIndex: number;
  setActiveIndex: (index: number) => void;
  /** Etkin seçeneği görünür alanda tutmak için LİSTEYE bağlanır. */
  listRef: RefObject<T | null>;
  handleKeyDown: (event: KeyboardEvent<HTMLElement>) => void;
};

export type ListboxNavigationOptions = {
  /** Seçenek sayısı. */
  count: number;
  isOpen: boolean;
  /** Açılışta etkin olacak dizin — genellikle seçili olan. */
  initialIndex?: number;
  /** `Enter` / `Space` ile seçildiğinde. */
  onSelect: (index: number) => void;
  onClose: () => void;
};

export type AnsweredSearchOptions = {
  /** What stands in the search box. */
  term: string;
  /** Whether the panel is open. */
  isActive: boolean;
  /** The caller's search; without it the list is filtered here and always answers the text. */
  onSearch: ((term: string) => void) | undefined;
  /** The caller's `isLoading`; `undefined` when it gives none. */
  isLoading: boolean | undefined;
  /** The rows drawn, as one text: another list has another key. */
  listKey: string;
  /** The pause after the last keystroke before the text is reported. */
  delayMs: number;
};

export type AnsweredSearch = {
  /** The list on screen answers the text in the box. */
  isAnswered: boolean;
  /** `false`: the caller never said it was loading, so the list may still be an older one. */
  isCertain: boolean;
  /** Reports the text without waiting for the pause (Enter). */
  askNow: () => void;
};

export type StickToBottom = {
  /** Kutu sonda mı (pay dahilinde). `false` iken "en yeniye in" düğmesi gösterilir. */
  isAtEnd: boolean;
  /** Sona kaydırır ve yeniden yapışır. */
  scrollToEnd: () => void;
};
