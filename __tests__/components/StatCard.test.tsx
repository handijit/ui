import { render, screen } from '@testing-library/react';

import Price from '@/components/Price';
import Stat from '@/components/Stat';
import StatCard from '@/components/StatCard';
import UiProvider from '@/theme/UiProvider';
import { LABELS } from '@tests/fixtures/labels';

const withLabels = (element: React.ReactElement) =>
  render(<UiProvider labels={LABELS}>{element}</UiProvider>);

describe('StatCard (3.7)', () => {
  it('draws the whole label, the value and the icon', () => {
    withLabels(
      <StatCard
        label="Kullanılabilir limit ve vadesi geçmiş alacak"
        value={<Price value="1.043.647,00" size="inherit" />}
        unit="TL"
        icon={<svg data-testid="icon" />}
        testId="card"
        className="extra"
      />,
    );

    const card = screen.getByTestId('card');
    expect(card).toHaveClass('statCard', 'statCard--md', 'extra');
    /* 4.10: the label wraps and is never cut, so it carries no tooltip copy of itself. */
    expect(screen.getByText('Kullanılabilir limit ve vadesi geçmiş alacak')).not.toHaveAttribute(
      'title',
    );
    expect(card).toHaveTextContent('1.043.647,00TLTL');
    expect(screen.getByTestId('icon').parentElement).toHaveAttribute('aria-hidden');
    expect(card.querySelector('.statCard__foot')).toBeNull();
  });

  it.each([
    ['up', true, 'statCard__delta--positive', 'artış'],
    ['down', true, 'statCard__delta--negative', 'azalış'],
    ['up', false, 'statCard__delta--negative', 'artış'],
    ['flat', true, undefined, 'değişim yok'],
  ] as const)(
    'says a %s change (rise good: %s) by colour and words',
    (trend, isUp, tone, words) => {
      withLabels(<StatCard label="Ciro" value="12" delta="%4" trend={trend} isUpPositive={isUp} />);

      const delta = screen.getByText('%4');
      expect(delta).toHaveClass('statCard__delta');
      expect(delta.className.match(/statCard__delta--(positive|negative)/)?.[0]).toBe(tone);
      expect(delta).toHaveTextContent(new RegExp(words, 'i'));
    },
  );

  it('draws a context line alone, the danger tone and the small size', () => {
    withLabels(
      <StatCard
        label="Vadesi geçen"
        value="2"
        description="3 bayi"
        tone="danger"
        size="sm"
        testId="c"
      />,
    );

    expect(screen.getByTestId('c')).toHaveClass('statCard--sm', 'statCard--danger');
    expect(screen.getByText('3 bayi')).toHaveClass('statCard__description');
    expect(screen.getByText('3 bayi')).not.toHaveAttribute('title');
  });

  it('is the card of `Stat`, which keeps its plain and inline layouts', () => {
    const { rerender } = withLabels(<Stat label="Sipariş" value="7" size="sm" testId="s" />);
    expect(screen.getByTestId('s')).toHaveClass('statCard', 'statCard--sm');

    rerender(
      <UiProvider labels={LABELS}>
        <Stat label="Sipariş" value="7" variant="plain" delta="+1" trend="up" testId="s" />
      </UiProvider>,
    );
    expect(screen.getByTestId('s')).toHaveClass('stat', 'stat--plain');
    expect(screen.getByText('+1')).toHaveClass('stat__delta', 'stat__delta--positive');
  });

  it('draws the plain layout with its icon, unit and context, the inline one bare', () => {
    const { rerender } = withLabels(
      <Stat
        label="Toplam ürün"
        value="12.480"
        unit="adet"
        icon={<svg />}
        description="katalogda"
        variant="plain"
        testId="s"
      />,
    );
    expect(screen.getByTestId('s')).toHaveTextContent('Toplam ürün12.480adetkatalogda');
    expect(screen.getByTestId('s').querySelector('.stat__icon')).not.toBeNull();

    rerender(
      <UiProvider labels={LABELS}>
        <Stat label="Gecikme" value="412" variant="inline" testId="s" />
      </UiProvider>,
    );
    expect(screen.getByTestId('s')).toHaveClass('stat--inline');
    expect(screen.getByTestId('s').querySelector('.stat__icon')).toBeNull();
  });
});
