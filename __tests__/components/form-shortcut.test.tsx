import { type ReactNode, useState } from 'react';

import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import Button from '@/components/Button';
import Combobox from '@/components/Combobox';
import DataTable from '@/components/DataTable';
import DateField from '@/components/DateField';
import FormDialog from '@/components/FormDialog';
import Menu from '@/components/Menu';
import MoneyInput from '@/components/MoneyInput';
import Select from '@/components/Select';
import SortableList from '@/components/SortableList';
import Tabs from '@/components/Tabs';
import TagInput from '@/components/TagInput';
import TreeSelect from '@/components/TreeSelect';
import UiProvider from '@/theme/UiProvider';
import { LABELS } from '@tests/fixtures/labels';

/*
 * Ctrl/Cmd+Enter runs a form's main action from every field of it (`isMainActionKey`). A closed
 * picker used to take the key for its own Enter: the list opened and the form heard nothing.
 */
const OPTIONS = [
  { value: 'tr', label: 'Türkiye' },
  { value: 'de', label: 'Almanya' },
];
const noop = () => {};

const setup = (field: ReactNode) => {
  const onSubmit = jest.fn();
  render(
    <UiProvider labels={LABELS}>
      <FormDialog isOpen onClose={noop} onSubmit={onSubmit} title="Kayıt" submitLabel="Kaydet">
        {field}
      </FormDialog>
    </UiProvider>,
  );
  return onSubmit;
};

const PICKERS: [name: string, field: ReactNode, trigger: () => HTMLElement][] = [
  [
    'Select',
    <Select key="s" label="Ülke" options={OPTIONS} value="tr" onChange={noop} />,
    () => screen.getByRole('combobox', { name: 'Ülke' }),
  ],
  [
    'Combobox',
    <Combobox
      key="c"
      label="Ülke"
      options={OPTIONS}
      value="tr"
      onChange={noop}
      labels={{
        placeholder: 'Seçin',
        searchPlaceholder: 'Ara',
        emptyMessage: 'Yok',
        clearLabel: 'Temizle',
      }}
    />,
    () => screen.getByRole('combobox', { name: 'Ülke' }),
  ],
  [
    'Menu',
    <Menu
      key="m"
      label="Eylemler"
      trigger={<Button>Eylemler</Button>}
      items={[{ id: 'copy', label: 'Kopyala', onSelect: noop }]}
    />,
    () => screen.getByRole('button', { name: 'Eylemler' }),
  ],
  [
    'TreeSelect',
    <TreeSelect key="t" isDropdown label="Ülke" nodes={OPTIONS} value="tr" onChange={noop} />,
    () => screen.getByRole('combobox', { name: 'Ülke' }),
  ],
];

describe('Ctrl/Cmd+Enter on a closed picker', () => {
  it.each(PICKERS)('%s leaves the key to the form', async (_name, field, trigger) => {
    const user = userEvent.setup();
    const onSubmit = setup(field);

    for (const key of ['{Control>}{Enter}{/Control}', '{Meta>}{Enter}{/Meta}']) {
      onSubmit.mockClear();
      trigger().focus();
      await user.keyboard(key);

      expect(onSubmit).toHaveBeenCalledTimes(1);
      expect(trigger()).toHaveAttribute('aria-expanded', 'false');
    }
  });

  it.each(PICKERS)('%s still opens with Enter alone', async (_name, field, trigger) => {
    const user = userEvent.setup();
    const onSubmit = setup(field);

    trigger().focus();
    await user.keyboard('{Enter}');

    expect(trigger()).toHaveAttribute('aria-expanded', 'true');
    expect(onSubmit).not.toHaveBeenCalled();
  });
});

