import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { type AnchorHTMLAttributes, useState } from 'react';

import BarList from '@/components/BarList';
import EmptyState from '@/components/EmptyState';
import MoneyInput from '@/components/MoneyInput';
import MoneyText from '@/components/MoneyText';
import Panel from '@/components/Panel';
import Stat from '@/components/Stat';
import StatusTabs from '@/components/StatusTabs';
import UiProvider from '@/theme/UiProvider';
import { LABELS } from '@tests/fixtures/labels';
import { axe } from '@tests/support/axe';

/* 4.9: the options a web panel needs to draw itself with ui alone (TASARIM §13: one ui standard). */

const RouterLink = ({
  scroll,
  ...rest
}: AnchorHTMLAttributes<HTMLAnchorElement> & { scroll?: boolean }) => (
  <a data-scroll={String(scroll)} {...rest} />
);

const withRouter = (node: React.ReactNode) => (
  <UiProvider labels={LABELS} linkComponent={RouterLink as never}>
    {node}
  </UiProvider>
);

describe('StatusTabs link mode', () => {
  const items = [
    { id: 'open', label: 'Açık', count: 4 },
    { id: 'all', label: 'Tümü', count: null },
  ];

  it('draws links in a nav through the router, the chosen one the current page', async () => {
    const { container } = render(
      withRouter(
        <StatusTabs
          ariaLabel="Teklif durumları"
          items={items}
          activeId="open"
          buildHref={id => (id === 'all' ? '/panel/teklifler' : `/panel/teklifler?durum=${id}`)}
          linkProps={{ scroll: false }}
          testId="tabs"
        />,
      ),
    );

    const nav = screen.getByRole('navigation', { name: 'Teklif durumları' });
    expect(screen.queryByRole('tablist')).toBeNull();
    const open = within(nav).getByRole('link', { name: 'Açık 4' });
    expect(open).toHaveAttribute('href', '/panel/teklifler?durum=open');
    expect(open).toHaveAttribute('aria-current', 'page');
    expect(open).toHaveAttribute('data-scroll', 'false');
    const all = within(nav).getByRole('link', { name: 'Tümü' });
    expect(all).not.toHaveAttribute('aria-current');
    expect(all.textContent).toBe('Tümü');
    expect(await axe(container)).toHaveNoViolations();
  });

  /* 4.10: a server component cannot pass `buildHref`; every tab carries its own `href`. */
  it("draws each tab's own href, with no function prop", () => {
    render(
      withRouter(
        <StatusTabs
          ariaLabel="Gelir durumları"
          items={[
            { id: 'open', label: 'Açık', count: 4, href: '/panel/gelirler?durum=acik' },
            { id: 'all', label: 'Tümü', count: 9, href: '/panel/gelirler' },
          ]}
          activeId="all"
          linkProps={{ scroll: false }}
        />,
      ),
    );

    const nav = screen.getByRole('navigation', { name: 'Gelir durumları' });
    expect(within(nav).getByRole('link', { name: 'Açık 4' })).toHaveAttribute(
      'href',
      '/panel/gelirler?durum=acik',
    );
    const all = within(nav).getByRole('link', { name: 'Tümü 9' });
    expect(all).toHaveAttribute('aria-current', 'page');
    expect(all).toHaveAttribute('data-scroll', 'false');
  });

  it('draws plain anchors without a router', () => {
    render(
      <StatusTabs ariaLabel="Durum" items={items} activeId="all" buildHref={id => `?d=${id}`} />,
    );

    expect(screen.getByRole('link', { name: 'Tümü' })).toHaveAttribute('aria-current', 'page');
  });
});

describe('MoneyText and formatMoney options', () => {
  it.each([
    [{}, 123456, '1.234,56 TL'],
    [{ fraction: false }, 123450, '1.235 TL'],
    [{ fraction: false }, 123449, '1.234 TL'],
    [{ fraction: false }, -123450, '−1.235 TL'],
    [{ fraction: false }, -49, '0 TL'],
    [{ sign: 'always' as const }, 5, '+0,05 TL'],
    [{ sign: 'always' as const }, 0, '0,00 TL'],
    [{ sign: 'always' as const }, -5, '−0,05 TL'],
    [{ fraction: false, sign: 'always' as const }, 49, '0 TL'],
    [{ fraction: false, sign: 'always' as const }, 125000, '+1.250 TL'],
  ])('writes %j of %d as %s', (options, kurus, text) => {
    render(<MoneyText kurus={kurus} {...options} testId="money" />);

    expect(screen.getByTestId('money').textContent).toBe(text);
  });

  it('keeps the currency and the empty value', () => {
    const { rerender } = render(
      <MoneyText kurus={9900n} currency="USD" fraction={false} testId="m" />,
    );
    expect(screen.getByTestId('m').textContent).toBe('99 USD');

    rerender(<MoneyText kurus={null} fraction={false} testId="m" />);
    expect(screen.getByTestId('m').textContent).toBe('–');
  });
});

describe('MoneyInput isWhole', () => {
  const Whole = ({ onValue }: { onValue: (value: number | null) => void }) => {
    const [value, setValue] = useState<number | null>(125_000);
    return (
      <MoneyInput
        aria-label="Tutar"
        minorDigits={2}
        currency="TL"
        isWhole
        value={value}
        onChange={next => {
          onValue(next);
          setValue(next);
        }}
      />
    );
  };

  it('shows the whole units, takes an empty decimal and gives minor units', async () => {
    const user = userEvent.setup();
    const onValue = jest.fn();
    render(<Whole onValue={onValue} />);
    const field = screen.getByRole('textbox', { name: 'Tutar' });

    expect(field).toHaveValue('1.250');
    await user.clear(field);
    await user.type(field, '12500,');
    expect(field).toHaveValue('12500,');
    expect(onValue).toHaveBeenLastCalledWith(1_250_000);
    await user.tab();
    expect(field).toHaveValue('12.500');
  });
});

