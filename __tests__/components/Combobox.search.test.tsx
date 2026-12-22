import { useEffect, useState } from 'react';

import { act, fireEvent, render, screen } from '@testing-library/react';

import Combobox, { type ComboboxOption } from '@/components/Combobox';
import { DESKTOP, mockViewport } from '@tests/support/viewport';

const LABELS = {
  placeholder: 'Müşteri',
  searchPlaceholder: 'Ara',
  emptyMessage: 'Bulunamadı',
  loadingMessage: 'Aranıyor…',
} as const;
const DEBOUNCE = 300;

const AYSE: ComboboxOption = { value: 'ayse', label: 'Ayşe Yılmaz' };
const DERYA: ComboboxOption = { value: 'derya', label: 'Derya Öztürk' };
const FATMA: ComboboxOption = { value: 'fatma', label: 'Fatma Şahin' };
const CREAM: ComboboxOption = { value: 'cream', label: 'Nemlendirici krem' };
const ALL = [AYSE, DERYA, FATMA];
/** What a server finds: by the name, or by a number the row does not show. */
const find = (query: string): ComboboxOption[] =>
  query === '8690001'
    ? [CREAM]
    : ALL.filter(option =>
        option.label.toLocaleLowerCase('tr').includes(query.toLocaleLowerCase('tr')),
      );

type Answers = Record<string, number>;

/**
 * A field as the programs write it: the answer of the last text wins, whatever order they come in.
 * `kind` "silent" gives no `isLoading`; "naive" gives neither that nor the order.
 */
const Field = ({
  onChange,
  delays = {},
  kind = 'loading',
  chosen = null,
}: {
  onChange: (value: string | null) => void;
  delays?: Answers;
  kind?: 'loading' | 'silent' | 'naive';
  chosen?: ComboboxOption | null;
}) => {
  const [query, setQuery] = useState('');
  const [answer, setAnswer] = useState({ query: '', options: ALL });
  useEffect(() => {
    let isCurrent = true;
    window.setTimeout(() => {
      if (isCurrent || kind === 'naive') setAnswer({ query, options: find(query) });
    }, delays[query] ?? 50);
    return () => {
      isCurrent = false;
    };
  }, [query]);
  const options = chosen === null ? answer.options : [chosen, ...answer.options];
  return (
    <>
      <Combobox
        options={options}
        value={chosen?.value ?? null}
        onChange={onChange}
        labels={LABELS}
        label="Müşteri"
        onSearch={setQuery}
        {...(kind === 'loading' ? { isLoading: answer.query !== query } : {})}
      />
      <button type="button">Sonraki</button>
    </>
  );
};

/** Time passes in small steps: what a timer renders runs its effects before the next one. */
const pass = (ms: number) => {
  for (let left = ms; left > 0; left -= 10) act(() => jest.advanceTimersByTime(Math.min(left, 10)));
};
const box = () => screen.getByRole('textbox', { name: 'Ara' });
const open = () => {
  fireEvent.click(screen.getByRole('combobox', { name: 'Müşteri' }));
  pass(DEBOUNCE + 100);
};
const type = (text: string) => fireEvent.change(box(), { target: { value: text } });
const press = (key: string) => fireEvent.keyDown(box(), { key });
/** The pause of a reader or a fast hand between two keys. */
const scan = (text: string) => {
  for (let end = 1; end <= text.length; end += 1) {
    type(text.slice(0, end));
    pass(5);
  }
  press('Enter');
};

