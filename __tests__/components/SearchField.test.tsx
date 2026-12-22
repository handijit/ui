import { act, fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';

import SearchField, { type SearchFieldGroup } from '@/components/SearchField';
import UiProvider from '@/theme/UiProvider';
import { axe } from '@tests/support/axe';
import { LABELS } from '@tests/fixtures/labels';

const GROUPS: SearchFieldGroup[] = [
  {
    id: 'numbers',
    label: 'Parça numaraları',
    items: [
      {
        id: 'n1',
        label: '428959612',
        description: 'Ön far (sol)',
        href: '/parca/on-far',
        icon: <svg />,
      },
    ],
  },
  { id: 'empty', label: 'Boş grup', items: [] },
  {
    id: 'products',
    label: 'Ürünler',
    items: [
      {
        id: 'p1',
        label: 'İç dikiz aynası',
        href: '/parca/ayna',
        image: <img src="a.png" alt="" />,
      },
      { id: 'p2', label: 'Far ampulü', href: '/parca/ampul' },
    ],
  },
];

const renderField = (props: Partial<React.ComponentProps<typeof SearchField>> = {}) =>
  render(
    <UiProvider labels={LABELS}>
      <button type="button">Dışarı</button>
      <SearchField label="Parça ara" action="/arama" groups={GROUPS} testId="search" {...props} />
    </UiProvider>,
  );

const field = () => screen.getByRole('combobox', { name: 'Parça ara' });

describe('SearchField (3.9)', () => {
  it('forgets the highlighted place when other suggestions come (4.18.7)', () => {
    const onSelect = jest.fn();
    const onSubmit = jest.fn((_query: string, event: React.FormEvent) => event.preventDefault());
    const props = { label: 'Parça ara', onSelect, onSubmit };
    const { rerender } = render(<SearchField {...props} groups={GROUPS} />);
    fireEvent.change(field(), { target: { value: 'far' } });
    fireEvent.keyDown(field(), { key: 'ArrowDown' });
    expect(field()).toHaveAttribute('aria-activedescendant');
    rerender(<SearchField {...props} groups={GROUPS.slice(2)} />);
    expect(field()).not.toHaveAttribute('aria-activedescendant');
    fireEvent.keyDown(field(), { key: 'Enter' });
    expect(onSelect).not.toHaveBeenCalled();
  });

  it('is a search landmark with a GET form, a search field and no panel while empty', async () => {
    renderField({ placeholder: 'Parça no, ürün' });

    const form = screen.getByRole('search');
    expect(form).toHaveAttribute('method', 'get');
    expect(form).toHaveAttribute('action', '/arama');
    expect(field()).toHaveAttribute('type', 'search');
    expect(field()).toHaveAttribute('name', 'q');
    expect(field()).toHaveAttribute('aria-expanded', 'false');
    expect(field()).not.toHaveAttribute('aria-keyshortcuts');
    await userEvent.click(field());
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
    expect(await axe(document.body)).toHaveNoViolations();
  });

  it('opens grouped suggestions as the query is typed, marking the match', async () => {
    const onQueryChange = jest.fn();
    renderField({ onQueryChange });

    await userEvent.type(field(), 'far');
    expect(onQueryChange).toHaveBeenLastCalledWith('far');
    expect(field()).toHaveAttribute('aria-expanded', 'true');
    const list = screen.getByRole('listbox', { name: 'Parça ara' });
    expect(field()).toHaveAttribute('aria-controls', list.id);
    expect(within(list).getAllByRole('group')).toHaveLength(2);
    expect(within(list).getByRole('group', { name: 'Ürünler' })).toBeInTheDocument();
    expect(within(list).getAllByRole('option')).toHaveLength(3);
    expect(screen.getByText('Far', { selector: 'mark' })).toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent('3 öneri');
    expect(await axe(document.body)).toHaveNoViolations();
  });

  it('marks with Turkish case rules and by an explicit highlight', async () => {
    const { unmount } = renderField({ defaultQuery: 'iç' });
    await userEvent.click(field());
    expect(screen.getByText('İç', { selector: 'mark' })).toBeInTheDocument();
    unmount();

    renderField({ defaultQuery: 'x', highlight: 'ampul' });
    await userEvent.click(field());
    expect(screen.getByText('ampul', { selector: 'mark' })).toBeInTheDocument();
    expect(screen.queryByText('x', { selector: 'mark' })).not.toBeInTheDocument();
  });

  it('marks nothing for an empty highlight', async () => {
    renderField({ defaultQuery: 'far', highlight: ' ' });
    await userEvent.click(field());

    expect(screen.getAllByRole('option')).toHaveLength(3);
    expect(document.querySelector('mark')).toBeNull();
  });

  it('moves through every group with the arrows and opens the active one with Enter', async () => {
    const onSelect = jest.fn();
    renderField({ defaultQuery: 'a', onSelect });
    await userEvent.click(field());

    await userEvent.keyboard('{ArrowUp}');
    const options = screen.getAllByRole('option');
    expect(field()).toHaveAttribute('aria-activedescendant', options[2].id);
    expect(options[2]).toHaveAttribute('aria-selected', 'true');

    await userEvent.keyboard('{ArrowDown}');
    expect(field()).toHaveAttribute('aria-activedescendant', options[0].id);
    await userEvent.keyboard('{ArrowDown}{ArrowUp}{ArrowDown}');
    expect(field()).toHaveAttribute('aria-activedescendant', options[1].id);

    const click = jest.fn((event: MouseEvent) => event.preventDefault());
    options[1].addEventListener('click', click);
    await userEvent.keyboard('{Enter}');
    expect(click).toHaveBeenCalledTimes(1);
    expect(onSelect).toHaveBeenCalledWith(GROUPS[2].items[0], GROUPS[2]);
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
  });

  it('follows the pointer and keeps the focus in the field on press', async () => {
    renderField({ defaultQuery: 'a' });
    await userEvent.click(field());

    const option = screen.getAllByRole('option')[1];
    fireEvent.mouseMove(option);
    expect(field()).toHaveAttribute('aria-activedescendant', option.id);
    expect(fireEvent.mouseDown(option)).toBe(false);
  });

  it('submits the typed query with Enter when no suggestion is active', async () => {
    const onSubmit = jest.fn((_query: string, event: React.FormEvent) => event.preventDefault());
    renderField({ onSubmit, groups: [] });

    await userEvent.type(field(), 'fren{Enter}');
    expect(onSubmit).toHaveBeenCalledWith('fren', expect.anything());
  });

  it('closes with Escape, then clears; the clear button empties and refocuses', async () => {
    const onQueryChange = jest.fn();
    renderField({ defaultQuery: 'far', onQueryChange });
    await userEvent.click(field());
    expect(screen.getByRole('listbox')).toBeInTheDocument();

    await userEvent.keyboard('{Escape}');
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
    expect(field()).toHaveValue('far');
    await userEvent.keyboard('{Escape}');
    expect(field()).toHaveValue('');
    await userEvent.keyboard('{Escape}');
    expect(onQueryChange).toHaveBeenCalledTimes(1);

    await userEvent.type(field(), 'ay');
    await userEvent.click(screen.getByRole('button', { name: 'Aramayı temizle' }));
    expect(field()).toHaveValue('');
    expect(field()).toHaveFocus();
  });

  it('closes on a press outside and when the focus leaves', async () => {
    renderField({ defaultQuery: 'a' });
    await userEvent.click(field());
    expect(screen.getByRole('listbox')).toBeInTheDocument();

    fireEvent.pointerDown(screen.getByRole('button', { name: 'Dışarı' }));
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();

    await userEvent.click(field());
    fireEvent.pointerDown(field());
    expect(screen.getByRole('listbox')).toBeInTheDocument();
    await userEvent.tab();
    await userEvent.tab();
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
  });

  it('shows loading, the empty message and the footer; nothing for a bare empty query', async () => {
    const { rerender } = renderField({ defaultQuery: 'zz', groups: [], isLoading: true });
    await userEvent.click(field());
    expect(screen.getAllByText('Aranıyor…')).toHaveLength(2);
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();

    rerender(
      <UiProvider labels={LABELS}>
        <button type="button">Dışarı</button>
        <SearchField
          label="Parça ara"
          action="/arama"
          defaultQuery="zz"
          groups={[]}
          testId="search"
          emptyMessage="Sonuç yok"
          footer={<a href="/arama?q=zz">Tüm sonuçları gör</a>}
        />
      </UiProvider>,
    );
    expect(screen.getByText('Sonuç yok')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Tüm sonuçları gör' })).toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent('0 öneri');

    rerender(
      <UiProvider labels={LABELS}>
        <button type="button">Dışarı</button>
        <SearchField
          label="Parça ara"
          action="/arama"
          defaultQuery="zz"
          groups={[]}
          testId="search"
        />
      </UiProvider>,
    );
    expect(field()).toHaveAttribute('aria-expanded', 'false');
  });

  it('opens on an arrow without suggestions and ignores other keys', async () => {
    renderField({ groups: [], footer: 'Ayak' });
    await userEvent.type(field(), 'a');
    await userEvent.keyboard('{Escape}');
    expect(screen.queryByText('Ayak')).not.toBeInTheDocument();

    await userEvent.keyboard('{ArrowDown}');
    expect(screen.getByText('Ayak')).toBeInTheDocument();
    await userEvent.keyboard('{Enter}{Tab}');
  });

  it('waits `debounceMs` before telling the query, and stops waiting when unmounted', () => {
    jest.useFakeTimers();
    const onQueryChange = jest.fn();
    const { unmount } = renderField({ debounceMs: 200, onQueryChange });

    fireEvent.change(field(), { target: { value: 'f' } });
    fireEvent.change(field(), { target: { value: 'fr' } });
    expect(onQueryChange).not.toHaveBeenCalled();
    act(() => jest.advanceTimersByTime(200));
    expect(onQueryChange).toHaveBeenCalledTimes(1);
    expect(onQueryChange).toHaveBeenCalledWith('fr');

    fireEvent.change(field(), { target: { value: 'fre' } });
    unmount();
    act(() => jest.advanceTimersByTime(200));
    expect(onQueryChange).toHaveBeenCalledTimes(1);
    jest.useRealTimers();
  });

  it('follows a controlled query', async () => {
    const Controlled = () => {
      const [query, setQuery] = useState('');
      return (
        <UiProvider labels={LABELS}>
          <SearchField label="Ara" query={query} onQueryChange={setQuery} name="s" size="lg" />
          <output>{query}</output>
        </UiProvider>
      );
    };
    render(<Controlled />);

    await userEvent.type(screen.getByRole('combobox'), 'ab');
    expect(screen.getByText('ab', { selector: 'output' })).toBeInTheDocument();
    expect(screen.getByRole('combobox')).toHaveAttribute('name', 's');
    expect(screen.getByRole('search')).toHaveClass('search--lg');
  });

  it('draws the bordered field by default and the filled one on request (4.6)', () => {
    const { unmount } = renderField();
    expect(screen.getByRole('search')).not.toHaveClass('search--filled');
    unmount();

    renderField({ variant: 'filled' });
    expect(screen.getByRole('search')).toHaveClass('search--filled');
  });

  it('focuses with "/" outside another field and with Ctrl/⌘ K, showing the hint while empty', () => {
    renderField({ hasShortcut: true, id: 'site-search' });
    expect(field()).toHaveAttribute('id', 'site-search');
    expect(field()).toHaveAttribute('aria-keyshortcuts', '/ Control+K Meta+K');
    expect(screen.getByTestId('search').querySelector('kbd')).not.toBeNull();

    fireEvent.keyDown(document.body, { key: '/' });
    expect(field()).toHaveFocus();
    field().blur();
    fireEvent.keyDown(document, { key: '/' });
    expect(field()).toHaveFocus();

    const other = document.createElement('input');
    document.body.append(other);
    other.focus();
    fireEvent.keyDown(other, { key: '/' });
    expect(other).toHaveFocus();
    fireEvent.keyDown(other, { key: 'k', ctrlKey: true });
    expect(field()).toHaveFocus();
    other.focus();
    fireEvent.keyDown(other, { key: 'K', metaKey: true });
    expect(field()).toHaveFocus();
    fireEvent.keyDown(document.body, { key: '/', metaKey: true });
    fireEvent.keyDown(document.body, { key: 'a' });
    other.remove();
  });

  it('leaves other keys alone without the shortcut', () => {
    renderField();
    fireEvent.keyDown(document.body, { key: '/' });

    expect(field()).not.toHaveFocus();
  });
});
