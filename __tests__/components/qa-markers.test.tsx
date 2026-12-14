import { render, screen } from '@testing-library/react';

import DataTable from '@/components/DataTable';
import ExportActions from '@/components/ExportActions';
import FileUpload from '@/components/FileUpload';
import MoneyText from '@/components/MoneyText';
import Price from '@/components/Price';
import ReadOnlyValue from '@/components/ReadOnlyValue';
import RecordHeader from '@/components/RecordHeader';
import UiProvider from '@/theme/UiProvider';
import { LABELS } from '@tests/fixtures/labels';

/*
 * 3.26: the markers the design standard's check (`@handijitcom/qa`) reads, and two findings of the
 * template pilot. Each is a contract: a QA rule depends on it.
 */

describe('data-qa-native: a control that opens an operating-system dialog', () => {
  it('marks the file picker and the print button, and nothing else of the export row', () => {
    render(
      <UiProvider labels={LABELS}>
        <FileUpload
          label="Belge ekle"
          files={[]}
          onSelect={jest.fn()}
          onRemove={jest.fn()}
          removeLabel="Kaldır"
          dropLabel="ya da sürükleyin"
        />
        <ExportActions onPrint={jest.fn()} onExcel={jest.fn()} />
        <ExportActions onPrint={jest.fn()} isIconOnly testId="icons" />
      </UiProvider>,
    );

    expect(document.querySelector('input[type="file"]')).toHaveAttribute('data-qa-native', '');
    expect(document.querySelector('label[data-qa-native]')).not.toBeNull();
    const native = [...document.querySelectorAll('button[data-qa-native]')];
    expect(native).toHaveLength(2);
    expect(screen.getAllByRole('button', { name: /Excel/ })[0]).not.toHaveAttribute(
      'data-qa-native',
    );
  });
});

describe('data-qa-kind="money": an amount on screen', () => {
  it('marks MoneyText, Price and a money column of DataTable, written with its currency', () => {
    render(
      <UiProvider labels={LABELS}>
        <MoneyText kurus={106800} testId="money" />
        <Price value="1.068,00" testId="price" />
        <DataTable
          label="Tutarlar"
          rows={[{ id: '1', total: 106800, count: 3 }]}
          getRowKey={row => row.id}
          columns={[
            {
              key: 'total',
              label: 'Tutar',
              isMoney: true,
              render: row => <MoneyText kurus={row.total} />,
            },
            { key: 'count', label: 'Adet', isNumeric: true, render: row => row.count },
          ]}
        />
      </UiProvider>,
    );

    expect(screen.getByTestId('money')).toHaveTextContent('1.068,00 TL');
    expect(screen.getByTestId('money')).toHaveAttribute('data-qa-kind', 'money');
    expect(screen.getByTestId('price')).toHaveAttribute('data-qa-kind', 'money');
    const cells = screen.getAllByRole('cell');
    expect(cells[0]).toHaveAttribute('data-qa-kind', 'money');
    expect(cells[0]?.className).toContain('cell--numeric');
    expect(cells[1]).not.toHaveAttribute('data-qa-kind');
  });

  it('reads an empty amount as "–" and keeps another currency', () => {
    render(
      <>
        <MoneyText kurus={null} testId="empty" />
        <MoneyText kurus={5n} currency="USD" testId="usd" />
      </>,
    );

    expect(screen.getByTestId('empty')).toHaveTextContent('–');
    expect(screen.getByTestId('usd')).toHaveTextContent('0,05 USD');
  });
});

describe('template pilot findings', () => {
  it('a record title inside an application frame is a level-2 heading', () => {
    render(<RecordHeader title="34 ABC 123" headingLevel={2} />);

    expect(screen.getByRole('heading', { level: 2, name: '34 ABC 123' })).toBeInTheDocument();
  });

  it('a read-only value sits as the canvas draws it: 6px under its label, on a 40px line', () => {
    const { readFileSync } = jest.requireActual<typeof import('node:fs')>('node:fs');
    const sheet = readFileSync('src/components/ReadOnlyValue/index.module.scss', 'utf8');

    render(<ReadOnlyValue label="Kayıt" value="14.12.2026" />);
    expect(sheet).toMatch(/gap: calc\(#\{\$space-1\} \+ 2px\);/);
    expect(sheet).toMatch(/min-height: 40px;/);
  });
});
