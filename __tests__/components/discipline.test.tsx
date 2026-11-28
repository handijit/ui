import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import DescriptionList from '@/chat/DescriptionList';
import Alert from '@/components/Alert';
import FacetSection from '@/components/FacetSection';
import Price from '@/components/Price';
import UiProvider from '@/theme/UiProvider';
import { LABELS } from '@tests/fixtures/labels';

const withLabels = (element: React.ReactElement) =>
  render(<UiProvider labels={LABELS}>{element}</UiProvider>);

describe('FacetSection header and rows (3.7)', () => {
  it('puts "clear" in the header row, beside the toggle and not inside it', async () => {
    const onClear = jest.fn();
    withLabels(
      <FacetSection
        title="Kategori"
        options={[{ value: 'abs', label: 'ABS ve sensörler', count: 3 }]}
        selected={['abs']}
        onChange={jest.fn()}
        onClear={onClear}
        testId="facet"
        className="extra"
      />,
    );

    const facet = screen.getByTestId('facet');
    expect(facet).toHaveClass('facet', 'facet--clearable', 'extra');
    const clear = within(facet).getByRole('button', { name: 'Temizle' });
    expect(clear.closest('summary')).toBeNull();
    expect(clear.parentElement).toBe(facet);
    await userEvent.click(clear);
    expect(onClear).toHaveBeenCalledTimes(1);
  });

  it('writes a radio row like a checkbox row: the label, then the count at its end', () => {
    withLabels(
      <FacetSection
        title="Kalite"
        mode="radio"
        options={[{ value: 'oem', label: 'OEM', count: 3 }]}
        onChange={jest.fn()}
      />,
    );

    const radio = screen.getByRole('radio', { name: /OEM/ });
    const row = radio.closest('label');
    expect(row).toHaveClass('option__control');
    expect(within(row as HTMLElement).getByText('3')).toHaveClass('option__count');
  });
});

describe('Alert inline (3.7)', () => {
  it('draws the box by default and the frameless note on request', () => {
    const { rerender } = render(<Alert testId="a">Not</Alert>);
    expect(screen.getByTestId('a')).not.toHaveClass('alert--inline');

    rerender(
      <Alert testId="a" variant="inline" tone="danger" title="Başlık">
        Not
      </Alert>,
    );
    expect(screen.getByTestId('a')).toHaveClass('alert--inline', 'alert--danger');
    expect(screen.getByRole('alert')).toHaveTextContent('BaşlıkNot');
  });
});

describe('Price (3.7)', () => {
  it('takes the size of its slot', () => {
    render(<Price value="212.058,87" currency="₺" size="inherit" testId="p" />);

    expect(screen.getByTestId('p')).toHaveClass('price--inherit');
  });

  it('draws the minus of a suffixed amount as a true minus', () => {
    render(<Price value="-12,00" currency="TL" testId="p" />);

    expect(screen.getByTestId('p')).toHaveTextContent('−12,00TL');
  });
});

describe('DescriptionList value alignment (3.7)', () => {
  it('sets values after the labels by default and against the end edge on request', () => {
    const items = [{ term: 'Devir', description: <Price value="-1.229,00" currency="₺" /> }];
    const { rerender } = render(<DescriptionList items={items} testId="d" />);
    expect(screen.getByTestId('d')).not.toHaveClass('list--end');

    rerender(<DescriptionList items={items} valueAlign="end" testId="d" />);
    expect(screen.getByTestId('d')).toHaveClass('list--end');
    expect(screen.getByTestId('d')).toHaveTextContent('Devir−₺1.229,00');
  });
});
