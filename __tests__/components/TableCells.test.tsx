import { type ReactNode, StrictMode, useState } from 'react';

import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { axe } from 'jest-axe';

import {
  checkCell,
  DataTable,
  type DataTableColumn,
  dateCell,
  type DraftRowsOptions,
  moneyCell,
  numberCell,
  searchCell,
  type SearchCellOptions,
  selectCell,
  textCell,
  type TextCellOptions,
  UiProvider,
  useDraftRows,
} from '@/index';
import { DESKTOP, mockViewport } from '@tests/support/viewport';

import { LABELS } from '../fixtures/labels';

type Row = {
  id: string;
  name: string;
  count: number | null;
  price: number | null;
  day: string | null;
  store: 'main' | 'van' | null;
  part: string | null;
  isActive: boolean;
};
const ROW: Row = {
  id: 'a',
  name: 'Ayşe',
  count: 1234,
  price: 12_345,
  day: '2026-12-24',
  store: 'main',
  part: 'p1',
  isActive: false,
};
const STORES = [
  { value: 'main' as const, label: 'Merkez' },
  { value: 'van' as const, label: 'Araç' },
];
const PARTS = [
  { value: 'p1', label: 'Balata' },
  { value: 'p2', label: 'Disk', description: 'SP-2' },
];

type Columns = DataTableColumn<Row>[];

/** The table as an engine writes it; `rows` come back new from the save. */
const Table = ({
  columns,
  rows = [ROW],
  onRowActivate,
}: {
  columns: Columns;
  rows?: Row[];
  onRowActivate?: () => void;
}) => (
  <UiProvider labels={LABELS}>
    <DataTable
      label="Kayıtlar"
      columns={columns}
      rows={rows}
      getRowKey={row => row.id}
      onRowActivate={onRowActivate}
    />
    <button type="button">Dışarı</button>
  </UiProvider>
);

const cell = (name: RegExp) => screen.getByRole('button', { name });
const press = (key: string) => userEvent.keyboard(key);
/** A save that waits until the test answers it. */
const pending = () => {
  let answer: (value: string | null) => void = () => {};
  const onSave = jest.fn(
    () =>
      new Promise<string | null>(resolve => {
        answer = resolve;
      }),
  );
  return { onSave, answer: (value: string | null) => act(async () => answer(value)) };
};

const nameColumn = (
  onSave: (row: Row, value: string) => unknown,
  more: Partial<TextCellOptions<Row>> = {},
): DataTableColumn<Row> => ({
  key: 'name',
  label: 'Ad',
  render: row => row.name,
  edit: textCell<Row>({
    value: row => row.name,
    onSave: onSave as (row: Row, value: string) => null,
    ...more,
  }),
});

beforeEach(() => mockViewport(DESKTOP));