describe('Ctrl/Cmd+Enter on what takes Enter itself', () => {
  const taken = jest.fn();
  const PARTS: [name: string, part: ReactNode, stop: () => HTMLElement][] = [
    [
      'an open branch of a tree',
      <TreeSelect
        key="t"
        label="Kategoriler"
        nodes={[{ value: 'fren', label: 'Fren', children: OPTIONS }]}
        expanded={['fren']}
        value={null}
        onChange={taken}
      />,
      () => screen.getByRole('treeitem', { name: /^Fren/ }),
    ],
    [
      'the handle of a sortable list',
      <SortableList
        key="s"
        label="Görseller"
        items={['Ön', 'Arka']}
        getKey={item => item}
        getLabel={item => item}
        onReorder={taken}
        renderItem={(_item, { handle }) => handle}
      />,
      () => screen.getAllByRole('button', { name: /Ön/ })[0],
    ],
    [
      'a tab chosen by hand',
      <Tabs
        key="b"
        isManualActivation
        items={[
          { id: 'a', label: 'Bir' },
          { id: 'b', label: 'İki' },
        ]}
        onChange={taken}
      />,
      () => screen.getByRole('tab', { name: 'Bir' }),
    ],
    [
      'a row of a table',
      <DataTable
        key="d"
        label="Kayıtlar"
        columns={[{ key: 'label', label: 'Ad', render: row => row.label }]}
        rows={OPTIONS}
        getRowKey={row => row.value}
        onRowActivate={taken}
      />,
      () => screen.getByRole('row', { name: 'Türkiye' }),
    ],
  ];

  it.each(PARTS)('%s leaves the key to the form', async (_name, part, stop) => {
    taken.mockClear();
    const user = userEvent.setup();
    const onSubmit = setup(part);
    stop().focus();
    await user.keyboard('{Control>}{Enter}{/Control}');

    expect(onSubmit).toHaveBeenCalledTimes(1);
    expect(taken).not.toHaveBeenCalled();
  });

  it('an item in the hand is put down, and a dropdown tree chooses, as with Enter', async () => {
    const user = userEvent.setup();
    const onChange = jest.fn();
    const onReorder = jest.fn();
    const onSubmit = setup(
      <>
        <TreeSelect isDropdown label="Ülke" nodes={OPTIONS} value={null} onChange={onChange} />
        <SortableList
          label="Görseller"
          items={['Ön', 'Arka']}
          getKey={item => item}
          getLabel={item => item}
          onReorder={onReorder}
          renderItem={(_item, { handle }) => handle}
        />
      </>,
    );
    screen.getAllByRole('button', { name: /Ön/ })[0].focus();
    await user.keyboard('{Enter}{ArrowDown}{Control>}{Enter}{/Control}');
    expect(onReorder).toHaveBeenCalledWith(['Arka', 'Ön']);

    screen.getByRole('combobox', { name: 'Ülke' }).focus();
    await user.keyboard('{ArrowDown}{Control>}{Enter}{/Control}');
    expect(onChange).toHaveBeenCalledWith('tr');
    expect(onSubmit).not.toHaveBeenCalled();
  });
});

describe('Ctrl/Cmd+Enter in a field that is typed in', () => {
  it('DateField leaves the key to the form', async () => {
    const user = userEvent.setup();
    const onSubmit = setup(<DateField aria-label="Tarih" value="" onChange={noop} />);

    screen.getByLabelText('Tarih').focus();
    await user.keyboard('{Control>}{Enter}{/Control}');

    expect(onSubmit).toHaveBeenCalledTimes(1);
  });

  const Tags = ({
    onSave,
    separators,
  }: {
    onSave: (tags: string[]) => void;
    separators?: string[];
  }) => {
    const [tags, setTags] = useState<string[]>([]);
    return (
      <FormDialog
        isOpen
        onClose={noop}
        onSubmit={() => onSave(tags)}
        title="Kayıt"
        submitLabel="Kaydet"
      >
        <TagInput
          value={tags}
          onChange={setTags}
          label="Etiketler"
          removeLabel="Kaldır"
          separators={separators}
        />
      </FormDialog>
    );
  };

  it('TagInput turns the text into a tag first, and the form saves it', async () => {
    const user = userEvent.setup();
    const onSave = jest.fn();
    render(
      <UiProvider>
        <Tags onSave={onSave} />
      </UiProvider>,
    );

    await user.type(screen.getByRole('textbox', { name: 'Etiketler' }), 'fren');
    await user.keyboard('{Enter}');
    expect(onSave).not.toHaveBeenCalled();

    await user.keyboard('balata{Control>}{Enter}{/Control}');
    expect(onSave).toHaveBeenCalledTimes(1);
    expect(onSave).toHaveBeenCalledWith(['fren', 'balata']);
  });

  it('TagInput without Enter among its separators only passes the key on', async () => {
    const user = userEvent.setup();
    const onSave = jest.fn();
    render(
      <UiProvider>
        <Tags onSave={onSave} separators={[',']} />
      </UiProvider>,
    );

    await user.type(screen.getByRole('textbox', { name: 'Etiketler' }), 'fren');
    await user.keyboard('{Meta>}{Enter}{/Meta}');

    expect(onSave).toHaveBeenCalledWith([]);
  });
});

describe('a number that cannot be read', () => {
  const Amount = () => {
    const [value, setValue] = useState<number | null>(null);
    return <MoneyInput aria-label="Tutar" value={value} onChange={setValue} minorDigits={2} />;
  };

  it('is never saved as an empty field: the form says so and keeps the focus on it', async () => {
    const user = userEvent.setup();
    const onSubmit = setup(<Amount />);
    const amount = screen.getByRole('textbox', { name: 'Tutar' });

    await user.type(amount, '12,5,5');
    await user.click(screen.getByRole('button', { name: 'Kaydet' }));

    expect(onSubmit).not.toHaveBeenCalled();
    expect(amount).toHaveFocus();
    expect(screen.getByRole('alert')).toHaveTextContent(LABELS.dataTable?.unreadable ?? '');

    await user.clear(amount);
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    await user.type(amount, '12,5{Enter}');
    expect(onSubmit).toHaveBeenCalledTimes(1);
  });
});
