import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { type ComponentProps, useState } from 'react';

import Button from '@/components/Button';
import Field from '@/components/Field';
import FormDialog, {
  countFormFields,
  FORM_DISCARD_CONFIRM_TEST_ID,
  FORM_DISCARD_TEST_ID,
  formDialogSize,
} from '@/components/FormDialog';
import FormGrid, { FormGridItem } from '@/components/FormGrid';
import Input from '@/components/Input';
import Modal from '@/components/Modal';
import NextStepBar, {
  isPrintAction,
  splitActions,
  VISIBLE_SECONDARY_MAX,
} from '@/components/NextStepBar';
import ReadOnlyValue from '@/components/ReadOnlyValue';
import RecordLink from '@/components/RecordLink';
import RecordHeader from '@/components/RecordHeader';
import StatusBadge from '@/components/StatusBadge';
import StatusTabs from '@/components/StatusTabs';
import { resetModalStack } from '@/helpers/focus.helper';
import UiProvider from '@/theme/UiProvider';
import { LABELS } from '@tests/fixtures/labels';

/* 3.25: the parts of the Han Dijit design standard (TASARIM §3–§8). */

beforeEach(() => {
  resetModalStack();
  jest.spyOn(window, 'scrollTo').mockImplementation(() => {});
});

afterEach(() => jest.restoreAllMocks());

const fields = (count: number, span: 3 | 4 | 6 | 12 = 6) => (
  <FormGrid testId="grid">
    {Array.from({ length: count }, (_, index) => (
      <FormGridItem key={index} span={span}>
        <Field label={`Alan ${index + 1}`}>{props => <Input {...props} />}</Field>
      </FormGridItem>
    ))}
    <FormGridItem>
      <ReadOnlyValue label="Kayıt" value="14.12.2026" />
    </FormGridItem>
  </FormGrid>
);

describe('FormGrid', () => {
  it('draws a twelve-column grid whose cells carry their span and default to six', () => {
    render(fields(2, 4));
    const cells = screen.getByTestId('grid').querySelectorAll('[data-ui-form-cell]');

    expect(cells).toHaveLength(3);
    expect(cells[0]?.className).toContain('formGrid__item--4');
    expect(cells[2]?.className).toContain('formGrid__item--6');
  });
});

describe('RecordLink and a referring ReadOnlyValue (4.5)', () => {
  it('opens the other record from a value that looks like a link, and not its row', async () => {
    const open = jest.fn();
    const row = jest.fn();
    render(
      <div>
        <ReadOnlyValue label="Müşteri" value="Ahmet Kara" onOpen={open} testId="customer" />
        <ReadOnlyValue label="Araç" value="" onOpen={open} testId="empty" />
        <div onClick={row} onKeyDown={row}>
          <RecordLink onOpen={open} label="Müşteriyi aç: Ayşe">
            Ayşe
          </RecordLink>
        </div>
      </div>,
    );

    const link = screen.getByRole('button', { name: 'Ahmet Kara' });
    expect(link).toHaveAttribute('data-ui-record-link');
    expect(screen.getByTestId('customer')).toHaveAttribute('data-ui-read-only');
    expect(screen.getByTestId('empty').textContent).toBe('Araç–');
    await userEvent.click(link);
    await userEvent.click(screen.getByRole('button', { name: 'Müşteriyi aç: Ayşe' }));
    fireEvent.keyDown(screen.getByRole('button', { name: 'Müşteriyi aç: Ayşe' }), { key: 'Enter' });
    expect(open).toHaveBeenCalledTimes(2);
    expect(row).not.toHaveBeenCalled();
  });
});

describe('ReadOnlyValue', () => {
  it('writes the value as plain text and "–" when there is none', () => {
    const { rerender } = render(<ReadOnlyValue label="Teslim" value="Bugün" testId="v" />);

    expect(screen.getByTestId('v')).toHaveTextContent('TeslimBugün');
    expect(screen.queryByRole('textbox')).toBeNull();
    rerender(<ReadOnlyValue label="Teslim" value="" testId="v" />);
    expect(screen.getByTestId('v')).toHaveTextContent('Teslim–');
    rerender(<ReadOnlyValue label="Teslim" value={undefined} testId="v" />);
    expect(screen.getByTestId('v')).toHaveTextContent('Teslim–');
  });
});

describe('StatusBadge', () => {
  it.each(['info', 'warning', 'success', 'danger', 'neutral'] as const)(
    'writes the state name on the %s tint',
    tone => {
      render(
        <StatusBadge tone={tone} testId="s">
          Durum
        </StatusBadge>,
      );

      expect(screen.getByTestId('s')).toHaveTextContent('Durum');
      expect(screen.getByTestId('s')).toHaveAttribute('data-tone', tone);
    },
  );
});

