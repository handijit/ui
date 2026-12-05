'use client';

import { useEffect, useState } from 'react';

const QUERY = '(prefers-reduced-motion: reduce)';

/**
 * The reader asked the system for less motion (3.14), followed live. `false` on the server and
 * on the first client render, so the server's HTML and the hydration agree; the effect corrects it
 * before anything starts to move (moving components wait for their first measurement anyway).
 */
const useReducedMotion = (): boolean => {
  const [isReduced, setIsReduced] = useState(false);

  useEffect(() => {
    if (typeof window.matchMedia !== 'function') return;

    const query = window.matchMedia(QUERY);
    setIsReduced(query.matches);

    const handleChange = (event: MediaQueryListEvent) => setIsReduced(event.matches);
    query.addEventListener('change', handleChange);
    return () => query.removeEventListener('change', handleChange);
  }, []);

  return isReduced;
};

export default useReducedMotion;
