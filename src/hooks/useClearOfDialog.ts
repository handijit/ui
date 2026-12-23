'use client';

import { type RefObject, useLayoutEffect } from 'react';

/** The controls a notice never covers: the close button of a dialog and the actions in its footer. */
const CONTROLS = ':scope :is(header, footer) :is(button, a[href])';

/** Clear space kept between a notice and a control (px). */
const GAP = 8;

/** The places tried in turn; the first is the stack's own. The middle leaves a wide dialog's title in view. */
const PLACES = ['', 'center', 'flex-start'];

const place = (stack: HTMLElement, dialog: HTMLElement): void => {
  const { style } = stack;
  style.top = '';

  const controls = Array.from(dialog.querySelectorAll(CONTROLS), node =>
    node.getBoundingClientRect(),
  );
  const box = stack.getBoundingClientRect();
  let covered: DOMRect | undefined;

  for (const side of PLACES) {
    style.alignItems = side;

    /* `offset*` is where a notice rests: it leaves out the movement it comes in with. */
    covered = controls.find(control =>
      ([...stack.children] as HTMLElement[]).some(item => {
        const x = box.left + item.offsetLeft;
        const y = box.top + item.offsetTop;
        return (
          x < control.right + GAP &&
          control.left < x + item.offsetWidth + GAP &&
          y < control.bottom + GAP &&
          control.top < y + item.offsetHeight + GAP
        );
      }),
    );
    if (!covered) return;
  }

  /* No side is free (a phone, where a notice is as wide as the window): under the header's button. */
  style.alignItems = '';
  style.top = `${covered?.bottom}px`;
};

/**
 * Keeps a stack of notices at the window's top clear of the open dialog's own buttons: at the end of
 * a 1280px window a notice covered the close button of a wide dialog. It keeps its place when nothing
 * is under it, else goes to the middle or the other side, else under the dialog's header.
 */
const useClearOfDialog = (
  stackRef: RefObject<HTMLElement | null>,
  dialog: HTMLElement | null,
  /** What the stack draws: a notice that comes or goes is placed again. */
  content: unknown,
): void => {
  useLayoutEffect(() => {
    const stack = stackRef.current;
    if (!stack || !dialog) return;

    const update = () => place(stack, dialog);
    update();

    window.addEventListener('resize', update);
    /* The dialog comes in moving; its buttons rest when that ends. */
    dialog.addEventListener('transitionend', update);
    return () => {
      window.removeEventListener('resize', update);
      dialog.removeEventListener('transitionend', update);
      stack.style.top = stack.style.alignItems = '';
    };
  }, [stackRef, dialog, content]);
};

export default useClearOfDialog;