describe('StatusTabs', () => {
  const Tabs = () => {
    const [tab, setTab] = useState('open');
    return (
      <StatusTabs
        ariaLabel="Durum"
        activeId={tab}
        onChange={setTab}
        controls="list"
        items={[
          { id: 'open', label: 'Açık', count: 3 },
          { id: 'ready', label: 'Hazır', count: 0 },
          { id: 'all', label: 'Tümü', count: 9 },
        ]}
      />
    );
  };

  it('shows every count and selects by click', async () => {
    render(<Tabs />);

    expect(screen.getByRole('tab', { name: 'Hazır 0' })).toHaveAttribute('aria-controls', 'list');
    await userEvent.click(screen.getByRole('tab', { name: 'Tümü 9' }));
    expect(screen.getByRole('tab', { name: 'Tümü 9' })).toHaveAttribute('aria-selected', 'true');
  });

  it('draws no count while it is not known, never a false 0 (4.2)', () => {
    render(
      <StatusTabs
        ariaLabel="Durum"
        activeId="open"
        onChange={() => {}}
        items={[
          { id: 'open', label: 'Açık', count: null },
          { id: 'all', label: 'Tümü' },
        ]}
      />,
    );

    expect(screen.getByRole('tab', { name: 'Açık' }).textContent).toBe('Açık');
    expect(screen.getByRole('tab', { name: 'Tümü' }).textContent).toBe('Tümü');
  });

  it('moves and selects with the arrows, Home and End, and ignores other keys', () => {
    render(<Tabs />);
    const list = screen.getByRole('tablist');
    const selected = () => screen.getByRole('tab', { selected: true }).textContent;

    fireEvent.keyDown(list, { key: 'ArrowLeft' });
    expect(selected()).toBe('Tümü9');
    expect(document.activeElement).toBe(screen.getByRole('tab', { selected: true }));
    fireEvent.keyDown(list, { key: 'ArrowRight' });
    expect(selected()).toBe('Açık3');
    fireEvent.keyDown(list, { key: 'End' });
    expect(selected()).toBe('Tümü9');
    fireEvent.keyDown(list, { key: 'Home' });
    expect(selected()).toBe('Açık3');
    fireEvent.keyDown(list, { key: 'a' });
    expect(selected()).toBe('Açık3');
  });
});

