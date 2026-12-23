'use client';

import { memo, type ReactNode, useId } from 'react';

import { XLg } from 'react-bootstrap-icons';

import { cx } from '../../helpers/class-name.helper';
import { named } from '../../helpers/component.helper';
import { focusDialogContent, type FocusTarget } from '../../helpers/focus.helper';
import { resolveLabel } from '../../helpers/label.helper';
import useModalDialog from '../../hooks/useModalDialog';
import useSheetViewport from '../../hooks/useSheetViewport';
import { useUi } from '../../theme/context';
import IconButton from '../IconButton';

import styles from './index.module.scss';

type Props = {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  /** Kapatma düğmesinin erişilebilir adı. */
  closeLabel?: string;
  children: ReactNode;
  /** Panelin hangi kenardan geldiği. */
  side?: 'start' | 'end';
  /** `sm` 360 · `md` 480 (default) · `lg` 720 · `xl` 960px (3.11, a quick view); a phone is full width. */
  size?: 'sm' | 'md' | 'lg' | 'xl';
  /** Dipte duran eylem şeridi; gövde kaydırılırken yerinde kalır. */
  footer?: ReactNode;
  /** Başlığın altında duran, gövdeyle birlikte kaymayan şerit. */
  toolbar?: ReactNode;
  /**
   * Açılınca odaklanacak öğe (pencerenin içinde). Verilmezse `data-ui-autofocus` taşıyan öğe, o da
   * yoksa kapatma düğmesinden sonraki ilk odaklanabilir öğe. ⚠ İçerikteki React `autoFocus`u
   * `showModal()`dan ÖNCE koştuğu için etkisizdir; yerine bu prop.
   */
  initialFocus?: FocusTarget;
  className?: string;
  testId?: string;
};

/** Çekmece (drawer) — kenardan açılan kipsel panel. */
const Drawer = ({
  isOpen,
  onClose,
  title,
  closeLabel,
  children,
  side = 'end',
  size = 'md',
  footer,
  toolbar,
  initialFocus,
  className,
  testId,
}: Props) => {
  const { labels } = useUi();
  const [dialogRef, handleBackdropClick] = useModalDialog({
    isOpen,
    onClose,
    /* Not the close button but the first meaningful element, or `initialFocus`. */
    onShow: dialog => focusDialogContent(dialog, initialFocus, `.${styles.drawer__close}`),
  });
  const titleId = useId();

  /*
   * ⚠ GÖRSEL GÖRÜNÜM ALANI TAKİBİ — `BottomSheet` ve `Modal` bunu zaten yapıyordu, `Drawer`
   * YAPMIYORDU.
   * ⚠ BAYRAK ZORUNLU — `BottomSheet`ten farkı burada. `Drawer` `<dialog>`ı KOŞULSUZ çiziyor
   * (yalnızca `showModal()`/`close()` `isOpen`e bağlı)…
   */
  useSheetViewport(isOpen);

  return (
    <dialog
      ref={dialogRef}
      className={cx(styles.drawer, styles[`drawer--${side}`], styles[`drawer--${size}`], className)}
      aria-labelledby={titleId}
      data-testid={testId}
      onClick={handleBackdropClick}
    >
      <header className={styles.drawer__header}>
        <h2 id={titleId} className={styles.drawer__title}>
          {title}
        </h2>

        <IconButton
          icon={<XLg aria-hidden />}
          label={resolveLabel('Drawer.closeLabel', closeLabel, labels?.close)}
          variant="ghost"
          size="sm"
          className={styles.drawer__close}
          onClick={onClose}
        />
      </header>

      {toolbar && <div className={styles.drawer__toolbar}>{toolbar}</div>}

      <div className={styles.drawer__body}>{children}</div>

      {footer && <div className={styles.drawer__footer}>{footer}</div>}
    </dialog>
  );
};

export default /*#__PURE__*/ memo(/*#__PURE__*/ named(Drawer, 'Drawer')) as typeof Drawer;