describe('an editable cell', () => {
  it('is a button named by its column and value, and passes axe at rest, open and refused', async () => {
    const { container } = render(<Table columns={[nameColumn(() => 'Bu ad kayıtlı.')]} />);
    expect(cell(/^Ad Ayşe$/)).toHaveAttribute('aria-description', 'Düzenlemek için basın');
    expect(await axe(container)).toHaveNoViolations();
    await userEvent.click(cell(/Ad Ayşe/));
    expect(await axe(container)).toHaveNoViolations();
    await press('Fatma{Enter}');
    const field = await screen.findByRole('textbox', { name: 'Ad' });
    expect(field).toHaveAccessibleDescription('Bu ad kayıtlı.');
    expect(field).toBeInvalid();
    expect(await axe(container)).toHaveNoViolations();
  });

  it('selects the value, trims what is typed and shows it while it is saved', async () => {
    const { onSave, answer } = pending();
    const { rerender } = render(<Table columns={[nameColumn(onSave)]} />);
    await userEvent.click(cell(/^Ad /));
    expect(screen.getByRole('textbox')).toHaveFocus();
    await press(' Fatma {Enter}');
    expect(onSave).toHaveBeenCalledTimes(1);
    expect(onSave).toHaveBeenCalledWith(ROW, 'Fatma', undefined);
    const saving = cell(/Ad Fatma/);
    expect(saving).toHaveFocus();
    expect(saving).toHaveAttribute('aria-busy', 'true');
    /* It does not open again before the answer. */
    await userEvent.click(saving);
    expect(screen.queryByRole('textbox')).toBeNull();
    await answer(null);
    expect(cell(/Ad Fatma/)).not.toHaveAttribute('aria-busy');
    rerender(<Table columns={[nameColumn(onSave)]} rows={[{ ...ROW, name: 'FATMA' }]} />);
    expect(cell(/Ad FATMA/)).toBeInTheDocument();
  });

  it('saves nothing for an unchanged value or Escape, and one time for Enter and the blur it causes', async () => {
    const onSave = jest.fn();
    render(<Table columns={[nameColumn(onSave)]} />);
    await userEvent.click(cell(/^Ad /));
    await press('{Enter}');
    await userEvent.click(cell(/^Ad /));
    await press('Ayşe');
    await userEvent.click(screen.getByText('Dışarı'));
    await userEvent.click(cell(/^Ad /));
    await press('Yanlış{Escape}');
    expect(cell(/Ad Ayşe/)).toHaveFocus();
    expect(onSave).not.toHaveBeenCalled();
  });

  it('leaves Enter and Escape to the writing system while a letter is composed', async () => {
    const onSave = jest.fn();
    render(<Table columns={[nameColumn(onSave)]} />);
    await userEvent.click(cell(/^Ad /));
    const field = screen.getByRole('textbox');
    fireEvent.keyDown(field, { key: 'Enter', isComposing: true });
    fireEvent.keyDown(field, { key: 'Escape', isComposing: true });
    expect(field).toBeInTheDocument();
  });

  it('keeps the field while another window is in front', async () => {
    const onSave = jest.fn();
    render(<Table columns={[nameColumn(onSave)]} />);
    await userEvent.click(cell(/^Ad /));
    await press('Fatma');
    fireEvent.blur(screen.getByRole('textbox'));
    expect(screen.getByRole('textbox')).toHaveValue('Fatma');
    expect(onSave).not.toHaveBeenCalled();
  });

  it('gives a sentence for a save that threw, and does not call the focus back', async () => {
    const onSave = jest.fn(async () => Promise.reject(new Error('disk')));
    render(<Table columns={[nameColumn(onSave)]} />);
    await userEvent.click(cell(/^Ad /));
    await press('Fatma');
    await userEvent.click(screen.getByText('Dışarı'));
    expect(await screen.findByRole('alert')).toHaveTextContent('Kaydedilemedi, yeniden deneyin.');
    expect(screen.getByRole('textbox')).toHaveValue('Fatma');
    expect(screen.getByText('Dışarı')).toHaveFocus();
  });

  it('is closed for a row that may not change, and shows a hint when it is empty', () => {
    render(
      <Table
        columns={[
          nameColumn(jest.fn(), { canEdit: row => row.id === 'b', placeholder: 'Ad yazın' }),
        ]}
        rows={[ROW, { ...ROW, id: 'b', name: '' }]}
      />,
    );
    expect(screen.getAllByRole('button', { name: /^Ad/ })).toHaveLength(1);
    expect(cell(/Ad Ad yazın/)).toBeInTheDocument();
  });

  it('saves what was typed when its row is taken away, but not a refused or a half value', async () => {
    const onSave = jest.fn<string | null, [Row, string]>(() => null);
    const columns = [nameColumn(onSave)];
    const { rerender } = render(
      <StrictMode>
        <Table columns={columns} />
      </StrictMode>,
    );
    await userEvent.click(cell(/^Ad /));
    await press('Fatma');
    rerender(
      <StrictMode>
        <Table columns={columns} rows={[]} />
      </StrictMode>,
    );
    expect(onSave).toHaveBeenCalledTimes(1);

    onSave.mockReturnValue('Olmaz.');
    rerender(<Table columns={columns} />);
    await userEvent.click(cell(/^Ad /));
    await press('Zehra{Enter}');
    await screen.findByRole('alert');
    onSave.mockClear();
    rerender(<Table columns={columns} rows={[]} />);
    expect(onSave).not.toHaveBeenCalled();
  });

  it('opens from anywhere in its cell and never opens the record', async () => {
    const onRowActivate = jest.fn();
    render(
      <Table
        onRowActivate={onRowActivate}
        rows={[ROW, { ...ROW, id: 'b', name: 'Can' }]}
        columns={[
          nameColumn(jest.fn(), { canEdit: row => row.id === 'a' }),
          { key: 'id', title: 'No', render: row => row.id },
        ]}
      />,
    );
    /* Only the active row's cells are stops of the Tab key. */
    expect(cell(/Ad Ayşe/)).not.toHaveAttribute('tabindex');
    fireEvent.click(cell(/Ad Ayşe/).closest('td') as HTMLElement);
    expect(screen.getByRole('textbox')).toHaveFocus();
    expect(onRowActivate).not.toHaveBeenCalled();
    await press('{Escape}');
    fireEvent.click(screen.getByText('Can'));
    expect(onRowActivate).toHaveBeenCalledTimes(1);
    expect(cell(/Ad Ayşe/)).toHaveAttribute('tabindex', '-1');
    act(() => screen.getByText('Dışarı').focus());
    act(() => cell(/Ad Ayşe/).focus());
    expect(cell(/Ad Ayşe/)).not.toHaveAttribute('tabindex');
  });

  it('marks in the heading what is edited, what is not and what nobody decided', () => {
    render(
      <Table
        columns={[
          nameColumn(jest.fn()),
          { key: 'total', label: 'Tutar', isMoney: true, readOnly: 'computed' },
          { key: 'count', label: 'Adet', isNumeric: true },
          { key: 'day', label: 'Gün' },
        ]}
      />,
    );
    expect(
      screen.getAllByRole('columnheader').map(heading => heading.getAttribute('data-ui-edit')),
    ).toEqual(['yes', 'computed', 'missing', null]);
  });
});

describe('Tab', () => {
  it('goes to the next and the previous editable cell and leaves the table at its edges', async () => {
    const onSave = jest.fn(() => null);
    const columns: Columns = [
      nameColumn(onSave),
      { key: 'id', label: 'No', render: row => row.id },
      {
        key: 'count',
        label: 'Adet',
        isNumeric: true,
        render: row => row.count,
        edit: numberCell({ suffix: 'kg', value: row => row.count, onSave: () => null }),
      },
    ];
    render(<Table columns={columns} />);
    await userEvent.click(cell(/^Ad /));
    await press('Fatma{Tab}');
    expect(onSave).toHaveBeenCalledTimes(1);
    expect(screen.getByRole('textbox', { name: 'Adet' })).toHaveFocus();
    await press('{Shift>}{Tab}{/Shift}');
    expect(screen.getByRole('textbox', { name: 'Ad' })).toHaveFocus();
    await press('{Tab}{Tab}');
    /* Where the focus goes on is the browser's: `e2e/table-cells.spec.ts`. */
    expect(screen.queryByRole('textbox')).toBeNull();
  });
});

