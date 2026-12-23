'use client';

import { memo, type ReactNode, useId } from 'react';

import { XLg } from 'react-bootstrap-icons';

import { cx } from '../../helpers/class-name.helper';
import { focusDialogContent, type FocusTarget } from '../../helpers/focus.helper';
import { resolveLabel } from '../../helpers/label.helper';
import useModalDialog from '../../hooks/useModalDialog';
import { useUi } from '../../theme/context';
import IconButton from '../IconButton';

import styles from './index.module.scss';

export type ModalTone = 'neutral' | 'danger' | 'warning' | 'success' | 'info';

export type ModalSize = 'sm' | 'md' | 'lg' | 'xl' | 'compact' | 'standard' | 'document';

type Props = {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  /** Kapatma düğmesinin erişilebilir adı. */
  closeLabel?: string;
  children?: ReactNode;
  /** Başlığın altındaki bir cümlelik açıklama. */
  description?: ReactNode;
  /** Altta duran eylemler. */
  footer?: ReactNode;
  /** Başlığın solunda duran ikon madalyonu; `tone` rengini alır. */
  icon?: ReactNode;
  /** İkon madalyonunun tonu. */
  tone?: ModalTone;
  /**
   * `xl` (≈1040 px) sekmeli, tablolu panolar için; dar ekranda diğerleri gibi tam genişlik.
   * 3.25, the design standard's set (TASARIM §4): `compact` 480 px (a confirmation, one question,
   * 1–4 fields), `standard` 640 px (5–7 fields in two columns), `document` 1040 px (a document
   * preview, a comparison). `sm`/`md`/`lg`/`xl` keep their widths.
   */
  size?: ModalSize;
  /** `false` iken arka plana tıklama, Escape ve kapatma düğmesi kapatmaz. */
  isDismissable?: boolean;
  /**
   * A click on the backdrop closes the dialog (default: `isDismissable`). A form dialog passes
   * `false`: a stray click outside must not throw away what was typed; Escape and the close button
   * still close (3.25).
   */
  isBackdropDismissable?: boolean;
  /**
   * Açılınca odaklanacak öğe (pencerenin içinde). Verilmezse `data-ui-autofocus` taşıyan öğe, o da
   * yoksa kapatma düğmesinden sonraki ilk odaklanabilir öğe. ⚠ İçerikteki React `autoFocus`u
   * `showModal()`dan ÖNCE koştuğu için etkisizdir; yerine bu prop.
   */
  initialFocus?: FocusTarget;
  className?: string;
  testId?: string;
};

/** Kip pencere (modal). */
const Modal = ({
  isOpen,
  onClose,
  title,
  closeLabel,
  children,
  description,
  footer,
  icon,
  tone = 'neutral',
  size = 'md',
  isDismissable = true,
  isBackdropDismissable,
  initialFocus,
  className,
  testId,
}: Props) => {
  const { labels } = useUi();
  const [dialogRef, handleBackdropClick] = useModalDialog({
    isOpen,
    onClose,
    /* Not the close button but the first meaningful element, or `initialFocus`. */
    onShow: dialog => focusDialogContent(dialog, initialFocus, `.${styles.modal__close}`),
    isDismissable,
    isBackdropDismissable,
  });
  const titleId = useId();
  const descriptionId = useId();

  return (
    <dialog
      ref={dialogRef}
      className={cx(styles.modal, styles[`modal--${size}`], className)}
      aria-labelledby={titleId}
      aria-describedby={description ? descriptionId : undefined}
      data-testid={testId}
      onClick={handleBackdropClick}
    >
      <div className={styles.modal__panel}>
        <header className={styles.modal__header}>
          {icon && (
            <span className={cx(styles.modal__icon, styles[`modal__icon--${tone}`])}>{icon}</span>
          )}

          <div className={styles.modal__heading}>
            <h2 id={titleId} className={styles.modal__title}>
              {title}
            </h2>
            {description && (
              <p id={descriptionId} className={styles.modal__description}>
                {description}
              </p>
            )}
          </div>

          {isDismissable && (
            <IconButton
              icon={<XLg aria-hidden />}
              label={resolveLabel('Modal.closeLabel', closeLabel, labels?.close)}
              variant="ghost"
              size="sm"
              className={styles.modal__close}
              onClick={onClose}
            />
          )}
        </header>

        {/*
          Gövde yalnızca içerik VARSA çizilir: onay pencerelerinin çoğunda soru
          başlıkta ve açıklamada duruyor, gövde boş kalıyor ve boş bir kutu
          40 px'lik bir boşluk bırakıyordu.
        */}
        {children && <div className={styles.modal__body}>{children}</div>}

        {footer && <footer className={styles.modal__footer}>{footer}</footer>}
      </div>
    </dialog>
  );
};

export default /*#__PURE__*/ memo(Modal) as typeof Modal;
