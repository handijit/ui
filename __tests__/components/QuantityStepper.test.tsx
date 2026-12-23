import { readFileSync } from 'node:fs';

import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { type ComponentProps, useState } from 'react';

import QuantityStepper from '@/components/QuantityStepper';
import { isMainActionKey } from '@/helpers/form-keys.helper';
import UiProvider from '@/theme/UiProvider';
import { LABELS } from '@tests/fixtures/labels';

/*
 * PD-18 (3.5.1): the box took two digits whatever `max` was (`slice(0, 2)`, fixed widths), so a
 * typed 100000 became 10. The digits follow `max`, the box grows with them, and a value out of
 * range is clamped when it is committed.
 */

type Props = Omit<ComponentProps<typeof QuantityStepper>, 'value' | 'onChange'> & {
  initial?: number;
  onChange?: (value: number) => void;
};

const Stepper = ({ initial = 1, onChange, ...rest }: Props) => {
  const [value, setValue] = useState(initial);

  return (
    <UiProvider labels={LABELS}>
      <QuantityStepper
        value={value}
        onChange={next => {
          setValue(next);
          onChange?.(next);
        }}
        {...rest}
      />
    </UiProvider>
  );
};

const box = () => screen.getByRole('spinbutton');

describe('QuantityStepper digits follow max', () => {
  it('takes every digit of max and commits it', async () => {
    const onChange = jest.fn();
    const user = userEvent.setup();
    render(<Stepper max={100000} onChange={onChange} />);

    await user.clear(box());
    await user.type(box(), '100000{Enter}');

    expect(onChange).toHaveBeenLastCalledWith(100000);
    expect(box()).toHaveValue('100000');
  });

  it('stops at the digit count of max while typing', async () => {
    const user = userEvent.setup();
    render(<Stepper max={100000} />);

    await user.clear(box());
    await user.type(box(), '1234567');

    expect(box()).toHaveValue('123456');
  });

  it('keeps two digits for the default max of 99', async () => {
    const user = userEvent.setup();
    render(<Stepper />);

    await user.clear(box());
    await user.type(box(), '123');

    expect(box()).toHaveValue('12');
    expect(box().style.getPropertyValue('--ui-stepper-digits')).toBe('2');
  });

  it('clamps a typed value to max and min on commit, not while typing', async () => {
    const onChange = jest.fn();
    const user = userEvent.setup();
    render(<Stepper min={5} max={50} initial={10} onChange={onChange} />);

    await user.clear(box());
    await user.type(box(), '99');
    expect(box()).toHaveValue('99');

    await user.tab();
    expect(onChange).toHaveBeenLastCalledWith(50);

    await user.clear(box());
    await user.type(box(), '2{Enter}');
    expect(onChange).toHaveBeenLastCalledWith(5);
  });

  it('takes up to 15 digits when max is unbounded', async () => {
    const user = userEvent.setup();
    render(<Stepper max={Number.POSITIVE_INFINITY} />);

    await user.clear(box());
    await user.type(box(), '12345678901234567');

    expect(box()).toHaveValue('123456789012345');
    expect(box().style.getPropertyValue('--ui-stepper-digits')).toBe('15');
  });

  it('tells the stylesheet how many digits the box holds', () => {
    render(<Stepper max={100000} size="sm" />);

    expect(box().style.getPropertyValue('--ui-stepper-digits')).toBe('6');
  });

  it('grows each size with the digits, never below its two-digit width', () => {
    const scss = readFileSync('src/components/QuantityStepper/index.module.scss', 'utf8');

    expect(scss).toMatch(
      /width: max\(40px, calc\(var\(--ui-stepper-digits, 2\) \* 1ch \+ 24px\)\)/,
    );
    expect(scss).toMatch(
      /width: max\(34px, calc\(var\(--ui-stepper-digits, 2\) \* 1ch \+ 16px\)\)/,
    );
    expect(scss).toMatch(
      /width: max\(46px, calc\(var\(--ui-stepper-digits, 2\) \* 1ch \+ 28px\)\)/,
    );
    expect(scss).not.toMatch(/width: (34|40|46)px;/);
  });

  it('steps with the buttons and the keys, within min and max', async () => {
    const onChange = jest.fn();
    const user = userEvent.setup();
    render(<Stepper min={1} max={30} initial={5} onChange={onChange} />);

    await user.click(screen.getByRole('button', { name: LABELS.quantity?.increase }));
    expect(onChange).toHaveBeenLastCalledWith(6);
    await user.click(screen.getByRole('button', { name: LABELS.quantity?.decrease }));
    expect(onChange).toHaveBeenLastCalledWith(5);

    box().focus();
    await user.keyboard('{ArrowUp}');
    expect(onChange).toHaveBeenLastCalledWith(6);
    await user.keyboard('{ArrowDown}');
    expect(onChange).toHaveBeenLastCalledWith(5);
    await user.keyboard('{PageUp}');
    expect(onChange).toHaveBeenLastCalledWith(15);
    await user.keyboard('{PageDown}');
    expect(onChange).toHaveBeenLastCalledWith(5);
    await user.keyboard('{End}');
    expect(onChange).toHaveBeenLastCalledWith(30);
    await user.keyboard('{Home}');
    expect(onChange).toHaveBeenLastCalledWith(1);
  });

  it('keeps the value when the box is emptied or read-only', async () => {
    const onChange = jest.fn();
    const user = userEvent.setup();
    const { unmount } = render(<Stepper initial={7} onChange={onChange} />);

    await user.clear(box());
    await user.keyboard('{Enter}');
    expect(onChange).not.toHaveBeenCalled();
    expect(box()).toHaveValue('7');
    unmount();

    render(<Stepper initial={7} isReadOnly onChange={onChange} />);
    box().focus();
    await user.keyboard('{ArrowUp}{Enter}');
    await user.tab();

    expect(onChange).not.toHaveBeenCalled();
    expect(box()).toHaveValue('7');
  });
});

describe('QuantityStepper in a form', () => {
  const Form = ({ onSave }: { onSave: (value: number) => void }) => {
    const [value, setValue] = useState(1);

    return (
      <UiProvider labels={LABELS}>
        <form
          onSubmit={event => {
            event.preventDefault();
            onSave(value);
          }}
        >
          <QuantityStepper value={value} onChange={setValue} />
          <button type="submit">Kaydet</button>
        </form>
      </UiProvider>
    );
  };

  it('Enter submits once, with the number just typed', async () => {
    const onSave = jest.fn();
    const user = userEvent.setup();
    render(<Form onSave={onSave} />);

    await user.clear(box());
    await user.type(box(), '25{Enter}');

    expect(onSave.mock.calls).toEqual([[25]]);
  });

  it('a handler above the box reads the number just typed', async () => {
    const onSave = jest.fn();
    const user = userEvent.setup();
    const Above = () => {
      const [value, setValue] = useState(1);
      return (
        <UiProvider labels={LABELS}>
          <div onKeyDown={event => isMainActionKey(event) && onSave(value)}>
            <QuantityStepper value={value} onChange={setValue} />
          </div>
        </UiProvider>
      );
    };
    render(<Above />);

    await user.clear(box());
    await user.type(box(), '25{Enter}');

    expect(onSave.mock.calls).toEqual([[25]]);
  });

  it('an Enter of an input method is left to it', () => {
    const onChange = jest.fn();
    render(<Stepper onChange={onChange} />);

    fireEvent.change(box(), { target: { value: '25' } });
    fireEvent.keyDown(box(), { key: 'Enter', isComposing: true });

    expect(onChange).not.toHaveBeenCalled();
  });
});