describe('Combobox: Enter belongs to what was typed', () => {
  beforeEach(() => {
    mockViewport(DESKTOP);
    jest.useFakeTimers();
  });
  afterEach(() => jest.useRealTimers());

  it.each([
    ['a fast answer', 1],
    ['a slow answer', 2_000],
  ])('takes the first row of %s, never of the list before it', (_name, delay) => {
    const onChange = jest.fn();
    render(<Field onChange={onChange} delays={{ Derya: delay }} />);
    open();
    scan('Derya');
    expect(onChange).not.toHaveBeenCalled();
    pass(3_000);
    expect(onChange.mock.calls).toEqual([['derya']]);
  });

  it('does not wait for the pause of typing after Enter', () => {
    const onChange = jest.fn();
    render(<Field onChange={onChange} />);
    open();
    scan('Fatma');
    pass(60);
    expect(onChange).toHaveBeenCalledWith('fatma');
  });

  it('takes a scanned code whose row does not show it', () => {
    const onChange = jest.fn();
    render(<Field onChange={onChange} />);
    open();
    scan('8690001');
    pass(1_000);
    expect(onChange.mock.calls).toEqual([['cream']]);
  });

  it('is not misled by the answer of an earlier text that comes late', () => {
    const onChange = jest.fn();
    render(<Field onChange={onChange} delays={{ A: 900, Fatma: 100 }} />);
    open();
    type('A');
    pass(DEBOUNCE);
    scan('Fatma');
    pass(50);
    expect(onChange).not.toHaveBeenCalled();
    pass(2_000);
    expect(onChange.mock.calls).toEqual([['fatma']]);
  });

  it('takes nothing when nothing is found', () => {
    const onChange = jest.fn();
    render(<Field onChange={onChange} />);
    open();
    scan('Zeynep');
    pass(1_000);
    expect(onChange).not.toHaveBeenCalled();
    type('');
    pass(1_000);
    expect(onChange).not.toHaveBeenCalled();
  });

  it('forgets the wish when the text changes', () => {
    const onChange = jest.fn();
    render(<Field onChange={onChange} delays={{ Derya: 500 }} />);
    open();
    scan('Derya');
    pass(100);
    type('Fatma');
    pass(3_000);
    expect(onChange).not.toHaveBeenCalled();
  });

  it.each(['Escape', 'Tab'])('forgets the wish on %s and takes no old row', key => {
    const onChange = jest.fn();
    render(<Field onChange={onChange} delays={{ Derya: 500 }} />);
    open();
    scan('Derya');
    press(key);
    pass(3_000);
    expect(onChange).not.toHaveBeenCalled();
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
  });

  it('forgets the wish when the focus leaves', () => {
    const onChange = jest.fn();
    render(<Field onChange={onChange} delays={{ Derya: 500 }} />);
    open();
    scan('Derya');
    fireEvent.blur(box());
    pass(3_000);
    expect(onChange).not.toHaveBeenCalled();
  });

  it('a press on a row of the old list takes it only if the answer has it', () => {
    const onChange = jest.fn();
    render(<Field onChange={onChange} />);
    open();
    type('Derya');
    fireEvent.click(screen.getByRole('option', { name: 'Ayşe Yılmaz' }));
    pass(1_000);
    expect(onChange).not.toHaveBeenCalled();
    type('Fatma');
    fireEvent.click(screen.getByRole('option', { name: 'Derya Öztürk' }));
    fireEvent.click(screen.getByRole('option', { name: 'Derya Öztürk' }));
    pass(1_000);
    expect(onChange).not.toHaveBeenCalled();
    type('');
    pass(1_000);
    type('Derya');
    fireEvent.click(screen.getByRole('option', { name: 'Derya Öztürk' }));
    expect(onChange).not.toHaveBeenCalled();
    pass(1_000);
    expect(onChange.mock.calls).toEqual([['derya']]);
  });

  it('the row reached with the arrows is the one Enter means', () => {
    const onChange = jest.fn();
    render(<Field onChange={onChange} />);
    open();
    type('a');
    press('ArrowDown');
    press('Enter');
    pass(1_000);
    expect(onChange.mock.calls).toEqual([['derya']]);
  });

  it('the choice a form puts on top of the answer is not the answer', () => {
    const onChange = jest.fn();
    render(<Field onChange={onChange} chosen={{ value: 'old', label: 'Eski kayıt' }} />);
    open();
    scan('Fatma');
    pass(1_000);
    expect(onChange.mock.calls).toEqual([['fatma']]);
    onChange.mockClear();
    open();
    scan('Zeynep');
    pass(1_000);
    expect(onChange).not.toHaveBeenCalled();
  });

  it('after the answer Enter works on the list seen', () => {
    const onChange = jest.fn();
    render(<Field onChange={onChange} />);
    open();
    type('a');
    pass(1_000);
    press('ArrowDown');
    press('Enter');
    expect(onChange.mock.calls).toEqual([['derya']]);
  });

  it('a text typed back to the answered one needs no new answer', () => {
    const onChange = jest.fn();
    render(<Field onChange={onChange} />);
    open();
    type('Derya');
    pass(1_000);
    type('Derya ');
    press('Enter');
    expect(onChange.mock.calls).toEqual([['derya']]);
  });

  describe.each(['silent', 'naive'] as const)('a field without isLoading (%s)', kind => {
    it('takes a first row only if it carries what was typed', () => {
      const onChange = jest.fn();
      render(<Field onChange={onChange} kind={kind} delays={{ Derya: 1_000 }} />);
      open();
      scan('Derya');
      pass(900);
      expect(onChange).not.toHaveBeenCalled();
      pass(1_000);
      expect(onChange.mock.calls).toEqual([['derya']]);
    });

    it('an earlier answer in between is not taken', () => {
      const onChange = jest.fn();
      render(<Field onChange={onChange} kind={kind} delays={{ A: 600, Fatma: 1_000 }} />);
      open();
      type('A');
      pass(DEBOUNCE);
      scan('Fatma');
      pass(5_000);
      expect(onChange.mock.calls).toEqual([['fatma']]);
    });

    it('a row is still taken by a press once its list stands', () => {
      const onChange = jest.fn();
      render(<Field onChange={onChange} kind={kind} />);
      open();
      type('a');
      pass(1_000);
      fireEvent.click(screen.getByRole('option', { name: 'Fatma Şahin' }));
      expect(onChange.mock.calls).toEqual([['fatma']]);
    });
  });
});
