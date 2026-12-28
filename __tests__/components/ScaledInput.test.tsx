import { createRef, type ComponentProps, useState } from 'react';

import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import Field from '@/components/Field';
import MoneyInput from '@/components/MoneyInput';
import PercentInput from '@/components/PercentInput';
import QuantityInput from '@/components/QuantityInput';
import RateInput from '@/components/RateInput';
import ScaledInput from '@/components/ScaledInput';
import { axe } from '@tests/support/axe';

type ScaledProps = ComponentProps<typeof ScaledInput>;

/** A controlled field that records every value it gives. */
const Harness = ({
  initial = null,
  onValue,
  ...rest
}: Omit<ScaledProps, 'value' | 'onChange'> & {
  initial?: number | null;
  onValue?: (value: number | null) => void;
}) => {
  const [value, setValue] = useState<number | null>(initial);

  return (
    <ScaledInput
      aria-label="Tutar"
      {...rest}
      value={value}
      onChange={next => {
        onValue?.(next);
        setValue(next);
      }}
    />
  );
};

/** Any of the fields, controlled: the value follows what it gives. */
const Controlled = <P extends { value: number | null; onChange: (value: number | null) => void }>({
  as: Component,
  initial = null,
  onValue,
  ...rest
}: { as: (props: P) => React.ReactNode; initial?: number | null; onValue: jest.Mock } & Omit<
  P,
  'value' | 'onChange'
>) => {
  const [value, setValue] = useState<number | null>(initial);
  const props = {
    ...rest,
    'aria-label': 'Tutar',
    value,
    onChange: (next: number | null) => {
      onValue(next);
      setValue(next);
    },
  } as unknown as P;

  return <Component {...props} />;
};

const field = () => screen.getByRole('textbox', { name: 'Tutar' }) as HTMLInputElement;

describe('an amount of money typed with a comma', () => {
  it.each([
    [2, 'TL', '1,500', 150_000, '1.500,00'],
    [3, 'HAS', '1,500', 1500, '1,500'],
  ])('at %i minor digits', async (minorDigits, currency, typed, value, shown) => {
    const onValue = jest.fn();
    render(
      <Controlled
        as={MoneyInput}
        minorDigits={minorDigits}
        currency={currency}
        onValue={onValue}
      />,
    );
    await userEvent.type(field(), typed);
    await userEvent.tab();
    expect(onValue).toHaveBeenLastCalledWith(value);
    expect(field().value).toBe(shown);
  });
});

describe('a key the field refuses', () => {
  it('letters over an amount leave the amount', async () => {
    const onValue = jest.fn();
    render(<Harness scaleDigits={2} initial={40_000} onValue={onValue} />);
    await userEvent.tab();
    await userEvent.keyboard('abc');
    await userEvent.tab();
    expect(onValue).not.toHaveBeenCalled();
    expect(field().value).toBe('400');
  });

  it('leaves the selection, so the next digit replaces the old number', async () => {
    const onValue = jest.fn();
    render(<Harness scaleDigits={0} initial={1} onValue={onValue} />);
    await userEvent.tab();
    await userEvent.keyboard('x2');
    expect(onValue.mock.calls).toEqual([[2]]);
  });
});

describe('a whole number typed with its thousands dot', () => {
  it('is the number written, not a thousandth of it', async () => {
    const onValue = jest.fn();
    render(<Harness scaleDigits={0} onValue={onValue} />);
    const field = screen.getByRole('textbox');
    await userEvent.type(field, '125.000');
    await userEvent.tab();
    expect(onValue).toHaveBeenLastCalledWith(125_000);
    expect(field).toHaveValue('125.000');
  });

  it('left half way is said to be wrong and keeps its text', async () => {
    render(<Harness scaleDigits={0} />);
    const field = screen.getByRole('textbox');
    await userEvent.type(field, '125.0');
    await userEvent.tab();
    expect(field).toHaveValue('125.0');
    expect(field).toBeInvalid();
  });
});

