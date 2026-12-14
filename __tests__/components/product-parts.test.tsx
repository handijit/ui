import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';

import AddToCart from '@/components/AddToCart';
import Badge from '@/components/Badge';
import DataTable from '@/components/DataTable';
import PartNumberList from '@/components/PartNumberList';
import Price from '@/components/Price';
import ProductCard from '@/components/ProductCard';
import ProductRow, { productColumns, type ProductRowData } from '@/components/ProductRow';
import SpecTable from '@/components/SpecTable';
import StatusCell from '@/components/StatusCell';
import StockStatus from '@/components/StockStatus';
import VehicleTypeList from '@/components/VehicleTypeList';
import UiProvider from '@/theme/UiProvider';
import { LABELS } from '@tests/fixtures/labels';

const withLabels = (element: React.ReactElement) =>
  render(<UiProvider labels={LABELS}>{element}</UiProvider>);

describe('StockStatus (3.8)', () => {
  it.each(['available', 'limited', 'unavailable'] as const)(
    'writes the %s state in words, with the full text as its tooltip',
    tone => {
      render(<StockStatus tone={tone} label="Stokta (24)" testId="s" className="x" />);

      expect(screen.getByTestId('s')).toHaveClass('stock', `stock--${tone}`, 'x');
      expect(screen.getByTestId('s')).toHaveAttribute('title', 'Stokta (24)');
    },
  );

  it('shows the warehouse breakdown in a tooltip on focus', async () => {
    render(
      <StockStatus
        tone="available"
        label="Stokta (24)"
        testId="s"
        breakdown={[
          { label: 'İstanbul', value: 20 },
          { label: 'Ankara', value: 4 },
        ]}
      />,
    );

    expect(screen.getByTestId('s')).not.toHaveAttribute('title');
    await userEvent.tab();
    const tooltip = await screen.findByRole('tooltip');
    expect(tooltip).toHaveTextContent('İstanbul20Ankara4');
  });

  it('draws no tooltip for an empty breakdown', () => {
    render(<StockStatus tone="limited" label="Son 3 adet" breakdown={[]} testId="s" />);

    expect(screen.getByTestId('s')).toHaveAttribute('title', 'Son 3 adet');
  });
});

describe('VehicleTypeList (3.8)', () => {
  it('writes the first two types, then "+N" read as words, the whole list in its tooltip', () => {
    withLabels(<VehicleTypeList types={['Daily', 'Eurocargo', 'Stralis', 'S-Way']} testId="v" />);

    const list = screen.getByRole('list', { name: 'Uyumlu araç tipleri' });
    expect(within(list).getAllByRole('listitem')).toHaveLength(3);
    expect(list).toHaveTextContent('DailyEurocargo+22 araç tipi daha');
    expect(list).toHaveAttribute('title', 'Daily, Eurocargo, Stralis, S-Way');
  });

  it('writes every type within the limit and nothing for none', () => {
    const { rerender } = withLabels(<VehicleTypeList types={['Daily']} max={3} className="x" />);
    expect(screen.getByRole('list')).toHaveTextContent('Daily');
    expect(screen.getByRole('list')).toHaveClass('x');
    expect(screen.queryByText(/\+/)).not.toBeInTheDocument();

    rerender(
      <UiProvider labels={LABELS}>
        <VehicleTypeList types={[]} />
      </UiProvider>,
    );
    expect(screen.queryByRole('list')).not.toBeInTheDocument();
  });
});

