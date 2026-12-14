import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { type ComponentProps, useState } from 'react';
import { Tag } from 'react-bootstrap-icons';

import Field from '@/components/Field';
import Modal from '@/components/Modal';
import TreeSelect, { type TreeSelectNode } from '@/components/TreeSelect';
import { resetModalStack } from '@/helpers/focus.helper';
import UiProvider from '@/theme/UiProvider';
import { LABELS } from '@tests/fixtures/labels';
import { DESKTOP, mockViewport } from '@tests/support/viewport';

/*
 * TreeSelect as a dropdown (3.5): a field trigger drawn as `Select` / `Combobox` opens the tree in
 * a popover. The parts portal drew its own (a secondary `Button` over a `Popover`) and it looked
 * like no other field (STF-17).
 */

const NODES: TreeSelectNode[] = [
  {
    value: 'fren',
    label: 'Fren sistemi',
    children: [
      { value: 'balata', label: 'Balata' },
      { value: 'disk', label: 'Disk', isDisabled: true },
    ],
  },
  { value: 'aku', label: 'Akü' },
];

type SingleProps = Omit<
  Extract<ComponentProps<typeof TreeSelect>, { isMultiple?: false }>,
  'nodes' | 'label' | 'value' | 'onChange'
> & { initial?: string | null; onChange?: (value: string | null) => void };

const Single = ({ initial = null, onChange, ...rest }: SingleProps) => {
  const [value, setValue] = useState<string | null>(initial);

  return (
    <UiProvider labels={LABELS}>
      <TreeSelect
        isDropdown
        hasSearch
        label="Kategori"
        nodes={NODES}
        value={value}
        onChange={next => {
          setValue(next);
          onChange?.(next);
        }}
        {...rest}
      />
      <button type="button">Sonraki</button>
    </UiProvider>
  );
};

const Multiple = ({ onChange }: { onChange?: (value: string[]) => void }) => {
  const [value, setValue] = useState<string[]>(['balata', 'aku']);

  return (
    <UiProvider labels={LABELS}>
      <TreeSelect
        isDropdown
        isMultiple
        isClearable
        label="Kategoriler"
        nodes={NODES}
        value={value}
        onChange={next => {
          setValue(next);
          onChange?.(next);
        }}
      />
    </UiProvider>
  );
};

const trigger = () => screen.getByRole('combobox');
const search = () => screen.getByRole('searchbox', { name: 'Kategori ara' });

beforeEach(() => {
  mockViewport(DESKTOP);
  resetModalStack();
});

afterEach(() => jest.restoreAllMocks());

describe('TreeSelect dropdown — the trigger', () => {
  it('is a field trigger named by the label, with the placeholder while empty', () => {
    render(<Single />);

    expect(trigger()).toHaveAccessibleName('Kategori');
    expect(trigger()).toHaveTextContent('Seçin');
    expect(trigger()).toHaveAttribute('aria-expanded', 'false');
    expect(trigger().className).toContain('trigger--empty');
    expect(screen.queryByRole('tree')).not.toBeInTheDocument();
  });

  it('shows the selected node’s path as the value and names it with the label alone (U01)', () => {
    render(<Single initial="balata" placeholder="Kategori yok" />);

    expect(trigger()).toHaveAccessibleName('Kategori');
    expect(trigger()).toHaveTextContent(/^Fren sistemi › Balata$/);
    expect(trigger().className).not.toContain('trigger--empty');
  });

  it('shows the placeholder for a value no node has', () => {
    render(<Single initial="gone" placeholder="Kategori yok" />);

    expect(trigger()).toHaveTextContent('Kategori yok');
  });

  it('draws the size, icon, invalid, required and disabled states of a field', () => {
    render(
      <Single
        size="sm"
        icon={<Tag data-testid="icon" />}
        aria-invalid
        aria-describedby="hint"
        required
        isDisabled
      />,
    );

    expect(trigger().className).toContain('trigger--sm');
    expect(trigger().className).toContain('trigger--invalid');
    expect(trigger()).toHaveAttribute('aria-invalid', 'true');
    expect(trigger()).toHaveAttribute('aria-required', 'true');
    expect(trigger()).toHaveAttribute('aria-describedby', 'hint');
    expect(trigger()).toBeDisabled();
    expect(screen.getByTestId('icon')).toBeInTheDocument();
  });

  it('takes the id and the links from Field', () => {
    render(
      <UiProvider labels={LABELS}>
        <Field label="Kategori" hint="Ürünün kategorisi" error="Kategori seçin">
          {field => (
            <TreeSelect
              isDropdown
              label="Kategori"
              nodes={NODES}
              value={null}
              onChange={() => {}}
              {...field}
            />
          )}
        </Field>
      </UiProvider>,
    );

    expect(trigger()).toHaveAttribute('aria-invalid', 'true');
    expect(trigger()).toHaveAccessibleDescription(/Kategori seçin/);
  });
});

