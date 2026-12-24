import { type ReactNode, useState } from 'react';

import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import Button from '@/components/Button';
import Combobox from '@/components/Combobox';
import DateField from '@/components/DateField';
import FormDialog from '@/components/FormDialog';
import Menu from '@/components/Menu';
import Select from '@/components/Select';
import TagInput from '@/components/TagInput';
import TreeSelect from '@/components/TreeSelect';
import UiProvider from '@/theme/UiProvider';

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
    <UiProvider>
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
