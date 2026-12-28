'use client';

import { useEffect, useState } from 'react';

/**
 * Whether a media query matches, followed live. `false` on the server and on the first client
 * render, so the server's HTML and the hydration agree; the effect corrects it.
 */
const useMediaMatch = (query: string): boolean => {
  const [isMatch, setIsMatch] = useState(false);

  useEffect(() => {
    if (typeof window.matchMedia !== 'function') return;

    const list = window.matchMedia(query);
    setIsMatch(list.matches);

    const handleChange = (event: MediaQueryListEvent) => setIsMatch(event.matches);
    list.addEventListener('change', handleChange);
    return () => list.removeEventListener('change', handleChange);
  }, [query]);

  return isMatch;
};

export default useMediaMatch;
