import { render, screen } from '@testing-library/react';

import Breadcrumb from '@/components/Breadcrumb';
import Chip from '@/components/Chip';
import CopyField from '@/components/CopyField';
import ProductCard from '@/components/ProductCard';
import StatCard from '@/components/StatCard';
import UiProvider from '@/theme/UiProvider';
import { LABELS } from '@tests/fixtures/labels';

/*
 * 3.9.1: every text a component cuts with an ellipsis carries its full text in `title` — at 390px
 * the breadcrumb read "Ana sa…" with no way to see the rest.
 */
describe('truncated texts keep their full text (3.9.1)', () => {
  it('titles every crumb, links and the current page', () => {
    render(
      <Breadcrumb
        items={[
          { label: 'Ana sayfa', href: '/' },
          { label: 'Ön far (sol) – Stralis / S-Way / Trakker' },
        ]}
      />,
    );

    expect(screen.getByRole('link', { name: 'Ana sayfa' })).toHaveAttribute('title', 'Ana sayfa');
    expect(screen.getByText('Ön far (sol) – Stralis / S-Way / Trakker')).toHaveAttribute(
      'title',
      'Ön far (sol) – Stralis / S-Way / Trakker',
    );
  });

  it('titles a string chip label and leaves a rich one to the caller', () => {
    const { rerender } = render(<Chip>Onay bekliyor</Chip>);
    expect(screen.getByText('Onay bekliyor')).toHaveAttribute('title', 'Onay bekliyor');

    rerender(
      <Chip>
        <span>Zengin</span>
      </Chip>,
    );
    expect(screen.getByText('Zengin').parentElement).not.toHaveAttribute('title');
  });

  it('titles a product brand, a KPI context and a copyable code', () => {
    render(
      <UiProvider labels={LABELS}>
        <ProductCard name="Ön far" href="/a" partNumber="1" brand="IVECO Orijinal Parça" />
        <StatCard label="Ciro" value="12" description="geçen aya göre çok uzun bir bağlam" />
        <CopyField value="WDB9066331S123456" />
      </UiProvider>,
    );

    expect(screen.getByText('IVECO Orijinal Parça')).toHaveAttribute(
      'title',
      'IVECO Orijinal Parça',
    );
    expect(screen.getByText('geçen aya göre çok uzun bir bağlam')).toHaveAttribute(
      'title',
      'geçen aya göre çok uzun bir bağlam',
    );
    expect(screen.getByText('WDB9066331S123456')).toHaveAttribute('title', 'WDB9066331S123456');
  });
});