describe('each kind of cell', () => {
  it('a number keeps its scale, refuses a half one and may be emptied', async () => {
    const { onSave, answer } = pending();
    render(
      <Table
        columns={[
          {
            key: 'count',
            label: 'Miktar',
            render: row => row.count,
            edit: numberCell({ scaleDigits: 4, value: row => row.count, onSave }),
          },
        ]}
      />,
    );
    await userEvent.click(cell(/Miktar/));
    await press('1.250.0{Enter}');
    expect(screen.getByRole('alert')).toHaveTextContent('Bu değer okunamadı, yeniden yazın.');
    expect(screen.getByRole('textbox')).toHaveFocus();
    await userEvent.clear(screen.getByRole('textbox'));
    expect(screen.queryByRole('alert')).toBeNull();
    await press('2,5{Enter}');
    expect(onSave).toHaveBeenLastCalledWith(ROW, 25_000, undefined);
    expect(cell(/Miktar 2,5$/)).toBeInTheDocument();
    await answer('Stok yetmiyor.');
    await userEvent.clear(screen.getByRole('textbox'));
    await press('{Enter}');
    expect(onSave).toHaveBeenLastCalledWith(ROW, null, undefined);
  });

  it('an amount shows its currency while it is saved', async () => {
    const { onSave } = pending();
    const money = (currency?: string): Columns => [
      {
        key: 'price',
        label: 'Fiyat',
        render: row => row.price,
        edit: moneyCell({ minorDigits: 2, currency, value: row => row.price, onSave }),
      },
    ];
    const { unmount } = render(<Table columns={money('TL')} />);
    await userEvent.click(cell(/Fiyat/));
    await press('1500{Enter}');
    expect(cell(/Fiyat 1\.500,00 TL/)).toBeInTheDocument();
    unmount();
    const second = render(<Table columns={money()} />);
    await userEvent.click(cell(/Fiyat/));
    await press('7{Enter}');
    expect(cell(/Fiyat 7,00$/)).toBeInTheDocument();
    second.unmount();
    render(<Table columns={money('TL')} />);
    await userEvent.click(cell(/Fiyat/));
    await userEvent.clear(screen.getByRole('textbox'));
    await press('{Enter}');
    expect(cell(/Fiyat$/)).toBeInTheDocument();
  });

  it('a day is an ISO date or none', async () => {
    const { onSave } = pending();
    const columns: Columns = [
      {
        key: 'day',
        label: 'Gün',
        render: row => row.day,
        edit: dateCell({ value: row => row.day, onSave }),
      },
    ];
    render(<Table columns={columns} rows={[ROW, { ...ROW, id: 'b', day: null }]} />);
    const [first, second] = screen.getAllByRole('button', { name: /^Gün/ });
    await userEvent.click(first);
    fireEvent.change(screen.getByLabelText('Gün', { selector: 'input' }), {
      target: { value: '2027-01-02' },
    });
    await press('{Enter}');
    expect(onSave).toHaveBeenLastCalledWith(ROW, '2027-01-02', undefined);
    expect(first).toHaveTextContent('02.01.2027');
    await userEvent.click(second);
    fireEvent.change(screen.getByLabelText('Gün', { selector: 'input' }), {
      target: { value: '2027-01-02' },
    });
    fireEvent.change(screen.getByLabelText('Gün', { selector: 'input' }), {
      target: { value: '' },
    });
    await press('{Enter}');
    expect(onSave).toHaveBeenCalledTimes(1);
  });

  it('a number under the least one stays open as typed and is not saved', async () => {
    const { onSave } = pending();
    render(
      <Table
        columns={[
          {
            key: 'count',
            label: 'Miktar',
            render: row => row.count,
            edit: numberCell({ scaleDigits: 4, min: 1, value: row => row.count, onSave }),
          },
        ]}
      />,
    );
    await userEvent.click(cell(/^Miktar/));
    await press('0{Enter}');
    const input = screen.getByLabelText('Miktar', { selector: 'input' });
    expect(input).toHaveValue('0');
    expect(input).toHaveAttribute('aria-invalid', 'true');
    expect(input).toHaveAccessibleDescription();
    expect(onSave).not.toHaveBeenCalled();
  });

  it('a model year is not grouped, a time and an emptied day are kept as they are', async () => {
    const { onSave } = pending();
    render(
      <Table
        columns={[
          {
            key: 'count',
            label: 'Yıl',
            render: row => row.count,
            edit: numberCell({ isGrouped: false, value: row => row.count, onSave }),
          },
          {
            key: 'day',
            label: 'Saat',
            render: () => '09:00',
            edit: dateCell({ type: 'time', value: () => '09:00', onSave }),
          },
          {
            key: 'end',
            label: 'Bitiş',
            render: row => row.day,
            edit: dateCell({ type: 'datetime-local', value: () => '2026-12-24T09:00', onSave }),
          },
        ]}
      />,
    );
    await userEvent.click(cell(/^Yıl/));
    await press('2019{Enter}');
    expect(cell(/^Yıl 2019$/)).toBeInTheDocument();
    for (const [label, value] of [
      ['Saat', '10:30'],
      ['Bitiş', ''],
    ]) {
      await userEvent.click(cell(new RegExp(`^${label}`)));
      fireEvent.change(screen.getByLabelText(label, { selector: 'input' }), { target: { value } });
      await press('{Enter}');
      expect(onSave).toHaveBeenLastCalledWith(ROW, value || null, undefined);
    }
    expect(cell(/^Saat 10:30$/)).toBeInTheDocument();
  });

  it('a list opens with its cell, a choice saves it', async () => {
    const { onSave, answer } = pending();
    const columns = (options: Parameters<typeof selectCell<Row, 'main' | 'van'>>[0]['options']) => [
      {
        key: 'store',
        label: 'Depo',
        render: (row: Row) => STORES.find(store => store.value === row.store)?.label,
        edit: selectCell<Row, 'main' | 'van'>({ options, value: row => row.store, onSave }),
      },
    ];
    const { rerender } = render(<Table columns={columns(STORES)} />);
    await userEvent.click(cell(/Depo Merkez/));
    await userEvent.click(screen.getByRole('option', { name: 'Araç' }));
    expect(onSave).toHaveBeenLastCalledWith(ROW, 'van', undefined);
    expect(cell(/Depo Araç/)).toHaveFocus();
    await answer('Depo kapalı.');
    /* Refused: the field waits with the choice, its list does not open by itself. */
    expect(screen.getByRole('combobox')).toHaveFocus();
    expect(screen.queryByRole('listbox')).toBeNull();
    await press('{Escape}');

    rerender(<Table columns={columns(() => STORES)} />);
    await userEvent.click(cell(/Depo Merkez/));
    await press('{Tab}');
    expect(screen.queryByRole('combobox')).toBeNull();
    await userEvent.click(cell(/Depo Merkez/));
    await userEvent.click(screen.getByRole('option', { name: 'Araç' }));
    expect(cell(/Depo van/)).toBeInTheDocument();
  });

  it('a check box turns and saves with one press, one save at a time', async () => {
    const { onSave, answer } = pending();
    render(
      <Table
        columns={[
          {
            key: 'isActive',
            label: 'Aktif',
            edit: checkCell({ value: row => row.isActive, onSave }),
          },
        ]}
      />,
    );
    const box = screen.getByRole('checkbox', { name: 'Aktif' });
    await userEvent.click(box);
    await userEvent.click(box);
    expect(onSave).toHaveBeenCalledTimes(1);
    expect(onSave).toHaveBeenCalledWith(ROW, true, undefined);
    expect(box).toBeChecked();
    await answer('Yetkili gerekli.');
    expect(box).not.toBeChecked();
    expect(box).toHaveAccessibleDescription('Yetkili gerekli.');
    fireEvent.blur(box);
    expect(screen.getByRole('alert')).toBeInTheDocument();
    await userEvent.click(screen.getByText('Dışarı'));
    expect(screen.queryByRole('alert')).toBeNull();
    await userEvent.click(box);
    await answer(null);
    expect(box).toBeChecked();
  });

  it('a check box of a row that is not active is no stop of the Tab key', () => {
    render(
      <Table
        onRowActivate={jest.fn()}
        rows={[ROW, { ...ROW, id: 'b' }]}
        columns={[
          {
            key: 'isActive',
            label: 'Aktif',
            edit: checkCell({ value: row => row.isActive, onSave: () => null }),
          },
        ]}
      />,
    );
    expect(screen.getAllByRole('checkbox').map(box => box.getAttribute('tabindex'))).toEqual([
      null,
      '-1',
    ]);
  });
});

