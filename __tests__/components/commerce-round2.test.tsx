import { act, fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { type ReactElement, useState } from 'react';

import AddToCart from '@/components/AddToCart';
import DealerPrice from '@/components/DealerPrice';
import FacetSection from '@/components/FacetSection';
import FacetSidebar from '@/components/FacetSidebar';
import FavoriteToggle from '@/components/FavoriteToggle';
import InstallmentTable, { type InstallmentFamily } from '@/components/InstallmentTable';
import PageContainer from '@/components/PageContainer';
import PageSection from '@/components/PageSection';
import ProductCard from '@/components/ProductCard';
import ProductRow from '@/components/ProductRow';
import { productFieldName } from '@/components/ProductRow/parts';
import SectionHeader from '@/components/SectionHeader';
import {
  SkeletonProductCard,
  SkeletonProductDetail,
  SkeletonProductRow,
  SkeletonStatCard,
} from '@/components/Skeleton';
import StatStrip from '@/components/StatStrip';
import Tooltip from '@/components/Tooltip';
import VehicleTypeList from '@/components/VehicleTypeList';
import VehicleTypeTile from '@/components/VehicleTypeTile';
import UiProvider from '@/theme/UiProvider';
import { LABELS } from '@tests/fixtures/labels';

const withLabels = (element: ReactElement) =>
  render(<UiProvider labels={LABELS}>{element}</UiProvider>);

describe('Tooltip (3.10)', () => {
  it('a pointer-only bubble adds no tab stop and does not open on focus', async () => {
    render(
      <Tooltip content="Büyük görsel" isPointerOnly openDelay={0} bubbleClassName="big">
        <span data-testid="thumb">küçük</span>
      </Tooltip>,
    );
    const anchor = screen.getByTestId('thumb').parentElement?.parentElement as HTMLElement;

    expect(anchor).not.toHaveAttribute('tabindex');
    fireEvent.focus(anchor);
    expect(screen.queryByRole('tooltip')).not.toBeInTheDocument();

    fireEvent.pointerDown(anchor, { pointerType: 'touch' });
    await userEvent.hover(anchor);
    expect(await screen.findByRole('tooltip')).toHaveClass('bubble', 'big');
  });
});

describe('FavoriteToggle (3.10)', () => {
  it('is a toggle button: one name, aria-pressed carries the state, gold when active', async () => {
    const onChange = jest.fn();
    const { rerender } = withLabels(
      <FavoriteToggle isActive={false} onChange={onChange} productName="Ön far" testId="f" />,
    );
    const button = screen.getByRole('button', { name: 'Ön far — Favorilere ekle' });

    expect(button).toHaveAttribute('aria-pressed', 'false');
    expect(button).not.toHaveClass('favorite--active');
    await userEvent.click(button);
    expect(onChange).toHaveBeenCalledWith(true);

    rerender(
      <UiProvider labels={LABELS}>
        <FavoriteToggle isActive onChange={onChange} icon="star" variant="secondary" size="sm" />
      </UiProvider>,
    );
    const active = screen.getByRole('button', { name: 'Favorilere ekle' });
    expect(active).toHaveAttribute('aria-pressed', 'true');
    expect(active).toHaveClass('favorite', 'favorite--active', 'iconButton--secondary');
    await userEvent.click(active);
    expect(onChange).toHaveBeenLastCalledWith(false);
  });

  it('ignores a press while loading and reads as busy', async () => {
    const onChange = jest.fn();
    render(<FavoriteToggle isActive={false} onChange={onChange} label="Favori" isLoading />);
    const button = screen.getByRole('button', { name: 'Favori' });

    expect(button).toHaveAttribute('aria-busy', 'true');
    await userEvent.click(button);
    expect(onChange).not.toHaveBeenCalled();
  });
});

describe('VehicleTypeTile (3.10)', () => {
  const DETAILS = [
    { label: 'Segment', value: 'Hafif ticari' },
    { label: 'Yıllar', value: '2014–2024' },
  ];

  it('draws the picture in a white box of its size, named by the type', () => {
    render(<VehicleTypeTile name="Daily Şasi" src="daily.png" size="md" hasCaption testId="t" />);
    const tile = screen.getByTestId('t');

    expect(tile).toHaveClass('tile', 'tile--md');
    expect(tile.querySelector('img')).toHaveAttribute('src', 'daily.png');
    expect(tile.querySelector('img')).toHaveAttribute('alt', '');
    expect(within(tile).getByText('Daily Şasi', { selector: '.srOnly' })).toBeInTheDocument();
    expect(tile.querySelector('.tile__caption')).toHaveAttribute('title', 'Daily Şasi');
  });

  it('takes your own image element, or none, and the default size', () => {
    const { rerender } = render(
      <VehicleTypeTile name="Daily" image={<svg data-testid="art" />} testId="t" />,
    );
    expect(screen.getByTestId('art')).toBeInTheDocument();
    expect(screen.getByTestId('t')).toHaveClass('tile--sm');

    rerender(<VehicleTypeTile name="Daily" testId="t" />);
    expect(screen.getByTestId('t').querySelector('img')).toBeNull();
  });

  it('is a link with its details in a tooltip on focus', async () => {
    render(<VehicleTypeTile name="Daily" src="d.png" href="/arac/daily" details={DETAILS} />);
    const link = screen.getByRole('link', { name: 'Daily' });

    expect(link).toHaveAttribute('href', '/arac/daily');
    await userEvent.tab();
    const tooltip = await screen.findByRole('tooltip');
    expect(tooltip).toHaveTextContent('DailySegment Hafif ticariYıllar 2014–2024');
  });

  it('gives a plain tile with details a tab stop for its tooltip', async () => {
    render(<VehicleTypeTile name="Daily" details={DETAILS} />);

    await userEvent.tab();
    expect(await screen.findByRole('tooltip')).toHaveTextContent('Segment');
  });
});

describe('VehicleTypeList tiles (3.10)', () => {
  it('draws tiles of one size, then a "+N" box with every name in its tooltip', () => {
    withLabels(
      <VehicleTypeList
        variant="tile"
        tileSize="sm"
        testId="l"
        types={['Daily', { name: 'Eurocargo', src: 'e.png', href: '/e' }, 'Stralis']}
      />,
    );
    const list = screen.getByTestId('l');

    expect(list).toHaveClass('types', 'types--tile');
    expect(list).not.toHaveAttribute('title');
    expect(list.querySelectorAll('.tile--sm')).toHaveLength(2);
    expect(screen.getByRole('link', { name: 'Eurocargo' })).toHaveAttribute('href', '/e');
    const more = screen.getByText('+1').parentElement as HTMLElement;
    expect(more).toHaveClass('types__more', 'types__more--sm');
    expect(more).toHaveAttribute('title', 'Daily, Eurocargo, Stralis');
  });

  it('keeps the chips and their list tooltip by default, items read by name', () => {
    withLabels(<VehicleTypeList testId="l" max={3} types={[{ name: 'Daily' }, 'Eurocargo']} />);
    const list = screen.getByTestId('l');

    expect(list).toHaveAttribute('title', 'Daily, Eurocargo');
    expect(list.querySelectorAll('.types__item')).toHaveLength(2);
    expect(list.querySelector('.types__more')).toBeNull();
  });

  it('defaults the tile size to xs', () => {
    withLabels(<VehicleTypeList variant="tile" testId="l" types={['A', 'B', 'C']} />);

    expect(screen.getByTestId('l').querySelector('.types__more--xs')).not.toBeNull();
  });
});

describe('StatStrip card (3.10)', () => {
  it('draws on its own card, labels on one line with their text in the tooltip, a hint line', () => {
    render(
      <StatStrip
        variant="card"
        testId="s"
        items={[
          { value: '₺1.043.647,00', label: 'Kullanılabilir limit', hint: 'Limit ₺1.200.000,00' },
          { value: '2', label: <strong>Vadesi geçen</strong> },
        ]}
      />,
    );

    expect(screen.getByTestId('s')).toHaveClass('strip', 'strip--card');
    expect(screen.getByText('Kullanılabilir limit')).toHaveAttribute(
      'title',
      'Kullanılabilir limit',
    );
    expect(screen.getByText('Limit ₺1.200.000,00')).toHaveClass('strip__hint');
    expect(screen.getByText('Limit ₺1.200.000,00')).toHaveAttribute('title');
    expect(screen.getByText('Vadesi geçen').parentElement).not.toHaveAttribute('title');
    expect(screen.getByTestId('s').querySelectorAll('.strip__hint')).toHaveLength(1);
  });
});

describe('Facet headers (3.10)', () => {
  it('keeps the clear slot whenever the section can be cleared, the title on one line', async () => {
    const onClear = jest.fn();
    const Section = () => {
      const [selected, setSelected] = useState<string[]>([]);
      return (
        <FacetSection
          title="Stok durumu"
          testId="f"
          selected={selected}
          onChange={setSelected}
          onClear={() => {
            onClear();
            setSelected([]);
          }}
          options={[{ value: 'stock', label: 'Stokta' }]}
        />
      );
    };
    withLabels(<Section />);
    const facet = screen.getByTestId('f');

    expect(facet).toHaveClass('facet--clearable');
    expect(screen.getByText('Stok durumu')).toHaveAttribute('title', 'Stok durumu');
    expect(screen.getByText('Stok durumu')).toHaveClass('facet__title');
    expect(screen.queryByRole('button', { name: 'Temizle' })).not.toBeInTheDocument();

    await userEvent.click(screen.getByRole('checkbox', { name: /Stokta/ }));
    expect(facet).toHaveClass('facet--clearable');
    await userEvent.click(screen.getByRole('button', { name: 'Temizle' }));
    expect(onClear).toHaveBeenCalled();
  });

  it('writes "clear all (n)" as text only, on the title line', () => {
    withLabels(
      <FacetSidebar activeCount={2} onClearAll={() => {}}>
        <span />
      </FacetSidebar>,
    );
    const button = screen.getByRole('button', { name: /\(2\)/ });

    expect(button).toHaveClass('sidebar__clear');
    expect(button.querySelector('svg')).toBeNull();
    expect(screen.getByRole('heading', { level: 2 })).toHaveAttribute('title');
  });
});

describe('AddToCart (3.10)', () => {
  it.each([
    ['sm', 'button--small', '32px'],
    ['md', 'button--medium', '40px'],
    ['lg', 'button--large', '48px'],
  ] as const)('%s: the box is as tall as the button', (size, buttonClass, height) => {
    withLabels(<AddToCart size={size} onAdd={() => {}} testId="a" />);

    expect(screen.getByTestId('a')).toHaveClass(`add--${size}`);
    expect(screen.getByTestId('a').style.getPropertyValue('--ui-stepper-height')).toBe(height);
    expect(screen.getByRole('button', { name: 'Sepete ekle' })).toHaveClass(buttonClass);
  });

  it('says how many are in the cart and adds more with the box', async () => {
    const onAdd = jest.fn();
    withLabels(<AddToCart quantityInCart={3} productName="Ön far" onAdd={onAdd} testId="a" />);
    const button = screen.getByRole('button', { name: 'Ön far — Sepette 3 — Sepete ekle' });

    expect(screen.getByTestId('a')).toHaveClass('add--in-cart');
    expect(button).toHaveTextContent('Sepette 3');
    await userEvent.click(screen.getByRole('button', { name: 'Artır' }));
    await userEvent.click(button);
    expect(onAdd).toHaveBeenCalledWith(2);
  });

  it('edits the cart with the box, reports it, and removes the line', async () => {
    const onUpdate = jest.fn();
    const onRemove = jest.fn();
    withLabels(
      <AddToCart
        size="sm"
        quantityInCart={3}
        onAdd={() => {}}
        onUpdate={onUpdate}
        onRemove={onRemove}
        testId="a"
      />,
    );

    expect(screen.getByRole('spinbutton')).toHaveAttribute('aria-valuenow', '3');
    expect(screen.getByText('Sepette 3')).toHaveClass('add__statusText');
    expect(screen.queryByRole('button', { name: /Sepete ekle/ })).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Artır' }));
    expect(onUpdate).toHaveBeenCalledWith(4);
    await userEvent.click(screen.getByRole('button', { name: 'Sepetten çıkar' }));
    expect(onRemove).toHaveBeenCalled();
  });

  it('locks the box and the remove button while the cart is updating', () => {
    withLabels(
      <AddToCart
        quantityInCart={2}
        isLoading
        productName="Ön far"
        onAdd={() => {}}
        onUpdate={() => {}}
        onRemove={() => {}}
      />,
    );

    expect(screen.getByRole('spinbutton')).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Ön far — Sepetten çıkar' })).toBeDisabled();
  });

  it('confirms an addition once, briefly, and reads it; a removal is no news', () => {
    jest.useFakeTimers();
    try {
      const { rerender } = withLabels(<AddToCart quantityInCart={0} onAdd={() => {}} testId="a" />);
      const status = screen.getByRole('status');
      expect(status).toHaveTextContent('');

      rerender(
        <UiProvider labels={LABELS}>
          <AddToCart quantityInCart={2} onAdd={() => {}} testId="a" />
        </UiProvider>,
      );
      expect(screen.getByTestId('a')).toHaveClass('add--confirmed');
      expect(status).toHaveTextContent('Sepete eklendi');

      act(() => {
        jest.advanceTimersByTime(1400);
      });
      expect(screen.getByTestId('a')).not.toHaveClass('add--confirmed');

      rerender(
        <UiProvider labels={LABELS}>
          <AddToCart quantityInCart={1} onAdd={() => {}} testId="a" />
        </UiProvider>,
      );
      expect(screen.getByTestId('a')).not.toHaveClass('add--confirmed');
    } finally {
      jest.useRealTimers();
    }
  });
});

describe('DealerPrice (3.10)', () => {
  const FULL = {
    net: '1.221,80',
    netWithVat: '1.466,16',
    list: '1.490,00',
    listWithVat: '1.788,00',
    discountPercent: 18,
    discountAmount: '268,20',
    currency: '₺',
  };

  it('lg: net, VAT, the struck list price, both badges, the breakdown section', async () => {
    withLabels(
      <DealerPrice
        {...FULL}
        size="lg"
        testId="p"
        breakdown={[
          { label: 'Bayi grubu', value: '%10' },
          { label: 'Kampanya', value: '%8' },
        ]}
      />,
    );
    const price = screen.getByTestId('p');

    expect(price).toHaveClass('price', 'price--lg', 'price--start');
    expect(price.querySelector('.price__net')).toHaveTextContent('₺1.221,80KDV hariç');
    expect(price.querySelector('.price__vat')).toHaveTextContent('KDV dahil ₺1.466,16');
    expect(price.querySelectorAll('s')).toHaveLength(2);
    expect(price.querySelector('.price__list')).toHaveTextContent(
      'Liste ₺1.490,00 KDV dahil ₺1.788,00',
    );
    expect(price.querySelector('.badge')).toHaveTextContent('%18');
    expect(price.querySelector('.badge--amount')).toHaveTextContent('−₺268,20');
    expect(price.querySelector('.info')).toBeNull();
    await userEvent.click(screen.getByText('İskonto dökümü'));
    expect(price.querySelector('.breakdown')).toHaveTextContent('Bayi grubu %10Kampanya %8');
  });

  it('md: the breakdown in a tooltip on an info button', async () => {
    withLabels(<DealerPrice {...FULL} breakdown={<span>Grup %18</span>} testId="p" />);

    expect(screen.getByTestId('p')).toHaveClass('price--md');
    await userEvent.tab();
    expect(screen.getByRole('button', { name: 'İskonto dökümü' })).toHaveFocus();
    expect(await screen.findByRole('tooltip')).toHaveTextContent('Grup %18');
  });

  it('sm: two lines in a table cell, no tag, no list, no badge', () => {
    withLabels(<DealerPrice {...FULL} size="sm" align="end" testId="p" />);
    const price = screen.getByTestId('p');

    expect(price).toHaveClass('price--sm', 'price--end');
    expect(price.querySelector('.price__tag')).toBeNull();
    expect(price.querySelector('.price__listRow')).toBeNull();
    expect(price).toHaveTextContent('₺1.221,80KDV dahil ₺1.466,16');
  });

  it('keeps an undiscounted list price unstruck, with only the parts given', () => {
    withLabels(
      <DealerPrice
        net="100,00"
        listWithVat="140,00"
        currency="₺"
        labels={{ list: 'Liste fiyatı', vatIncluded: 'KDV dâhil', vatExcluded: 'net' }}
        testId="p"
      />,
    );
    const price = screen.getByTestId('p');

    expect(price.querySelector('s')).toBeNull();
    expect(price.querySelector('.price__vat')).toBeNull();
    expect(price).toHaveTextContent('₺100,00netListe fiyatı KDV dâhil ₺140,00');
    expect(price.querySelector('.price__badges')).toBeNull();
  });

  it('draws an undiscounted list price excluding VAT as it is', () => {
    withLabels(<DealerPrice net="100,00" list="100,00" currency="₺" testId="p" />);

    expect(screen.getByTestId('p').querySelector('s')).toBeNull();
    expect(screen.getByTestId('p').querySelector('.price__list')).toHaveTextContent(
      'Liste ₺100,00',
    );
  });

  it('draws the struck list price excluding VAT alone', () => {
    withLabels(<DealerPrice list="120,00" discountPercent={10} currency="₺" testId="p" />);

    expect(screen.getByTestId('p').querySelector('.price__net')).toBeNull();
    expect(screen.getByTestId('p').querySelector('s')).toHaveTextContent('₺120,00');
    expect(screen.getByTestId('p').querySelector('.badge--amount')).toBeNull();
  });

  it('a visitor sees the sign-in slot and a plain list price, never a discount', () => {
    withLabels(
      <DealerPrice
        size="sm"
        signIn={<a href="/giris">Fiyat için giriş yapın</a>}
        listWithVat="1.788,00"
        discountPercent={18}
        breakdown="x"
        currency="₺"
        testId="p"
      />,
    );
    const price = screen.getByTestId('p');

    expect(price).toHaveClass('price--visitor');
    expect(screen.getByRole('link', { name: 'Fiyat için giriş yapın' })).toBeInTheDocument();
    expect(price.querySelector('s')).toBeNull();
    expect(price.querySelector('.badge')).toBeNull();
    expect(price.querySelector('.info')).toBeNull();
    expect(price).toHaveTextContent('KDV dahil ₺1.788,00');
  });
});

describe('InstallmentTable (3.10)', () => {
  const FAMILIES: InstallmentFamily[] = [
    {
      key: 'bonus',
      name: 'Bonus',
      logo: <svg data-testid="bonus-logo" />,
      options: [
        { count: 1, monthly: '1.466,16', total: '1.466,16' },
        { count: 3, monthly: '498,49', total: '1.495,48' },
        { count: 9, monthly: '170,00', total: '1.530,00' },
      ],
    },
    {
      key: 'world',
      name: 'World',
      options: [
        { count: 1, monthly: '1.466,16', total: '1.466,16' },
        { count: 3, monthly: '501,20', total: '1.503,60', totalMinor: 150360 },
      ],
    },
    { key: 'empty', name: 'Boş', options: [] },
  ];

  it('draws family × count with monthly over total, the lowest total of a count marked', () => {
    withLabels(<InstallmentTable label="Taksitler" currency="₺" families={FAMILIES} testId="i" />);
    const table = screen.getAllByRole('table', { name: 'Taksitler' })[0] as HTMLElement;
    const rows = within(table).getAllByRole('row');

    expect(screen.getByTestId('i')).toHaveClass('installments', 'installments--auto');
    expect(within(rows[0] as HTMLElement).getAllByRole('columnheader')).toHaveLength(3);
    expect(screen.getByTestId('bonus-logo')).toBeInTheDocument();
    expect(within(rows[1] as HTMLElement).getByRole('rowheader')).toHaveTextContent('Tek çekim');
    /* A tie (1 payment) and a lone plan (9) are never "best". */
    expect(rows[1]?.querySelector('.cell--best')).toBeNull();
    expect(within(rows[3] as HTMLElement).getByRole('rowheader')).toHaveTextContent('9 taksit');
    expect(rows[3]?.querySelector('.cell--best')).toBeNull();
    expect(rows[3]?.querySelector('.cell--none')).toHaveTextContent('—');
    const best = rows[2]?.querySelector('.cell--best') as HTMLElement;
    expect(best).toHaveTextContent('₺498,49₺1.495,48 En uygun');
  });

  it('narrow: a family selector over one family’s plans', async () => {
    withLabels(
      <InstallmentTable label="Taksitler" layout="compact" families={FAMILIES} currency="₺" />,
    );

    expect(screen.getByRole('table', { name: 'Taksitler — Bonus' })).toBeInTheDocument();
    expect(screen.getAllByText('En uygun')).toHaveLength(1);
    await userEvent.click(screen.getByRole('combobox', { name: /Kart/ }));
    await userEvent.click(screen.getByRole('option', { name: 'World' }));
    const table = screen.getByRole('table', { name: 'Taksitler — World' });
    expect(within(table).getAllByRole('row')).toHaveLength(3);
    expect(screen.queryByText('En uygun')).not.toBeInTheDocument();
  });

  it('table: only the matrix; labels from the prop', () => {
    withLabels(
      <InstallmentTable
        label="Taksitler"
        layout="table"
        families={FAMILIES}
        labels={{ count: 'Ay', countValue: count => `${count} ay` }}
      />,
    );

    expect(screen.getAllByRole('table')).toHaveLength(1);
    expect(screen.getByRole('columnheader', { name: 'Ay' })).toBeInTheDocument();
    expect(screen.getByRole('rowheader', { name: '3 ay' })).toBeInTheDocument();
  });

  it('loading reads its sentence over placeholder rows; no plan says so', () => {
    const { rerender } = withLabels(
      <InstallmentTable label="Taksitler" families={FAMILIES} isLoading testId="i" />,
    );

    expect(screen.getByRole('status')).toHaveTextContent('Taksitler yükleniyor');
    expect(screen.getByTestId('i')).toHaveAttribute('aria-busy', 'true');
    expect(screen.queryByRole('table')).not.toBeInTheDocument();

    rerender(
      <UiProvider labels={LABELS}>
        <InstallmentTable label="Taksitler" families={[FAMILIES[2] as InstallmentFamily]} />
      </UiProvider>,
    );
    expect(screen.getByText('Bu tutar için taksit seçeneği yok')).toBeInTheDocument();
  });
});

describe('ProductCard and ProductRow slots (3.10)', () => {
  it('a card puts favourite and compare over the image, after the image link', () => {
    render(
      <ProductCard
        name="Ön far"
        href="/far"
        partNumber="1"
        favorite={<button type="button">Favori</button>}
        compare={<button type="button">Karşılaştır</button>}
        testId="c"
      />,
    );
    const tools = screen.getByTestId('c').querySelector('.card__tools') as HTMLElement;

    expect(within(tools).getAllByRole('button')).toHaveLength(2);
  });

  it('a row puts them before the action, and previews the image under a pointer', async () => {
    withLabels(
      <ProductRow
        name="Ön far"
        href="/far"
        partNumber="1"
        image={<img src="t.png" alt="" />}
        preview={<img src="big.png" alt="" data-testid="big" />}
        favorite={<button type="button">Favori</button>}
        testId="r"
      />,
    );
    const row = screen.getByTestId('r');

    expect(row).toHaveClass('row--tools');
    expect(row.querySelector('.row__tools')).toHaveTextContent('Favori');
    const anchor = row.querySelector('.thumbAnchor') as HTMLElement;
    expect(anchor).not.toHaveAttribute('tabindex');
    await userEvent.hover(anchor);
    expect(await screen.findByTestId('big')).toBeInTheDocument();
  });

  it('a row without tools keeps the 3.8 grid', () => {
    withLabels(<ProductRow name="Ön far" href="/far" partNumber="1" testId="r" />);

    expect(screen.getByTestId('r')).not.toHaveClass('row--tools');
    expect(screen.getByTestId('r').querySelector('.row__tools')).toBeNull();
  });

  it('names a field from the labels, the given text, or the field itself', () => {
    expect(productFieldName('favorite', LABELS)).toBe('Favori');
    expect(productFieldName('price', LABELS, 'Net')).toBe('Net');
    expect(productFieldName('discount', undefined)).toBe('discount');
  });
});

describe('Skeleton shapes (3.10)', () => {
  it('draws the B2B shapes hidden from assistive technology, as many as asked', () => {
    const { container } = render(
      <>
        <SkeletonProductCard count={2} className="cards" />
        <SkeletonProductRow count={4} className="rows" />
        <SkeletonProductDetail className="detail" />
        <SkeletonStatCard count={3} className="stats" />
      </>,
    );

    expect(container.querySelectorAll('.productCard.cards')).toHaveLength(2);
    expect(container.querySelectorAll('.rows .productRow')).toHaveLength(4);
    expect(container.querySelector('.detail .detail__tabs')).not.toBeNull();
    expect(container.querySelectorAll('.statCard.stats')).toHaveLength(3);
    for (const node of container.querySelectorAll('.cards, .rows, .detail, .stats'))
      expect(node).toHaveAttribute('aria-hidden', 'true');
  });

  it('draws one card, three rows and one stat card by default', () => {
    const { container } = render(
      <>
        <SkeletonProductCard />
        <SkeletonProductRow />
        <SkeletonStatCard />
      </>,
    );

    expect(container.querySelectorAll('.productCard')).toHaveLength(1);
    expect(container.querySelectorAll('.productRow')).toHaveLength(3);
    expect(container.querySelectorAll('.statCard')).toHaveLength(1);
  });
});

describe('PageContainer and PageSection (3.10)', () => {
  it('caps and pads the content column, one gap between sections', () => {
    render(
      <PageContainer as="main" size="wide" spacing="sm" hasBlockPadding={false} testId="p">
        <PageSection title="Çok satanlar" description="Son 30 gün" action={<a href="#t">Tümü</a>}>
          İçerik
        </PageSection>
        <PageSection spacing="lg" testId="s">
          Düz
        </PageSection>
      </PageContainer>,
    );
    const page = screen.getByTestId('p');

    expect(page.tagName).toBe('MAIN');
    expect(page).toHaveClass('container', 'container--wide', 'container--gap-sm');
    expect(page).not.toHaveClass('container--padded');
    expect(screen.getByRole('region', { name: 'Çok satanlar' })).toHaveClass('section--md');
    expect(screen.getByRole('heading', { level: 2, name: 'Çok satanlar' })).toHaveAttribute('id');
    expect(screen.getByTestId('s')).not.toHaveAttribute('aria-labelledby');
    expect(screen.getByTestId('s')).toHaveClass('section--lg');
  });

  it('defaults to the 1280px column with page padding and the large gap', () => {
    render(
      <PageContainer testId="p">
        <PageSection title="Uyumlu araçlar" headingLevel="h3">
          İçerik
        </PageSection>
      </PageContainer>,
    );

    expect(screen.getByTestId('p').tagName).toBe('DIV');
    expect(screen.getByTestId('p')).toHaveClass(
      'container--default',
      'container--gap-lg',
      'container--padded',
    );
    expect(screen.getByRole('heading', { level: 3 })).toBeInTheDocument();
  });

  it('SectionHeader takes an id for its heading', () => {
    render(<SectionHeader title="Başlık" id="h" />);

    expect(screen.getByRole('heading')).toHaveAttribute('id', 'h');
  });
});