describe('AddToCart (3.8)', () => {
  it('adds the chosen quantity, named after the product', async () => {
    const onAdd = jest.fn();
    withLabels(<AddToCart productName="Ön far" onAdd={onAdd} testId="a" />);

    expect(screen.getByTestId('a')).toHaveClass('add', 'add--md');
    await userEvent.click(screen.getByRole('button', { name: 'Artır' }));
    await userEvent.click(screen.getByRole('button', { name: 'Ön far — Sepete ekle' }));
    expect(onAdd).toHaveBeenCalledWith(2);
    expect(screen.getByRole('group', { name: 'Ön far — Adet' })).toBeInTheDocument();
  });

  it('follows a controlled quantity and its own label, and stays still when disabled', async () => {
    const onAdd = jest.fn();
    const Controlled = () => {
      const [quantity, setQuantity] = useState(5);
      return (
        <AddToCart
          quantity={quantity}
          onQuantityChange={setQuantity}
          onAdd={onAdd}
          label="Ekle"
          size="sm"
          className="x"
          testId="a"
        />
      );
    };
    const { unmount } = withLabels(<Controlled />);

    expect(screen.getByTestId('a')).toHaveClass('add--sm', 'x');
    await userEvent.click(screen.getByRole('button', { name: 'Azalt' }));
    await userEvent.click(screen.getByRole('button', { name: 'Ekle' }));
    expect(onAdd).toHaveBeenCalledWith(4);
    expect(screen.getByRole('group', { name: 'Adet' })).toBeInTheDocument();
    unmount();

    withLabels(<AddToCart onAdd={onAdd} isDisabled />);
    expect(screen.getByRole('button', { name: 'Sepete ekle' })).toBeDisabled();
  });
});

const PRODUCT: ProductRowData = {
  name: 'Ön far (sol) – Stralis / S-Way / Trakker',
  href: '/parca/on-far',
  partNumber: '428959612',
  image: <img src="a.png" alt="" />,
  brand: 'IVECO',
  vehicleTypes: ['Stralis', 'S-Way', 'Trakker'],
  stock: <StockStatus tone="available" label="Stokta (24)" />,
  price: <Price value="1.229,00" currency="₺" />,
};