const partColumn = (
  more: Partial<SearchCellOptions<Row, (typeof PARTS)[number]>> = {},
): DataTableColumn<Row> => ({
  key: 'part',
  label: 'Parça',
  render: row => PARTS.find(part => part.value === row.part)?.label ?? row.part,
  edit: searchCell<Row, (typeof PARTS)[number]>({
    value: row => row.part,
    valueLabel: row => row.part ?? '',
    options: PARTS,
    labels: { placeholder: 'Parça seçin' },
    onSave: () => null,
    set: (row, part) => ({ ...row, part }),
    ...more,
  }),
});

describe('a searched cell', () => {
  it('filters its own list, gives the option and opens the next cell', async () => {
    const onSave = jest.fn(() => null);
    render(<Table columns={[partColumn({ onSave }), nameColumn(jest.fn())]} />);
    await userEvent.click(cell(/Parça Balata/));
    await waitFor(() => expect(screen.getByRole('combobox', { name: 'Parça' })).toHaveFocus());
    await press('disk{Enter}');
    expect(onSave).toHaveBeenCalledWith(ROW, 'p2', PARTS[1]);
    expect(screen.getByRole('textbox', { name: 'Ad' })).toHaveFocus();
  });

  it('shows the label while it is saved also without `set`', async () => {
    const { onSave } = pending();
    render(<Table columns={[partColumn({ onSave, set: undefined, freeLabel: 'Eklenir' })]} />);
    await userEvent.click(cell(/Parça/));
    await userEvent.click(await screen.findByRole('option', { name: /Disk/ }));
    expect(cell(/Parça Disk/)).toHaveFocus();
  });

  it('is marked when its row holds a value the column does not name', () => {
    const rows = [
      { ...ROW, id: 'named' },
      { ...ROW, id: 'unnamed', part: 'p9' },
      { ...ROW, id: 'dash', part: 'p8' },
      { ...ROW, id: 'none', part: null },
    ];
    const names: Record<string, string> = { p1: 'Balata', p8: '–' };
    render(
      <Table
        rows={rows}
        columns={[{ ...partColumn(), render: row => names[row.part ?? ''] ?? '' }]}
      />,
    );
    const marked = screen
      .getAllByRole('button', { name: /^Parça/ })
      .map(button => button.hasAttribute('data-ui-cell-unsaid'));
    expect(marked).toEqual([false, true, true, false]);
  });

  it('takes the value away with the cross', async () => {
    const onSave = jest.fn(() => null);
    render(<Table columns={[partColumn({ onSave, isClearable: true })]} />);
    await userEvent.click(cell(/Parça/));
    await userEvent.click(screen.getByRole('button', { name: 'Temizle' }));
    expect(onSave).toHaveBeenCalledWith(ROW, null, null);
    expect(screen.queryByRole('combobox')).toBeNull();
  });

  it('takes what is typed as it is', async () => {
    const { onSave } = pending();
    render(
      <Table
        rows={[{ ...ROW, part: 'eski' }]}
        columns={[partColumn({ onSave, set: undefined, freeLabel: 'Yazdığınız gibi eklenir' })]}
      />,
    );
    await userEvent.click(cell(/Parça eski/));
    expect(await screen.findByRole('option', { name: 'eski' })).toBeInTheDocument();
    await press('civata');
    await userEvent.click(await screen.findByText('Yazdığınız gibi eklenir'));
    expect(onSave).toHaveBeenCalledWith(expect.anything(), 'civata', null);
    expect(cell(/Parça civata/)).toBeInTheDocument();
  });

  /** The caller's list, answered when the test says so. */
  const Remote = ({ onSave }: { onSave: jest.Mock }) => {
    const [state, setState] = useState({ options: PARTS.slice(0, 1), isLoading: false });
    return (
      <>
        <Table
          columns={[
            partColumn({
              ...state,
              onSave,
              onSearch: () => setState(current => ({ ...current, isLoading: true })),
            }),
            nameColumn(jest.fn()),
          ]}
        />
        <button
          type="button"
          onClick={() => setState({ options: PARTS.slice(1), isLoading: false })}
        >
          Bulundu
        </button>
        <button type="button" onClick={() => setState({ options: [], isLoading: false })}>
          Bulunamadı
        </button>
      </>
    );
  };
  const answer = (name: string) => fireEvent.click(screen.getByText(name));

  it('takes the answer after the person went on, without calling the focus back', async () => {
    const onSave = jest.fn(() => null);
    render(<Remote onSave={onSave} />);
    await userEvent.click(cell(/Parça/));
    await waitFor(() => expect(screen.getByRole('combobox', { name: 'Parça' })).toHaveFocus());
    await press('sp-2{Enter}{Tab}');
    expect(screen.getByRole('textbox', { name: 'Ad' })).toHaveFocus();
    answer('Bulundu');
    await waitFor(() => expect(onSave).toHaveBeenCalledWith(ROW, 'p2', PARTS[1]));
    expect(screen.getByRole('textbox', { name: 'Ad' })).toHaveFocus();
  });

  it('keeps a text nothing is found for, says so and calls nobody back', async () => {
    const onSave = jest.fn(() => null);
    render(<Remote onSave={onSave} />);
    await userEvent.click(cell(/Parça/));
    await waitFor(() => expect(screen.getByRole('combobox', { name: 'Parça' })).toHaveFocus());
    await press('yok{Enter}');
    answer('Bulunamadı');
    expect(screen.getByRole('combobox', { name: 'Parça' })).toHaveFocus();
    await press('la{Enter}{Tab}');
    answer('Bulunamadı');
    const field = screen.getByRole('combobox', { name: 'Parça' });
    await waitFor(() => expect(field).toHaveAccessibleDescription(/Listeden seçin/));
    expect(field).toHaveValue('yokla');
    expect(screen.getByRole('textbox', { name: 'Ad' })).toHaveFocus();
    expect(onSave).not.toHaveBeenCalled();
    /* Coming back goes on with the text; Escape gives the cell its value back. */
    await press('{Shift>}{Tab}{/Shift}');
    expect(field).toHaveFocus();
    await press('{Escape}');
    expect(cell(/Parça Balata/)).toHaveFocus();
    expect(onSave).not.toHaveBeenCalled();
  });

  it('left with the one row its text means, saves it and opens the cell Tab went to', async () => {
    const onSave = jest.fn(() => null);
    render(
      <Table
        columns={[
          nameColumn(jest.fn()),
          partColumn({ onSave }),
          { ...nameColumn(jest.fn()), key: 'b' },
        ]}
      />,
    );
    await userEvent.click(cell(/Parça/));
    await press('disk{Shift>}{Tab}{/Shift}');
    expect(onSave).toHaveBeenCalledWith(ROW, 'p2', PARTS[1]);
    expect(screen.getAllByRole('textbox')).toHaveLength(1);
    expect(screen.getAllByRole('button', { name: /^Ad / })).toHaveLength(1);
    expect(screen.getByRole('textbox')).toHaveFocus();
  });

  it.each([
    ['fren', []],
    ['ön fren', [[ROW, 'f1', { value: 'f1', label: 'Ön fren balatası' }]]],
    ['conta', [[ROW, 'conta', null]]],
  ])('left with "%s", where a text may be taken as it is', async (text, calls) => {
    const onSave = jest.fn(() => null);
    const options = [
      { value: 'f1', label: 'Ön fren balatası' },
      { value: 'f2', label: 'Fren diski' },
    ];
    render(<Table columns={[partColumn({ onSave, options, freeLabel: 'Eklenir' })]} />);
    await userEvent.click(cell(/Parça/));
    await press(text);
    await press('{Tab}');
    /* Several rows: whether one of them or the text is meant is the person's to say. */
    expect(onSave.mock.calls).toEqual(calls);
  });

  it('left by a press elsewhere takes its row and leaves the focus there', async () => {
    const onSave = jest.fn(() => null);
    render(<Table columns={[partColumn({ onSave }), nameColumn(jest.fn())]} />);
    await userEvent.click(cell(/Parça/));
    await press('disk');
    await userEvent.click(screen.getByText('Dışarı'));
    expect(onSave).toHaveBeenCalledTimes(1);
    expect(screen.getByText('Dışarı')).toHaveFocus();
    expect(screen.queryByRole('textbox')).toBeNull();
  });

  it('holds nobody: Tab leaves a table whose last cell has a text of no row', async () => {
    render(<Table columns={[partColumn()]} />);
    await userEvent.click(cell(/Parça/));
    await press('yok{Tab}');
    expect(screen.getByText('Dışarı')).toHaveFocus();
    expect(screen.getByRole('combobox')).toHaveValue('yok');
  });

  it('a list of more than seven is typed in too', async () => {
    const onSave = jest.fn(() => null);
    const stores = [...'ABCDEFGH'].map(letter => ({ value: letter, label: `Depo ${letter}` }));
    render(
      <Table
        columns={[
          {
            key: 'store',
            label: 'Yer',
            render: row => row.store,
            edit: selectCell<Row, string>({ options: stores, value: row => row.store, onSave }),
          },
        ]}
      />,
    );
    await userEvent.click(cell(/Yer/));
    await press('zz{Tab}');
    expect(screen.getByRole('combobox')).toHaveAccessibleDescription(/Listeden seçin/);
    expect(onSave).not.toHaveBeenCalled();
    await userEvent.click(screen.getByRole('combobox'));
    await userEvent.clear(screen.getByRole('combobox'));
    await press('depo c{Enter}');
    expect(onSave).toHaveBeenCalledWith(ROW, 'C', undefined);
  });
});

