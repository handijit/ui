import { act, fireEvent, render, screen } from '@testing-library/react';

import DataTable, { type DataTableColumn } from '@/components/DataTable';
import MoneyText from '@/components/MoneyText';
import UiProvider from '@/theme/UiProvider';

type Row = { id: string; name: string; note: string };

const ROWS: Row[] = [{ id: '1', name: 'Fren balatası', note: 'Uzun not' }];

const COLUMNS: DataTableColumn<Row>[] = [
  { key: 'name', label: 'Ad', render: row => row.name },
  { key: 'total', label: 'Tutar', isMoney: true, render: () => <MoneyText kurus={100} /> },
  { key: 'note', label: 'Not', isWrapped: true, render: row => row.note },
];

const CHECK: DataTableColumn<Row> = {
  key: 'check',
  label: <input type="checkbox" aria-label="Tümünü seç" />,
  title: 'Seçim',
  render: () => <input type="checkbox" aria-label="Seç" />,
};

let box = { scrollWidth: 1000, clientWidth: 600 };
let columnWidth = 80;

const table = (columns = COLUMNS, extra = {}) => (
  <DataTable
    label="Parçalar"
    columns={columns}
    rows={ROWS}
    getRowKey={row => row.id}
    testId="t"
    {...extra}
  />
);
const scroller = () => screen.getByTestId('t').querySelector('.wrapper') as HTMLElement;
const stuck = () =>
  screen
    .getAllByRole('columnheader')
    .map((cell, index) => (cell.classList.contains('sticky') ? index : -1))
    .filter(index => index >= 0);
const arrows = () => [
  screen.getByTestId('t').querySelector<HTMLElement>('.more--start'),
  screen.getByTestId('t').querySelector<HTMLElement>('.more--end'),
];

beforeEach(() => {
  box = { scrollWidth: 1000, clientWidth: 600 };
  columnWidth = 80;
  for (const name of ['scrollWidth', 'clientWidth'] as const) {
    jest.spyOn(HTMLElement.prototype, name, 'get').mockImplementation(() => box[name]);
  }
  jest
    .spyOn(HTMLElement.prototype, 'getBoundingClientRect')
    .mockImplementation(() => ({ width: columnWidth }) as DOMRect);
});

afterEach(() => jest.restoreAllMocks());

describe('DataTable: the first column stays in place (4.31)', () => {
  it('without being asked, once the table is wider than its box', () => {
    render(table());
    expect(stuck()).toEqual([0]);
    expect(screen.getAllByRole('cell')[0]).toHaveClass('sticky', 'sticky--edge');
    expect(screen.getByTestId('t').style.getPropertyValue('--ui-data-table-sticky-start')).toBe(
      '80px',
    );
  });

  it('with the selection box or the button before it', () => {
    const { unmount } = render(table([CHECK, ...COLUMNS]));
    expect(stuck()).toEqual([0, 1]);
    unmount();
    render(table([{ key: 'open', srLabel: 'Aç', render: () => '›' }, ...COLUMNS]));
    expect(stuck()).toEqual([0, 1]);
  });

  it('not when it says otherwise, or another column asks for the edge', () => {
    const [name, total, note] = COLUMNS as [
      DataTableColumn<Row>,
      DataTableColumn<Row>,
      DataTableColumn<Row>,
    ];
    const { rerender } = render(table([{ ...name, isSticky: false }, total, note]));
    expect(stuck()).toEqual([]);
    rerender(table([name, { ...total, isSticky: true }, note]));
    expect(stuck()).toEqual([1]);
    rerender(table([{ ...name, sticky: 'end' }, total, note]));
    expect(stuck()).toEqual([0]);
    expect(screen.getAllByRole('columnheader')[0]).toHaveClass('sticky--end');
  });

  it('not when it would take more than half of the box, nor in a table of buttons alone', () => {
    columnWidth = 301;
    const { unmount } = render(table());
    expect(stuck()).toEqual([]);
    unmount();
    columnWidth = 80;
    render(table([CHECK]));
    expect(stuck()).toEqual([]);
  });

  it('a table that fits, and one of children, look as they did', () => {
    box.scrollWidth = 600;
    const { unmount } = render(table());
    expect(stuck()).toEqual([]);
    expect(arrows()).toEqual([null, null]);
    expect(scroller()).not.toHaveAttribute('tabindex');
    unmount();
    box.scrollWidth = 1000;
    render(
      <DataTable label="Parçalar" columns={COLUMNS} testId="t">
        <tr>
          <td>Fren</td>
        </tr>
      </DataTable>,
    );
    expect(stuck()).toEqual([]);
  });
});

