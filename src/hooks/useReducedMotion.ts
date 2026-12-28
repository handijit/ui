'use client';

import useMediaMatch from './useMediaMatch';

/**
 * The reader asked the system for less motion (3.14), followed live. `false` until the first effect:
 * it is corrected before anything starts to move (moving components wait for their first
 * measurement anyway).
 */
const useReducedMotion = (): boolean => useMediaMatch('(prefers-reduced-motion: reduce)');

export default useReducedMotion;
