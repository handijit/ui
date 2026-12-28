import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import Combobox, { type ComboboxOption } from '@/components/Combobox';
import { DESKTOP, mockViewport } from '@tests/support/viewport';

const LABELS = {
  placeholder: 'Şehir seçin',
  searchPlaceholder: 'Ara…',
  emptyMessage: 'Sonuç bulunamadı',
  loadingMessage: 'Aranıyor…',
  clearLabel: 'Seçimi temizle',
  closeLabel: 'Kapat',
} as const;

const OPTIONS: ComboboxOption[] = [
  { value: 'istanbul', label: 'İstanbul' },
  { value: 'sisli', label: 'Şişli', description: 'IST-34' },
  { value: 'izmir', label: 'İzmir' },
];

const useDesktopViewport = () => mockViewport(DESKTOP);

describe('Combobox yerel filtreleme', () => {
  beforeEach(useDesktopViewport);

  it('aksansız yazılan arama aksanlı seçeneği bulur', async () => {
    render(<Combobox options={OPTIONS} value={null} onChange={jest.fn()} labels={LABELS} />);

    await userEvent.click(screen.getByRole('combobox', { name: LABELS.placeholder }));
    await userEvent.type(screen.getByRole('combobox'), 'sisli');

    expect(screen.getByRole('option', { name: /^Şişli/ })).toBeInTheDocument();
    expect(screen.queryByRole('option', { name: /^İzmir/ })).not.toBeInTheDocument();
  });

  it('ikincil satırda da eşleşir', async () => {
    render(<Combobox options={OPTIONS} value={null} onChange={jest.fn()} labels={LABELS} />);

    await userEvent.click(screen.getByRole('combobox', { name: LABELS.placeholder }));
    await userEvent.type(screen.getByRole('combobox'), 'IST-34');

    expect(screen.getByRole('option', { name: /^Şişli/ })).toBeInTheDocument();
    expect(screen.queryByRole('option', { name: /^İstanbul/ })).not.toBeInTheDocument();
  });

  it('sonuç yokken boş mesajı çizilir', async () => {
    render(<Combobox options={OPTIONS} value={null} onChange={jest.fn()} labels={LABELS} />);

    await userEvent.click(screen.getByRole('combobox', { name: LABELS.placeholder }));
    await userEvent.type(screen.getByRole('combobox'), 'ankara');

    expect(screen.getByText(LABELS.emptyMessage)).toBeInTheDocument();
  });
});

describe('Combobox sunucu araması', () => {
  beforeEach(useDesktopViewport);

  it('`onSearch` verildiğinde liste YERELDE filtrelenmez', async () => {
    render(
      <Combobox
        options={OPTIONS}
        value={null}
        onChange={jest.fn()}
        labels={LABELS}
        onSearch={jest.fn()}
      />,
    );

    await userEvent.click(screen.getByRole('combobox', { name: LABELS.placeholder }));
    await userEvent.type(screen.getByRole('combobox'), 'zzz');

    expect(screen.getByRole('option', { name: /^İstanbul/ })).toBeInTheDocument();
    expect(screen.getByRole('option', { name: /^Şişli/ })).toBeInTheDocument();
  });
});

describe('Combobox seçim', () => {
  beforeEach(useDesktopViewport);

  it('seçilen değer tetikleyicinin DEĞERİDİR, adı yine etikettir (U01)', () => {
    render(<Combobox options={OPTIONS} value="sisli" onChange={jest.fn()} labels={LABELS} />);

    const trigger = screen.getByRole('combobox');

    expect(trigger).toHaveAccessibleName(LABELS.placeholder);
    expect(trigger).toHaveValue('Şişli');
  });

  it('`label` verilince ad ALANIN ETİKETİDİR, yer tutucu değil (U01)', () => {
    render(
      <Combobox
        options={OPTIONS}
        value="sisli"
        onChange={jest.fn()}
        labels={LABELS}
        label="İlçe"
      />,
    );

    const trigger = screen.getByRole('combobox');
    expect(trigger).toHaveAccessibleName('İlçe');
    expect(trigger).toHaveValue('Şişli');
  });

  it('seçim yokken erişilebilir ad YALNIZCA etikettir', () => {
    render(<Combobox options={OPTIONS} value={null} onChange={jest.fn()} labels={LABELS} />);

    expect(screen.getByRole('combobox')).toHaveAccessibleName(LABELS.placeholder);
  });

  it('seçenek tıklanınca `onChange` çağrılır ve panel kapanır', async () => {
    const onChange = jest.fn();
    render(<Combobox options={OPTIONS} value={null} onChange={onChange} labels={LABELS} />);

    await userEvent.click(screen.getByRole('combobox', { name: LABELS.placeholder }));
    await userEvent.click(screen.getByRole('option', { name: /^İzmir/ }));

    expect(onChange).toHaveBeenCalledWith('izmir');
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
  });

  it('`isSearchHidden` yazılamayan kutudur, listesi açılır', async () => {
    render(
      <Combobox
        options={OPTIONS}
        value={null}
        onChange={jest.fn()}
        labels={LABELS}
        isSearchHidden
      />,
    );

    await userEvent.click(screen.getByRole('combobox', { name: LABELS.placeholder }));

    expect(screen.getByRole('combobox')).toHaveAttribute('readonly');
    expect(screen.getByRole('option', { name: /^İstanbul/ })).toBeInTheDocument();
  });
});

describe('Combobox whose value stays null', () => {
  beforeEach(useDesktopViewport);

  it('shows its placeholder again after a pick ("add a row")', async () => {
    const onChange = jest.fn();
    render(<Combobox options={OPTIONS} value={null} onChange={onChange} labels={LABELS} />);

    await userEvent.click(screen.getByRole('combobox', { name: LABELS.placeholder }));
    await userEvent.click(screen.getByRole('option', { name: /^İzmir/ }));

    expect(onChange).toHaveBeenCalledWith('izmir');
    expect(screen.getByRole('combobox')).toHaveValue('');
    expect(screen.getByRole('combobox')).toHaveAttribute('placeholder', LABELS.placeholder);
  });
});
