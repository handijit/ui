import { useEffect, useState } from 'react';

import { act, fireEvent, render, screen } from '@testing-library/react';

import Combobox, { type ComboboxOption } from '@/components/Combobox';
import { DESKTOP, mockViewport } from '@tests/support/viewport';

const LABELS = {
  placeholder: 'Müşteri',
  clearLabel: 'Temizle',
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
        isClearable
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
const box = () => screen.getByRole('combobox', { name: 'Müşteri' });
const open = () => {
  act(() => box().focus());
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

  it('forgets the wish on Escape and takes no old row', () => {
    const onChange = jest.fn();
    render(<Field onChange={onChange} delays={{ Derya: 500 }} />);
    open();
    scan('Derya');
    press('Escape');
    pass(3_000);
    expect(onChange).not.toHaveBeenCalled();
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
  });

  describe('a user who goes on to the next field', () => {
    const next = () => screen.getByRole('button', { name: 'Sonraki' });
    /** What a browser does: the key or the press first, then the focus moves. */
    const leave = {
      'with Tab': () => {
        press('Tab');
        act(() => next().focus());
      },
      'with a press': () => {
        fireEvent.mouseDown(next());
        act(() => next().focus());
      },
      'by a focus the page moves': () => act(() => next().focus()),
    };
    const ways = Object.entries(leave);

    it.each(ways)('keeps the row pressed before the answer (%s)', (_name, go) => {
      const onChange = jest.fn();
      render(<Field onChange={onChange} delays={{ Fatma: 500 }} />);
      open();
      type('Fatma');
      const row = screen.getByRole('option', { name: 'Derya Öztürk' });
      fireEvent.mouseDown(row);
      fireEvent.click(row);
      if (screen.queryByRole('listbox')) go();
      else act(() => next().focus());
      pass(3_000);
      expect(onChange.mock.calls).toEqual([['derya']]);
      expect(next()).toHaveFocus();
    });

    it.each(ways)('has the answer to Enter and keeps the focus (%s)', (_name, go) => {
      const onChange = jest.fn();
      render(<Field onChange={onChange} delays={{ Derya: 500 }} />);
      open();
      scan('Derya');
      go();
      expect(next()).toHaveFocus();
      pass(3_000);
      expect(onChange.mock.calls).toEqual([['derya']]);
      expect(next()).toHaveFocus();
      expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
    });

    it.each(ways)('gets nothing when nothing is found, then or later (%s)', (_name, go) => {
      const onChange = jest.fn();
      render(<Field onChange={onChange} delays={{ Zeynep: 500 }} />);
      open();
      scan('Zeynep');
      go();
      pass(3_000);
      expect(onChange).not.toHaveBeenCalled();
      expect(next()).toHaveFocus();
    });

    it('sees no panel over the next field while the answer is awaited', () => {
      render(<Field onChange={jest.fn()} delays={{ Derya: 500 }} />);
      open();
      scan('Derya');
      leave['with Tab']();
      expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
      expect(screen.getByRole('combobox', { name: 'Müşteri' })).toHaveAttribute(
        'aria-expanded',
        'false',
      );
    });

    it('takes the wish back by opening the field again', () => {
      const onChange = jest.fn();
      render(<Field onChange={onChange} delays={{ Derya: 900 }} />);
      open();
      scan('Derya');
      leave['with Tab']();
      fireEvent.click(screen.getByRole('combobox', { name: 'Müşteri' }));
      expect(box()).toHaveValue('Derya');
      pass(3_000);
      expect(onChange).not.toHaveBeenCalled();
      expect(screen.getAllByRole('option')).toHaveLength(1);
    });

    it.each(ways)('has the one row the text means without Enter too (%s)', (_name, go) => {
      const onChange = jest.fn();
      render(<Field onChange={onChange} delays={{ Derya: 500 }} />);
      open();
      type('Derya');
      go();
      expect(onChange).not.toHaveBeenCalled();
      pass(3_000);
      expect(onChange.mock.calls).toEqual([['derya']]);
      expect(next()).toHaveFocus();
    });

    it('types in the next field while the answer is on its way', () => {
      const onChange = jest.fn();
      render(<Field onChange={onChange} delays={{ Derya: 500 }} />);
      render(<input aria-label="Not" />);
      const note = screen.getByRole('textbox', { name: 'Not' });
      open();
      type('Derya');
      press('Tab');
      act(() => note.focus());
      for (const text of ['a', 'ac', 'acil']) {
        fireEvent.change(note, { target: { value: text } });
        pass(200);
      }
      expect(onChange.mock.calls).toEqual([['derya']]);
      expect(note).toHaveFocus();
      expect(note).toHaveValue('acil');
    });
  });

  it('a press on a row that is seen takes it at once, whatever the answer', () => {
    const onChange = jest.fn();
    render(<Field onChange={onChange} />);
    open();
    type('Derya');
    fireEvent.click(screen.getByRole('option', { name: 'Ayşe Yılmaz' }));
    expect(onChange.mock.calls).toEqual([['ayse']]);
    pass(1_000);
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
  });

  it('the row reached with the arrows is the one Enter means', () => {
    const onChange = jest.fn();
    render(<Field onChange={onChange} />);
    open();
    type('a');
    press('ArrowDown');
    press('Enter');
    expect(onChange.mock.calls).toEqual([['derya']]);
    pass(1_000);
    expect(onChange).toHaveBeenCalledTimes(1);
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
