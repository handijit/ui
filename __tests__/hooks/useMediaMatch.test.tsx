import { act, renderHook } from '@testing-library/react';

import useMediaMatch from '@/hooks/useMediaMatch';

describe('useMediaMatch', () => {
  const original = window.matchMedia;
  afterEach(() => {
    window.matchMedia = original;
  });

  it('follows the query, and stops with its component', () => {
    const listeners = new Set<(event: { matches: boolean }) => void>();
    window.matchMedia = (() => ({
      matches: true,
      addEventListener: (_type: string, listener: () => void) => listeners.add(listener),
      removeEventListener: (_type: string, listener: () => void) => listeners.delete(listener),
    })) as unknown as typeof window.matchMedia;
    const { result, unmount } = renderHook(() => useMediaMatch('(max-width: 1px)'));
    expect(result.current).toBe(true);
    act(() => listeners.forEach(listener => listener({ matches: false })));
    expect(result.current).toBe(false);
    unmount();
    expect(listeners.size).toBe(0);
  });

  it('is no match where the browser cannot tell', () => {
    window.matchMedia = undefined as unknown as typeof window.matchMedia;
    expect(renderHook(() => useMediaMatch('(max-width: 1px)')).result.current).toBe(false);
  });
});
