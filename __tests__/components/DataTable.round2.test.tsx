import { act, fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import DataTable, { type DataTableColumn, measureSticky } from '@/components/DataTable';
import DataTableColumnMenu from '@/components/DataTableColumnMenu';
import { productColumns, type ProductRowData } from '@/components/ProductRow';
import UiProvider from '@/theme/UiProvider';
import { LABELS } from '@tests/fixtures/labels';

type Row = { id: string; code: string; name: string };

const ROWS: Row[] = [
  { id: '1', code: 'A-1', name: 'Fren balatası' },
  { id: '2', code: 'B-2', name: 'Ön far' },
];

const COLUMNS: DataTableColumn<Row>[] = [
  { key: 'image', label: 'Görsel', sticky: 'start', render: () => '·' },
  { key: 'code', label: 'Kod', isSticky: true, render: row => row.code },
  { key: 'name', label: 'Ad', render: row => row.name },
  {
    key: 'qty',
    label: <span>Adet</span>,
    title: 'Adet',
    render: () => <input aria-label="Adet" />,
  },
  {
    key: 'action',
    srLabel: 'Eylem',
    sticky: 'end',
    render: () => <button type="button">Ekle</button>,
  },
];

const widthOf = (element: Element) => (element.tagName === 'TH' ? 80 : 0);

describe('measureSticky (3.10)', () => {
  it('stacks start columns from the start edge and end columns from the end edge', () => {
    expect(measureSticky(COLUMNS as DataTableColumn<never>[], [40, 120, 300, 90, 160])).toEqual({
      offsets: { image: 0, code: 40, action: 0 },
      start: 160,
      end: 160,
    });
    expect(measureSticky(COLUMNS as DataTableColumn<never>[], [])).toEqual({
      offsets: { image: 0, code: 0, action: 0 },
      start: 0,
      end: 0,
    });
  });
});

describe('DataTable sticky columns and scroll shadows (3.10)', () => {
  const original = globalThis.ResizeObserver;
  let observed: (() => void) | null = null;

  beforeEach(() => {
    class Stub {
      constructor(private readonly callback: () => void) {
        observed = () => this.callback();
      }
      observe() {}
      disconnect() {}
    }
    globalThis.ResizeObserver = Stub as unknown as typeof ResizeObserver;
    jest.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(function (
      this: HTMLElement,
    ) {
      return { width: widthOf(this) } as DOMRect;
    });
  });

  afterEach(() => {
    globalThis.ResizeObserver = original;
    observed = null;
    jest.restoreAllMocks();
  });

  it('marks the columns that stay off paper (3.18)', () => {
    render(
      <DataTable
        columns={[
          { key: 'name', label: 'Ad', render: (row: Row) => row.name },
          { key: 'go', srLabel: 'Ayrıntı', isPrintHidden: true, render: () => '›' },
        ]}
        rows={ROWS}
        getRowKey={row => row.id}
      />,
    );
    const [name, go] = screen.getAllByRole('columnheader');

    expect(name).not.toHaveClass('cell--print-hidden');
    expect(go).toHaveClass('cell--print-hidden');
    expect(screen.getAllByRole('cell')[1]).toHaveClass('cell--print-hidden');
  });

  it('pins the start and end columns at their measured offsets, the edges ruled', () => {
    render(<DataTable columns={COLUMNS} rows={ROWS} getRowKey={row => row.id} testId="t" />);
    const [image, code, name, , action] = screen.getAllByRole('columnheader');

    expect(image).toHaveClass('sticky');
    expect(image).not.toHaveClass('sticky--edge');
    expect(image?.style.insetInlineStart).toBe('0');
    expect(code).toHaveClass('sticky', 'sticky--edge');
    expect(code?.style.insetInlineStart).toBe('80px');
    expect(name).not.toHaveClass('sticky');
    expect(name?.getAttribute('style')).toBeNull();
    expect(action).toHaveClass('sticky', 'sticky--end', 'sticky--edge');
    expect(action?.style.insetInlineEnd).toBe('0');
    const frame = screen.getByTestId('t');
    expect(frame).toHaveClass('scrollFrame', 'scrollFrame--sticky');
    expect(frame.style.getPropertyValue('--ui-data-table-sticky-start')).toBe('160px');
    expect(frame.style.getPropertyValue('--ui-data-table-sticky-end')).toBe('80px');
    expect(frame.querySelectorAll('.shade')).toHaveLength(2);
  });

  it('shows a shadow on each side while content is hidden there', () => {
    render(<DataTable columns={COLUMNS} rows={ROWS} testId="t" />);
    const frame = screen.getByTestId('t');
    const scroller = frame.querySelector('.wrapper') as HTMLElement;
    Object.defineProperty(scroller, 'scrollWidth', { configurable: true, value: 1000 });
    Object.defineProperty(scroller, 'clientWidth', { configurable: true, value: 600 });

    act(() => observed?.());
    expect(frame).not.toHaveClass('scrollFrame--start');
    expect(frame).toHaveClass('scrollFrame--end');

    scroller.scrollLeft = 400;
    fireEvent.scroll(scroller);
    expect(frame).toHaveClass('scrollFrame--start');
    expect(frame).not.toHaveClass('scrollFrame--end');

    /* The same measurement again changes nothing. */
    act(() => observed?.());
    expect(frame).toHaveClass('scrollFrame--start');
  });

  it('a table without sticky columns has no sticky frame, and the menu table keeps its frame', () => {
    const plain = COLUMNS.map(({ sticky: _sticky, isSticky: _isSticky, ...column }) => column);
    const { rerender } = render(<DataTable columns={plain} rows={ROWS} testId="t" />);

    expect(screen.getByTestId('t')).not.toHaveClass('scrollFrame--sticky');

    rerender(
      <DataTable columns={plain} rows={ROWS} testId="t" columnMenu={<DataTableColumnMenu />} />,
    );
    expect(screen.getByTestId('t').querySelector('.scrollFrame')).not.toBeNull();
  });
});

describe('DataTable row activation (3.10)', () => {
  it('never activates the row from a field, a widget or an ignored area, nor while text is selected', async () => {
    const onRowActivate = jest.fn();
    render(
      <DataTable
        columns={[
          ...COLUMNS,
          {
            key: 'note',
            label: 'Not',
            render: () => (
              <span data-ui-row-ignore>
                <span>yok say</span>
              </span>
            ),
          },
          {
            key: 'spin',
            label: 'Kutu',
            render: () => <span role="spinbutton" aria-valuenow={1} />,
          },
        ]}
        rows={ROWS}
        onRowActivate={onRowActivate}
      />,
    );

    await userEvent.click(screen.getAllByRole('textbox', { name: 'Adet' })[0] as HTMLElement);
    await userEvent.click(screen.getAllByRole('button', { name: 'Ekle' })[0] as HTMLElement);
    await userEvent.click(screen.getAllByText('yok say')[0] as HTMLElement);
    await userEvent.click(screen.getAllByRole('spinbutton')[0] as HTMLElement);
    expect(onRowActivate).not.toHaveBeenCalled();

    const selection = jest
      .spyOn(window, 'getSelection')
      .mockReturnValue({ toString: () => 'A-1' } as Selection);
    await userEvent.click(screen.getByText('A-1'));
    expect(onRowActivate).not.toHaveBeenCalled();
    selection.mockRestore();

    await userEvent.click(screen.getByText('Ön far'));
    expect(onRowActivate).toHaveBeenCalledWith(ROWS[1], 1);
  });
});

describe('DataTable default columns, names and loading rows (3.10)', () => {
  it('starts from the default column state and names columns by their title in the menu', async () => {
    const onColumnStateChange = jest.fn();
    render(
      <UiProvider labels={LABELS}>
        <DataTable
          columns={COLUMNS}
          rows={ROWS}
          defaultColumnState={{ order: [], hidden: ['name'] }}
          onColumnStateChange={onColumnStateChange}
          columnMenu={<DataTableColumnMenu />}
        />
      </UiProvider>,
    );

    expect(screen.queryByRole('columnheader', { name: 'Ad' })).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Sütunlar' }));
    const menu = screen.getByRole('dialog');
    expect(within(menu).getByRole('checkbox', { name: 'Adet' })).toBeChecked();
    expect(within(menu).getByRole('checkbox', { name: 'Eylem' })).toBeChecked();
    await userEvent.click(within(menu).getByRole('checkbox', { name: 'Ad' }));
    expect(onColumnStateChange).toHaveBeenCalledWith({ order: [], hidden: [] });
    expect(screen.getByRole('columnheader', { name: 'Ad' })).toBeInTheDocument();
  });

  it('draws placeholder rows in its columns while loading and still reads the sentence', () => {
    const { container } = render(
      <UiProvider labels={LABELS}>
        <DataTable columns={COLUMNS} rows={[]} isLoading skeletonRows={3} />
      </UiProvider>,
    );
    const rows = container.querySelectorAll('tbody tr');

    expect(rows).toHaveLength(3);
    expect(rows[0]).not.toHaveAttribute('aria-hidden');
    expect(rows[1]).toHaveAttribute('aria-hidden', 'true');
    expect(rows[0]?.querySelectorAll('td')).toHaveLength(COLUMNS.length);
    expect(screen.getByRole('status')).toHaveTextContent('Yükleniyor');
    expect(rows[0]?.querySelector('td')).toHaveClass('sticky');
  });
});

describe('productColumns (3.10)', () => {
  type Item = { id: string };
  const product = (): ProductRowData => ({
    name: 'Ön far',
    href: '/far',
    partNumber: '428959612',
    image: <img src="t.png" alt="" />,
    preview: <img src="big.png" alt="" />,
    price: '₺1.221,80',
  });

  it('pins image and part number to the start, the action to the end; extra money and favourite columns', async () => {
    const columns = productColumns<Item>({
      product,
      listPrice: () => '₺1.490,00',
      discount: () => '%18',
      favorite: () => <button type="button">Favori</button>,
      action: () => <button type="button">Ekle</button>,
      labels: { price: 'Net' },
    });

    expect(columns.map(column => column.key)).toEqual([
      'image',
      'partNumber',
      'name',
      'brand',
      'stock',
      'price',
      'listPrice',
      'discount',
      'favorite',
      'action',
    ]);
    expect(columns.filter(column => column.sticky === 'start').map(column => column.key)).toEqual([
      'image',
      'partNumber',
    ]);
    expect(columns.find(column => column.key === 'action')?.sticky).toBe('end');

    render(
      <UiProvider labels={LABELS}>
        <DataTable columns={columns} rows={[{ id: '1' }]} columnMenu={<DataTableColumnMenu />} />
      </UiProvider>,
    );
    expect(screen.getByRole('columnheader', { name: 'Liste' })).toBeInTheDocument();
    expect(screen.getByRole('columnheader', { name: 'İskonto' })).toBeInTheDocument();
    expect(screen.getByRole('cell', { name: '%18' })).toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: 'Sütunlar' }));
    const names = within(screen.getByRole('dialog'))
      .getAllByRole('checkbox')
      .map(box => box.getAttribute('aria-label') ?? box.closest('label')?.textContent);
    expect(names).toEqual([
      'Görsel',
      'Parça no',
      'Ürün',
      'Marka',
      'Stok',
      'Net',
      'Liste',
      'İskonto',
      'Favori',
      'Sepete ekle',
    ]);
  });

  it('names the visitor’s merged column too', () => {
    const columns = productColumns<Item>({ product, signIn: () => 'Giriş yapın' });
    const access = columns.find(column => column.key === 'access');

    expect(typeof access?.title === 'function' && access.title(LABELS)).toBe('Fiyat ve stok');
  });
});
