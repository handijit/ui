import { useState } from 'react';

import { act, fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import Combobox, { type ComboboxOption, type ComboboxProps } from '@/components/Combobox';
import { DESKTOP, mockViewport, PHONE } from '@tests/support/viewport';

const LABELS = {
  placeholder: 'Müşteri seçin',
  searchPlaceholder: 'Ara…',
  emptyMessage: 'Bulunamadı',
  loadingMessage: 'Aranıyor…',
  clearLabel: 'Temizle',
  closeLabel: 'Kapat',
};
const OPTIONS: ComboboxOption[] = [
  { value: 'ali', label: 'Ali Yılmaz', description: '34 ABC 123' },
  { value: 'aliye', label: 'Aliye Yılmaz', description: '0532 111 22 33' },
  { value: 'sule', label: 'Şule Işık' },
  { value: 'can', label: 'Can', isDisabled: true },
];

type Props = Partial<ComboboxProps<string>>;
const calls = jest.fn();
const unmatched = jest.fn();

/** A field that holds its value, and the field after it. */
const Form = ({ value: first = null, ...props }: Props) => {
  const [value, setValue] = useState<string | null>(first);
  return (
    <>
      <Combobox
        options={OPTIONS}
        labels={LABELS}
        label="Müşteri"
        onUnmatchedChange={unmatched}
        {...props}
        value={value}
        onChange={next => {
          calls(next);
          setValue(next);
        }}
      />
      <input aria-label="Not" />
    </>
  );
};
const FreeForm = (props: Props) => {
  const [text, setText] = useState(props.text ?? '');
  return (
    <form
      onSubmit={event => {
        event.preventDefault();
        calls('saved');
      }}
    >
      <Form {...props} text={text} onTextChange={setText} />
      <button type="submit">Kaydet</button>
    </form>
  );
};

const box = () => screen.getByRole('combobox', { name: 'Müşteri' });
const note = () => screen.getByRole('textbox', { name: 'Not' });
const names = () => screen.queryAllByRole('option').map(option => option.textContent);

beforeEach(() => {
  mockViewport(DESKTOP);
  calls.mockClear();
  unmatched.mockClear();
});

describe('Combobox typed in', () => {
  it('stays closed when Tab brings the focus, and opens with the first letter in place of the value', async () => {
    render(<Form value="sule" />);
    await userEvent.tab();
    expect(box()).toHaveFocus();
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
    await userEvent.keyboard('a');
    expect(box()).toHaveValue('a');
    expect(screen.getByRole('listbox')).toBeInTheDocument();
  });

  it('opens on a press with the value selected', async () => {
    render(<Form value="sule" />);
    await userEvent.click(box());
    const input = box() as HTMLInputElement;
    expect([input.selectionStart, input.selectionEnd]).toEqual([0, 'Şule Işık'.length]);
    expect(names()).toHaveLength(OPTIONS.length);
  });

  it.each([
    ['SULE', ['Şule Işık']],
    ['yılmaz ali', ['Ali Yılmaz34 ABC 123', 'Aliye Yılmaz0532 111 22 33']],
    ['34abc123', ['Ali Yılmaz34 ABC 123']],
    ['05321112233', ['Aliye Yılmaz0532 111 22 33']],
  ])('finds "%s"', async (text, found) => {
    render(<Form />);
    await userEvent.type(box(), text);
    expect(names()).toEqual(found);
  });

  it('draws what was typed bold in the rows', async () => {
    render(<Form />);
    await userEvent.type(box(), 'sul');
    expect(screen.getByText('Şul').tagName).toBe('B');
  });

  it('tells how many rows are left', async () => {
    render(<Form />);
    await userEvent.type(box(), 'ali');
    await act(() => new Promise(done => setTimeout(done, 200)));
    expect(document.body).toHaveTextContent('2 sonuç');
  });

  it.each([
    ['the only row', 'şule', 'sule'],
    ['the row written alike, of several', 'ali yılmaz', 'ali'],
  ])('Tab takes %s', async (_name, text, value) => {
    render(<Form />);
    await userEvent.type(box(), text);
    await userEvent.tab();
    expect(calls.mock.calls).toEqual([[value]]);
    expect(note()).toHaveFocus();
    expect(unmatched).not.toHaveBeenCalled();
  });

  it.each([
    ['several rows', 'ali'],
    ['no row', 'zeynep'],
    ['a row that cannot be chosen', 'can'],
  ])('Tab chooses nothing of %s: the text stays and is marked', async (_name, text) => {
    render(<Form value="sule" />);
    await userEvent.clear(box());
    await userEvent.type(box(), text);
    await userEvent.tab();
    expect(note()).toHaveFocus();
    expect(box()).toHaveValue(text);
    expect(box()).toBeInvalid();
    expect(box()).toHaveAttribute('data-ui-unreadable');
    expect(box()).toHaveAccessibleDescription('Listeden seçin');
    expect(calls.mock.calls).toEqual([[null]]);
    expect(unmatched.mock.calls).toEqual([[text]]);
  });

  it('Escape gives back the value a text took the place of', async () => {
    render(<Form value="sule" />);
    await userEvent.clear(box());
    await userEvent.type(box(), 'zeynep');
    await userEvent.tab();
    await userEvent.tab({ shift: true });
    await userEvent.keyboard('{Escape}');
    expect(box()).toHaveValue('Şule Işık');
    expect(calls).toHaveBeenLastCalledWith('sule');
    expect(unmatched).toHaveBeenLastCalledWith(null);
    expect(box()).toBeValid();
  });

  it('Escape while typing keeps the value and tells nobody', async () => {
    render(<Form value="sule" />);
    await userEvent.type(box(), 'ali');
    await userEvent.keyboard('{Escape}');
    expect(box()).toHaveValue('Şule Işık');
    expect(calls).not.toHaveBeenCalled();
  });

  it('typing on in a marked box takes the mark away', async () => {
    render(<Form />);
    await userEvent.type(box(), 'zeynep');
    await userEvent.tab();
    await userEvent.clear(box());
    await userEvent.type(box(), 'şule{Enter}');
    expect(calls.mock.calls).toEqual([['sule']]);
    expect(box()).toBeValid();
  });

  it('Tab takes the row the arrows reached', async () => {
    render(<Form />);
    await userEvent.type(box(), 'ali{ArrowDown}');
    await userEvent.tab();
    expect(calls.mock.calls).toEqual([['aliye']]);
    expect(note()).toHaveFocus();
  });

  it.each([
    [true, [[null]], ''],
    [false, [], 'Şule Işık'],
  ])(
    'a box emptied gives the value up only where it may (%s)',
    async (isClearable, told, stands) => {
      render(<Form value="sule" isClearable={isClearable} />);
      await userEvent.clear(box());
      await userEvent.tab();
      expect(calls.mock.calls).toEqual(told);
      expect(box()).toHaveValue(stands);
    },
  );

  it('is no stop for Tab with its cross, which the pointer still presses', async () => {
    render(<Form value="sule" isClearable />);
    await userEvent.tab();
    await userEvent.tab();
    expect(note()).toHaveFocus();
    await userEvent.click(screen.getByRole('button', { name: 'Temizle' }));
    expect(calls.mock.calls).toEqual([[null]]);
    expect(box()).toHaveFocus();
  });

  it('a value set from outside takes the place of a marked text', async () => {
    const view = render(
      <Combobox options={OPTIONS} value={null} onChange={calls} labels={LABELS} label="Müşteri" />,
    );
    await userEvent.type(box(), 'zeynep');
    act(() => box().blur());
    expect(box()).toBeInvalid();
    view.rerender(
      <Combobox options={OPTIONS} value="sule" onChange={calls} labels={LABELS} label="Müşteri" />,
    );
    expect(box()).toHaveValue('Şule Işık');
    expect(box()).toBeValid();
  });

  it('keeps what was typed when only the window loses the focus', async () => {
    render(<Form />);
    await userEvent.type(box(), 'ali');
    fireEvent.blur(box());
    expect(box()).toHaveValue('ali');
    expect(screen.getByRole('listbox')).toBeInTheDocument();
  });
});

describe('Combobox that opens a new record', () => {
  const create = jest.fn();
  beforeEach(() => create.mockClear());

  it('offers it under the text typed, last', async () => {
    render(<Form onCreate={create} />);
    await userEvent.type(box(), 'ali');
    expect(names().at(-1)).toBe('Yeni ekle: ali');
    await userEvent.click(screen.getByText('Yeni ekle: ali'));
    expect(create).toHaveBeenCalledWith('ali');
    expect(calls).not.toHaveBeenCalled();
  });

  it('does not offer a record that is there, and Tab never opens one', async () => {
    render(<Form onCreate={create} />);
    await userEvent.type(box(), 'şule ışık');
    expect(names()).toEqual(['Şule Işık']);
    await userEvent.clear(box());
    await userEvent.type(box(), 'zeynep');
    expect(names()).toEqual(['Yeni ekle: zeynep']);
    await userEvent.tab();
    expect(create).not.toHaveBeenCalled();
    expect(box()).toBeInvalid();
  });
});

describe('Combobox whose text is the value', () => {
  it('keeps what is typed, alike or not, and Tab takes no row', async () => {
    render(<FreeForm />);
    await userEvent.type(box(), 'şule');
    expect(names()).toEqual(['Şule Işık']);
    await userEvent.tab();
    expect(box()).toHaveValue('şule');
    expect(box()).toBeValid();
    expect(calls).not.toHaveBeenCalled();
  });

  it('leaves Enter to the form until the arrows reach a row', async () => {
    render(<FreeForm />);
    await userEvent.type(box(), 'şule{Enter}');
    expect(calls.mock.calls).toEqual([['saved']]);
    await userEvent.type(box(), ' {ArrowDown}{Enter}');
    expect(calls).toHaveBeenLastCalledWith('sule');
  });

  it('Escape gives the text back from before the typing', async () => {
    render(<FreeForm text="Veli" />);
    await userEvent.type(box(), ' şu');
    await userEvent.keyboard('{Escape}');
    expect(box()).toHaveValue('Veli');
  });

  it('asks for the list of its text as it opens, and draws no empty list', async () => {
    const onSearch = jest.fn();
    render(<FreeForm text="Veli" onSearch={onSearch} options={[]} />);
    await userEvent.click(box());
    expect(onSearch).toHaveBeenCalledWith('Veli');
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
    expect(box()).toHaveAttribute('aria-expanded', 'false');
  });

  it('shows a list that comes after the field was opened', async () => {
    const { rerender } = render(<FreeForm onSearch={jest.fn()} options={[]} />);
    await userEvent.type(box(), 'şule');
    expect(names()).toEqual([]);
    rerender(<FreeForm onSearch={jest.fn()} options={OPTIONS.slice(2, 3)} />);
    /* By role: a list that is drawn and not placed is hidden. */
    expect(await screen.findByRole('option', { name: 'Şule Işık' })).toBeVisible();
  });

  it('is typed in on a phone too, without a sheet', async () => {
    mockViewport(PHONE);
    render(<FreeForm />);
    await userEvent.type(box(), 'şule');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(names()).toEqual(['Şule Işık']);
  });
});
