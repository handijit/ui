import { useEffect, useState } from 'react';

import { Combobox, type ComboboxOption, Field, Input, Panel, Select } from '../src';

const CUSTOMERS: ComboboxOption[] = [
  { value: 'c1', label: 'Ayşe Yılmaz', description: '0532 000 00 01' },
  { value: 'c2', label: 'Ali Yılmaz', description: '34 ABC 123' },
  { value: 'c3', label: 'Şule Işık', description: '0532 000 00 03' },
  { value: 'c4', label: 'Çınar Oto Yedek Parça', description: '34 XYZ 45' },
  { value: 'c5', label: 'Işıl Demir', description: '0532 000 00 05' },
  { value: 'c6', label: 'Mehmet Öztürk', description: '06 DEF 78' },
];
const MONTHS = [
  'Ocak',
  'Şubat',
  'Mart',
  'Nisan',
  'Mayıs',
  'Haziran',
  'Temmuz',
  'Ağustos',
  'Eylül',
  'Ekim',
  'Kasım',
  'Aralık',
].map(label => ({ value: label, label }));
const JOBS = ['Yağ değişimi', 'Fren balatası değişimi', 'Rot balans ayarı'].map(label => ({
  value: label,
  label,
}));
const LABELS = {
  placeholder: 'Müşteri seçin',
  emptyMessage: 'Sonuç bulunamadı',
  loadingMessage: 'Aranıyor…',
};

/** A slow server: the answer to a text comes half a second after it was asked. */
const useSlowCustomers = () => {
  const [query, setQuery] = useState('');
  const [answer, setAnswer] = useState({ query: '', options: CUSTOMERS });
  useEffect(() => {
    let isCurrent = true;
    const timer = window.setTimeout(() => {
      const text = query.toLocaleLowerCase('tr');
      if (isCurrent)
        setAnswer({
          query,
          options: CUSTOMERS.filter(({ label }) => label.toLocaleLowerCase('tr').includes(text)),
        });
    }, 500);
    return () => {
      isCurrent = false;
      window.clearTimeout(timer);
    };
  }, [query]);
  return { options: answer.options, onSearch: setQuery, isLoading: answer.query !== query };
};

/** Lists that are typed in: of the page, of a slow server, long and short, and a free text. */
export const TypedChoicesDemo = () => {
  const [customer, setCustomer] = useState<string | null>('c3');
  const [payer, setPayer] = useState<string | null>(null);
  const [month, setMonth] = useState('Mart');
  const [job, setJob] = useState('');
  const [added, setAdded] = useState<string | null>(null);
  const slow = useSlowCustomers();
  return (
    <Panel title="Yeni iş emri">
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
          gap: 16,
          width: 'min(656px, calc(100vw - 130px))',
        }}
      >
        <Field label="Müşteri">
          {field => (
            <Combobox
              {...field}
              label="Müşteri"
              options={CUSTOMERS}
              value={customer}
              onChange={setCustomer}
              onCreate={setAdded}
              isClearable
              labels={LABELS}
            />
          )}
        </Field>
        <Field label="Telefon">{field => <Input {...field} placeholder="05xx xxx xx xx" />}</Field>
        <Field label="Ödeyen">
          {field => (
            <Combobox
              {...field}
              {...slow}
              label="Ödeyen"
              value={payer}
              onChange={setPayer}
              labels={{ ...LABELS, placeholder: 'Ödeyen seçin' }}
            />
          )}
        </Field>
        <Field label="Not">{field => <Input {...field} />}</Field>
        <Field label="Ay">
          {field => (
            <Select {...field} label="Ay" options={MONTHS} value={month} onChange={setMonth} />
          )}
        </Field>
        <Field label="Yapılacak iş">
          {field => (
            <Combobox
              {...field}
              label="Yapılacak iş"
              options={JOBS}
              value={null}
              isClearable
              onChange={value => setJob(value ?? '')}
              text={job}
              onTextChange={setJob}
              labels={{ placeholder: 'Yazın ya da seçin' }}
            />
          )}
        </Field>
      </div>
      <output data-testid="chosen">{[customer, payer, month, job, added].join('|')}</output>
    </Panel>
  );
};
