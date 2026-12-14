import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';

import { UiProvider, Select } from '../../src';
import { LABELS } from '../fixtures/labels';

const OPTIONS = [
  { value: 'tr', label: 'Türkiye' },
  { value: 'de', label: 'Almanya' },
  { value: 'fr', label: 'Fransa' },
];

const Harness = ({ initial = '' }: { initial?: string }) => {
  const [value, setValue] = useState(initial);

  return (
    <UiProvider labels={LABELS}>
      <Select label="Ülke" options={OPTIONS} value={value} onChange={setValue} />
    </UiProvider>
  );
};

describe('Select', () => {
  it('seçim YOKKEN erişilebilir ad YALNIZCA alan adıdır', () => {
    render(<Harness />);

    expect(screen.getByRole('combobox')).toHaveAccessibleName('Ülke');
  });

  it('seçim YAPILINCA ad yine ETİKETTİR, seçili seçenek DEĞERDİR (U01)', async () => {
    const user = userEvent.setup();
    render(<Harness />);

    await user.click(screen.getByRole('combobox'));
    await user.click(screen.getByRole('option', { name: 'Almanya' }));

    const trigger = screen.getByRole('combobox');
    expect(trigger).toHaveAccessibleName('Ülke');
    /* The trigger's text is the combobox's value: the option alone, not the label with it. */
    expect(trigger).toHaveTextContent(/^Almanya$/);
  });

  it('seçenek listesi `listbox` → `option` SAHİPLİK zincirini korur', async () => {
    const user = userEvent.setup();
    render(<Harness />);

    await user.click(screen.getByRole('combobox'));

    const listbox = screen.getByRole('listbox');
    const options = screen.getAllByRole('option');

    expect(options).toHaveLength(OPTIONS.length);
    options.forEach(option => expect(listbox).toContainElement(option));
  });

  it('seçili seçenek `aria-selected` taşır — TEK tane', async () => {
    const user = userEvent.setup();
    render(<Harness initial="fr" />);

    await user.click(screen.getByRole('combobox'));

    const selected = screen.getAllByRole('option', { selected: true });

    expect(selected).toHaveLength(1);
    expect(selected[0]).toHaveTextContent('Fransa');
  });

  it('seçim uygulanır ve panel KAPANIR', async () => {
    const user = userEvent.setup();
    render(<Harness />);

    await user.click(screen.getByRole('combobox'));
    await user.click(screen.getByRole('option', { name: 'Fransa' }));

    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
    expect(screen.getByRole('combobox')).toHaveTextContent('Fransa');
  });

  it('PASİF durumda açılmaz', async () => {
    const user = userEvent.setup();
    render(
      <UiProvider labels={LABELS}>
        <Select label="Ülke" options={OPTIONS} value="" onChange={() => {}} isDisabled />
      </UiProvider>,
    );

    await user.click(screen.getByRole('combobox'));

    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
  });

  it('`aria-invalid` GEÇERLİ bir rolde taşınır', () => {
    render(
      <UiProvider labels={LABELS}>
        <Select label="Ülke" options={OPTIONS} value="" onChange={() => {}} aria-invalid />
      </UiProvider>,
    );

    expect(screen.getByRole('combobox')).toHaveAttribute('aria-invalid', 'true');
  });
});