describe('ProductCard (3.8)', () => {
  it('draws the image, brand, badges, name, part number, types, stock, price and action', () => {
    withLabels(
      <ProductCard
        {...PRODUCT}
        badges={<Badge tone="info">Orijinal</Badge>}
        action={<AddToCart productName="Ön far" onAdd={jest.fn()} />}
        testId="card"
        className="x"
      />,
    );

    const card = screen.getByTestId('card');
    expect(card.tagName).toBe('ARTICLE');
    expect(card).toHaveClass('card', 'x');
    const heading = screen.getByRole('heading', { level: 3 });
    expect(heading).toHaveAttribute('title', PRODUCT.name);
    expect(within(heading).getByRole('link')).toHaveAttribute('href', '/parca/on-far');
    expect(card.querySelector('.card__media')).toHaveAttribute('tabindex', '-1');
    expect(card).toHaveTextContent('IVECO');
    expect(card).toHaveTextContent('Orijinal');
    expect(card).toHaveTextContent('428959612');
    expect(card).toHaveTextContent('₺1.229,00');
    expect(screen.getByRole('button', { name: 'Ön far — Sepete ekle' })).toBeInTheDocument();
  });

  it('shows the sign-in prompt without a price, and no meta line without brand or badges', () => {
    withLabels(
      <ProductCard
        name="Fren balatası"
        href="/balata"
        partNumber="2995815"
        headingLevel={2}
        signIn={<a href="/giris">Fiyat için giriş yapın</a>}
        testId="card"
      />,
    );

    const card = screen.getByTestId('card');
    expect(screen.getByRole('heading', { level: 2 })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Fiyat için giriş yapın' })).toBeInTheDocument();
    expect(card.querySelector('.card__meta')).toBeNull();
    expect(card.querySelector('.card__stock')).toBeNull();
    expect(card.querySelector('.card__action')).toBeNull();
  });

  it('writes badges alone without a brand', () => {
    withLabels(
      <ProductCard name="A" href="/a" partNumber="1" badges={<Badge>Muadil</Badge>} testId="c" />,
    );

    expect(screen.getByTestId('c').querySelector('.card__brand')).toBeNull();
    expect(screen.getByTestId('c')).toHaveTextContent('Muadil');
  });
});

describe('ProductRow (3.8)', () => {
  it('writes a dealer row: part number, name and types, brand, stock, price and action', () => {
    withLabels(
      <ul>
        <ProductRow
          {...PRODUCT}
          as="li"
          action={<AddToCart size="sm" onAdd={jest.fn()} />}
          testId="row"
          className="x"
        />
      </ul>,
    );

    const row = screen.getByTestId('row');
    expect(row.tagName).toBe('LI');
    expect(row).toHaveClass('row', 'x');
    expect(within(row).getByRole('link', { name: PRODUCT.name })).toHaveAttribute(
      'title',
      PRODUCT.name,
    );
    expect(row.querySelector('.row__stock')).toHaveTextContent('Stokta (24)');
    expect(row.querySelector('.row__price')).toHaveTextContent('₺1.229,00');
    expect(row.querySelector('.row__action')).not.toBeNull();
  });

  it('writes a bare row without types, brand or image', () => {
    withLabels(<ProductRow name="Kartuş" href="/k" partNumber="58" testId="row" />);

    expect(screen.getByTestId('row')).toHaveTextContent('58Kartuş');
    expect(screen.queryByRole('list')).not.toBeInTheDocument();
  });

  it('writes the note muted under the name, its tooltip the full text (3.20)', () => {
    withLabels(<ProductRow {...PRODUCT} note="Ortak numara: 504255295" testId="row" />);

    const note = screen.getByTestId('row').querySelector('.row__main .row__note');
    expect(note).toHaveTextContent('Ortak numara: 504255295');
    expect(note).toHaveAttribute('title', 'Ortak numara: 504255295');
  });

  it('draws no note line without a note', () => {
    withLabels(<ProductRow {...PRODUCT} testId="row" />);

    expect(screen.getByTestId('row').querySelector('.row__note')).toBeNull();
  });

  it('puts the sign-in prompt where a visitor would see stock and price', () => {
    withLabels(<ProductRow {...PRODUCT} signIn={<span>Giriş yapın</span>} testId="row" />);

    const row = screen.getByTestId('row');
    expect(row.tagName).toBe('ARTICLE');
    expect(row.querySelector('.row__access')).toHaveTextContent('Giriş yapın');
    expect(row.querySelector('.row__stock')).toBeNull();
    expect(row.querySelector('.row__action')).toBeNull();
  });
});

describe('productColumns (3.8)', () => {
  type Item = { id: string; product: ProductRowData };
  const ITEMS: Item[] = [{ id: '1', product: PRODUCT }];

  it('gives a dealer table image, part number, name, brand, stock, price and action', () => {
    withLabels(
      <DataTable
        label="Ürünler"
        rows={ITEMS}
        getRowKey={item => item.id}
        columns={productColumns<Item>({
          product: item => item.product,
          action: () => <button type="button">Ekle</button>,
        })}
      />,
    );

    expect(screen.getAllByRole('columnheader').map(cell => cell.textContent)).toEqual([
      'Görsel',
      'Parça no',
      'Ürün',
      'Marka',
      'Stok',
      'Fiyat',
      'Sepete ekle',
    ]);
    const cells = within(screen.getAllByRole('row')[1]).getAllByRole('cell');
    expect(cells[1]).toHaveTextContent('428959612');
    expect(cells[2]).toHaveTextContent('Stralis');
    expect(cells[5]).toHaveTextContent('₺1.229,00');
  });

  it('merges stock and price into one sign-in column for a visitor, with headings and omissions', () => {
    withLabels(
      <DataTable
        label="Ürünler"
        rows={ITEMS}
        getRowKey={item => item.id}
        columns={productColumns<Item>({
          product: item => item.product,
          signIn: () => 'Giriş yapın',
          labels: { access: 'Erişim' },
          omit: ['brand', 'image'],
        })}
      />,
    );

    expect(screen.getAllByRole('columnheader').map(cell => cell.textContent)).toEqual([
      'Parça no',
      'Ürün',
      'Erişim',
    ]);
    expect(screen.getByRole('cell', { name: 'Giriş yapın' })).toBeInTheDocument();
  });
});

describe('SpecTable (3.8)', () => {
  it('reads each value with its key, the caption hidden unless asked', () => {
    const { rerender } = render(
      <SpecTable
        caption="Teknik özellikler"
        items={[
          { label: 'Gerilim', value: '24 V' },
          { label: 'Ampul', value: 'H7', isTechnical: true },
        ]}
        testId="t"
        className="x"
      />,
    );

    const table = screen.getByRole('table', { name: 'Teknik özellikler' });
    expect(table).toHaveClass('spec', 'x');
    expect(screen.getByRole('rowheader', { name: 'Gerilim' })).toBeInTheDocument();
    expect(screen.getByRole('cell', { name: 'H7' })).toHaveClass('spec__value--technical');
    expect(screen.getByText('Teknik özellikler')).toHaveClass('srOnly');

    rerender(
      <SpecTable caption="Özellikler" isCaptionVisible items={[{ label: 'A', value: 'B' }]} />,
    );
    expect(screen.getByText('Özellikler')).not.toHaveClass('srOnly');
  });

  it('draws nothing without items', () => {
    const { container } = render(<SpecTable caption="Boş" items={[]} />);

    expect(container).toBeEmptyDOMElement();
  });
});

describe('PartNumberList (3.8)', () => {
  const ITEMS = [
    { id: '1', type: 'OEM', brand: 'IVECO', number: '428959612' },
    { id: '2', type: 'Muadil', brand: 'Hella', number: '1EJ 360 620-36' },
  ];

  it('lists kind, brand and a copyable number under headings from the provider', () => {
    withLabels(<PartNumberList caption="Parça numaraları" items={ITEMS} testId="p" />);

    expect(screen.getByRole('table', { name: 'Parça numaraları' })).toBeInTheDocument();
    expect(screen.getAllByRole('columnheader').map(cell => cell.textContent)).toEqual([
      'Tür',
      'Marka',
      'Numara',
    ]);
    expect(screen.getAllByRole('row')[2]).toHaveTextContent('MuadilHella1EJ 360 620-36');
    expect(screen.getAllByRole('button', { name: /kopyala/i })).toHaveLength(2);
  });

  it('takes headings from props and draws nothing without items', () => {
    const { rerender } = withLabels(
      <PartNumberList
        caption="Numaralar"
        items={ITEMS}
        labels={{ numberType: 'Kind' }}
        className="x"
        testId="p"
      />,
    );
    expect(screen.getByTestId('p')).toHaveClass('list', 'x');
    expect(screen.getAllByRole('columnheader')[0]).toHaveTextContent('Kind');

    rerender(
      <UiProvider labels={LABELS}>
        <PartNumberList caption="Boş" items={[]} testId="p" />
      </UiProvider>,
    );
    expect(screen.queryByTestId('p')).not.toBeInTheDocument();
  });
});

describe('StatusCell (3.8)', () => {
  it('writes one primary state and each secondary state as a named icon', async () => {
    render(
      <StatusCell
        status={<Badge tone="info">Onay bekliyor</Badge>}
        flags={[
          { id: 'limit', icon: <svg />, label: 'Limit aşımı', tone: 'danger' },
          { id: 'note', icon: <svg />, label: 'Not var' },
        ]}
        testId="c"
        className="x"
      />,
    );

    expect(screen.getByTestId('c')).toHaveClass('cell', 'x');
    expect(screen.getByRole('img', { name: 'Limit aşımı' })).toHaveClass('flag--danger');
    expect(screen.getByRole('img', { name: 'Not var' })).toHaveClass('flag--warning');
    await userEvent.tab();
    expect(await screen.findByRole('tooltip')).toHaveTextContent('Limit aşımı');
  });

  it('writes the primary state alone', () => {
    render(<StatusCell status="Teslim edildi" testId="c" />);

    expect(screen.getByTestId('c')).toHaveTextContent('Teslim edildi');
    expect(screen.queryByRole('img')).not.toBeInTheDocument();
  });
});
