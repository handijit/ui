import { marqueeDuration, shouldAutoplay, wrapIndex } from '@/helpers/autoplay.helper';
import { aspectRatioStyle } from '@/helpers/carousel.helper';

describe('shouldAutoplay (3.14)', () => {
  const still = { isPaused: false, isHovered: false, hasFocus: false };

  it('moves when nothing holds it, visibility unknown counting as visible', () => {
    expect(shouldAutoplay(still)).toBe(true);
    expect(shouldAutoplay({ ...still, isVisible: true, isDocumentHidden: false })).toBe(true);
  });

  it.each([
    ['the pause button', { isPaused: true }],
    ['a resting pointer', { isHovered: true }],
    ['the keyboard focus', { hasFocus: true }],
    ['being off screen', { isVisible: false }],
    ['a hidden document', { isDocumentHidden: true }],
  ])('holds still for %s', (_reason, state) => {
    expect(shouldAutoplay({ ...still, ...state })).toBe(false);
  });
});

describe('wrapIndex', () => {
  it.each([
    [0, 1, 3, 1],
    [2, 1, 3, 0],
    [0, -1, 3, 2],
    [1, 5, 3, 0],
    [0, -4, 3, 2],
    [0, 1, 0, 0],
  ])('%i stepped by %i among %i → %i', (index, step, count, expected) => {
    expect(wrapIndex(index, step, count)).toBe(expected);
  });
});

describe('marqueeDuration', () => {
  it('is the width over the speed', () => {
    expect(marqueeDuration(600, 60)).toBe(10);
  });

  it('is 0 (no movement) until the width and the speed are known', () => {
    expect(marqueeDuration(0, 60)).toBe(0);
    expect(marqueeDuration(600, 0)).toBe(0);
  });
});

describe('aspectRatioStyle', () => {
  it('fills every step from the one below, from 16 / 9 without a base', () => {
    expect(aspectRatioStyle({ md: '21 / 9', xl: 3 })).toEqual({
      '--ui-hero-ratio-base': '16 / 9',
      '--ui-hero-ratio-sm': '16 / 9',
      '--ui-hero-ratio-md': '21 / 9',
      '--ui-hero-ratio-lg': '21 / 9',
      '--ui-hero-ratio-xl': '3',
    });
  });
});