describe('NextStepBar', () => {
  it('draws the step as the primary and puts delete last in the ⋯ menu', async () => {
    const step = jest.fn();
    const remove = jest.fn();
    render(
      <UiProvider labels={LABELS}>
        <NextStepBar
          step={{ label: 'Onaya gönder', onClick: step }}
          actions={[
            { id: 'delete', label: 'Sil', onSelect: remove, isDanger: true },
            { id: 'print', label: 'Yazdır', onSelect: jest.fn() },
          ]}
        />
      </UiProvider>,
    );

    await userEvent.click(screen.getByRole('button', { name: 'Onaya gönder' }));
    expect(step).toHaveBeenCalledTimes(1);
    await userEvent.click(screen.getByRole('button', { name: 'Diğer işlemler' }));
    const items = within(screen.getByRole('menu')).getAllByRole('menuitem');
    expect(items.map(item => item.textContent)).toEqual(['Sil']);
    await userEvent.click(items[0] as HTMLElement);
    expect(remove).toHaveBeenCalledTimes(1);
  });

  it('takes a double click as one press: the next step stands in its place by then (4.22.1)', async () => {
    const steps: string[] = [];
    const Visit = () => {
      const [label, setLabel] = useState('Geldi');
      const press = () => {
        steps.push(label);
        setLabel('Başlat');
      };
      return <NextStepBar step={{ label, onClick: press }} />;
    };
    render(<Visit />);
    await userEvent.dblClick(screen.getByRole('button', { name: 'Geldi' }));
    expect(steps).toEqual(['Geldi']);
    await userEvent.setup().click(screen.getByRole('button', { name: 'Başlat' }));
    expect(steps).toEqual(['Geldi', 'Başlat']);
  });

  it('says why a visible action is passive (4.17)', () => {
    render(
      <NextStepBar
        actions={[
          {
            id: 'print',
            label: 'Yazdır',
            onSelect: jest.fn(),
            isDisabled: true,
            disabledReason: 'Belge henüz kesilmedi',
          },
        ]}
      />,
    );
    const print = screen.getByRole('button', { name: 'Yazdır' });
    expect(print).toHaveAttribute('aria-disabled', 'true');
    expect(print).toHaveAccessibleDescription('Belge henüz kesilmedi');
  });

  // TASARIM §6: print is never only in "Diğer işlemler".
  it('draws a print action as a visible button beside the step, never only in the menu', async () => {
    const print = jest.fn();
    render(
      <UiProvider labels={LABELS}>
        <NextStepBar
          step={{ label: 'Tahsil et', onClick: jest.fn() }}
          actions={[
            { id: 'order', label: 'İş emrini aç', onSelect: jest.fn() },
            { id: 'slip', label: 'Teslim fişi yazdır', onSelect: print },
          ]}
        />
      </UiProvider>,
    );

    const buttons = screen.getAllByRole('button').map(button => button.textContent);
    expect(buttons).toEqual(['Diğer işlemler', 'Teslim fişi yazdır', 'Tahsil et']);
    await userEvent.click(screen.getByRole('button', { name: 'Teslim fişi yazdır' }));
    expect(print).toHaveBeenCalledTimes(1);
    await userEvent.click(screen.getByRole('button', { name: 'Diğer işlemler' }));
    expect(
      within(screen.getByRole('menu'))
        .getAllByRole('menuitem')
        .map(item => item.textContent),
    ).toEqual(['İş emrini aç']);
  });

  it('shows two secondary actions at most, print first, and keeps the rest in the menu', async () => {
    render(
      <UiProvider labels={LABELS}>
        <NextStepBar
          actions={[
            { id: 'print', label: 'Yazdır', onSelect: jest.fn() },
            { id: 'pdf', label: 'PDF kaydet', onSelect: jest.fn(), isDisabled: true },
          ]}
          secondary={[{ id: 'call', label: 'Ara', onSelect: jest.fn() }]}
        />
      </UiProvider>,
    );

    expect(screen.getAllByRole('button').map(button => button.textContent)).toEqual([
      'Diğer işlemler',
      'Yazdır',
      'PDF kaydet',
    ]);
    expect(screen.getByRole('button', { name: 'PDF kaydet' })).toBeDisabled();
    await userEvent.click(screen.getByRole('button', { name: 'Diğer işlemler' }));
    expect(
      within(screen.getByRole('menu'))
        .getAllByRole('menuitem')
        .map(item => item.textContent),
    ).toEqual(['Ara']);
  });

  it('names a print action by its id or its words, and splits in the given order', () => {
    expect(isPrintAction({ id: 'print', label: 'Belge' })).toBe(true);
    expect(isPrintAction({ id: 'x', label: 'Dökümü yazdır' })).toBe(true);
    expect(isPrintAction({ id: 'x', label: 'PDF olarak kaydet' })).toBe(true);
    expect(isPrintAction({ id: 'x', label: 'Sil' })).toBe(false);
    const more = { id: 'more', label: 'Kopyala', onSelect: jest.fn() };
    const call = { id: 'call', label: 'Ara', onSelect: jest.fn() };
    expect(splitActions([more], [call])).toEqual({ visible: [call], menu: [more] });
    expect(splitActions([more])).toEqual({ visible: [], menu: [more] });
    expect(VISIBLE_SECONDARY_MAX).toBe(2);
  });

  it('draws only its frame without a step or actions, and its hint under the buttons', () => {
    const { rerender } = render(<NextStepBar testId="bar" />);

    expect(screen.getByTestId('bar').textContent).toBe('');
    rerender(<NextStepBar testId="bar" hint="Müşteriye onay kodu SMS ile gider." />);
    expect(screen.getByText('Müşteriye onay kodu SMS ile gider.')).toBeInTheDocument();
  });
});

describe('RecordHeader', () => {
  it('names the record, its state, its facts and marks the current stage', () => {
    render(
      <RecordHeader
        testId="head"
        title="34 ABC 123 · Ahmet Yılmaz"
        status={{ label: 'Onay bekliyor', tone: 'warning' }}
        meta="Kabul 14.12.2026"
        back={<a href="#liste">İş emirleri</a>}
        actions={<span>eylem</span>}
        stages={[
          { id: 'a', label: 'Kabul' },
          { id: 'b', label: 'Onay' },
          { id: 'c', label: 'Teslim' },
        ]}
        currentStageId="b"
      />,
    );
    const stages = screen.getAllByRole('listitem');

    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(
      '34 ABC 123 · Ahmet Yılmaz',
    );
    expect(screen.getByText('Onay bekliyor')).toBeInTheDocument();
    expect(screen.getByText('Kabul 14.12.2026')).toBeInTheDocument();
    expect(stages[0]?.className).toContain('stages__stage--done');
    expect(stages[1]).toHaveAttribute('aria-current', 'step');
    expect(stages[2]?.className).toContain('stages__stage--next');
    expect(screen.getByTestId('head').className).toContain('header--sticky');
  });

  it('draws the title alone, not sticky, with no stage marked when none is current', () => {
    const { rerender } = render(<RecordHeader title="Kayıt" isSticky={false} testId="head" />);

    expect(screen.getByTestId('head').className).not.toContain('header--sticky');
    expect(screen.queryByRole('list')).toBeNull();
    rerender(<RecordHeader title="Kayıt" stages={[]} testId="head" />);
    expect(screen.queryByRole('list')).toBeNull();
    rerender(<RecordHeader title="Kayıt" stages={[{ id: 'a', label: 'Kabul' }]} testId="head" />);
    expect(screen.getByRole('listitem')).not.toHaveAttribute('aria-current');
  });

  it('draws the stages as one thin line under the actions on request (4.25)', () => {
    const stages = [
      { id: 'a', label: 'Kabul' },
      { id: 'b', label: 'Teslim' },
    ];
    const { rerender } = render(
      <RecordHeader
        title="Kayıt"
        stages={stages}
        currentStageId="b"
        stagesAt="beside"
        actions={<button type="button">Teslim et</button>}
      />,
    );
    const actions = screen.getByRole('button', { name: 'Teslim et' }).parentElement;
    expect(actions).toContainElement(screen.getByRole('list'));
    expect(screen.getAllByRole('listitem')[1]).toHaveAttribute('aria-current', 'step');

    /* The stages stand there without an action too, and nothing is drawn for neither. */
    rerender(<RecordHeader title="Kayıt" stages={stages} stagesAt="beside" />);
    expect(screen.getByRole('list').parentElement?.className).toContain('header__actions');
    rerender(<RecordHeader title="Kayıt" stagesAt="beside" testId="head" />);
    expect(screen.getByTestId('head').querySelector('[class*="header__actions"]')).toBeNull();
  });
});

