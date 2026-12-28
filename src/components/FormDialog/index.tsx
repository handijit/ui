'use client';

import {
  createContext,
  type FC,
  type KeyboardEvent,
  memo,
  type ReactNode,
  useContext,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';
import { createPortal } from 'react-dom';

import { ExclamationTriangleFill } from 'react-bootstrap-icons';

import UISize from '../../enums/ui-size.enum';
import UIVariant from '../../enums/ui-variant.enum';
import { cx } from '../../helpers/class-name.helper';
import {
  focusFirstInvalid,
  focusFirstUnreadable,
  isMainActionKey,
} from '../../helpers/form-keys.helper';
import { scrollIntoViewIfPossible } from '../../helpers/scroll.helper';
import { resolveLabel } from '../../helpers/label.helper';
import { useUi } from '../../theme/context';
import Button from '../Button';
import ConfirmDialog from '../ConfirmDialog';
import Modal from '../Modal';

import styles from './index.module.scss';

/**
 * 4.7.1: the test id of the "Değişiklikler silinsin mi?" question a dirty form asks on close. A
 * check that closes dialogs (`@handijitcom/qa`) finds it by this; Escape on it keeps editing, as it
 * should for a person.
 */
export const FORM_DISCARD_TEST_ID = 'ui-form-discard';

/** 4.30: the button of that question that closes without saving; its main button saves. */
export const FORM_DISCARD_CONFIRM_TEST_ID = 'ui-form-discard-confirm';

/**
 * The form widths of TASARIM §4: 480px for 1–4 fields, 640px for 5–7. `document` (4.20, 1040px) is
 * never chosen by itself: it is for a form whose lines are a table of several columns.
 */
export type FormDialogSize = 'compact' | 'standard' | 'document';

/** A form of more fields than this belongs on a page or in a wizard (TASARIM §4). */
export const FORM_DIALOG_MAX_FIELDS = 7;

/**
 * A control a person types into or chooses in. An input that is itself the combobox is one
 * control, not two (3.27); a read-only or hidden input is none.
 */
const CONTROL =
  'input:not([type="hidden"]):not([readonly]), select, textarea, [role="combobox"]:not(input)';

/** The innermost of the matches: a cell that holds another cell (a nested grid) is not a field. */
const innermost = (elements: Element[]): Element[] =>
  elements.filter(element => !elements.some(other => other !== element && element.contains(other)));

/**
 * The fields of a form (3.27): the innermost form grid cells holding a control (a `ReadOnlyValue`
 * cell is no field); without a grid, the `Field`s holding a control; without those, the controls,
 * a radio group counted once.
 */
export const countFormFields = (form: HTMLElement): number => {
  const holding = (selector: string) =>
    innermost([...form.querySelectorAll(selector)]).filter(
      element => element.querySelector(CONTROL) !== null,
    ).length;
  const cells = holding('[data-ui-form-cell]');
  if (cells > 0) return cells;
  const fields = holding('[data-ui-form-field]');
  if (fields > 0) return fields;
  const controls = [...form.querySelectorAll<HTMLInputElement>(CONTROL)];
  const radioGroups = new Set(
    controls.filter(control => control.type === 'radio').map(control => control.name),
  );
  return controls.filter(control => control.type !== 'radio').length + radioGroups.size;
};

/** The dialog a form dialog stands in; `null` until it is drawn, `undefined` outside of one. */
const OuterDialogContext = createContext<Element | null | undefined>(undefined);

/** The width for a number of fields. */
export const formDialogSize = (fields: number): FormDialogSize =>
  fields <= 4 ? 'compact' : 'standard';

type Props = {
  isOpen: boolean;
  /** Closes the dialog (after the discard question when `isDirty`). */
  onClose: () => void;
  /** The form's title: what it makes or changes ("Müşteri ekle"). */
  title: string;
  description?: ReactNode;
  /** The fields: a `FormGrid` of `FormGridItem`s. */
  children: ReactNode;
  /**
   * Runs on the primary button, on Enter in a one-line field and on Ctrl/Cmd+Enter anywhere in the
   * form (4.8). When it leaves a field `aria-invalid`, the focus moves to the first one. Not run while
   * a number field holds a text that is no number: that field takes the focus, and the form says so.
   */
  onSubmit: () => void | Promise<void>;
  /** The primary button: the verb and its result ("Kaydet", "Müşteriyi ekle"). */
  submitLabel: string;
  /** Default `labels.cancel` ("Vazgeç"). */
  cancelLabel?: string;
  /** The form is being saved: the primary waits, the dialog does not close. */
  isSubmitting?: boolean;
  /** Something was typed: closing asks "Yazdıklarınız silinsin mi?" first. */
  isDirty?: boolean;
  /** The primary cannot run now; say why (TASARIM §8). */
  isSubmitDisabled?: boolean;
  submitDisabledReason?: string;
  /**
   * A line at the footer's start, before Vazgeç (4.0, the approved canvas): what the form adds up
   * to ("Satır tutarı: 11.600,00 TL").
   */
  footerNote?: ReactNode;
  /** An error of the whole form (a lost connection), shown above the footer; a field's error stays under the field. */
  error?: ReactNode;
  /**
   * The width, chosen from the number of fields when left out (≤ 4 → 480px, else 640px). Pass it
   * only with a reason written beside it (TASARIM §4): `document` (1040px) for a table of lines.
   */
  size?: FormDialogSize;
  className?: string;
  testId?: string;
};

/**
 * The form dialog (3.25, TASARIM §4): it chooses its width from its fields, fills it (no empty
 * strip), keeps the title and the footer in place while the fields scroll, and closes on Escape
 * and "Vazgeç" but not on a click outside. With unsaved changes it asks before closing. The footer
 * is `[Vazgeç] [Primary]`, the primary at the right. More than seven fields warn in development:
 * such a form is a page or a wizard.
 * @example <FormDialog isOpen={open} onClose={close} title="Müşteri ekle" submitLabel="Kaydet" onSubmit={save} isDirty={dirty}><FormGrid>…</FormGrid></FormDialog>
 */
const FormDialog: FC<Props> = ({
  isOpen,
  onClose,
  title,
  description,
  children,
  onSubmit,
  submitLabel,
  cancelLabel,
  isSubmitting = false,
  isDirty = false,
  isSubmitDisabled = false,
  submitDisabledReason,
  error,
  footerNote,
  size,
  className,
  testId,
}) => {
  const { labels } = useUi();
  const formId = useId();
  const formRef = useRef<HTMLFormElement>(null);
  const outerDialog = useContext(OuterDialogContext);
  const isWaiting = outerDialog === null;
  const [ownDialog, setOwnDialog] = useState<Element | null>(null);
  const errorRef = useRef<HTMLDivElement>(null);
  const [measured, setMeasured] = useState<FormDialogSize>('compact');
  const [isAsking, setIsAsking] = useState(false);
  const isSaveChosenRef = useRef(false);
  const [isUnreadable, setIsUnreadable] = useState(false);
  /** How many times a save was answered: each looks for a refused field. */
  const [answers, setAnswers] = useState(0);

  /* Measured before the browser paints, so the dialog never opens at one width and jumps. */
  useLayoutEffect(() => {
    const form = formRef.current;
    if (!isOpen || !form) return;
    const fields = countFormFields(form);
    setMeasured(formDialogSize(fields));
    if (process.env.NODE_ENV !== 'production' && fields > FORM_DIALOG_MAX_FIELDS)
      console.warn(
        `[@handijitcom/ui] FormDialog "${title}": ${fields} fields. A form of more than ` +
          `${FORM_DIALOG_MAX_FIELDS} fields belongs on a page or in a wizard (TASARIM §4).`,
      );
  }, [isOpen, isWaiting, title, children]);

  const requestClose = () => {
    if (isSubmitting) return;
    if (isDirty) setIsAsking(true);
    else onClose();
  };

  const submit = () => {
    if (isSubmitting || isSubmitDisabled) return;
    /* A number that cannot be read gives `null`: saved, it would be an empty field nobody left empty. */
    const hasUnreadable = focusFirstUnreadable(formRef.current);
    setIsUnreadable(hasUnreadable);
    if (hasUnreadable) return;
    /*
     * 4.8 (TASARIM §5, the Enter rule): a save the form refused draws its errors; the focus then
     * goes to the first invalid field, so Enter again does not land on the same mistake blindly.
     */
    const focusProblem = () => setAnswers(count => count + 1);
    let result: void | Promise<void>;
    try {
      result = onSubmit();
    } finally {
      focusProblem();
    }
    // An awaited save draws its errors when it settles; its rejection stays the caller's to see.
    if (result instanceof Promise) void result.finally(focusProblem);
  };

  /* After the errors are drawn, not after a time: WebKit draws them later than a timer of 0 ms. */
  useEffect(() => {
    if (answers === 0) return;
    const timer = setTimeout(() => {
      if (!focusFirstInvalid(formRef.current))
        scrollIntoViewIfPossible(errorRef.current, { block: 'nearest' });
    }, 0);
    return () => clearTimeout(timer);
  }, [answers]);

  /*
   * 4.18.10: an `error` that belongs to no field stands under the last one, in a long form below the
   * fold: the save looked as if it did nothing. It comes later than `onSubmit` returns.
   */
  useEffect(() => {
    if (error && !formRef.current?.querySelector('[aria-invalid="true"]'))
      scrollIntoViewIfPossible(errorRef.current, { block: 'nearest' });
  }, [error]);

  /*
   * 4.8: Enter in a one-line field submits natively (the footer's submit button belongs to the
   * form); Ctrl/Cmd+Enter submits from a multi-line field too, where Enter is a new line.
   */
  /* Saved once the question is gone: under it the form is inert, and a refused field could not take the focus. */
  useEffect(() => {
    if (isAsking || !isSaveChosenRef.current) return;
    isSaveChosenRef.current = false;
    formRef.current?.requestSubmit();
  }, [isAsking]);

  const handleKeyDown = (event: KeyboardEvent<HTMLFormElement>) => {
    /* The key of a dialog opened from this one comes here too, through React's tree. */
    if (event.target instanceof Node && !event.currentTarget.contains(event.target)) return;
    if (!(event.ctrlKey || event.metaKey) || !isMainActionKey(event)) return;
    event.preventDefault();
    formRef.current?.requestSubmit();
  };

  /*
   * 4.30: heard on the form itself. A browser stops the submit of a form that stands in another one
   * before it reaches the root React listens at, and what does reach it is the outer form's too: the
   * inner one was not saved, or both were.
   */
  const submitRef = useRef(submit);
  useLayoutEffect(() => {
    submitRef.current = submit;
  });
  useLayoutEffect(() => {
    const form = formRef.current;
    if (!form) return;
    setOwnDialog(form.closest('dialog'));
    const handleSubmit = (event: Event) => {
      event.preventDefault();
      event.stopPropagation();
      submitRef.current();
    };
    form.addEventListener('submit', handleSubmit);
    return () => form.removeEventListener('submit', handleSubmit);
  }, [isWaiting]);

  const words = labels?.formDialog;
  const keepEditing = () => setIsAsking(false);
  const discard = () => {
    setIsAsking(false);
    onClose();
  };
  const question = {
    isOpen: isAsking,
    onClose: keepEditing,
    title: resolveLabel('FormDialog.discardTitle', words?.discardTitle),
    description: resolveLabel('FormDialog.discardDescription', words?.discardDescription),
    testId: FORM_DISCARD_TEST_ID,
  };
  const discardLabel = resolveLabel('FormDialog.discardConfirm', words?.discardConfirm);
  const keepLabel = resolveLabel('FormDialog.discardCancel', words?.discardCancel, labels?.cancel);

  if (isWaiting) return null;

  const dialogs = (
    <>
      <Modal
        isOpen={isOpen}
        onClose={requestClose}
        title={title}
        description={description}
        size={size ?? measured}
        isBackdropDismissable={false}
        className={cx(styles.dialog, className)}
        testId={testId}
        footer={
          <>
            {footerNote !== undefined && <span className={styles.dialog__note}>{footerNote}</span>}
            <Button
              type="button"
              variant={UIVariant.SECONDARY}
              size={UISize.MEDIUM}
              onClick={requestClose}
              disabled={isSubmitting}
            >
              {resolveLabel('FormDialog.cancelLabel', cancelLabel, labels?.cancel)}
            </Button>
            <Button
              variant={UIVariant.PRIMARY}
              size={UISize.MEDIUM}
              type="submit"
              form={formId}
              isLoading={isSubmitting}
              disabled={isSubmitDisabled}
              disabledReason={submitDisabledReason}
            >
              {submitLabel}
            </Button>
          </>
        }
      >
        <form
          id={formId}
          ref={formRef}
          className={styles.dialog__form}
          onKeyDown={handleKeyDown}
          onChange={() => setIsUnreadable(false)}
          noValidate
        >
          <OuterDialogContext.Provider value={ownDialog}>{children}</OuterDialogContext.Provider>
          {isUnreadable && (
            <div className={styles.dialog__error} role="alert">
              {resolveLabel('FormDialog.unreadable', labels?.dataTable?.unreadable)}
            </div>
          )}
          {error && (
            <div ref={errorRef} className={styles.dialog__error} role="alert">
              {error}
            </div>
          )}
        </form>
      </Modal>
      {words?.discardSave ? (
        /* The main button never throws away what was typed: a hurried press on it loses nothing. */
        <Modal
          {...question}
          icon={<ExclamationTriangleFill aria-hidden />}
          tone="warning"
          // `compact` is some px too narrow for the three buttons in one row.
          size="md"
          footer={
            <>
              {!isSubmitDisabled && (
                <Button
                  type="button"
                  variant={UIVariant.SECONDARY}
                  size={UISize.MEDIUM}
                  onClick={keepEditing}
                >
                  {keepLabel}
                </Button>
              )}
              <Button
                type="button"
                variant={UIVariant.SECONDARY}
                size={UISize.MEDIUM}
                onClick={discard}
                data-testid={FORM_DISCARD_CONFIRM_TEST_ID}
              >
                {discardLabel}
              </Button>
              <Button
                type="button"
                variant={UIVariant.PRIMARY}
                size={UISize.MEDIUM}
                data-ui-autofocus
                onClick={() => {
                  isSaveChosenRef.current = !isSubmitDisabled;
                  setIsAsking(false);
                }}
              >
                {isSubmitDisabled ? keepLabel : words.discardSave}
              </Button>
            </>
          }
        />
      ) : (
        <ConfirmDialog
          {...question}
          onConfirm={discard}
          variant="warning"
          confirmLabel={discardLabel}
          cancelLabel={keepLabel}
        />
      )}
    </>
  );

  /* Beside the outer form, not in it: a form in a form is no valid document. In the same dialog still. */
  return outerDialog ? createPortal(dialogs, outerDialog) : dialogs;
};

export default /*#__PURE__*/ memo(FormDialog) as typeof FormDialog;
