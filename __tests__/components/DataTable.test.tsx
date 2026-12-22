import { render, screen } from '@testing-library/react';

import DataTable, { type DataTableColumn } from '@/components/DataTable';

const COLUMNS: DataTableColumn[] = [
  { key: 'code', label: 'Kod' },
  { key: 'name', label: 'Ad' },
  { key: 'actions', srLabel: 'Eylemler' },
];

const LABELS = { emptyMessage: 'Kayıt bulunamadı.', loadingMessage: 'Yükleniyor…' };

describe('DataTable durum öncelikleri', () => {
  it('hata varken BOŞ mesajı asla çizilmez', () => {
    render(<DataTable columns={COLUMNS} {...LABELS} error="Liste yüklenemedi." />);

    expect(screen.getByRole('alert')).toHaveTextContent('Liste yüklenemedi.');
    expect(screen.queryByText(LABELS.emptyMessage)).not.toBeInTheDocument();
  });

  it('hata yükleme durumunu da bastırır', () => {
    render(<DataTable columns={COLUMNS} {...LABELS} isLoading error="Liste yüklenemedi." />);

    expect(screen.getByRole('alert')).toBeInTheDocument();
    expect(screen.queryByText(LABELS.loadingMessage)).not.toBeInTheDocument();
  });

  it('yüklenirken bayat satır çizilmez', () => {
    render(
      <DataTable columns={COLUMNS} {...LABELS} isLoading>
        <tr>
          <td>ESKI-1</td>
          <td>Eski kayıt</td>
          <td />
        </tr>
      </DataTable>,
    );

    expect(screen.getByText(LABELS.loadingMessage)).toBeInTheDocument();
    expect(screen.queryByText('ESKI-1')).not.toBeInTheDocument();
  });

  it('satır yokken boş mesajı çizilir', () => {
    render(<DataTable columns={COLUMNS} {...LABELS} />);

    expect(screen.getByText(LABELS.emptyMessage)).toBeInTheDocument();
  });

  it('satır varken hiçbir durum satırı çizilmez', () => {
    render(
      <DataTable columns={COLUMNS} {...LABELS}>
        <tr>
          <td>SP-1</td>
          <td>Fren balatası</td>
          <td />
        </tr>
      </DataTable>,
    );

    expect(screen.getByText('SP-1')).toBeInTheDocument();
    expect(screen.queryByText(LABELS.emptyMessage)).not.toBeInTheDocument();
    expect(screen.queryByText(LABELS.loadingMessage)).not.toBeInTheDocument();
  });
});

describe('DataTable sütun sözleşmesi', () => {
  it("a column of a row's buttons is as wide as they are and sits at the end (4.18.7)", () => {
    const columns: DataTableColumn<{ id: string }>[] = [
      { key: 'name', label: 'Ad', render: row => row.id },
      { key: 'pick', srLabel: 'Seç', align: 'center', render: () => 'pick' },
      { key: 'both', label: 'Durum', srLabel: 'Durum', render: () => 'both' },
      { key: 'actions', srLabel: 'İşlemler', render: () => 'actions' },
    ];
    render(<DataTable columns={columns} rows={[{ id: 'a' }]} getRowKey={row => row.id} />);
    const classOf = (text: string) => screen.getByRole('cell', { name: text }).className;

    expect(classOf('actions')).toContain('cell--actions');
    expect(classOf('actions')).toContain('cell--end');
    expect(classOf('pick')).toContain('cell--center');
    expect(classOf('pick')).not.toContain('cell--end');
    expect(classOf('both')).not.toContain('cell--actions');
    expect(screen.getByRole('columnheader', { name: 'İşlemler' }).className).toContain('cell--end');
  });

  it('durum satırının `colSpan`ı sütun sayısından türer', () => {
    const { container } = render(<DataTable columns={COLUMNS} {...LABELS} />);

    expect(container.querySelector('tbody td')).toHaveAttribute('colspan', String(COLUMNS.length));
  });

  it('görsel başlığı olmayan sütun erişilebilir ad taşır', () => {
    render(<DataTable columns={COLUMNS} {...LABELS} />);

    expect(screen.getByRole('columnheader', { name: 'Eylemler' })).toBeInTheDocument();
  });
});
