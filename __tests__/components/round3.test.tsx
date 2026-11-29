import { render, screen } from '@testing-library/react';

import AddToCart from '@/components/AddToCart';
import Card from '@/components/Card';
import DataTable from '@/components/DataTable';
import Drawer from '@/components/Drawer';
import FacetSection from '@/components/FacetSection';
import Panel from '@/components/Panel';
import { productColumns } from '@/components/ProductRow';
import { TableScroller } from '@/components/Table';
import VehicleTypeTile from '@/components/VehicleTypeTile';
import UiProvider from '@/theme/UiProvider';
import { LABELS } from '@tests/fixtures/labels';

describe('Drawer size="xl" (3.11)', () => {
  /* The scroll lock restores the page position on close; jsdom has no `scrollTo`. */
  beforeEach(() => {
    jest.spyOn(window, 'scrollTo').mockImplementation(() => {});
  });

  afterEach(() => jest.restoreAllMocks());

  it('draws the 960px quick-view panel', () => {
    const { unmount } = render(
      <UiProvider labels={LABELS}>
        <Drawer isOpen onClose={() => {}} title="Hızlı bakış" size="xl" testId="d">
          İçerik
        </Drawer>
      </UiProvider>,
    );

    expect(screen.getByTestId('d')).toHaveClass('drawer', 'drawer--xl', 'drawer--end');
    unmount();
  });
});

describe('FacetSection media (3.11)', () => {
  const media = (name: string) => <VehicleTypeTile name={name} src={`${name}.png`} size="xs" />;

  it.each(['checkbox', 'radio', 'link'] as const)(
    '%s: the picture leads the label, hidden from assistive technology, the count stays last',
    mode => {
      const { container } = render(
        <UiProvider labels={LABELS}>
          <FacetSection
            title="Araç tipi"
            mode={mode}
            isDefaultOpen={false}
            options={[
              { value: 'daily', label: 'Daily Şasi', count: 14, media: media('daily'), href: '/d' },
              { value: 'stralis', label: 'Stralis', count: 3, href: '/s' },
            ]}
            onChange={() => {}}
          />
        </UiProvider>,
      );
      const rows = container.querySelectorAll('.option__row');
      const first = rows[0] as HTMLElement;

      expect(first).toHaveClass('option__row--media');
      expect(first.closest('.option')).toHaveClass('option--media');
      expect([...first.children].map(child => child.className)).toEqual([
        'option__media',
        'option__label',
        'option__count',
      ]);
      expect(first.querySelector('.option__media')).toHaveAttribute('aria-hidden', 'true');
      expect(rows[1]).not.toHaveClass('option__row--media');
      expect(rows[1]?.closest('.option')).not.toHaveClass('option--media');
      expect(rows[1]?.querySelector('.option__media')).toBeNull();
    },
  );
});

describe('AddToCart in a product table (3.11)', () => {
  it('sizes the action column to the control: a sticky end cell holding a content-wide row', () => {
    render(
      <UiProvider labels={LABELS}>
        <DataTable
          rows={[{ id: '1' }]}
          columns={productColumns<{ id: string }>({
            product: () => ({ name: 'Ön far', href: '/far', partNumber: '428959612' }),
            action: () => <AddToCart size="sm" productName="Ön far" onAdd={() => {}} />,
          })}
        />
      </UiProvider>,
    );
    const button = screen.getByRole('button', { name: 'Ön far — Sepete ekle' });
    const control = button.closest('.add') as HTMLElement;
    const cell = control.closest('td') as HTMLElement;

    /* The row is content-wide (`.add--sm`: `inline-size` and `min-inline-size: max-content`). */
    expect(control).toHaveClass('add--sm');
    expect(control.querySelector('.add__stepper')).not.toBeNull();
    /* The cell is the action column: one line, stuck to the end edge, no width of its own. */
    expect(cell).toHaveClass('column__action', 'sticky', 'sticky--end');
    expect(cell.style.width).toBe('');
    expect(cell.style.maxWidth).toBe('');
  });
});

describe('Flush containers and frameless tables (3.12)', () => {
  const columns = [{ key: 'code', label: 'Kod', render: (row: { code: string }) => row.code }];

  it('Panel isFlush and Card mark their body as flush; a padded panel does not', () => {
    const { container } = render(
      <>
        <Panel title="Kalemler" isFlush bodyClassName="flush">
          <DataTable columns={columns} rows={[{ code: 'A-1' }]} />
        </Panel>
        <Panel title="Notlar" bodyClassName="padded">
          İçerik
        </Panel>
        <Card testId="card">
          <TableScroller>
            <table />
          </TableScroller>
        </Card>
      </>,
    );

    expect(container.querySelector('.flush')).toHaveAttribute('data-ui-flush', '');
    expect(container.querySelector('.padded')).not.toHaveAttribute('data-ui-flush');
    expect(screen.getByTestId('card')).toHaveAttribute('data-ui-flush', '');
    expect(container.querySelector('.flush > .scrollFrame')).not.toBeNull();
  });

  it('DataTable hasFrame={false} drops its own frame, with and without the column menu', () => {
    const { rerender } = render(
      <DataTable columns={columns} rows={[{ code: 'A-1' }]} hasFrame={false} testId="t" />,
    );

    expect(screen.getByTestId('t')).toHaveClass('scrollFrame', 'scrollFrame--frameless');

    rerender(<DataTable columns={columns} rows={[{ code: 'A-1' }]} testId="t" />);
    expect(screen.getByTestId('t')).not.toHaveClass('scrollFrame--frameless');
  });
});