describe('ScaledInput', () => {
  it('shows the value grouped at rest and plain while focused, selected for replacing', async () => {
    const user = userEvent.setup();
    render(<Harness initial={123_450} scaleDigits={2} minFractionDigits={2} />);

    expect(field()).toHaveValue('1.234,50');

    await user.click(field());

    expect(field()).toHaveValue('1234,50');
    expect(field().selectionStart).toBe(0);
    expect(field().selectionEnd).toBe(7);
  });

  it('writes a number that is no quantity as it is when isGrouped is false (a year)', async () => {
    const user = userEvent.setup();
    render(<Harness initial={2019} scaleDigits={0} isGrouped={false} />);

    expect(field()).toHaveValue('2019');

    await user.click(field());
    await user.tab();

    expect(field()).toHaveValue('2019');
  });

  it('gives the scaled integer on every keystroke, never a float', async () => {
    const user = userEvent.setup();
    const onValue = jest.fn();
    render(<Harness scaleDigits={2} onValue={onValue} />);

    await user.type(field(), '0,29');

    /* "0," means 0 again: no second call. */
    expect(onValue.mock.calls.map(([value]) => value)).toEqual([0, 20, 29]);
    expect(field()).toHaveValue('0,29');

    await user.tab();

    expect(field()).toHaveValue('0,29');
  });

  it('refuses a letter, the number stays', async () => {
    const user = userEvent.setup();
    const onValue = jest.fn();
    render(<Harness scaleDigits={2} onValue={onValue} />);

    await user.type(field(), '1x2,34');

    expect(field()).toHaveValue('12,34');
    expect(onValue).toHaveBeenLastCalledWith(1234);
  });

  it.each([
    ['a minus under a least of zero', '-5', { scaleDigits: 0 }],
    ['decimals in whole numbers', '1,5', { scaleDigits: 0 }],
    ['a second comma', '12,5,5', { scaleDigits: 2 }],
    ['one decimal too many', '12,345', { scaleDigits: 2 }],
    ['a value past the largest', '500', { scaleDigits: 0, max: 100 }],
  ])('%s stays as typed and is no value', async (_what, typed, props) => {
    const user = userEvent.setup();
    const onValue = jest.fn();
    render(<Harness {...props} initial={7} onValue={onValue} />);

    await user.tab();
    await user.keyboard(typed);
    expect(field()).toHaveValue(typed);
    expect(onValue).toHaveBeenLastCalledWith(null);
    expect(field()).toHaveAttribute('data-ui-unreadable');

    await user.tab();
    expect(field()).toHaveValue(typed);
    expect(field()).toHaveAttribute('aria-invalid', 'true');
  });

  it('reads a pasted amount with its currency', () => {
    const onValue = jest.fn();
    render(<Harness scaleDigits={2} onValue={onValue} />);

    fireEvent.change(field(), { target: { value: '1.234,56 TL' } });

    expect(onValue).toHaveBeenCalledWith(123_456);
    expect(field()).toHaveValue('1.234,56');
  });

  it('an emptied field gives null; a number on its way gives null and is marked when left', async () => {
    const user = userEvent.setup();
    const onValue = jest.fn();
    render(<Harness initial={500} scaleDigits={0} min={-1000} onValue={onValue} />);

    await user.clear(field());

    expect(onValue).toHaveBeenLastCalledWith(null);

    await user.type(field(), '-');
    await user.tab();

    expect(field()).toHaveValue('-');
    expect(field()).toHaveAttribute('aria-invalid', 'true');

    await user.click(field());
    await user.type(field(), '5');

    expect(onValue).toHaveBeenLastCalledWith(-5);
    expect(field()).not.toHaveAttribute('aria-invalid');

    await user.clear(field());
    await user.tab();

    expect(field()).toHaveValue('');
    expect(field()).not.toHaveAttribute('aria-invalid');
  });

  it('an unreadable text is marked even when the form says the field is valid', async () => {
    const user = userEvent.setup();
    render(<Harness scaleDigits={0} min={-10} aria-invalid={false} />);

    expect(field()).toHaveAttribute('aria-invalid', 'false');

    await user.type(field(), '-');
    await user.tab();

    expect(field()).toHaveAttribute('aria-invalid', 'true');
  });

  it('a value under `min` left in the field, or entered, stays as typed and gives null', async () => {
    const user = userEvent.setup();
    const onValue = jest.fn();
    render(<Harness scaleDigits={0} min={5} onValue={onValue} />);

    await user.type(field(), '2');
    await user.tab();

    expect(onValue).toHaveBeenLastCalledWith(null);
    expect(field()).toHaveValue('2');
    expect(field()).toHaveAttribute('aria-invalid', 'true');

    await user.click(field());
    await user.keyboard('{Backspace}3{Enter}');

    expect(onValue).toHaveBeenLastCalledWith(null);

    await user.keyboard('0');
    await user.tab();

    expect(onValue).toHaveBeenLastCalledWith(30);
    expect(field()).not.toHaveAttribute('aria-invalid');
  });

  it('a value set from outside replaces the draft', async () => {
    const user = userEvent.setup();
    const { rerender } = render(
      <ScaledInput aria-label="Tutar" value={100} onChange={() => {}} scaleDigits={2} />,
    );

    await user.click(field());
    fireEvent.change(field(), { target: { value: '5' } });

    rerender(<ScaledInput aria-label="Tutar" value={700} onChange={() => {}} scaleDigits={2} />);

    expect(field()).toHaveValue('7');
  });

  it('draws nothing for a value that is not a safe integer', () => {
    render(<ScaledInput aria-label="Tutar" value={1.5} onChange={() => {}} scaleDigits={2} />);

    expect(field()).toHaveValue('');
  });

  it('chains the handlers it uses and forwards the ref', async () => {
    const user = userEvent.setup();
    const onFocus = jest.fn();
    const onBlur = jest.fn();
    const onKeyDown = jest.fn();
    const ref = createRef<HTMLInputElement>();
    render(
      <ScaledInput
        ref={ref}
        aria-label="Tutar"
        value={null}
        onChange={() => {}}
        scaleDigits={2}
        onFocus={onFocus}
        onBlur={onBlur}
        onKeyDown={onKeyDown}
      />,
    );

    await user.click(field());
    await user.keyboard('{Enter}');
    await user.tab();

    expect(onFocus).toHaveBeenCalledTimes(1);
    expect(onKeyDown.mock.calls.map(([event]) => event.key)).toEqual(['Enter', 'Tab']);
    expect(onBlur).toHaveBeenCalledTimes(1);
    expect(ref.current).toBe(field());
  });

  it('asks for the decimal keypad only when decimals can be typed', () => {
    const { rerender } = render(
      <ScaledInput aria-label="Tutar" value={null} onChange={() => {}} scaleDigits={2} />,
    );

    expect(field()).toHaveAttribute('inputmode', 'decimal');
    expect(field()).toHaveAttribute('autocomplete', 'off');

    rerender(
      <ScaledInput
        aria-label="Tutar"
        value={null}
        onChange={() => {}}
        scaleDigits={4}
        maxFractionDigits={0}
      />,
    );

    expect(field()).toHaveAttribute('inputmode', 'numeric');
  });

  it("speaks Field's contract", async () => {
    const { container } = render(
      <Field label="Tutar" error="Tutar girin" isRequired requiredLabel="zorunlu">
        {props => <ScaledInput {...props} value={null} onChange={() => {}} scaleDigits={2} />}
      </Field>,
    );
    const input = screen.getByRole('textbox', { name: /Tutar/ });

    expect(input).toHaveAttribute('aria-invalid', 'true');
    expect(input).toHaveAccessibleDescription('Tutar girin');
    expect(input).toBeRequired();
    expect(await axe(container)).toHaveNoViolations();
  });
});