describe('Button align', () => {
  it('starts its label only when it is asked to', () => {
    const { rerender } = render(<Button isFullWidth>Fırın</Button>);
    const plain = screen.getByRole('button').className;
    rerender(
      <Button isFullWidth align="start" endIcon="12">
        Fırın
      </Button>,
    );
    expect(screen.getByRole('button', { name: 'Fırın 12' }).className).toBe(
      `${plain} button--start`,
    );
  });
});

describe('Button disabledReason', () => {
  it('stays focusable, says why, never runs and never submits', async () => {
    const click = jest.fn();
    const submit = jest.fn((event: Event) => event.preventDefault());
    render(
      <form onSubmit={submit as never}>
        <Button type="submit" disabled disabledReason="Önce müşteri onayı gerekir" onClick={click}>
          Fatura kes
        </Button>
      </form>,
    );
    const button = screen.getByRole('button', { name: 'Fatura kes' });

    expect(button).toHaveAttribute('aria-disabled', 'true');
    expect(button).not.toBeDisabled();
    expect(button).toHaveAttribute('type', 'button');
    expect(button).toHaveAccessibleDescription('Önce müşteri onayı gerekir');
    await userEvent.click(button);
    expect(click).not.toHaveBeenCalled();
    expect(submit).not.toHaveBeenCalled();
  });

  it('is a plain disabled button while loading, enabled or a link', () => {
    render(
      <>
        <Button disabled isLoading disabledReason="Bekleyin">
          Yükleniyor
        </Button>
        <Button disabledReason="Gerekmez">Etkin</Button>
        <Button disabled href="/x" disabledReason="Bağlantı">
          Bağlantı
        </Button>
      </>,
    );

    expect(screen.getByRole('button', { name: 'Yükleniyor' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Etkin' })).not.toHaveAttribute('data-reason');
    expect(screen.getByText('Bağlantı').closest('a')).not.toHaveAttribute('data-reason');
  });
});

describe('Modal sizes and the backdrop (3.25)', () => {
  it.each(['compact', 'standard', 'document'] as const)('draws the %s width', size => {
    render(
      <Modal
        isOpen
        onClose={jest.fn()}
        title="Pencere"
        size={size}
        testId="m"
        closeLabel="Kapat"
      />,
    );

    expect(screen.getByTestId('m').className).toContain(`modal--${size}`);
  });

  it('keeps a form open on a backdrop click when told so', () => {
    const close = jest.fn();
    render(
      <Modal
        isOpen
        onClose={close}
        title="Pencere"
        testId="m"
        closeLabel="Kapat"
        isBackdropDismissable={false}
      />,
    );

    fireEvent.click(screen.getByTestId('m'));
    expect(close).not.toHaveBeenCalled();
  });
});

describe('FormDialog field count (3.27, the template pilot)', () => {
  it('"Tahsil et": two controls and a read-only value is the 480px width', () => {
    render(
      <UiProvider labels={LABELS}>
        <FormDialog
          isOpen
          onClose={jest.fn()}
          title="Tahsil et"
          submitLabel="Tahsil et"
          onSubmit={jest.fn()}
          testId="d"
        >
          <FormGrid>
            <FormGridItem span={12}>
              <ReadOnlyValue label="Kalan borç" value="1.068,00 TL" />
            </FormGridItem>
            <FormGridItem span={6}>
              <Field label="Tutar">{props => <Input {...props} />}</Field>
            </FormGridItem>
            <FormGridItem span={6}>
              <Field label="Yöntem">{props => <Input {...props} role="combobox" />}</Field>
            </FormGridItem>
          </FormGrid>
        </FormDialog>
      </UiProvider>,
    );

    expect(screen.getByTestId('d').className).toContain('modal--compact');
  });

  it('counts the innermost cells of a nested grid and Fields without a grid', () => {
    const nested = document.createElement('form');
    nested.innerHTML =
      '<div data-ui-form-cell><div data-ui-form-cell><input /></div><div data-ui-form-cell><input /></div></div>';
    const fieldsOnly = document.createElement('form');
    fieldsOnly.innerHTML =
      '<div data-ui-form-field><input /></div><div data-ui-form-field><span>salt</span></div>';

    expect(countFormFields(nested)).toBe(2);
    expect(countFormFields(fieldsOnly)).toBe(1);
  });

  it('measures again when a field appears after opening', () => {
    const Dialog = ({ count }: { count: number }) => (
      <UiProvider labels={LABELS}>
        <FormDialog
          isOpen
          onClose={jest.fn()}
          title="T"
          submitLabel="Kaydet"
          onSubmit={jest.fn()}
          testId="d"
        >
          {fields(count)}
        </FormDialog>
      </UiProvider>
    );
    const { rerender } = render(<Dialog count={2} />);

    expect(screen.getByTestId('d').className).toContain('modal--compact');
    rerender(<Dialog count={6} />);
    expect(screen.getByTestId('d').className).toContain('modal--standard');
  });
});

describe('FormDialog', () => {
  const renderDialog = (props: Partial<Parameters<typeof FormDialog>[0]> = {}, count = 3) =>
    render(
      <UiProvider labels={LABELS}>
        <FormDialog
          isOpen
          onClose={jest.fn()}
          title="Müşteri ekle"
          submitLabel="Kaydet"
          onSubmit={jest.fn()}
          testId="dialog"
          {...props}
        >
          {fields(count)}
        </FormDialog>
      </UiProvider>,
    );

  it('counts the cells with a control: up to four fields is the 480px width', () => {
    renderDialog({}, 4);

    expect(screen.getByTestId('dialog').className).toContain('modal--compact');
  });

  it('takes the 640px width from five fields and warns past seven', () => {
    const warn = jest.spyOn(console, 'warn').mockImplementation(() => {});
    renderDialog({}, 8);

    expect(screen.getByTestId('dialog').className).toContain('modal--standard');
    expect(warn).toHaveBeenCalledWith(expect.stringContaining('8 fields'));
  });

  it.each(['standard', 'document'] as const)('keeps the %s size it is given', size => {
    renderDialog({ size }, 1);

    expect(screen.getByTestId('dialog').className).toContain(`modal--${size}`);
  });

  it('submits from the primary and from Enter in a field', async () => {
    const submit = jest.fn();
    renderDialog({ onSubmit: submit });

    await userEvent.click(screen.getByRole('button', { name: 'Kaydet' }));
    // Enter in a one-line field is the browser's implicit submission of the same form.
    fireEvent.submit(screen.getByTestId('dialog').querySelector('form') as HTMLFormElement);
    expect(submit).toHaveBeenCalledTimes(2);
  });

  it('does not submit while saving or when the primary cannot run', () => {
    const submit = jest.fn();
    const { rerender } = renderDialog({ onSubmit: submit, isSubmitting: true });
    const form = screen.getByTestId('dialog').querySelector('form') as HTMLFormElement;

    fireEvent.submit(form);
    rerender(
      <UiProvider labels={LABELS}>
        <FormDialog
          isOpen
          onClose={jest.fn()}
          title="Müşteri ekle"
          submitLabel="Kaydet"
          onSubmit={submit}
          isSubmitDisabled
          submitDisabledReason="Önce adı yazın"
          testId="dialog"
        >
          {fields(1)}
        </FormDialog>
      </UiProvider>,
    );
    fireEvent.submit(form);
    expect(submit).not.toHaveBeenCalled();
    expect(screen.getByRole('button', { name: 'Kaydet' })).toHaveAccessibleDescription(
      'Önce adı yazın',
    );
  });

  it('closes from "Vazgeç" at once when nothing was typed, and not while saving', async () => {
    const close = jest.fn();
    const { rerender } = renderDialog({ onClose: close });

    await userEvent.click(screen.getByRole('button', { name: 'Vazgeç' }));
    expect(close).toHaveBeenCalledTimes(1);
    rerender(
      <UiProvider labels={LABELS}>
        <FormDialog
          isOpen
          onClose={close}
          title="T"
          submitLabel="Kaydet"
          onSubmit={jest.fn()}
          isSubmitting
        >
          {fields(1)}
        </FormDialog>
      </UiProvider>,
    );
    fireEvent(screen.getByRole('dialog', { name: 'T' }), new Event('cancel', { cancelable: true }));
    expect(close).toHaveBeenCalledTimes(1);
  });

  it('asks before throwing away typed changes, and keeps editing on "Yazmaya devam et"', async () => {
    const close = jest.fn();
    renderDialog({ onClose: close, isDirty: true });

    fireEvent(
      screen.getByRole('dialog', { name: 'Müşteri ekle' }),
      new Event('cancel', { cancelable: true }),
    );
    const ask = screen.getByRole('dialog', { name: 'Yazdıklarınız silinsin mi?' });
    /* 4.7.1: a check that closes dialogs finds the question by its test id. */
    expect(ask).toHaveAttribute('data-testid', FORM_DISCARD_TEST_ID);
    await userEvent.click(within(ask).getByRole('button', { name: 'Yazmaya devam et' }));
    expect(close).not.toHaveBeenCalled();

    await userEvent.click(screen.getAllByRole('button', { name: 'Vazgeç' })[0] as HTMLElement);
    await userEvent.click(screen.getByRole('button', { name: 'Sil ve kapat' }));
    expect(close).toHaveBeenCalledTimes(1);
  });

  describe('with a way to save in the question (4.30)', () => {
    const WITH_SAVE = {
      ...LABELS,
      formDialog: { ...LABELS.formDialog, discardSave: 'Kaydet ve kapat' },
    };
    const ask = (props: Partial<ComponentProps<typeof FormDialog>> = {}) => {
      const view = render(
        <UiProvider labels={WITH_SAVE}>
          <FormDialog
            isOpen
            isDirty
            onClose={jest.fn()}
            title="Müşteri ekle"
            submitLabel="Kaydet"
            onSubmit={jest.fn()}
            {...props}
          >
            <input aria-label="Ad" aria-invalid={props.error !== undefined} />
          </FormDialog>
        </UiProvider>,
      );
      fireEvent(
        screen.getByRole('dialog', { name: 'Müşteri ekle' }),
        new Event('cancel', { cancelable: true }),
      );
      return { ...view, question: within(screen.getByTestId(FORM_DISCARD_TEST_ID)) };
    };
    const names = (question: ReturnType<typeof within>) =>
      question.getAllByRole('button').map((button: HTMLElement) => button.textContent);

    it('its main button saves by the form itself and has the first focus', async () => {
      const [onClose, onSubmit] = [jest.fn(), jest.fn()];
      const { question } = ask({ onClose, onSubmit });
      expect(names(question).slice(-3)).toEqual([
        'Yazmaya devam et',
        'Sil ve kapat',
        'Kaydet ve kapat',
      ]);
      const save = question.getByRole('button', { name: 'Kaydet ve kapat' });
      expect(save).toHaveFocus();
      expect(save).toHaveClass('button--primary');
      expect(screen.getByTestId(FORM_DISCARD_CONFIRM_TEST_ID)).not.toHaveClass('button--primary');

      await userEvent.click(save);
      expect(onSubmit).toHaveBeenCalledTimes(1);
      expect(onClose).not.toHaveBeenCalled();
      expect(screen.queryByTestId(FORM_DISCARD_TEST_ID)).not.toHaveAttribute('open');
    });

    it('a refused save leaves the form open on its wrong field', async () => {
      const onClose = jest.fn();
      const { question } = ask({ onClose, error: 'Adı yazın.' });
      await userEvent.click(question.getByRole('button', { name: 'Kaydet ve kapat' }));
      await waitFor(() => expect(screen.getByLabelText('Ad')).toHaveFocus());
      expect(onClose).not.toHaveBeenCalled();
      expect(screen.getByRole('dialog', { name: 'Müşteri ekle' })).toHaveAttribute('open');
    });

    it('closes without saving only by its own button; Escape keeps editing', async () => {
      const [onClose, onSubmit] = [jest.fn(), jest.fn()];
      ask({ onClose, onSubmit });
      fireEvent(
        screen.getByTestId(FORM_DISCARD_TEST_ID),
        new Event('cancel', { cancelable: true }),
      );
      expect(onClose).not.toHaveBeenCalled();
      expect(onSubmit).not.toHaveBeenCalled();

      fireEvent(
        screen.getByRole('dialog', { name: 'Müşteri ekle' }),
        new Event('cancel', { cancelable: true }),
      );
      await userEvent.click(screen.getByTestId(FORM_DISCARD_CONFIRM_TEST_ID));
      expect(onClose).toHaveBeenCalledTimes(1);
      expect(onSubmit).not.toHaveBeenCalled();
    });

    it('offers no save that cannot run: the main button keeps editing', async () => {
      const [onClose, onSubmit] = [jest.fn(), jest.fn()];
      const { question } = ask({ onClose, onSubmit, isSubmitDisabled: true });
      expect(names(question).slice(-2)).toEqual(['Sil ve kapat', 'Yazmaya devam et']);
      const keep = question.getByRole('button', { name: 'Yazmaya devam et' });
      expect(keep).toHaveFocus();
      expect(keep).toHaveClass('button--primary');
      await userEvent.click(keep);
      expect(onClose).not.toHaveBeenCalled();
      expect(onSubmit).not.toHaveBeenCalled();
    });
  });

  describe('opened from another form (4.30)', () => {
    const nested = (outer: jest.Mock, inner: jest.Mock, isOpen = true) => (
      <UiProvider labels={LABELS}>
        <FormDialog isOpen onClose={jest.fn()} title="Satış" submitLabel="Sat" onSubmit={outer}>
          <input aria-label="Not" defaultValue="acele" />
          <FormDialog
            isOpen={isOpen}
            onClose={jest.fn()}
            title="Müşteri ekle"
            submitLabel="Kaydet"
            onSubmit={inner}
          >
            <input aria-label="Ad" />
          </FormDialog>
        </FormDialog>
      </UiProvider>
    );

    it('saves itself, not the form around it, and stands beside that form', async () => {
      const [outer, inner] = [jest.fn(), jest.fn()];
      const error = jest.spyOn(console, 'error');
      render(nested(outer, inner));
      const dialog = screen.getByRole('dialog', { name: 'Müşteri ekle' });
      expect(dialog.closest('form')).toBeNull();
      expect(screen.getByRole('dialog', { name: 'Satış' })).toContainElement(dialog);
      expect(error).not.toHaveBeenCalledWith(
        expect.stringContaining('cannot be a descendant'),
        expect.anything(),
        expect.anything(),
        expect.anything(),
      );

      await userEvent.click(within(dialog).getByRole('button', { name: 'Kaydet' }));
      fireEvent.keyDown(within(dialog).getByLabelText('Ad'), { key: 'Enter', ctrlKey: true });
      expect(inner).toHaveBeenCalledTimes(2);
      expect(outer).not.toHaveBeenCalled();
      expect(screen.getByLabelText('Not')).toHaveValue('acele');

      await userEvent.click(screen.getByRole('button', { name: 'Sat' }));
      expect(outer).toHaveBeenCalledTimes(1);
      expect(inner).toHaveBeenCalledTimes(2);
    });

    it('saves itself alone in a plain form of the page too', async () => {
      const [outer, inner] = [jest.fn(), jest.fn()];
      jest.spyOn(console, 'error').mockImplementation(() => {});
      render(
        <UiProvider labels={LABELS}>
          <form onSubmit={outer}>
            <FormDialog isOpen onClose={jest.fn()} title="T" submitLabel="Kaydet" onSubmit={inner}>
              <input aria-label="Ad" />
            </FormDialog>
          </form>
        </UiProvider>,
      );
      await userEvent.click(screen.getByRole('button', { name: 'Kaydet' }));
      expect(inner).toHaveBeenCalledTimes(1);
      expect(outer).not.toHaveBeenCalled();
    });
  });

  it('shows a line at the footer start (4.0)', () => {
    renderDialog({ footerNote: 'Satır tutarı: 11.600,00 TL' });

    expect(screen.getByText('Satır tutarı: 11.600,00 TL')).toBeInTheDocument();
  });

  it('shows a form-wide error as an alert', () => {
    renderDialog({ error: 'Bağlantı yok. Yeniden deneyin.' });

    expect(screen.getByRole('alert')).toHaveTextContent('Bağlantı yok. Yeniden deneyin.');
  });

  it('does not measure while closed', () => {
    const { container } = render(
      <UiProvider labels={LABELS}>
        <FormDialog
          isOpen={false}
          onClose={jest.fn()}
          title="T"
          submitLabel="Kaydet"
          onSubmit={jest.fn()}
        >
          {fields(6)}
        </FormDialog>
      </UiProvider>,
    );

    expect(container.ownerDocument.querySelector('dialog')?.className).toContain('modal--compact');
  });
});

describe('countFormFields', () => {
  it('counts controls when there is no grid, and skips read-only ones', () => {
    const form = document.createElement('form');
    form.innerHTML =
      '<input /><input type="hidden" /><input readonly /><select></select><textarea></textarea>' +
      '<input type="radio" name="a" /><input type="radio" name="a" /><input role="combobox" />';

    expect(countFormFields(form)).toBe(5);
    expect(formDialogSize(4)).toBe('compact');
    expect(formDialogSize(5)).toBe('standard');
  });
});

describe('FormDialog and the Enter rule (4.8, TASARIM §5)', () => {
  const renderDialog = (onSubmit: () => void | Promise<void>, isInvalid = false) =>
    render(
      <UiProvider labels={LABELS}>
        <FormDialog
          isOpen
          onClose={jest.fn()}
          title="Not ekle"
          submitLabel="Kaydet"
          onSubmit={onSubmit}
        >
          <FormGrid>
            <FormGridItem span={12}>
              <Field label="Başlık" error={isInvalid ? 'Başlık yazın.' : undefined}>
                {props => <Input {...props} />}
              </Field>
            </FormGridItem>
            <FormGridItem span={12}>
              <label>
                Not
                <textarea />
              </label>
            </FormGridItem>
          </FormGrid>
        </FormDialog>
      </UiProvider>,
    );

  it('Enter in a one-line field saves', async () => {
    const user = userEvent.setup();
    const onSubmit = jest.fn();
    renderDialog(onSubmit);
    await user.type(screen.getByLabelText('Başlık'), 'Fren{Enter}');
    expect(onSubmit).toHaveBeenCalledTimes(1);
  });

  it('Enter in a multi-line field is a new line; Ctrl+Enter saves', async () => {
    const user = userEvent.setup();
    const onSubmit = jest.fn();
    renderDialog(onSubmit);
    const note = screen.getByLabelText('Not');
    await user.type(note, 'bir{Enter}iki');
    expect(onSubmit).not.toHaveBeenCalled();
    expect(note).toHaveValue('bir\niki');
    await user.keyboard('{Control>}{Enter}{/Control}');
    expect(onSubmit).toHaveBeenCalledTimes(1);
  });

  it('an awaited save that is refused moves the focus to the first invalid field', async () => {
    const user = userEvent.setup();
    renderDialog(() => Promise.resolve(), true);
    await user.click(screen.getByLabelText('Not'));
    await user.keyboard('{Control>}{Enter}{/Control}');
    await waitFor(() => expect(screen.getByLabelText(/Başlık/)).toHaveFocus());
  });

  it('Ctrl+Shift+Enter is not the main action', async () => {
    const user = userEvent.setup();
    const onSubmit = jest.fn();
    renderDialog(onSubmit);
    await user.click(screen.getByLabelText('Not'));
    await user.keyboard('{Control>}{Shift>}{Enter}{/Shift}{/Control}');
    expect(onSubmit).not.toHaveBeenCalled();
  });

  describe('a refusal that belongs to no field, below the fold of a long form', () => {
    const seen = jest.fn();
    beforeEach(() => {
      seen.mockClear();
      Element.prototype.scrollIntoView = function scrollIntoView(this: Element) {
        seen(this.textContent);
      };
    });
    afterEach(() => {
      delete (Element.prototype as Partial<Element>).scrollIntoView;
    });

    const Refused = ({ isInvalid = false }: { isInvalid?: boolean }) => {
      const [error, setError] = useState<string>();
      return (
        <UiProvider labels={LABELS}>
          <FormDialog
            isOpen
            onClose={jest.fn()}
            title="Randevu ver"
            submitLabel="Kaydet"
            // The caller answers later and gives no promise back.
            onSubmit={() => void setTimeout(() => setError('Bu saat dolu.'), 20)}
            error={error}
          >
            <Input aria-label="Saat" aria-invalid={isInvalid && error !== undefined} />
          </FormDialog>
        </UiProvider>
      );
    };

    it('is brought into view, again on the same refusal', async () => {
      render(<Refused />);
      await userEvent.click(screen.getByRole('button', { name: 'Kaydet' }));
      await screen.findByText('Bu saat dolu.');
      await waitFor(() => expect(seen.mock.calls).toEqual([['Bu saat dolu.']]));
      await userEvent.click(screen.getByRole('button', { name: 'Kaydet' }));
      await waitFor(() => expect(seen).toHaveBeenCalledTimes(2));
    });

    it('leaves the view to the first invalid field when there is one', async () => {
      render(<Refused isInvalid />);
      await userEvent.click(screen.getByRole('button', { name: 'Kaydet' }));
      await screen.findByText('Bu saat dolu.');
      await userEvent.click(screen.getByRole('button', { name: 'Kaydet' }));
      await waitFor(() => expect(screen.getByRole('textbox', { name: 'Saat' })).toHaveFocus());
      expect(seen).not.toHaveBeenCalled();
    });
  });

  it('a refused save moves the focus to the first invalid field', async () => {
    const user = userEvent.setup();
    renderDialog(jest.fn(), true);
    await user.click(screen.getByLabelText('Not'));
    await user.keyboard('{Control>}{Enter}{/Control}');
    await waitFor(() => expect(screen.getByLabelText(/Başlık/)).toHaveFocus());
  });
});
