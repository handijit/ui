'use client';

import { type KeyboardEvent, useRef } from 'react';

import { normalizeSearchTerm } from '../helpers/text.helper';

/** A longer pause starts a new word (the native select's own pause is about a second). */
const PAUSE_MS = 700;

type TypeaheadOption = { label: string; isDisabled?: boolean };

const lower = (text: string): string => text.toLocaleLowerCase('tr-TR');

/**
 * Typing in an open list goes to the option that starts with what was typed (WAI-ARIA listbox).
 * The letters are Turkish: "ş" goes to "Şeker" and not to "Sabun"; when nothing starts with the
 * letters as typed, "s" finds "Şeker" too. The same letter again goes to the next one.
 *
 * Returns whether the key was a typed one, and so taken.
 */
const useTypeahead = (
  options: readonly TypeaheadOption[],
  activeIndex: number,
  onMatch: (index: number) => void,
): ((event: KeyboardEvent<HTMLElement>) => boolean) => {
  const typed = useRef({ text: '', at: 0 });

  return event => {
    if (event.key.length !== 1 || event.ctrlKey || event.metaKey || event.altKey) return false;
    const isGoingOn = event.timeStamp - typed.current.at < PAUSE_MS && typed.current.text !== '';
    /* Space chooses, unless it stands inside a word being typed ("Ali V"). */
    if (event.key === ' ' && !isGoingOn) return false;
    event.preventDefault();

    const text = (isGoingOn ? typed.current.text : '') + lower(event.key);
    typed.current = { text, at: event.timeStamp };

    /* One letter, or the same one again: from the next option on. A longer word stays if it fits. */
    const isOneLetter = [...text].every(letter => letter === text[0]);
    const wanted = isOneLetter ? text[0] : text;
    const from = activeIndex + (isOneLetter ? 1 : 0);
    const find = (starts: (label: string) => boolean): number | undefined =>
      options
        .map((_, step) => (from + step) % options.length)
        .find(index => !options[index].isDisabled && starts(options[index].label));

    const found =
      find(label => lower(label).startsWith(wanted)) ??
      find(label => normalizeSearchTerm(label).startsWith(normalizeSearchTerm(wanted)));
    if (found !== undefined) onMatch(found);
    return true;
  };
};

export default useTypeahead;