describe("DataTable: a row's buttons stay at the end (4.34)", () => {
  const PRINT: DataTableColumn<Row> = { key: 'print', srLabel: 'Yazdır', render: () => 'Yazdır' };

  it('without being asked, once the table is wider than its box', () => {
    render(table([...COLUMNS, PRINT, { ...PRINT, key: 'more' }]));
    expect(stuck()).toEqual([0, 3, 4]);
    expect(screen.getAllByRole('cell')[3]).toHaveClass('sticky--end', 'sticky--edge');
    expect(screen.getAllByRole('cell')[4]).not.toHaveClass('sticky--edge');
    expect(screen.getByTestId('t').style.getPropertyValue('--ui-data-table-sticky-end')).toBe(
      '160px',
    );
  });

  it('not when they say otherwise, nor in a table that fits', () => {
    const { unmount } = render(table([...COLUMNS, { ...PRINT, isSticky: false }]));
    expect(stuck()).toEqual([0]);
    unmount();
    box.scrollWidth = 600;
    render(table([...COLUMNS, PRINT]));
    expect(stuck()).toEqual([]);
  });

  it('before the first column where both would take more than half of the box', () => {
    columnWidth = 160;
    const { unmount } = render(table([...COLUMNS, PRINT]));
    expect(stuck()).toEqual([3]);
    unmount();
    columnWidth = 301;
    render(table([...COLUMNS, PRINT]));
    expect(stuck()).toEqual([]);
  });
});

describe('DataTable: the way to the hidden columns (4.31)', () => {
  it('an arrow stands on each side that hides columns and scrolls most of a page', () => {
    const scrollBy = jest.fn();
    HTMLElement.prototype.scrollBy = scrollBy;
    render(table());
    expect(arrows()[0]).toBeNull();
    fireEvent.click(arrows()[1] as HTMLElement);
    expect(scrollBy).toHaveBeenLastCalledWith({ left: (600 - 80) * 0.8 });

    scroller().scrollLeft = 400;
    act(() => void fireEvent.scroll(scroller()));
    expect(arrows()[1]).toBeNull();
    fireEvent.click(arrows()[0] as HTMLElement);
    expect(scrollBy).toHaveBeenLastCalledWith({ left: (600 - 80) * -0.8 });

    scroller().style.direction = 'rtl';
    fireEvent.click(arrows()[0] as HTMLElement);
    expect(scrollBy).toHaveBeenLastCalledWith({ left: (600 - 80) * 0.8 });
  });

  it('the box is reached with Tab, unless its rows are', () => {
    const { rerender } = render(table());
    expect(screen.getByRole('group', { name: 'Parçalar' })).toHaveAttribute('tabindex', '0');
    for (const arrow of arrows().filter(Boolean)) {
      expect(arrow).toHaveAttribute('tabindex', '-1');
      expect(arrow).toHaveAttribute('aria-hidden', 'true');
    }
    rerender(table(COLUMNS, { onRowActivate: () => undefined }));
    expect(scroller()).not.toHaveAttribute('tabindex');
  });
});

describe('DataTable: cells of one line and amounts (4.31)', () => {
  it('are the choice of the provider, a wrapped column its exception', () => {
    const { rerender } = render(table());
    expect(scroller()).not.toHaveClass('wrapper--one-line');
    rerender(<UiProvider hasOneLineCells>{table()}</UiProvider>);
    expect(scroller()).toHaveClass('wrapper--one-line');
    const [, total, note] = screen.getAllByRole('cell');
    expect(note).toHaveClass('cell--wrapped');
    expect(total).toHaveClass('cell--money', 'cell--end', 'cell--numeric');
  });

  it('marks what is owed, only while something is', () => {
    render(
      <>
        <MoneyText kurus={500n} isOwed testId="owed" />
        <MoneyText kurus={0} isOwed testId="closed" />
        <MoneyText kurus={null} isOwed testId="none" />
        <MoneyText kurus={500} testId="plain" />
      </>,
    );
    expect(screen.getByTestId('owed')).toHaveClass('money--owed');
    for (const id of ['closed', 'none', 'plain']) {
      expect(screen.getByTestId(id)).not.toHaveClass('money--owed');
    }
  });
});
