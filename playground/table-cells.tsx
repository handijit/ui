import { useState } from 'react';

import {
  Button,
  checkCell,
  type ComboboxOption,
  DataTable,
  type DataTableColumn,
  dateCell,
  formatDate,
  formatMoney,
  IconButton,
  moneyCell,
  numberCell,
  searchCell,
  selectCell,
  textCell,
  useDraftRows,
} from '../src';

type Line = {
  id: string;
  part: string | null;
  partName: string;
  /** In 1/10.000. */
  quantity: number | null;
  price: number | null;
  date: string | null;
  store: 'main' | 'van' | null;
  isWarranty: boolean;
  note: string;
};

type PartOption = ComboboxOption & { price: number };

const PARTS: PartOption[] = Array.from({ length: 300 }, (_, index) => ({
  value: `p${index}`,
  label: `${['Fren balatası', 'Fren diski', 'Yağ filtresi', 'Hava filtresi'][index % 4]} ${index}`,
  description: `SP-${String(index).padStart(5, '0')}`,
  price: 10_000 + index * 125,
}));

const STORES = [
  { value: 'main' as const, label: 'Merkez depo' },
  { value: 'van' as const, label: 'Servis aracı' },
];

const lineOf = (index: number): Line => ({
  id: `l${index}`,
  part: `p${index}`,
  partName: PARTS[index].label,
  quantity: 10_000 * (index + 1),
  price: PARTS[index].price,
  date: `2026-12-${String(index + 1).padStart(2, '0')}`,
  store: index % 2 ? 'van' : 'main',
  isWarranty: index % 3 === 0,
  note: index === 1 ? '' : `Not ${index}`,
});

const wait = (ms: number) => new Promise(resolve => window.setTimeout(resolve, ms));

const quantityText = (quantity: number | null) =>
  quantity === null ? '' : String(quantity / 10_000).replace('.', ',');

