'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

import type { AnsweredSearch, AnsweredSearchOptions } from '@/types/hook.type';

/** How long a caller that never says it is loading may take to draw the answer it already has. */
const QUIET_MS = 400;

/** What is seen when a panel opens is what may be chosen. */
const OPENED = { term: '', isCertain: true };

type Asked = { term: string; listKey: string };

/**
 * Reports what is typed after a pause and knows whether the list on screen ANSWERS it (4.18.7).
 *
 * The caller owns the list, so between a keystroke and its answer the old list is still drawn; a
 * reader's or a fast hand's Enter used to take its first row. The list answers the text when
 * `isLoading` was seen on and went off after the text was reported, or, for a caller that gives no
 * `isLoading`, when the list changed. A list that did neither is `isCertain: false`: it may be the
 * answer (the same rows again) or it may still be on its way.
 * ⚠ `onSearch` is kept in a ref: a caller may give a new closure on every render.
 */
const useAnsweredSearch = ({
  term: typed,
  isActive,
  onSearch,
  isLoading,
  listKey,
  delayMs,
}: AnsweredSearchOptions): AnsweredSearch => {
  const term = typed.trim();
  const isRemote = onSearch !== undefined;
  const searchRef = useRef(onSearch);
  searchRef.current = onSearch;

  const [asked, setAsked] = useState<Asked | null>(null);
  const [answer, setAnswer] = useState(OPENED);
  const loadingSeenFor = useRef<Asked | null>(null);
  const listKeyRef = useRef(listKey);
  listKeyRef.current = listKey;

  /* The caller's own state changes in the same batch: its `isLoading` and `asked` arrive together. */
  const ask = useCallback((next: string) => {
    setAsked({ term: next, listKey: listKeyRef.current });
    searchRef.current?.(next);
  }, []);

  /* Until something is typed the rows seen are not the answer to anything. */
  const hasTyped = useRef(false);
  if (term !== '') hasTyped.current = true;

  /* A closed panel forgets. */
  useEffect(() => {
    if (isActive) return;
    hasTyped.current = false;
    setAsked(null);
    setAnswer(OPENED);
  }, [isActive]);

  const isWaiting = asked !== null && asked.term === term;
  useEffect(() => {
    if (!isActive || !isRemote || isWaiting) return;

    const timer = window.setTimeout(() => ask(term), delayMs);
    return () => window.clearTimeout(timer);
  }, [term, isActive, isRemote, isWaiting, delayMs, ask]);

  useEffect(() => {
    if (!isWaiting || asked === null) return;
    if (isLoading) {
      loadingSeenFor.current = asked;
      return;
    }
    if (loadingSeenFor.current === asked) {
      setAnswer({ term: asked.term, isCertain: true });
      return;
    }
    /* Without `isLoading` a changed list may still answer an earlier text. */
    if (asked.listKey !== listKey) {
      setAnswer({ term: asked.term, isCertain: isLoading !== undefined });
      return;
    }
    const timer = window.setTimeout(
      () =>
        setAnswer(current =>
          current.term === asked.term ? current : { term: asked.term, isCertain: false },
        ),
      QUIET_MS,
    );
    return () => window.clearTimeout(timer);
  }, [asked, isWaiting, isLoading, listKey]);

  /* Another text was reported since: the list no longer answers this one. */
  const isAnswered = answer.term === term && (asked === null || isWaiting) && isLoading !== true;

  return {
    isAnswered: !isRemote || !hasTyped.current || isAnswered,
    isCertain: !isRemote || !hasTyped.current || answer.isCertain,
    askNow: () => {
      if (!isWaiting) ask(term);
    },
  };
};

export default useAnsweredSearch;
