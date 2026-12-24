'use client';

import { useEffect } from 'react';

/**
 * SAYFA KAYDIRMA KİLİDİ — sayaçlı, tek yerde.
 * @param isLocked Kilit bu örnek için etkin mi.
 */

/* Kac tane acik panel var. */
let lockCount = 0;

/** Kilit yazılmadan önceki hâl — SON kapanışta buradan geri yüklenir. */
let previous: {
  overflow: string;
  position: string;
  top: string;
  width: string;
  paddingRight: string;
  gutter: string;
  scrollY: number;
} | null = null;

/**
 * iOS Safari mi? `userAgent` üzerinden Apple dokunmatik cihazı testi hem kaldırılmamış hem daha
 * dar: iPadOS 13+ masaüstü UA'sı gönderdiği için…
 * ⚠ `navigator.platform` KULLANILMAZ — spesifikasyondan KALDIRILDI ve tarayıcılar onu
 * dondurulmuş/uydurma değerlerle döndürüyor.
 */
const isIOS = (): boolean => {
  if (typeof navigator === 'undefined') return false;

  const ua = navigator.userAgent;
  if (/iP(hone|ad|od)/.test(ua)) return true;

  /* iPadOS 13+ kendini masaüstü Safari gibi tanıtıyor. */
  return /Macintosh/.test(ua) && navigator.maxTouchPoints > 1;
};

/**
 * The lock takes the page's scrollbar away; its room is kept, so nothing moves. Called only when a
 * bar was there: a page that does not scroll (a desktop program, whose shell is exactly the window)
 * and an overlay bar have no room to keep, and a gutter written there pushed the page 15px aside.
 *
 * One of the two keeps it, never both. The gutter also holds what is fixed to the window, but it is
 * as wide as the system's bar; where the page's bar had another width, or there is no gutter, the
 * measured difference is written as padding instead.
 */
const keepWidth = (width: number): void => {
  const { body, documentElement: root } = document;
  const grown = (): number => root.getBoundingClientRect().width - width;

  root.style.setProperty('scrollbar-gutter', 'stable');
  if (grown() === 0) return;

  root.style.removeProperty('scrollbar-gutter');
  body.style.paddingRight = `${(parseFloat(getComputedStyle(body).paddingRight) || 0) + grown()}px`;
};

const lock = (): void => {
  lockCount += 1;
  if (lockCount > 1) return;

  const { body, style: rootStyle } = { body: document.body, style: document.documentElement.style };
  const scrollY = window.scrollY;

  previous = {
    overflow: body.style.overflow,
    position: body.style.position,
    top: body.style.top,
    width: body.style.width,
    paddingRight: body.style.paddingRight,
    gutter: rootStyle.getPropertyValue('scrollbar-gutter'),
    scrollY,
  };

  const root = document.documentElement;
  const isScrollbarShown = window.innerWidth > root.clientWidth;
  const width = root.getBoundingClientRect().width;
  body.style.overflow = 'hidden';
  if (isScrollbarShown) keepWidth(width);

  if (isIOS()) {
    body.style.position = 'fixed';
    body.style.top = `${-scrollY}px`;
    body.style.width = '100%';
  }
};

const unlock = (): void => {
  lockCount = Math.max(0, lockCount - 1);
  if (lockCount > 0 || !previous) return;

  const { body } = document;
  const { scrollY } = previous;

  body.style.overflow = previous.overflow;
  body.style.position = previous.position;
  body.style.top = previous.top;
  body.style.width = previous.width;
  body.style.paddingRight = previous.paddingRight;
  if (previous.gutter)
    document.documentElement.style.setProperty('scrollbar-gutter', previous.gutter);
  else document.documentElement.style.removeProperty('scrollbar-gutter');

  previous = null;

  /*
   * Govde sabitlenmisken kaydirma konumu sifirlaniyor; geri yazilmazsa kullanici pencereyi
   * kapattiginda sayfanin en basina duser.
   */
  window.scrollTo(0, scrollY);
};

const useScrollLock = (isLocked = true): void => {
  useEffect(() => {
    if (!isLocked) return;

    lock();
    return unlock;
  }, [isLocked]);
};

export default useScrollLock;
