import { useState } from 'react';

import {
  Button,
  DataTable,
  type DataTableColumn,
  formatDate,
  MoneyText,
  UiProvider,
  UISize,
  UIVariant,
} from '../src';

type Job = {
  id: string;
  customer: string;
  work: string;
  total: number;
  paid: number;
  state: string;
  date: string;
  phone: string;
  plate: string;
  note: string;
};

const WORK = ['Fren balatası ve disk değişimi', 'Periyodik bakım', 'Klima gazı dolumu'];
const NOTE =
  'Müşteri aracı akşam alacak; arka fren hortumu bir sonraki bakımda değişecek, fiyatı söylendi.';

const JOBS: Job[] = Array.from({ length: 12 }, (_, index) => ({
  id: `j${index}`,
  customer: `Örnek Nakliyat ${index + 1} Ltd. Şti.`,
  work: WORK[index % WORK.length],
  total: 125_000 + index * 48_050,
  paid: index % 3 === 0 ? 125_000 + index * 48_050 : index * 10_000,
  state: index % 3 === 0 ? 'Teslim edildi' : 'Bekliyor',
  date: `2026-12-${String(index + 1).padStart(2, '0')}`,
  phone: '0555 000 00 00',
  plate: `41 AB ${100 + index}`,
  note: index % 2 ? NOTE : '',
}));

const COLUMNS: DataTableColumn<Job>[] = [
  { key: 'customer', label: 'Müşteri', render: job => job.customer },
  /* A program's own width, as its style sheet writes it. */
  { key: 'work', label: 'Yapılan iş', className: 'demo-own-width', render: job => job.work },
  { key: 'total', label: 'Tutar', isMoney: true, render: job => <MoneyText kurus={job.total} /> },
  { key: 'paid', label: 'Ödenen', isMoney: true, render: job => <MoneyText kurus={job.paid} /> },
  {
    key: 'left',
    label: 'Kalan borç',
    isMoney: true,
    render: job => <MoneyText kurus={job.total - job.paid} isOwed />,
  },
  { key: 'state', label: 'Durum', render: job => job.state },
  { key: 'date', label: 'Tarih', render: job => formatDate(job.date) },
  { key: 'phone', label: 'Telefon', render: job => job.phone },
  { key: 'plate', label: 'Plaka', render: job => job.plate },
  { key: 'branch', label: 'Şube', render: () => 'Merkez servis' },
  { key: 'note', label: 'Açıklama', isWrapped: true, render: job => job.note },
];

const buttons: DataTableColumn<Job> = {
  key: 'buttons',
  srLabel: 'İşlemler',
  render: job => (
    <Button
      size={UISize.SMALL}
      variant={UIVariant.SECONDARY}
      aria-label={`Yazdır: ${job.customer}`}
    >
      Yazdır
    </Button>
  ),
};

/** Eleven columns in a box that holds half of them, and three that fit. */
const WideTableDemo = () => {
  const [chosen, setChosen] = useState<string[]>([]);
  const box: DataTableColumn<Job> = {
    key: 'choose',
    srLabel: 'Seçim',
    render: job => (
      <input
        type="checkbox"
        aria-label={`${job.customer} seç`}
        checked={chosen.includes(job.id)}
        onChange={() =>
          setChosen(previous =>
            previous.includes(job.id)
              ? previous.filter(id => id !== job.id)
              : [...previous, job.id],
          )
        }
      />
    ),
  };

  return (
    <UiProvider hasOneLineCells>
      <style>
        {'.demo-own-width.demo-own-width.demo-own-width.demo-own-width { min-width: 9rem; }'}
      </style>
      <div style={{ display: 'grid', gap: 24, maxWidth: 960 }}>
        <DataTable
          testId="wide"
          label="İşler"
          columns={COLUMNS}
          rows={JOBS}
          getRowKey={job => job.id}
        />
        <DataTable
          testId="boxes"
          label="Seçilen işler"
          columns={[box, ...COLUMNS]}
          rows={JOBS.slice(0, 3)}
          getRowKey={job => job.id}
        />
        <DataTable
          testId="buttons"
          label="Düğmeli işler"
          columns={[...COLUMNS, buttons]}
          rows={JOBS.slice(0, 3)}
          getRowKey={job => job.id}
        />
        <DataTable
          testId="fits"
          label="Kısa liste"
          columns={COLUMNS.slice(0, 3)}
          rows={JOBS.slice(0, 3)}
          getRowKey={job => job.id}
        />
      </div>
    </UiProvider>
  );
};

export default WideTableDemo;