describe('TreeSelect dropdown — opening and choosing', () => {
  /* `Popover` focuses once its surface is positioned and visible (the Combobox fix of 3.4.1). */
  it('focuses the search box when the popover opens', async () => {
    const user = userEvent.setup();
    render(<Single />);

    await user.click(trigger());

    expect(screen.getByRole('dialog', { name: 'Kategori' })).toBeVisible();
    expect(trigger()).toHaveAttribute('aria-expanded', 'true');
    expect(trigger().className).toContain('trigger--open');
    expect(search()).toHaveFocus();
  });

  it('filters, walks into the tree, selects with Enter and gives the focus back', async () => {
    const onChange = jest.fn();
    const user = userEvent.setup();
    render(<Single onChange={onChange} />);

    await user.click(trigger());
    await user.keyboard('bala');
    await user.keyboard('{ArrowDown}');

    expect(screen.getByRole('treeitem', { name: /^Fren sistemi/ })).toHaveFocus();

    await user.keyboard('{ArrowDown}{Enter}');

    expect(onChange).toHaveBeenCalledWith('balata');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(trigger()).toHaveFocus();
    expect(trigger()).toHaveTextContent('Fren sistemi › Balata');
  });

  it('expands and collapses with the arrows', async () => {
    const user = userEvent.setup();
    render(<Single />);

    await user.click(trigger());
    await user.keyboard('{ArrowDown}');
    const fren = screen.getByRole('treeitem', { name: /^Fren sistemi/ });

    await user.keyboard('{ArrowRight}');
    expect(fren).toHaveAttribute('aria-expanded', 'true');

    await user.keyboard('{ArrowLeft}');
    expect(fren).toHaveAttribute('aria-expanded', 'false');
  });

  it('keeps the selection when the selected node is chosen again, and closes', async () => {
    const onChange = jest.fn();
    const user = userEvent.setup();
    render(<Single initial="aku" onChange={onChange} />);

    await user.click(trigger());
    await user.click(screen.getByRole('treeitem', { name: 'Akü' }).firstElementChild as Element);

    expect(onChange).not.toHaveBeenCalled();
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('ignores a disabled node', async () => {
    const onChange = jest.fn();
    const user = userEvent.setup();
    render(<Single onChange={onChange} />);

    await user.click(trigger());
    await user.type(search(), 'disk');
    await user.click(screen.getByText('Disk'));

    expect(onChange).not.toHaveBeenCalled();
    expect(screen.getByRole('dialog')).toBeInTheDocument();
  });

  it('opens with ↓ or ↑ on the trigger and closes with Escape, the focus back on it', async () => {
    const user = userEvent.setup();
    render(<Single />);

    trigger().focus();
    await user.keyboard('{ArrowUp}');
    expect(search()).toHaveFocus();

    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(trigger()).toHaveFocus();

    await user.keyboard('{ArrowDown}');
    expect(search()).toHaveFocus();

    await user.keyboard('a');
    trigger().focus();
    await user.keyboard('{ArrowDown}');
    expect(screen.getByRole('dialog')).toBeInTheDocument();
  });

  it('clears the search when it closes', async () => {
    const user = userEvent.setup();
    render(<Single />);

    await user.click(trigger());
    await user.keyboard('akü{Escape}');
    await user.click(trigger());

    expect(search()).toHaveValue('');
  });

  it('focuses the tree when there is no search box', async () => {
    const user = userEvent.setup();
    render(<Single hasSearch={false} />);

    await user.click(trigger());

    expect(screen.getByRole('treeitem', { name: /^Fren sistemi/ })).toHaveFocus();
  });

  it('does not take the focus back when Tab left the popover for the next stop', async () => {
    const user = userEvent.setup();
    render(<Single hasSearch={false} />);

    await user.click(trigger());
    await user.tab();

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Sonraki' })).toHaveFocus();
  });

  it('makes the panel as wide as the trigger', async () => {
    jest.spyOn(HTMLElement.prototype, 'offsetWidth', 'get').mockReturnValue(420);
    const user = userEvent.setup();
    render(<Single />);

    await user.click(trigger());

    const body = screen.getByRole('tree').parentElement as HTMLElement;
    expect(body.style.getPropertyValue('--ui-tree-anchor')).toBe('420px');
  });

  it('opens and focuses its search inside a Modal', async () => {
    jest.spyOn(window, 'scrollTo').mockImplementation(() => {});
    const user = userEvent.setup();
    render(
      <UiProvider labels={LABELS}>
        <Modal isOpen onClose={() => {}} title="Toplu düzenle" closeLabel="Kapat">
          <TreeSelect
            isDropdown
            hasSearch
            label="Kategori"
            nodes={NODES}
            value={null}
            onChange={() => {}}
          />
        </Modal>
      </UiProvider>,
    );

    await user.click(trigger());

    expect(search()).toHaveFocus();
    await user.keyboard('{Escape}');
    expect(screen.getByRole('dialog', { name: 'Toplu düzenle' })).toBeInTheDocument();
    expect(trigger()).toHaveFocus();
  });
});

describe('TreeSelect dropdown — clear, multiple and blur', () => {
  it('clears a single selection and keeps the focus on the trigger', async () => {
    const onChange = jest.fn();
    const user = userEvent.setup();
    render(<Single initial="aku" isClearable onChange={onChange} />);

    expect(trigger().className).toContain('trigger--clearable');
    await user.click(screen.getByRole('button', { name: 'Seçimi temizle' }));

    expect(onChange).toHaveBeenCalledWith(null);
    expect(screen.queryByRole('button', { name: 'Seçimi temizle' })).not.toBeInTheDocument();
    expect(trigger()).toHaveFocus();
  });

  it('draws no clear button while disabled or empty', () => {
    const { unmount } = render(<Single initial="aku" isClearable isDisabled />);
    expect(screen.queryByRole('button', { name: 'Seçimi temizle' })).not.toBeInTheDocument();
    unmount();

    render(<Single isClearable />);
    expect(screen.queryByRole('button', { name: 'Seçimi temizle' })).not.toBeInTheDocument();
  });

  it('lists the chosen labels when multiple, stays open while choosing and clears to []', async () => {
    const onChange = jest.fn();
    const user = userEvent.setup();
    render(<Multiple onChange={onChange} />);

    expect(trigger()).toHaveTextContent('Balata, Akü');

    await user.click(trigger());
    await user.click(screen.getByRole('treeitem', { name: 'Akü' }).firstElementChild as Element);

    expect(onChange).toHaveBeenLastCalledWith(['balata']);
    expect(screen.getByRole('dialog')).toBeInTheDocument();

    await user.keyboard('{Escape}');
    await user.click(screen.getByRole('button', { name: 'Seçimi temizle' }));

    expect(onChange).toHaveBeenLastCalledWith([]);
  });

  it('calls onBlur only when the focus leaves the trigger and its popover', async () => {
    const onBlur = jest.fn();
    const user = userEvent.setup();
    render(<Single onBlur={onBlur} />);

    await user.click(trigger());
    expect(search()).toHaveFocus();
    expect(onBlur).not.toHaveBeenCalled();

    await user.keyboard('{Escape}');
    await user.click(screen.getByRole('button', { name: 'Sonraki' }));

    expect(onBlur).toHaveBeenCalledTimes(1);
  });

  it('works without onBlur', async () => {
    const user = userEvent.setup();
    render(<Single />);

    await user.click(trigger());
    await user.keyboard('{Escape}');
    await user.click(screen.getByRole('button', { name: 'Sonraki' }));

    expect(screen.getByRole('button', { name: 'Sonraki' })).toHaveFocus();
  });
});
