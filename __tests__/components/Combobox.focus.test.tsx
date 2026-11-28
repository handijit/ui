import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import Combobox, { type ComboboxOption } from '@/components/Combobox';
import { DESKTOP, mockViewport, PHONE } from '@tests/support/viewport';

const OPTIONS: ComboboxOption[] = [
  { value: 'bmw', label: 'BMW' },
  { value: 'audi', label: 'Audi' },
];

const LABELS = {
  placeholder: 'Marka',
  searchPlaceholder: 'Ara…',
  emptyMessage: 'Sonuç bulunamadı',
  loadingMessage: 'Aranıyor…',
  clearLabel: 'Seçimi temizle',
  closeLabel: 'Kapat',
};

const renderCombobox = () =>
  render(<Combobox options={OPTIONS} value={null} onChange={() => {}} labels={LABELS} />);

describe('Combobox otomatik odak', () => {
  it('dar ekranda alt sayfa açılınca arama kutusu ODAKLANMAZ', async () => {
    mockViewport(PHONE);
    const user = userEvent.setup();
    renderCombobox();

    await user.click(screen.getByRole('combobox', { name: 'Marka' }));

    const search = screen.getByRole('textbox', { name: 'Ara…' });

    expect(search).toBeInTheDocument();
    expect(search).not.toHaveFocus();
  });

  it('dar ekranda kullanıcı kutuya kendisi dokununca yazabilir', async () => {
    mockViewport(PHONE);
    const user = userEvent.setup();
    renderCombobox();

    await user.click(screen.getByRole('combobox', { name: 'Marka' }));
    const search = screen.getByRole('textbox', { name: 'Ara…' });

    await user.click(search);
    await user.keyboard('BM');

    expect(search).toHaveFocus();
    expect(search).toHaveValue('BM');
  });

  it('masaüstü panelinde arama kutusu odaklanmaya devam eder', async () => {
    mockViewport(DESKTOP);
    const user = userEvent.setup();
    renderCombobox();

    await user.click(screen.getByRole('combobox', { name: 'Marka' }));

    expect(screen.getByRole('textbox', { name: 'Ara…' })).toHaveFocus();
  });
});

/*
 * STF-24 (3.4.1): the search box was focused while the panel was still hidden (`visibility:
 * hidden` before it is measured, `display: none` before a dialog's top layer opens). A browser
 * ignores focus on a hidden box, so the focus stayed on the trigger, typing did nothing and Enter
 * took the first option. jsdom focuses hidden boxes, so the panel's visibility at the moment of the
 * call is what is checked.
 */
describe('Combobox search focus once the panel is shown', () => {
  const OPTIONS_LONG: ComboboxOption[] = [
    { value: 'abs', label: 'ABS sensörü' },
    { value: 'balata', label: 'Ön fren balatası' },
    { value: 'disk', label: 'Fren diski' },
  ];

  const renderPicker = (onChange = jest.fn()) => {
    render(<Combobox options={OPTIONS_LONG} value={null} onChange={onChange} labels={LABELS} />);
    return onChange;
  };

  afterEach(() => jest.restoreAllMocks());

  it('focuses the search box only when the panel is visible', async () => {
    mockViewport(DESKTOP);
    const original = HTMLElement.prototype.focus;
    const visibilityAtFocus: string[] = [];
    jest.spyOn(HTMLElement.prototype, 'focus').mockImplementation(function (
      this: HTMLElement,
      options?: FocusOptions,
    ) {
      if (this.getAttribute('aria-label') === LABELS.searchPlaceholder) {
        const panel = this.closest<HTMLElement>('[style]');
        visibilityAtFocus.push(panel?.style.visibility ?? 'no panel');
      }
      original.call(this, options);
    });
    const user = userEvent.setup();
    renderPicker();

    await user.click(screen.getByRole('combobox', { name: 'Marka' }));

    expect(screen.getByRole('textbox', { name: 'Ara…' })).toHaveFocus();
    expect(visibilityAtFocus.length).toBeGreaterThan(0);
    expect(visibilityAtFocus).not.toContain('hidden');
  });

  it('filters by typing and selects the match with Enter, then returns the focus', async () => {
    mockViewport(DESKTOP);
    const user = userEvent.setup();
    const onChange = renderPicker();

    await user.click(screen.getByRole('combobox', { name: 'Marka' }));
    await user.keyboard('balata');

    expect(screen.getAllByRole('option')).toHaveLength(1);

    await user.keyboard('{Enter}');

    expect(onChange).toHaveBeenCalledWith('balata');
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
    expect(screen.getByRole('combobox')).toHaveFocus();
  });

  it('opens from the keyboard and walks the list with the arrows', async () => {
    mockViewport(DESKTOP);
    const user = userEvent.setup();
    const onChange = renderPicker();

    screen.getByRole('combobox', { name: 'Marka' }).focus();
    await user.keyboard('{ArrowDown}');

    expect(screen.getByRole('textbox', { name: 'Ara…' })).toHaveFocus();

    await user.keyboard('{ArrowDown}{Enter}');

    expect(onChange).toHaveBeenCalledWith('balata');
  });

  it('sends a key pressed on the trigger while open on to the search box', async () => {
    mockViewport(DESKTOP);
    const user = userEvent.setup();
    const onChange = renderPicker();
    const trigger = screen.getByRole('combobox', { name: 'Marka' });

    await user.click(trigger);
    trigger.focus();
    await user.keyboard('{ArrowDown}');

    expect(screen.getByRole('textbox', { name: 'Ara…' })).toHaveFocus();

    await user.keyboard('{Enter}');

    expect(onChange).toHaveBeenCalledWith('balata');
  });

  it('leaves the focus alone in the bottom sheet', async () => {
    mockViewport(PHONE);
    const user = userEvent.setup();
    renderPicker();
    const trigger = screen.getByRole('combobox', { name: 'Marka' });

    await user.click(trigger);
    trigger.focus();
    await user.keyboard('{ArrowDown}');

    expect(screen.getByRole('textbox', { name: 'Ara…' })).not.toHaveFocus();
  });
});