describe('new rows', () => {
  const BLANK: Row = { ...ROW, id: '', name: '', part: null };
  const Lines = ({
    rows = [],
    onSettled = () => undefined,
    ...options
  }: Partial<DraftRowsOptions<Row>> & {
    rows?: Row[];
    onSettled?: (isSaved: boolean) => void;
  }) => {
    const drafts = useDraftRows<Row>({
      blank: () => BLANK,
      missing: row => (row.name ? null : 'Adı yazın.'),
      onSave: () => null,
      ...options,
    });
    return (
      <>
        <button type="button" onClick={drafts.add}>
          Satır ekle
        </button>
        <button type="button" onClick={() => void drafts.settle().then(onSettled)}>
          Teslim et
        </button>
        <output>{String(drafts.hasUnsaved)}</output>
        <DataTable
          label="Satırlar"
          rows={rows}
          draftRows={drafts}
          columns={[
            nameColumn(jest.fn(), { set: (row, name) => ({ ...row, name }) }),
            {
              key: 'isActive',
              label: 'Aktif',
              edit: checkCell<Row>({
                value: row => row.isActive,
                onSave: () => null,
                set: (row, isActive) => ({ ...row, isActive }),
              }),
            },
            /* No `set`: only read in a new row. */
            {
              key: 'count',
              label: 'Adet',
              render: row => row.count,
              edit: numberCell<Row>({ value: row => row.count, onSave: () => null }),
            },
            { key: 'actions', srLabel: 'İşlemler', render: () => 'Sil' },
          ]}
        />
      </>
    );
  };
  const show = (table: ReactNode) => render(<UiProvider labels={LABELS}>{table}</UiProvider>);
  const add = () => userEvent.click(screen.getByText('Satır ekle'));
  const leave = () => userEvent.click(document.body);
  const lines = () => within(screen.getByRole('table')).getAllByRole('row').length - 1;

  it('adds an empty row at each press, opens its first cell and saves none of them', async () => {
    const onSave = jest.fn();
    show(<Lines onSave={onSave} />);
    expect(screen.getByText('Kayıt yok')).toBeInTheDocument();
    await add();
    expect(screen.queryByText('Kayıt yok')).toBeNull();
    expect(screen.getByRole('textbox', { name: 'Ad' })).toHaveFocus();
    await add();
    await leave();
    expect(lines()).toBe(2);
    expect(onSave).not.toHaveBeenCalled();
    expect(screen.getByRole('status')).toHaveTextContent('false');
    await userEvent.click(screen.getAllByRole('button', { name: 'Satırı kaldır' })[0]);
    expect(lines()).toBe(1);
  });

  it('says what is missing, then saves once when the row is left complete', async () => {
    const { onSave, answer } = pending();
    show(<Lines onSave={onSave} />);
    await add();
    await press('{Tab}');
    expect(screen.getByRole('checkbox')).toHaveFocus();
    await press(' ');
    expect(screen.getByRole('status')).toHaveTextContent('true');
    fireEvent.blur(screen.getByRole('checkbox'));
    await leave();
    expect(await screen.findByRole('alert')).toHaveTextContent('Adı yazın.');
    expect(onSave).not.toHaveBeenCalled();

    await userEvent.click(cell(/^Ad/));
    await press('Fatma{Enter}');
    expect(screen.queryByRole('alert')).toBeNull();
    expect(onSave).not.toHaveBeenCalled();
    /* A press on the row beside its fields does not leave it. */
    await userEvent.click(screen.getByText('1234'));
    expect(cell(/Ad Fatma/)).toHaveFocus();
    await leave();
    await waitFor(() => expect(onSave).toHaveBeenCalledTimes(1));
    expect(onSave).toHaveBeenCalledWith({ ...BLANK, name: 'Fatma', isActive: true });
    expect(cell(/Ad Fatma/)).toBeDisabled();
    expect(screen.getByRole('checkbox')).toBeDisabled();
    await answer('Bu ad kayıtlı.');
    expect(screen.getByRole('alert')).toHaveTextContent('Bu ad kayıtlı.');
    await userEvent.click(cell(/Ad Fatma/));
    await leave();
    await waitFor(() => expect(onSave).toHaveBeenCalledTimes(2));
    await answer(null);
    expect(screen.queryByRole('button', { name: 'Satırı kaldır' })).toBeNull();
  });

  it('is saved without a rule of its own as soon as something is typed, and may throw', async () => {
    show(<Lines missing={undefined} onSave={async () => Promise.reject(new Error('disk'))} />);
    await add();
    await press('Can');
    await leave();
    expect(await screen.findByRole('alert')).toHaveTextContent('Kaydedilemedi, yeniden deneyin.');
  });

  it('is waited for by the button that ends the work, and saved once', async () => {
    let answer: (message: string | null) => void = () => undefined;
    const onSave = jest.fn(() => new Promise<string | null>(resolve => (answer = resolve)));
    const onSettled = jest.fn();
    show(<Lines onSave={onSave} onSettled={onSettled} />);
    const finish = () => userEvent.click(screen.getByText('Teslim et'));

    await finish();
    expect(onSettled).toHaveBeenLastCalledWith(true);

    await add();
    await press('Balata');
    onSettled.mockClear();
    /* Pressed straight from the open cell: the row was not left before. */
    await finish();
    await act(async () => new Promise(resolve => setTimeout(resolve, 5)));
    expect(onSave).toHaveBeenCalledTimes(1);
    expect(onSettled).not.toHaveBeenCalled();
    await act(async () => answer('Kaydedilemedi.'));
    expect(onSettled).toHaveBeenLastCalledWith(false);

    await finish();
    await act(async () => answer(null));
    expect(onSave).toHaveBeenCalledTimes(2);
    expect(onSettled).toHaveBeenLastCalledWith(true);
    expect(screen.queryByRole('button', { name: 'Balata' })).toBeNull();
  });

  it('keeps the work open while a row says what is missing', async () => {
    const onSave = jest.fn(() => null);
    const onSettled = jest.fn();
    show(<Lines missing={() => 'Fiyatı yazın.'} onSave={onSave} onSettled={onSettled} />);
    await add();
    await press('Balata');
    await userEvent.click(screen.getByText('Teslim et'));
    expect(onSettled).toHaveBeenLastCalledWith(false);
    expect(onSave).not.toHaveBeenCalled();
    expect(screen.getByRole('alert')).toHaveTextContent('Fiyatı yazın.');
  });

  it('does not take a change of window for leaving the row', async () => {
    const onSave = jest.fn();
    show(<Lines onSave={onSave} />);
    await add();
    await add();
    await press('Can{Enter}');
    fireEvent.blur(cell(/Ad Can/));
    await new Promise(resolve => setTimeout(resolve, 5));
    expect(onSave).not.toHaveBeenCalled();
  });

  it('is complete by an answer that comes after the row was left', async () => {
    const onSave = jest.fn();
    const Late = () => {
      const drafts = useDraftRows<Row>({
        blank: () => BLANK,
        missing: row => (row.part ? null : 'Parçayı seçin.'),
        onSave,
      });
      const [state, setState] = useState({ options: PARTS.slice(0, 1), isLoading: false });
      return (
        <>
          <button type="button" onClick={drafts.add}>
            Satır ekle
          </button>
          <button
            type="button"
            onClick={() => setState({ options: PARTS.slice(1), isLoading: false })}
          >
            Bulundu
          </button>
          <DataTable
            rows={[]}
            draftRows={drafts}
            columns={[
              partColumn({
                ...state,
                onSearch: () => setState(current => ({ ...current, isLoading: true })),
              }),
            ]}
          />
        </>
      );
    };
    show(<Late />);
    await add();
    await waitFor(() => expect(screen.getByRole('combobox', { name: 'Parça' })).toHaveFocus());
    await press('sp-2{Enter}');
    act(() => screen.getByText('Bulundu').focus());
    await act(async () => new Promise(resolve => setTimeout(resolve, 5)));
    expect(onSave).not.toHaveBeenCalled();
    fireEvent.click(screen.getByText('Bulundu'));
    await waitFor(() => expect(onSave).toHaveBeenCalledWith({ ...BLANK, part: 'p2' }));
  });
});

