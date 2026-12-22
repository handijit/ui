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
    await userEvent.type(screen.getByRole('textbox', { name: LABELS.searchPlaceholder }), 'sisli');

    expect(screen.getByText('Şişli')).toBeInTheDocument();
    expect(screen.queryByText('İzmir')).not.toBeInTheDocument();
  });

  it('ikincil satırda da eşleşir', async () => {
    render(<Combobox options={OPTIONS} value={null} onChange={jest.fn()} labels={LABELS} />);

    await userEvent.click(screen.getByRole('combobox', { name: LABELS.placeholder }));
    await userEvent.type(screen.getByRole('textbox', { name: LABELS.searchPlaceholder }), 'IST-34');

    expect(screen.getByText('Şişli')).toBeInTheDocument();
    expect(screen.queryByText('İstanbul')).not.toBeInTheDocument();
  });

  it('sonuç yokken boş mesajı çizilir', async () => {
    render(<Combobox options={OPTIONS} value={null} onChange={jest.fn()} labels={LABELS} />);

    await userEvent.click(screen.getByRole('combobox', { name: LABELS.placeholder }));
    await userEvent.type(screen.getByRole('textbox', { name: LABELS.searchPlaceholder }), 'ankara');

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
    await userEvent.type(screen.getByRole('textbox', { name: LABELS.searchPlaceholder }), 'zzz');

    expect(screen.getByText('İstanbul')).toBeInTheDocument();
    expect(screen.getByText('Şişli')).toBeInTheDocument();
  });
});

describe('Combobox seçim', () => {
  beforeEach(useDesktopViewport);

  it('seçilen değer tetikleyicinin DEĞERİDİR, adı yine etikettir (U01)', () => {
    render(<Combobox options={OPTIONS} value="sisli" onChange={jest.fn()} labels={LABELS} />);

    const trigger = screen.getByRole('combobox');

    expect(trigger).toHaveAccessibleName(LABELS.placeholder);
    expect(trigger).toHaveTextContent(/^Şişli$/);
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
    expect(trigger).toHaveTextContent(/^Şişli$/);
  });

  it('seçim yokken erişilebilir ad YALNIZCA etikettir', () => {
    render(<Combobox options={OPTIONS} value={null} onChange={jest.fn()} labels={LABELS} />);

    expect(screen.getByRole('combobox')).toHaveAccessibleName(LABELS.placeholder);
  });

  it('seçenek tıklanınca `onChange` çağrılır ve panel kapanır', async () => {
    const onChange = jest.fn();
    render(<Combobox options={OPTIONS} value={null} onChange={onChange} labels={LABELS} />);

    await userEvent.click(screen.getByRole('combobox', { name: LABELS.placeholder }));
    await userEvent.click(screen.getByText('İzmir'));

    expect(onChange).toHaveBeenCalledWith('izmir');
    expect(
      screen.queryByRole('textbox', { name: LABELS.searchPlaceholder }),
    ).not.toBeInTheDocument();
  });

  it('`isSearchHidden` arama kutusunu çizmez', async () => {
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

    expect(
      screen.queryByRole('textbox', { name: LABELS.searchPlaceholder }),
    ).not.toBeInTheDocument();
    expect(screen.getByText('İstanbul')).toBeInTheDocument();
  });
});

describe('Combobox whose value stays null', () => {
  beforeEach(useDesktopViewport);

  it('shows its placeholder again after a pick ("add a row")', async () => {
    const onChange = jest.fn();
    render(<Combobox options={OPTIONS} value={null} onChange={onChange} labels={LABELS} />);

    await userEvent.click(screen.getByRole('combobox', { name: LABELS.placeholder }));
    await userEvent.click(screen.getByText('İzmir'));

    expect(onChange).toHaveBeenCalledWith('izmir');
    expect(screen.getByRole('combobox')).toHaveTextContent(LABELS.placeholder);
  });
});
