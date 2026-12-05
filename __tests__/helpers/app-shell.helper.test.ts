import { countFittingItems, findActiveHref, matchesPath } from '@/helpers/app-shell.helper';

describe('matchesPath', () => {
  it.each([
    ['/orders', '/orders', true],
    ['/orders', '/orders/42', true],
    ['/orders/', '/orders', true],
    ['/orders', '/orders/?tab=open#top', true],
    ['/orders?status=open', '/orders', true],
    ['/orders', '/orders-archive', false],
    ['/orders/42', '/orders', false],
    ['/', '/', true],
    ['/', '/orders', false],
  ])('%s against %s → %s', (href, current, expected) => {
    expect(matchesPath(href, current)).toBe(expected);
  });
});

describe('findActiveHref', () => {
  const hrefs = ['/panel', '/panel/orders', '/panel/orders/new', '/'];

  it('picks the longest matching link', () => {
    expect(findActiveHref(hrefs, '/panel/orders/42')).toBe('/panel/orders');
    expect(findActiveHref(hrefs, '/panel/orders/new')).toBe('/panel/orders/new');
    expect(findActiveHref(hrefs, '/panel/settings')).toBe('/panel');
  });

  it('keeps the first of two equally long matches', () => {
    expect(findActiveHref(['/a', '/a/'], '/a')).toBe('/a');
  });

  it('has no active link without a path or a match', () => {
    expect(findActiveHref(hrefs, undefined)).toBeUndefined();
    expect(findActiveHref(hrefs, '/elsewhere')).toBeUndefined();
  });
});

describe('countFittingItems (3.14)', () => {
  it('keeps every item when they fit, gaps included', () => {
    expect(countFittingItems([100, 100, 100], 316, 80, 8)).toBe(3);
  });

  it('counts the gaps: one pixel short moves the last item into "More"', () => {
    expect(countFittingItems([100, 100, 100], 315, 80, 8)).toBe(2);
  });

  it('keeps as many as fit beside the "More" button', () => {
    // 80 (More) + 8 + 100 + 8 + 100 = 296 ≤ 300; a third would need 404.
    expect(countFittingItems([100, 100, 100, 100], 300, 80, 8)).toBe(2);
  });

  it('stops at the first item that does not fit, in order', () => {
    expect(countFittingItems([50, 400, 50], 300, 60)).toBe(1);
  });

  it('leaves only "More" when not even the first item fits beside it', () => {
    expect(countFittingItems([200, 200], 250, 80)).toBe(0);
  });

  it('keeps every item in a row with no room measured (not laid out, or hidden)', () => {
    expect(countFittingItems([0, 0, 0], 0, 0, 4)).toBe(3);
    expect(countFittingItems([120, 120], 0, 80)).toBe(2);
    expect(countFittingItems([], 0, 0)).toBe(0);
  });
});
