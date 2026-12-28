import { flushSync } from 'react-dom';

/*
 * The Enter rule of every form (TASARIM §5): Enter in a one-line field runs the
 * form's main action (İleri in a wizard, Kaydet on its last step, the primary of a dialog); in a
 * multi-line field Enter is a new line and Ctrl/Cmd+Enter runs the main action. A picker that is
 * open keeps its Enter (it chooses the highlighted option).
 */

/** The input types that are not one line of text: Enter there is the control's own. */
const NOT_TEXT = new Set([
  'button',
  'checkbox',
  'color',
  'file',
  'hidden',
  'image',
  'radio',
  'range',
  'reset',
  'submit',
]);

type KeyLike = {
  key: string;
  ctrlKey: boolean;
  metaKey: boolean;
  shiftKey: boolean;
  altKey: boolean;
  defaultPrevented: boolean;
  target: EventTarget | null;
  /** A key while an input method composes a word belongs to the composition. */
  isComposing?: boolean;
  nativeEvent?: { isComposing?: boolean };
};

/** Whether the element is a one-line text field. */
const isOneLineField = (target: EventTarget | null): boolean =>
  target instanceof HTMLInputElement && !NOT_TEXT.has(target.type);

/**
 * Ctrl/Cmd+Enter: the form's key in every field. A closed picker opens with Enter alone and leaves
 * this one to the form, unhandled.
 */
const isFormShortcut = (event: Pick<KeyLike, 'key' | 'ctrlKey' | 'metaKey'>): boolean =>
  event.key === 'Enter' && (event.ctrlKey || event.metaKey);

/**
 * An open picker (a combobox with its list shown, a menu's button) answers Enter itself. What only
 * folds (a tree's open branch, a disclosure) is no picker.
 */
const isOpenPicker = (target: EventTarget | null): boolean =>
  target instanceof HTMLElement &&
  target.getAttribute('aria-expanded') === 'true' &&
  !target.matches('[role="treeitem"], button:not([aria-haspopup], [role="combobox"])');

/**
 * Whether this key press runs the form's main action: Enter in a one-line field, Ctrl/Cmd+Enter
 * anywhere in the form (also in a multi-line field). Never with Shift or Alt, never a key another
 * handler took, never during an input method's composition, never on an open picker.
 */
const isMainActionKey = (event: KeyLike): boolean => {
  if (event.key !== 'Enter' || event.shiftKey || event.altKey || event.defaultPrevented)
    return false;
  if (event.isComposing || event.nativeEvent?.isComposing) return false;
  if (isOpenPicker(event.target)) return false;
  if (isFormShortcut(event)) return true;
  // A multi-line field (a textarea, an editable region) keeps Enter for its new line.
  return isOneLineField(event.target);
};

/**
 * Enter in a field that keeps what is typed to itself until it is left: `commit` runs and is drawn
 * before the key's default action and before any bubbling handler, so the form that Enter submits
 * reads the new value. Called from `onKeyDownCapture`: React picks the bubbling handlers after the
 * capture phase, from what was last drawn.
 */
const commitOnEnter = (event: KeyLike, commit: () => void): void => {
  if (event.key !== 'Enter' || event.isComposing || event.nativeEvent?.isComposing) return;
  flushSync(commit);
};

/** The control the Tab key stops at inside a group. */
const TAB_STOP = ':is(button,input,[tabindex]):not([tabindex="-1"],:disabled)';

/**
 * Moves the focus to the first field marked invalid (`aria-invalid="true"`) inside `root`, after
 * a failed save shows its errors. A group (`ChipGroup`, `RadioGroup`) carries the mark on its box,
 * which takes no focus: the focus goes to its tab stop. Returns whether one was found.
 */
const focusFirstInvalid = (root: ParentNode | null | undefined): boolean => {
  const field = root?.querySelector<HTMLElement>('[aria-invalid="true"]');
  if (!field) return false;
  field.focus();
  if (document.activeElement !== field) field.querySelector<HTMLElement>(TAB_STOP)?.focus();
  return true;
};

/**
 * Moves the focus to the first number field inside `root` whose text is no number the field takes
 * (`data-ui-unreadable`: "-5" in an amount, "12,5,5"). Its value is `null`, so a form that saved now
 * would keep an empty field in place of what the person typed: ask this first, and when it answers
 * true, do not save and say why.
 */
const focusFirstUnreadable = (root: ParentNode | null | undefined): boolean => {
  const field = root?.querySelector<HTMLElement>('[data-ui-unreadable]:not(:disabled)');
  field?.focus();
  return Boolean(field);
};

export {
  commitOnEnter,
  focusFirstInvalid,
  focusFirstUnreadable,
  isFormShortcut,
  isMainActionKey,
  isOneLineField,
};