describe('BarList', () => {
  const items = [
    { id: 'a', label: 'Bakım', value: 300, valueText: '3 TL', href: '/bakim', note: '4 iş' },
    { id: 'b', label: 'Kurulum', value: 100 },
    { id: 'c', label: 'İade', value: -50 },
  ];

  const widths = (container: HTMLElement) =>
    [...container.querySelectorAll<HTMLElement>('li [aria-hidden] > span')].map(
      fill => fill.style.width,
    );

  it('writes each value and share; the bar is the share', async () => {
    const { container } = render(
      withRouter(
        <BarList
          ariaLabel="Gelir"
          emptyText="Kayıt yok."
          items={items}
          linkProps={{ scroll: false }}
        />,
      ),
    );

    const list = screen.getByRole('list', { name: 'Gelir' });
    const rows = within(list).getAllByRole('listitem');
    expect(rows[0]?.textContent).toBe('Bakım3 TL · %754 iş');
    expect(rows[1]?.textContent).toBe('Kurulum100 · %25');
    expect(rows[2]?.textContent).toBe('İade-50 · %0');
    expect(screen.getByRole('link', { name: 'Bakım' })).toHaveAttribute('href', '/bakim');
    expect(screen.getByRole('link', { name: 'Bakım' })).toHaveAttribute('data-scroll', 'false');
    expect(widths(container)).toEqual(['75%', '25%', '1.5%']);
    expect(await axe(container)).toHaveNoViolations();
  });

  it('takes the shares of a given total, capped at a full bar', () => {
    const { container } = render(
      <BarList ariaLabel="Gelir" emptyText="Kayıt yok." items={items.slice(0, 2)} total={1000} />,
    );

    expect(screen.getAllByRole('listitem')[0]?.textContent).toContain('· %30');
    expect(widths(container)).toEqual(['30%', '10%']);

    const { container: over } = render(
      <BarList ariaLabel="Gider" emptyText="Kayıt yok." items={items.slice(0, 1)} total={100} />,
    );
    expect(widths(over)).toEqual(['100%']);
  });

  it('scales to the largest row without shares', () => {
    const { container } = render(
      <BarList ariaLabel="Gelir" emptyText="Kayıt yok." items={items} isShareShown={false} />,
    );

    expect(screen.getAllByRole('listitem')[1]?.textContent).toBe('Kurulum100');
    expect(widths(container)).toEqual(['100%', '33.33333333333333%', '1.5%']);
  });

  it('writes the empty text when no row has an amount, a zero total included', () => {
    const { rerender } = render(
      <BarList ariaLabel="Gelir" emptyText="Bu dönemde kayıt yok." items={[]} testId="bars" />,
    );
    expect(screen.getByTestId('bars').textContent).toBe('Bu dönemde kayıt yok.');
    expect(screen.queryByRole('list')).toBeNull();

    rerender(
      <BarList
        ariaLabel="Gelir"
        emptyText="Bu dönemde kayıt yok."
        items={[{ id: 'a', label: 'A', value: 0 }]}
        testId="bars"
      />,
    );
    expect(screen.getByTestId('bars').tagName).toBe('P');

    rerender(
      <BarList
        ariaLabel="Gelir"
        emptyText="-"
        items={[{ id: 'a', label: 'A', value: 5 }]}
        total={0}
      />,
    );
    expect(screen.getByRole('listitem').textContent).toBe('A5 · %0');
  });
});

describe('Stat, EmptyState and Panel options', () => {
  it('Stat card links to what it counts and takes the danger tone', async () => {
    const { container } = render(
      withRouter(
        <Stat
          label="Vadesi geçmiş alacak"
          value="1.250,00 TL"
          description="3 kayıt"
          tone="danger"
          href="/panel/alacaklar"
          linkProps={{ scroll: false }}
          testId="stat"
        />,
      ),
    );

    const link = screen.getByRole('link', { name: 'Vadesi geçmiş alacak' });
    expect(link).toHaveAttribute('href', '/panel/alacaklar');
    expect(link).toHaveAttribute('data-scroll', 'false');
    expect(screen.getByTestId('stat').className).toMatch(/statCard--link/);
    expect(screen.getByTestId('stat').className).toMatch(/statCard--danger/);
    expect(await axe(container)).toHaveNoViolations();
  });

  it('Stat card without href is no link', () => {
    render(<Stat label="Gelir" value="5" testId="stat" />);

    expect(screen.queryByRole('link')).toBeNull();
    expect(screen.getByTestId('stat').className).not.toMatch(/statCard--link/);
  });

  it('EmptyState takes inline content as its description', () => {
    render(
      <EmptyState
        title="Lisans yok"
        description={
          <>
            <strong>Program</strong> sayfasından başlatın.
          </>
        }
      />,
    );

    expect(screen.getByText('Program').tagName).toBe('STRONG');
  });

  it('Panel takes an id', () => {
    render(
      <Panel id="lisanslar" title="Lisanslar" testId="panel">
        x
      </Panel>,
    );

    expect(screen.getByTestId('panel')).toHaveAttribute('id', 'lisanslar');
  });
});
