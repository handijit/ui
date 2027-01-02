import { act, fireEvent, render, screen } from '@testing-library/react';

import DateField from '@/components/DateField';
import Input from '@/components/Input';

/*
 * jsdom has no parts of a date: `badInput` is given by hand here, and the digits are typed in
 * `e2e/late-dates.spec.ts`.
 */
const half = (node: HTMLElement, isHalf: boolean) =>
  Object.defineProperty(node, 'validity', { configurable: true, value: { badInput: isHalf } });
const field = () => screen.getByLabelText<HTMLInputElement>('Gün');
const other = '2026-01-05';

describe.each([
  ['DateField', DateField],
  ['Input', Input],
] as const)('%s: a value that comes while a date is typed (4.36.1)', (_, Date) => {
  const draw = (props = {}) => <Date aria-label="Gün" type="date" {...props} />;

  it('waits until the change', () => {
    const onChange = jest.fn();
    const onKeyDown = jest.fn();
    const { rerender } = render(draw({ value: '', onChange, onKeyDown }));
    fireEvent.keyDown(field(), { key: '1' });
    expect(onKeyDown).toHaveBeenCalledTimes(1);
    rerender(draw({ value: other, onChange }));
    expect(field()).toHaveValue('');
    fireEvent.change(field(), { target: { value: '2026-10-15' } });
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(field()).toHaveValue(other);
  });

  it('is taken at once after a key that types nothing', () => {
    const { rerender } = render(
      draw({ value: '', onChange: jest.fn(), onKeyDown: (event: Event) => event.preventDefault() }),
    );
    fireEvent.keyDown(field(), { key: '1' });
    rerender(draw({ value: '', onChange: jest.fn() }));
    for (const key of [
      { key: 'Tab' },
      { key: 'Enter' },
      { key: 'v', ctrlKey: true },
      { key: 'v', metaKey: true },
    ])
      fireEvent.keyDown(field(), key);
    rerender(draw({ value: other, onChange: jest.fn() }));
    expect(field()).toHaveValue(other);
  });

  it('is taken on Enter when the date is whole, not when it is half typed', () => {
    const { rerender } = render(draw({ value: '', onChange: jest.fn() }));
    fireEvent.keyDown(field(), { key: '1' });
    half(field(), true);
    fireEvent.keyDown(field(), { key: 'Enter' });
    rerender(draw({ value: other, onChange: jest.fn() }));
    expect(field()).toHaveValue('');
    half(field(), false);
    fireEvent.keyDown(field(), { key: 'Enter' });
    expect(field()).toHaveValue(other);
  });

  it('left half typed, the caller is told once that it is empty', () => {
    const heard: string[] = [];
    const props = {
      value: other,
      onChange: ({ type, target }: { type: string; target: HTMLInputElement }) =>
        heard.push(`${type} ${target.value}`),
      onBlur: ({ type }: { type: string }) => heard.push(type),
    };
    const { rerender } = render(draw({ ...props, value: '' }));
    fireEvent.keyDown(field(), { key: '1' });
    half(field(), true);
    rerender(draw(props));
    fireEvent.blur(field());
    expect(heard).toEqual(['change ', 'blur']);
    fireEvent.blur(field());
    expect(heard).toEqual(['change ', 'blur', 'blur']);
  });

  it('leaving whole, or a window left and come back to, says nothing', () => {
    const onChange = jest.fn();
    const { rerender } = render(draw({ value: '', onChange }));
    field().focus();
    fireEvent.keyDown(field(), { key: '1' });
    half(field(), true);
    rerender(draw({ value: other, onChange }));
    fireEvent.blur(field());
    expect(field()).toHaveValue('');
    half(field(), false);
    act(() => field().blur());
    expect(field()).toHaveValue(other);
    expect(onChange).not.toHaveBeenCalled();
  });

  it('keeps the bounds it was typed under until the field is left (4.36.3)', () => {
    const bounds = () => [field().getAttribute('min'), field().getAttribute('max')];
    const { rerender } = render(draw({ value: other, onChange: jest.fn(), max: '2027-01-02' }));
    rerender(draw({ value: other, onChange: jest.fn(), max: '2027-01-03' }));
    expect(bounds()).toEqual([null, '2027-01-03']);
    act(() => field().focus());
    fireEvent.keyDown(field(), { key: '1' });
    const moved = {
      value: '2026-10-05',
      onChange: jest.fn(),
      min: '2026-01-01',
      max: '2026-10-05',
    };
    fireEvent.change(field(), { target: { value: '2026-10-05' } });
    rerender(draw(moved));
    expect(field()).toHaveValue('2026-10-05');
    expect(bounds()).toEqual([null, '2027-01-03']);
    fireEvent.keyDown(field(), { key: '2' });
    fireEvent.keyDown(field(), { key: 'Enter' });
    fireEvent.blur(field());
    expect(bounds()).toEqual([null, '2027-01-03']);
    act(() => field().blur());
    expect(bounds()).toEqual(['2026-01-01', '2026-10-05']);
  });

  it('locked while it was typed in, it shows the value of the caller', () => {
    const { rerender } = render(draw({ value: '', onChange: jest.fn() }));
    fireEvent.keyDown(field(), { key: '1' });
    rerender(draw({ value: other, onChange: jest.fn(), disabled: true }));
    expect(field()).toHaveValue(other);
    rerender(draw({ value: other, onChange: jest.fn() }));
    expect(field()).toHaveValue(other);
  });
});

it('a field of text, and one that keeps its own value, are left as they are', () => {
  const { rerender } = render(<Input aria-label="Gün" value="" onChange={jest.fn()} />);
  fireEvent.keyDown(field(), { key: '1' });
  rerender(<Input aria-label="Gün" value="Fren" onChange={jest.fn()} />);
  expect(field()).toHaveValue('Fren');
  render(<DateField aria-label="Ay" type="month" defaultValue="2026-01" />);
  fireEvent.keyDown(screen.getByLabelText('Ay'), { key: '1' });
  expect(screen.getByLabelText('Ay')).toHaveValue('2026-01');
});