describe('the fixed-scale fields', () => {
  it('MoneyInput takes the minor digits of the currency and shows them all', async () => {
    const user = userEvent.setup();
    const onChange = jest.fn();
    const { rerender } = render(
      <MoneyInput
        aria-label="Tutar"
        value={123_450}
        onChange={onChange}
        minorDigits={2}
        currency="TL"
      />,
    );

    expect(field()).toHaveValue('1.234,50');
    expect(screen.getByText('TL')).toBeInTheDocument();

    rerender(<MoneyInput aria-label="Tutar" value={12_345} onChange={onChange} minorDigits={3} />);
    expect(field()).toHaveValue('12,345');

    rerender(<Controlled as={MoneyInput} onValue={onChange} minorDigits={0} />);
    await user.type(field(), '15,');
    expect(field()).toHaveValue('15,');
    expect(onChange).toHaveBeenLastCalledWith(15);
  });

  it('QuantityInput stores Qty4 and takes the decimals of the unit', async () => {
    const user = userEvent.setup();
    const onChange = jest.fn();
    const { rerender } = render(
      <QuantityInput
        aria-label="Tutar"
        value={25_000}
        onChange={onChange}
        unitDigits={3}
        unit="kg"
      />,
    );

    expect(field()).toHaveValue('2,5');
    expect(screen.getByText('kg')).toBeInTheDocument();

    rerender(<Controlled as={QuantityInput} onValue={onChange} unitDigits={0} />);
    await user.type(field(), '3,5');

    expect(field()).toHaveValue('3,5');
    expect(onChange).toHaveBeenLastCalledWith(null);
  });

  it('QuantityInput never takes more than the four carried decimals', async () => {
    const user = userEvent.setup();
    const onChange = jest.fn();
    render(<Controlled as={QuantityInput} onValue={onChange} unitDigits={6} />);

    await user.type(field(), '0,12345');

    expect(onChange).toHaveBeenLastCalledWith(null);
  });

  it('RateInput stores Rate6 and shows at least four places', () => {
    render(<RateInput aria-label="Tutar" value={34_120_000} onChange={() => {}} />);

    expect(field()).toHaveValue('34,1200');
  });

  it('PercentInput stores Pct2 with the sign before the number, or where the caller puts it', () => {
    const onChange = jest.fn();
    const { rerender } = render(
      <PercentInput aria-label="Tutar" value={1250} onChange={onChange} />,
    );

    expect(field()).toHaveValue('12,5');
    expect(screen.getByText('%')).toBeInTheDocument();

    fireEvent.change(field(), { target: { value: '%20' } });
    expect(onChange).toHaveBeenLastCalledWith(2000);

    rerender(
      <PercentInput aria-label="Tutar" value={2000} onChange={onChange} prefix={null} suffix="%" />,
    );
    expect(field().parentElement?.lastElementChild).toHaveTextContent('%');
  });
});
