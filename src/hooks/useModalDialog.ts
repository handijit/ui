'use client';

import { type MouseEvent, type RefObject, useEffect, useRef } from 'react';

import { captureFocus, isTopModal, pushModal } from '../helpers/focus.helper';
import useScrollLock from './useScrollLock';

type Options = {
  isOpen: boolean;
  onClose: () => void;
  /** Runs once the dialog is open (its first focus); what it returns runs when the focus is back. */
  onShow?: (dialog: HTMLDialogElement) => (() => void) | void;
  isDismissable?: boolean;
  isBackdropDismissable?: boolean;
};

/**
 * One contract of a modal `<dialog>` (`Modal`, `Drawer`, `CommandPalette`, the viewer of `Gallery`):
 * `isOpen` opens and closes it, the focus returns to where it came from, Escape and a press on the
 * backdrop ask to close it. Returns the dialog's ref and its `onClick`.
 */
const useModalDialog = (
  options: Options,
): [RefObject<HTMLDialogElement | null>, (event: MouseEvent<HTMLDialogElement>) => void] => {
  const { isOpen, onClose, isDismissable = true, isBackdropDismissable = true } = options;
  const dialogRef = useRef<HTMLDialogElement>(null);
  /* The effect depends on `isOpen` alone; everything else is read as last drawn. */
  const latestRef = useRef(options);
  latestRef.current = options;

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!isOpen || !dialog) return;

    const restoreFocus = captureFocus();
    if (!dialog.open) dialog.showModal();
    const onHidden = latestRef.current.onShow?.(dialog);
    const { token, pop } = pushModal({ dialog });

    /*
     * The browser handles Escape and React does not hear of it: unless `cancel` is caught, the dialog
     * closes while `isOpen` stays true and never opens again. Always prevented: React decides, and
     * only for the topmost dialog.
     */
    const handleCancel = (event: Event) => {
      event.preventDefault();
      if (latestRef.current.isDismissable !== false && isTopModal(token))
        latestRef.current.onClose();
    };
    dialog.addEventListener('cancel', handleCancel);

    return () => {
      dialog.removeEventListener('cancel', handleCancel);
      /* The order is needed: nothing outside an open modal dialog can take the focus. */
      if (dialog.open) dialog.close();
      pop();
      restoreFocus();
      onHidden?.();
    };
  }, [isOpen]);

  /* `showModal()` makes the page inert but does not stop its scrolling in every browser. */
  useScrollLock(isOpen);

  return [
    dialogRef,
    event => {
      /* The target is the dialog itself only when the backdrop is pressed, not the panel. */
      if (isDismissable && isBackdropDismissable && event.target === dialogRef.current) onClose();
    },
  ];
};

export default useModalDialog;