/** `?solo=TableCells`: the lines of a work order, for `e2e/table-cells.spec.ts`. */
const TableCellsDemo = () => {
  const [lines, setLines] = useState(() => Array.from({ length: 5 }, (_, index) => lineOf(index)));
  const [log, setLog] = useState<string[]>([]);
  const [search, setSearch] = useState({ query: '', isLoading: false });
  const say = (entry: string) => setLog(entries => [...entries, entry]);

  const find = async (query: string) => {
    setSearch({ query, isLoading: true });
    await wait(150);
    setSearch(current => (current.query === query ? { query, isLoading: false } : current));
  };
  const found = PARTS.filter(part =>
    `${part.label} ${part.description}`
      .toLocaleLowerCase('tr')
      .includes(search.query.toLocaleLowerCase('tr')),
  ).slice(0, 20);

  const saveCell =
    <K extends keyof Line>(key: K, more?: (option: PartOption | null) => Partial<Line>) =>
    async (line: Line, value: Line[K], option?: PartOption | null) => {
      say(`${line.id}.${key}=${value}`);
      await wait(150);
      if (key === 'price' && Number(value) > 1_000_000) return 'Fiyat 10.000 TL’yi geçemez.';
      setLines(current =>
        current.map(item =>
          item.id === line.id ? { ...item, [key]: value, ...more?.(option ?? null) } : item,
        ),
      );
      return null;
    };

  const withPart = (value: string | null, option: PartOption | null): Partial<Line> => ({
    part: option ? value : null,
    partName: option?.label ?? value ?? '',
  });

  const columns: DataTableColumn<Line>[] = [
    {
      key: 'part',
      label: 'Parça',
      render: line => line.partName,
      edit: searchCell<Line, PartOption>({
        value: line => line.part ?? (line.partName || null),
        valueLabel: line => line.partName,
        options: found,
        onSearch: query => void find(query),
        isLoading: search.isLoading,
        labels: { placeholder: 'Parça seçin', searchPlaceholder: 'Parça adı ya da numarası' },
        freeLabel: 'Yazdığınız gibi eklenir',
        onSave: async (line, value, option) => {
          say(`${line.id}.part=${value}/${option?.value ?? 'elle'}`);
          await wait(150);
          setLines(current =>
            current.map(item =>
              item.id === line.id ? { ...item, ...withPart(value, option) } : item,
            ),
          );
        },
        set: (line, value, option) => ({
          ...line,
          ...withPart(value, option),
          price: option?.price ?? line.price,
        }),
      }),
    },
    {
      key: 'quantity',
      label: 'Miktar',
      isNumeric: true,
      render: line => quantityText(line.quantity),
      edit: numberCell({
        scaleDigits: 4,
        value: line => line.quantity,
        onSave: saveCell('quantity'),
        set: (line, quantity) => ({ ...line, quantity }),
      }),
    },
    {
      key: 'price',
      label: 'Birim fiyat',
      isMoney: true,
      render: line => line.price !== null && formatMoney(line.price),
      edit: moneyCell({
        minorDigits: 2,
        currency: 'TL',
        value: line => line.price,
        canEdit: line => line.id !== 'l4',
        onSave: saveCell('price'),
        set: (line, price) => ({ ...line, price }),
      }),
    },
    {
      key: 'date',
      label: 'Tarih',
      render: line => line.date && formatDate(line.date),
      edit: dateCell({
        value: line => line.date,
        onSave: saveCell('date'),
        set: (line, date) => ({ ...line, date }),
      }),
    },
    {
      key: 'store',
      label: 'Depo',
      render: line => STORES.find(store => store.value === line.store)?.label,
      edit: selectCell({
        options: STORES,
        placeholder: 'Depo seçin',
        value: line => line.store,
        onSave: saveCell('store'),
        set: (line, store) => ({ ...line, store }),
      }),
    },
    {
      key: 'isWarranty',
      label: 'Garanti',
      edit: checkCell({
        value: line => line.isWarranty,
        onSave: saveCell('isWarranty'),
        set: (line, isWarranty) => ({ ...line, isWarranty }),
      }),
    },
    {
      key: 'note',
      label: 'Not',
      render: line => line.note,
      edit: textCell({
        placeholder: 'Not ekleyin',
        value: line => line.note,
        onSave: saveCell('note'),
        set: (line, note) => ({ ...line, note }),
      }),
    },
    {
      key: 'total',
      label: 'Tutar',
      isMoney: true,
      readOnly: 'computed',
      render: line => formatMoney(((line.price ?? 0) * (line.quantity ?? 0)) / 10_000),
    },
    {
      key: 'actions',
      srLabel: 'Eylemler',
      render: line => (
        <IconButton
          size="sm"
          label={`${line.partName} satırını sil`}
          icon="×"
          onClick={() => setLines(current => current.filter(item => item !== line))}
        />
      ),
    },
  ];

  const drafts = useDraftRows<Line>({
    blank: () => ({
      ...lineOf(0),
      id: '',
      part: null,
      partName: '',
      quantity: 10_000,
      price: null,
      note: '',
    }),
    missing: line => (line.partName ? null : 'Parçayı seçin.'),
    onSave: async line => {
      say(`yeni=${line.partName}/${line.quantity}/${line.price}`);
      await wait(150);
      setLines(current => [...current, { ...line, id: `l${current.length}` }]);
    },
  });

  return (
    <div>
      {/* Above the table: there it neither moves down with the rows nor hides under an open list. */}
      <p data-testid="outside">Yedek parçalar</p>
      <Button onClick={drafts.add}>Parça ekle</Button>
      <DataTable
        label="Parçalar"
        columns={columns}
        rows={lines}
        getRowKey={line => line.id}
        draftRows={drafts}
        onRowActivate={line => say(`aç=${line.id}`)}
      />
      <pre data-testid="log">{log.join('\n')}</pre>
    </div>
  );
};

export default TableCellsDemo;
