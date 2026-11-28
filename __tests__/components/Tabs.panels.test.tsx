import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import Tabs, { type TabItem } from '@/components/Tabs';

const ITEMS: TabItem[] = [
  { id: 'specs', label: 'Teknik özellikler', content: <p>Özellik tablosu</p> },
  { id: 'numbers', label: 'Parça numaraları', count: 2, content: <p>Numara listesi</p> },
  { id: 'empty', label: 'Panelsiz' },
];

afterEach(() => window.history.replaceState(null, '', '/'));

describe('Tabs (3.7)', () => {
  it('draws the line strip by default and the card and large looks on request', () => {
    const { rerender } = render(<Tabs items={ITEMS} testId="tabs" />);
    expect(screen.getByTestId('tabs')).toHaveClass('tabs', 'tabs--line');
    expect(screen.getByTestId('tabs')).not.toHaveClass('tabs--lg');

    rerender(<Tabs items={ITEMS} testId="tabs" variant="card" size="lg" />);
    expect(screen.getByTestId('tabs')).toHaveClass('tabs--card', 'tabs--lg');
  });

  it('draws only the selected panel by default', () => {
    render(<Tabs items={ITEMS} />);

    expect(screen.getAllByRole('tabpanel')).toHaveLength(1);
    expect(screen.queryByText('Numara listesi')).not.toBeInTheDocument();
    expect(screen.getByRole('tab', { name: /Parça numaraları/ })).not.toHaveAttribute(
      'aria-controls',
    );
  });

  it('keeps every panel in the document, hidden but one, each tab pointing at its own', async () => {
    render(<Tabs items={ITEMS} isEveryPanelRendered />);

    const numbers = screen.getByText('Numara listesi');
    expect(numbers).toBeInTheDocument();
    expect(numbers.closest('[role="tabpanel"]')).toHaveAttribute('hidden');
    expect(screen.getByText('Özellik tablosu').closest('[role="tabpanel"]')).not.toHaveAttribute(
      'hidden',
    );

    const tab = screen.getByRole('tab', { name: /Parça numaraları/ });
    expect(tab).toHaveAttribute('aria-controls', numbers.closest('[role="tabpanel"]')?.id);
    expect(screen.getByRole('tab', { name: 'Panelsiz' })).not.toHaveAttribute('aria-controls');

    await userEvent.click(tab);
    expect(numbers.closest('[role="tabpanel"]')).not.toHaveAttribute('hidden');
  });

  it('opens the tab named by the hash, follows its changes and writes the choice back', async () => {
    window.history.replaceState(null, '', '/#numbers');
    const replace = jest.spyOn(window.history, 'replaceState');
    render(<Tabs items={ITEMS} isHashSynced />);

    expect(screen.getByRole('tab', { name: /Parça numaraları/ })).toHaveAttribute(
      'aria-selected',
      'true',
    );

    act(() => {
      window.history.pushState(null, '', '/#specs');
      window.dispatchEvent(new HashChangeEvent('hashchange'));
    });
    expect(screen.getByRole('tab', { name: 'Teknik özellikler' })).toHaveAttribute(
      'aria-selected',
      'true',
    );

    act(() => {
      window.history.pushState(null, '', '/#nothing');
      window.dispatchEvent(new HashChangeEvent('hashchange'));
    });
    expect(screen.getByRole('tab', { name: 'Teknik özellikler' })).toHaveAttribute(
      'aria-selected',
      'true',
    );

    await userEvent.click(screen.getByRole('tab', { name: /Parça numaraları/ }));
    expect(replace).toHaveBeenLastCalledWith(null, '', '#numbers');
    expect(window.location.hash).toBe('#numbers');
    replace.mockRestore();
  });

  it('asks a controlled owner to follow the hash and stops listening when unmounted', () => {
    window.history.replaceState(null, '', '/#numbers');
    const onChange = jest.fn();
    const remove = jest.spyOn(window, 'removeEventListener');
    const { unmount } = render(
      <Tabs items={ITEMS} activeId="specs" onChange={onChange} isHashSynced />,
    );

    expect(onChange).toHaveBeenCalledWith('numbers');
    unmount();
    expect(remove).toHaveBeenCalledWith('hashchange', expect.any(Function));
    remove.mockRestore();
  });

  it('leaves the hash alone without the option', async () => {
    const replace = jest.spyOn(window.history, 'replaceState');
    render(<Tabs items={ITEMS} />);

    await userEvent.click(screen.getByRole('tab', { name: /Parça numaraları/ }));
    expect(replace).not.toHaveBeenCalled();
    replace.mockRestore();
  });
});
