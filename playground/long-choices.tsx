import { useState } from 'react';

import { Button, Combobox, Field, Modal, Select } from '../src';

/** Choices whose names are longer than any field: the tax office's lists, a customer, a product. */
const WITHHOLDINGS = [
  {
    value: '601',
    label:
      '601 · Yapım işleri ile bu işlerle birlikte ifa edilen mühendislik-mimarlık ve etüt-proje hizmetleri (4/10)',
  },
  {
    value: '603',
    label:
      '603 · Makine, teçhizat, demirbaş ve taşıtlara ait tadil, bakım ve onarım hizmetleri (7/10)',
  },
  {
    value: '606',
    label:
      '606 · Danışmanlık, denetim ve benzeri hizmetler: bir işletmenin yönetimi, mali işleri, insan kaynağı ve bilgi işlemi için verilen her türlü inceleme, değerlendirme, raporlama ve yol gösterme hizmeti ile bunların yerine geçen hizmetler (9/10)',
  },
  { value: '624', label: '624 · Yük taşımacılığı hizmeti (2/10)' },
  { value: '650', label: '650 · Diğerleri' },
];

const REASONS = [
  'Kültür ve eğitim amacı taşıyan işlemler',
  'Yabancı diplomatik organ ve hayır kurumlarının yapacakları bağışlarla ilgili mal ve hizmet alışları',
  'Organize sanayi bölgelerindeki arsa ve işyeri teslimleri ile konut yapı kooperatiflerinin üyelerine konut teslimleri, bu bölgelerin su, kanalizasyon, arıtma, doğalgaz, elektrik ve haberleşme tesisleri ile yol yapımına ilişkin teslim ve hizmetler',
];
/** Over the length from which only the rows in view are drawn. */
const EXEMPTIONS = Array.from({ length: 120 }, (_, index) => ({
  value: String(201 + index),
  label: `${201 + index} · ${REASONS[index % REASONS.length]}`,
}));

const CUSTOMERS = [
  { value: 'a', label: 'Ayşe Kaya', description: '0532 000 00 01' },
  {
    value: 'b',
    label: 'Karadeniz Yapı Malzemeleri İnşaat Taahhüt Sanayi ve Dış Ticaret Limited Şirketi',
    description: '0462 000 00 02',
  },
  { value: 'c', label: 'UZUNVEBOŞLUKSUZYAZILMIŞBİRÜRÜNKODU-2026-000000000000123456789' },
];

/** One column that does not grow with a long value. */
const COLUMN = { display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 12 };

const SHORT = [
  { value: 'new', label: 'Yeni' },
  { value: 'old', label: 'Eski' },
];

const Pickers = () => {
  const [values, setValues] = useState<Record<string, string | null>>({ exemption: '290' });
  const set = (name: string) => (value: string | null) =>
    setValues(before => ({ ...before, [name]: value }));
  return (
    <>
      <Field label="Sıra">
        {field => (
          <Select
            {...field}
            label="Sıra"
            options={SHORT}
            value={values.order ?? 'new'}
            onChange={set('order')}
          />
        )}
      </Field>
      <Field label="Tevkifat">
        {field => (
          <Select
            {...field}
            label="Tevkifat"
            options={WITHHOLDINGS}
            value={values.withholding ?? null}
            onChange={set('withholding')}
          />
        )}
      </Field>
      <Field label="İstisna">
        {field => (
          <Combobox
            {...field}
            label="İstisna"
            options={EXEMPTIONS}
            value={values.exemption ?? null}
            onChange={set('exemption')}
            labels={{ placeholder: 'Kod seçin' }}
          />
        )}
      </Field>
      <Field label="Müşteri">
        {field => (
          <Combobox
            {...field}
            label="Müşteri"
            options={CUSTOMERS}
            value={values.customer ?? null}
            onChange={set('customer')}
            labels={{ placeholder: 'Müşteri seçin' }}
          />
        )}
      </Field>
    </>
  );
};

/** The pickers in a narrow column at the window's right edge, and the same in a dialog. */
const LongChoicesDemo = () => {
  const [isOpen, setOpen] = useState(false);
  return (
    <>
      <Button onClick={() => setOpen(true)}>Diyalogda aç</Button>
      <div style={{ width: 240, marginInlineStart: 'auto', ...COLUMN }}>
        <Pickers />
      </div>
      {isOpen && (
        <Modal isOpen title="Uzun seçenekler" onClose={() => setOpen(false)}>
          <div style={{ width: 200, marginInlineStart: 'auto', ...COLUMN }}>
            <Pickers />
          </div>
        </Modal>
      )}
    </>
  );
};

export { LongChoicesDemo };
