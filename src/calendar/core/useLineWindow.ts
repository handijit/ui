'use client';

import { type RefObject, useCallback, useEffect, useState } from 'react';

/** The window moves in steps, so a scroll of a few pixels draws nothing (rem). */
const STEP = 10;

/** What is drawn before the box is measured, and where there is no layout (jsdom) (rem). */
const UNMEASURED = 80;

/**
 * VIRTUALISATION of the timeline's lines: the stretch (rem) of the lines to draw, one step beyond
 * what the scroll box shows. `useVirtualList` holds rows of one height; a line here is as tall as
 * its lanes. The scale between pixels and rem is read from the drawn body, so a larger root font
 * moves nothing out of place.
 */
const useLineWindow = (
  scrollerRef: RefObject<HTMLElement | null>,
  bodyRef: RefObject<HTMLElement | null>,
  height: number,
) => {
  const [range, setRange] = useState({ from: 0, to: UNMEASURED });

  const measure = useCallback(() => {
    /* A late scroll or resize call comes after the timeline has gone. */
    if (!scrollerRef.current || !bodyRef.current) return;
    const { scrollTop, clientHeight } = scrollerRef.current;
    const drawn = bodyRef.current.getBoundingClientRect().height;
    const isMeasured = clientHeight > 0 && drawn > 0;
    const scale = isMeasured ? height / drawn : 0;
    const from = (Math.floor((scrollTop * scale) / STEP) - 1) * STEP;
    const to = isMeasured
      ? (Math.ceil(((scrollTop + clientHeight) * scale) / STEP) + 1) * STEP
      : UNMEASURED;

    setRange(current => (current.from === from && current.to === to ? current : { from, to }));
  }, [scrollerRef, bodyRef, height]);

  useEffect(() => {
    measure();
    if (typeof ResizeObserver === 'undefined') return undefined;

    const observer = new ResizeObserver(measure);
    observer.observe(scrollerRef.current as HTMLElement);

    return () => observer.disconnect();
  }, [measure, scrollerRef]);

  return { range, measure };
};

export default useLineWindow;
