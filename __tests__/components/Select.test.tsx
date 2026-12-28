import { createEvent, fireEvent, render, screen } from '@testing-library/react';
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

  it('a letter opens the closed list at the option it starts', async () => {
    render(<Harness initial="tr" />);
    await userEvent.tab();
    await userEvent.keyboard('f');
    expect(screen.getByRole('listbox')).toBeInTheDocument();
    await userEvent.keyboard('{Enter}');
    expect(screen.getByRole('combobox')).toHaveTextContent('Fransa');
    /* Closed without a choice, it opens at the chosen one again. */
    await userEvent.keyboard('a{Escape}{ArrowDown}{Enter}');
    expect(screen.getByRole('combobox')).toHaveTextContent('Fransa');
  });

  it('a letter opens nothing in a read-only list', async () => {
    render(<Select label="Ülke" options={OPTIONS} value="tr" onChange={jest.fn()} isReadOnly />);
    await userEvent.tab();
    await userEvent.keyboard('f');
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
  });

  describe('a list of more than seven', () => {
    const MONTHS = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos'].map(
      label => ({ value: label, label }),
    );

    it('is typed in, and a text that is no option gives up no value', async () => {
      const onChange = jest.fn();
      const onUnmatchedChange = jest.fn();
      render(
        <Select
          label="Ay"
          options={MONTHS}
          value="Mart"
          onChange={onChange}
          onUnmatchedChange={onUnmatchedChange}
        />,
      );
      const box = screen.getByRole('combobox', { name: 'Ay' });
      expect(box).toHaveValue('Mart');
      await userEvent.tab();
      await userEvent.keyboard('subat');
      await userEvent.tab();
      expect(onChange.mock.calls).toEqual([['Şubat']]);
      await userEvent.clear(box);
      await userEvent.type(box, 'ma');
      await userEvent.tab();
      expect(onUnmatchedChange).toHaveBeenCalledWith('ma');
      expect(box).toBeInvalid();
      expect(onChange).toHaveBeenCalledTimes(1);
      await userEvent.type(box, '{Escape}');
      expect(box).toHaveValue('Mart');
    });

    it('is a button with seven', () => {
      render(<Select label="Ay" options={MONTHS.slice(1)} value={null} onChange={jest.fn()} />);
      expect(screen.getByRole('combobox').tagName).toBe('BUTTON');
    });
  });

  describe('typing in the open list', () => {
    const CITIES = [
      { value: 'sa', label: 'Sakarya' },
      { value: 'si', label: 'Sivas' },
      { value: 'sx', label: 'Siirt', isDisabled: true },
      { value: 'sn', label: 'Şanlıurfa' },
      { value: 'iz', label: 'İzmir' },
      { value: 'ig', label: 'Iğdır' },
      { value: 'yb', label: 'Yeni Bağ' },
    ];
    const open = (value: string | null = null) => {
      const onChange = jest.fn();
      render(<Select label="Şehir" options={CITIES} value={value} onChange={onChange} />);
      const trigger = screen.getByRole('combobox');
      trigger.focus();
      /* Each key at its own moment, so the pause between two words is a number and not a wait. */
      let now = 0;
      const press = (key: string, after = 100, extra: object = {}) => {
        now += after;
        const event = createEvent.keyDown(trigger, { key, ...extra });
        Object.defineProperty(event, 'timeStamp', { value: now });
        fireEvent(trigger, event);
        return event;
      };
      press('ArrowDown', 1000);
      const active = () =>
        document.getElementById(trigger.getAttribute('aria-activedescendant') ?? '')?.textContent;
      return { press, active, onChange };
    };

    it('goes to the option that starts with the letters, and Enter takes it', () => {
      const { press, active, onChange } = open();
      press('s');
      expect(active()).toBe('Sivas');
      press('a');
      expect(active()).toBe('Sakarya');
      press('Enter');
      expect(onChange).toHaveBeenCalledWith('sa');
    });

    it('knows the Turkish letters, and finds them without their marks too', () => {
      const { press, active } = open();
      press('ş', 1000);
      expect(active()).toBe('Şanlıurfa');
      press('I', 1000);
      expect(active()).toBe('Iğdır');
      press('i', 1000);
      expect(active()).toBe('İzmir');
      press('s', 1000);
      press('a');
      press('n');
      expect(active()).toBe('Şanlıurfa');
    });

    it('goes round with the same letter, past a disabled option', () => {
      const { press, active } = open('sa');
      press('s');
      expect(active()).toBe('Sivas');
      press('s');
      expect(active()).toBe('Sakarya');
    });

    it('takes a space inside a word, and chooses with one alone', () => {
      const { press, active, onChange } = open();
      for (const key of ['y', 'e', 'n', 'i', ' ', 'b']) press(key);
      expect(active()).toBe('Yeni Bağ');
      expect(onChange).not.toHaveBeenCalled();
      press(' ', 1000);
      expect(onChange).toHaveBeenCalledWith('yb');
    });

    it('stays where it is when nothing starts so, and leaves a shortcut alone', () => {
      const { press, active } = open('iz');
      press('q');
      expect(active()).toBe('İzmir');
      expect(press('s', 1000, { ctrlKey: true }).defaultPrevented).toBe(false);
      expect(active()).toBe('İzmir');
    });
  });
});