/* "fren ayar" and Enter left the person on the quantity, which was 1 already; the empty price came after it. */
describe('a choice in a new row (4.33)', () => {
  const Lines = ({ price }: { price: number | null }) => {
    const drafts = useDraftRows<Row>({
      blank: () => ({ ...ROW, id: 'new', part: null, count: 1, price: null, name: '' }),
      missing: () => 'Eksik.',
      onSave: () => null,
    });

    return (
      <UiProvider labels={LABELS}>
        <button type="button" onClick={drafts.add}>
          Satır ekle
        </button>
        <DataTable
          label="Satırlar"
          columns={[
            {
              key: 'part',
              label: 'Parça',
              render: row => row.part,
              edit: searchCell<Row>({
                value: row => row.part,
                valueLabel: row => row.part ?? '',
                onSave: () => null,
                options: PARTS,
                labels: { placeholder: 'Parça seçin' },
                set: (row, part) => ({ ...row, part, price }),
              }),
            },
            {
              key: 'count',
              label: 'Miktar',
              render: row => row.count,
              edit: numberCell<Row>({
                value: row => row.count,
                onSave: () => null,
                set: (row, count) => ({ ...row, count }),
              }),
            },
            {
              key: 'price',
              label: 'Fiyat',
              render: row => row.price,
              edit: moneyCell<Row>({
                value: row => row.price,
                onSave: () => null,
                set: (row, next) => ({ ...row, price: next }),
                minorDigits: 2,
              }),
            },
            {
              key: 'name',
              label: 'İskonto',
              render: row => row.name,
              edit: textCell<Row>({
                value: row => row.name,
                onSave: () => null,
                set: (row, name) => ({ ...row, name }),
              }),
            },
          ]}
          rows={[]}
          draftRows={drafts}
        />
      </UiProvider>
    );
  };

  it.each([
    [null, 'Fiyat'],
    [5000, 'Miktar'],
  ])('with a price of %s goes on to %s', async (price, field) => {
    render(<Lines price={price} />);
    await userEvent.click(screen.getByRole('button', { name: 'Satır ekle' }));
    await waitFor(() => expect(screen.getByRole('combobox', { name: 'Parça' })).toHaveFocus());
    await press('disk{Enter}');
    expect(await screen.findByRole('textbox', { name: field })).toHaveFocus();
  });
});

