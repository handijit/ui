'use client';

import {
  memo,
  type MouseEvent,
  type ReactNode,
  useCallback,
  useEffect,
  useId,
  useRef,
} from 'react';
import { createPortal } from 'react-dom';

import { isClient } from '@handijitcom/utils';

import { ABOVE_MOBILE_MEDIA_QUERY } from '../../constants/breakpoint.constants';
import { XLg } from 'react-bootstrap-icons';

import { cx } from '../../helpers/class-name.helper';
import {
  captureFocus,
  focusFirstMeaningful,
  isTopModal,
  preventAutoKeyboard,
  pushModal,
} from '../../helpers/focus.helper';
import { resolveLabel } from '../../helpers/label.helper';
import { useUi } from '../../theme/context';
import useScrollLock from '../../hooks/useScrollLock';
import useSheetViewport from '../../hooks/useSheetViewport';
import IconButton from '../IconButton';

import styles from './index.module.scss';

type Props = {
  title: string;
  /** Kapatma düğmesinin erişilebilir adı. */
  closeLabel?: string;
  onClose: () => void;
  children: ReactNode;
  /**
   * Başlığın altında duran, gövde kaydırılırken yerinde kalan şerit — `Combobox`ın arama kutusu
   * gibi.
   */
  toolbar?: ReactNode;
  /** Dipte duran eylem şeridi. */
  footer?: ReactNode;
  /** Panelin kendiliğinden kapandığı medya sorgusu. */
  closeAbove?: string;
  className?: string;
  testId?: string;
};

/** Alt sayfa (bottom sheet) — ekranın dibinden yükselen kipsel panel. */
const BottomSheet = ({
  title,
  closeLabel,
  onClose,
  children,
  toolbar,
  footer,
  closeAbove = ABOVE_MOBILE_MEDIA_QUERY,
  className,
  testId,
}: Props) => {
  const { labels } = useUi();
  const titleId = useId();
  /* Yigindaki yerimiz: */
  const tokenRef = useRef<symbol | null>(null);
  const dialogRef = useRef<HTMLDialogElement | null>(null);

  /* Panel GORUNEN alana yaslanir: klavye ve adres cubugu altinda kalmaz. */
  useSheetViewport();

  /*
   * Arka plan kaydirmasi kilitlenir: `showModal()` arka plani etkilesime kapatir ama kaydirmayi her
   * tarayicida engellemiyor
   */
  useScrollLock();

  /* ODAK GERI DONUSU ve KIPSEL YIGIN. */
  useEffect(() => {
    const restoreFocus = captureFocus();
    const { token, pop } = pushModal({ dialog: dialogRef.current });
    tokenRef.current = token;

    return () => {
      pop();
      tokenRef.current = null;
      restoreFocus();
    };
  }, []);

  useEffect(() => {
    const query = window.matchMedia(closeAbove);

    /* ⚠ YALNIZCA EŞİĞİN ÜSTÜNE ÇIKARKEN kapanır. */
    const handleChange = (event: MediaQueryListEvent) => {
      if (event.matches) onClose();
    };

    query.addEventListener('change', handleChange);
    return () => query.removeEventListener('change', handleChange);
  }, [closeAbove, onClose]);

  const setDialogRef = useCallback((node: HTMLDialogElement | null) => {
    if (!node || node.open) return;

    dialogRef.current = node;
    node.showModal();

    /*
     * Odak KAPATMA DUGMESINE degil ilk anlamli ogeye: ekran okuyucu paneli "Kapat, dugme" diye
     * aciyordu
     */
    focusFirstMeaningful(node, `.${styles.sheet__header} button`);

    /*
     * `showModal()` odagi panelin ILK odaklanabilir ogesine tasiyor; o oge bir metin alani
     * oldugunda telefonda klavye kendiliginden aciliyordu (bkz.…
     */
    preventAutoKeyboard(node);
  }, []);

  const handleBackdropClick = useCallback(
    (event: MouseEvent<HTMLDialogElement>) => {
      // Hedef dialog'un KENDISI ise perdeye tiklanmistir; icerik degil.
      if (event.target === event.currentTarget) onClose();
    },
    [onClose],
  );

  /* Portal `document.body`ye baglaniyor; sunucuda `document` yok. */
  if (!isClient()) return null;

  return createPortal(
    <dialog
      ref={setDialogRef}
      className={cx(styles.sheet, className)}
      aria-labelledby={titleId}
      data-testid={testId}
      /*
       * Escape'i tarayici isler ama React durumu haberdar olmuyor: yakalanmazsa panel kapanip durum
       * acik kaliyor ve kutu bir daha acilmiyordu.
       */
      onCancel={event => {
        event.preventDefault();
        /*
         * Yalnizca EN USTTEKI panel kapanir: ust uste iki kipsel yuzeyde tek bir Escape ikisini
         * birden kapatiyordu.
         */
        if (tokenRef.current && !isTopModal(tokenRef.current)) return;
        onClose();
      }}
      onClick={handleBackdropClick}
    >
      <header className={styles.sheet__header}>
        <h2 id={titleId} className={styles.sheet__title}>
          {title}
        </h2>
        <IconButton
          icon={<XLg aria-hidden />}
          label={resolveLabel('BottomSheet.closeLabel', closeLabel, labels?.close)}
          variant="ghost"
          size="sm"
          onClick={onClose}
        />
      </header>

      {toolbar && <div className={styles.sheet__toolbar}>{toolbar}</div>}

      <div className={styles.sheet__body}>{children}</div>

      {footer && <div className={styles.sheet__footer}>{footer}</div>}
    </dialog>,
    document.body,
  );
};

export default /*#__PURE__*/ memo(BottomSheet);
