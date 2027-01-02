import { type InputHTMLAttributes, useEffect, useState } from 'react';

import { DateField, DateRange, type DateRangeValue, Field, Input, Panel } from '../src';

const FIELDS = [
  ['Gün', 'date', '2026-01-05'],
  ['Gün ve saat', 'datetime-local', '2026-01-05T08:30'],
  ['Ay', 'month', '2026-01'],
  ['Saat', 'time', '08:30'],
] as const;

type LateProps = {
  label: string;
  suggestion: string;
  type: (typeof FIELDS)[number][1];
  isInput?: boolean;
  isReadOnly?: boolean;
};

/** A field whose suggestion comes with the data (`window`'s `suggest`): it fills only an empty value. */
const LateField = ({ label, suggestion, type, isInput, isReadOnly }: LateProps) => {
  const [value, setValue] = useState('');
  const [log, setLog] = useState<string[]>([]);
  useEffect(() => {
    const fill = () => setValue(current => current || suggestion);
    window.addEventListener('suggest', fill);
    return () => window.removeEventListener('suggest', fill);
  }, [suggestion]);
  const props: Omit<InputHTMLAttributes<HTMLInputElement>, 'prefix' | 'size'> = {
    value,
    readOnly: isReadOnly,
    onKeyDown: ({ key }) => setLog(entries => [...entries, `key ${key}`]),
    onChange: event => {
      const { type: name, target } = event;
      setLog(entries => [...entries, `${name} ${target.value}`]);
      setValue(target.value);
    },
    onBlur: ({ type: name }) => setLog(entries => [...entries, name]),
  };

  return (
    <Field label={label}>
      {field => (
        <>
          {isInput ? (
            <Input {...field} {...props} type={type} />
          ) : (
            <DateField {...field} {...props} type={type} />
          )}
          <output data-testid={`${label}: kayıt`} data-log={log.join('|')}>
            {value}
          </output>
        </>
      )}
    </Field>
  );
};

/** A range of one day whose last day follows the first: the bounds of both fields move with every digit. */
const FollowingDays = () => {
  const [range, setRange] = useState<DateRangeValue>({ start: '2027-01-02', end: '2027-01-02' });
  const [day, setDay] = useState('2027-01-02');

  return (
    <>
      <DateRange
        startLabel="İlk gün"
        endLabel="Son gün"
        value={range}
        onChange={next =>
          setRange(next.start === range.start ? next : { start: next.start, end: next.start })
        }
      />
      <output data-testid="Aralık: kayıt">{`${range.start}/${range.end}`}</output>
      <Input
        aria-label="Sınırı oynayan gün"
        type="date"
        min={day}
        value={day}
        onChange={event => setDay(event.target.value)}
      />
    </>
  );
};

/** `?solo=LateDates`: for `e2e/late-dates.spec.ts`. */
export const LateDatesDemo = () => (
  <Panel title="Geç gelen öneri">
    {FIELDS.map(([label, type, suggestion]) => (
      <LateField key={label} {...{ label, type, suggestion }} />
    ))}
    {FIELDS.map(([label, type, suggestion]) => (
      <LateField key={label} {...{ type, suggestion }} label={`${label} (Input)`} isInput />
    ))}
    <LateField label="Kilitli gün" type="date" suggestion="2026-01-05" isReadOnly />
    <FollowingDays />
    <button type="button">Son</button>
  </Panel>
);