/* An expired license closed the buttons and left every cell open: what was typed was refused by the program. */
describe('while nothing may be written (4.33)', () => {
  const REASON = 'Lisansınızın süresi doldu.';
  const onSave = jest.fn(() => null);
  beforeEach(() => onSave.mockClear());

  const COLUMNS: Columns = [
    nameColumn(onSave),
    {
      key: 'count',
      label: 'Adet',
      render: row => String(row.count),
      edit: numberCell<Row>({ value: row => row.count, onSave }),
    },
    {
      key: 'price',
      label: 'Fiyat',
      render: row => `${String(row.price)} kuruş`,
      edit: moneyCell<Row>({ value: row => row.price, onSave, minorDigits: 2 }),
    },
    {
      key: 'day',
      label: 'Gün',
      render: row => row.day,
      edit: dateCell<Row>({ value: row => row.day, onSave }),
    },
    {
      key: 'store',
      label: 'Depo',
      render: row => (row.store === 'main' ? 'Merkez' : 'Araç'),
      edit: selectCell<Row, 'main' | 'van'>({ value: row => row.store, onSave, options: STORES }),
    },
    {
      key: 'part',
      label: 'Parça',
      render: () => 'Balata',
      edit: searchCell<Row>({
        value: row => row.part,
        valueLabel: () => 'Balata',
        onSave,
        options: PARTS,
        onSearch: () => {},
        labels: { placeholder: 'Parça seçin' },
      }),
    },
    {
      key: 'isActive',
      label: 'Etkin',
      render: () => 'kapalı satır',
      edit: checkCell<Row>({
        value: row => row.isActive,
        onSave,
        canEdit: row => row.id !== 'b',
      }),
    },
    {
      key: 'own',
      label: 'Kendi hücresi',
      render: () => 'düz yazı',
      edit: { draw: () => <button type="button">Elle yazılmış</button> },
    },
  ];
  const locked = (table: ReactNode, reason = REASON) => (
    <UiProvider labels={LABELS} readOnlyReason={reason}>
      {table}
    </UiProvider>
  );

  it('reads every kind of cell, says why on each, and opens the row instead', async () => {
    const open = jest.fn();
    const { container } = render(
      locked(
        <DataTable
          label="Kayıtlar"
          columns={COLUMNS}
          rows={[ROW, { ...ROW, id: 'b' }]}
          getRowKey={row => row.id}
          onRowActivate={open}
        />,
      ),
    );
    const [first, second] = screen.getAllByRole('row').slice(1) as [HTMLElement, HTMLElement];
    expect(within(first).queryByRole('button')).toBeNull();
    const cells = within(first).getAllByRole('cell');
    expect(cells.map(each => each.textContent)).toEqual([
      'Ayşe',
      '1234',
      '12345 kuruş',
      '2026-12-24',
      'Merkez',
      'Balata',
      '',
      'düz yazı',
    ]);
    for (const each of cells) expect(each).toHaveAttribute('title', REASON);
    const box = within(first).getByRole('checkbox', { name: 'Etkin' });
    expect(box).toBeDisabled();
    expect(box).toHaveAttribute('aria-description', REASON);
    expect(within(second).queryByRole('checkbox')).toBeNull();
    expect(within(second).getByText('kapalı satır')).toBeInTheDocument();
    await userEvent.click(cells[0] as HTMLElement);
    expect(open).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole('textbox')).toBeNull();
    expect(onSave).not.toHaveBeenCalled();
    expect(await axe(container)).toHaveNoViolations();
  });

  it('leaves out a table that writes nothing itself, and opens again with the license', () => {
    const table = (isAlwaysEditable: boolean) => (
      <DataTable
        label="Kayıtlar"
        columns={[nameColumn(onSave)]}
        rows={[ROW]}
        isAlwaysEditable={isAlwaysEditable}
      />
    );
    const { rerender } = render(locked(table(true)));
    expect(cell(/^Ad Ayşe$/)).toBeEnabled();
    expect(screen.getAllByRole('cell')[0]).not.toHaveAttribute('title');
    rerender(locked(table(false)));
    expect(screen.queryByRole('button')).toBeNull();
    rerender(locked(table(false), ''));
    expect(cell(/^Ad Ayşe$/)).toBeEnabled();
  });

  it('opens no new row; one already typed into stays, closed', async () => {
    const Lines = ({ isAlwaysEditable = false }: { isAlwaysEditable?: boolean }) => {
      const drafts = useDraftRows<Row>({
        blank: () => ({ ...ROW, id: 'new', name: '' }),
        missing: () => 'Eksik.',
        onSave,
        isAlwaysEditable,
      });

      return (
        <>
          <button type="button" onClick={drafts.add}>
            Satır ekle
          </button>
          <DataTable
            label="Satırlar"
            columns={[nameColumn(onSave, { set: (row, name) => ({ ...row, name }) })]}
            rows={[]}
            draftRows={drafts}
            isAlwaysEditable={isAlwaysEditable}
          />
        </>
      );
    };
    const add = () => userEvent.click(screen.getByRole('button', { name: 'Satır ekle' }));
    const { rerender, unmount } = render(locked(<Lines />, ''));
    await add();
    await press('Fatma{Enter}');
    rerender(locked(<Lines />));
    expect(cell(/^Ad Fatma$/)).toBeDisabled();
    await add();
    expect(screen.getAllByRole('button', { name: /^Ad / })).toHaveLength(1);
    unmount();
    render(locked(<Lines isAlwaysEditable />));
    await add();
    expect(screen.getByRole('textbox', { name: 'Ad' })).toHaveFocus();
  });
});
