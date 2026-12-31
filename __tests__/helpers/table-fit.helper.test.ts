import {
  fitColumns,
  type FitColumn,
  pageStop,
  trimColumns,
} from '../../src/helpers/table-fit.helper';

const of = (...widths: number[]): FitColumn[] => widths.map(width => ({ width }));
const total = (columns: readonly FitColumn[], widths: ReadonlyMap<number, number>, last: number) =>
  columns
    .slice(0, last + 1)
    .reduce((sum, { width }, index) => sum + (widths.get(index) ?? width), 0);

describe('fitColumns', () => {
  it('fills the box up to the first column it would cut, by the widths', () => {
    const columns = of(100, 300, 200, 400);
    const fit = fitColumns(columns, 700, 20)!;
    expect(fit.last).toBe(2);
    expect([...fit.widths]).toEqual([
      [0, 113],
      [1, 340],
      [2, 247],
    ]);
    expect(total(columns, fit.widths, 2)).toBe(700);
  });

  it('a column with no room for the arrow goes past the edge itself', () => {
    const columns = of(200, 200, 200, 400);
    const fit = fitColumns(columns, 610, 20)!;
    expect(fit.last).toBe(1);
    expect(total(columns, fit.widths, 1)).toBe(610);
  });

  it('what stays at the end takes its part of the box; it, boxes and buttons are not widened', () => {
    const columns: FitColumn[] = [
      { width: 40, side: 'start', isRigid: true },
      { width: 160, side: 'start' },
      ...of(100, 100, 300),
      { width: 80, side: 'end', isRigid: true },
    ];
    const fit = fitColumns(columns, 600, 20)!;
    expect([...fit.widths.keys()]).toEqual([2, 3]);
    expect(total(columns, fit.widths, fit.last)).toBe(520);
  });

  it('the arrow never stands on a column of buttons', () => {
    const columns: FitColumn[] = [...of(200, 200), { width: 60, isRigid: true }, ...of(500)];
    expect(fitColumns(columns, 500, 20)!.last).toBe(1);
  });

  it('leaves a table that fits, and one with a single whole column in sight', () => {
    expect(fitColumns(of(100, 200), 300, 20)).toBeNull();
    expect(fitColumns(of(200, 300), 390, 20)).toBeNull();
    expect(fitColumns(of(400, 300), 390, 20)).toBeNull();
  });
});

describe('pageStop', () => {
  const starts = [0, 150, 320, 500, 900];

  it('goes to the farthest column that begins within the page', () => {
    expect(pageStop(starts, 0, 400)).toBe(320);
    expect(pageStop(starts, 500, -400)).toBe(150);
  });

  it('goes the page itself inside a column wider than it, and never before the first', () => {
    expect(pageStop(starts, 500, 300)).toBe(800);
    expect(pageStop([], 100, -300)).toBe(0);
  });
});

describe('trimColumns', () => {
  it('shares a few pixels among the sides between the columns', () => {
    expect(trimColumns(864, 862, 7)).toBe(0.17);
    expect(trimColumns(886, 862, 7)).toBe(2);
  });

  it('nothing for a table that fits, is far too wide or has one column', () => {
    expect(trimColumns(863, 862, 7)).toBe(0);
    expect(trimColumns(887, 862, 7)).toBe(0);
    expect(trimColumns(900, 862, 1)).toBe(0);
  });
});
