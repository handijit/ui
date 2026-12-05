import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { ComponentProps } from 'react';

import ExportActions from '@/components/ExportActions';
import { resetLabelWarnings } from '@/helpers/label.helper';
import UiProvider from '@/theme/UiProvider';
import { LABELS } from '@tests/fixtures/labels';

const renderActions = (props: Partial<ComponentProps<typeof ExportActions>> = {}) =>
  render(
    <UiProvider labels={LABELS}>
      <ExportActions {...props} />
    </UiProvider>,
  );

/* A promise the test settles by hand. */
const deferred = () => {
  let resolve: () => void = () => {};
  let reject: (reason: unknown) => void = () => {};
  const promise = new Promise<void>((done, fail) => {
    resolve = done;
    reject = fail;
  });
  return { promise, resolve, reject };
};

beforeEach(() => resetLabelWarnings());

describe('ExportActions', () => {
  it('draws nothing without a callback', () => {
    const { container } = renderActions();

    expect(container).toBeEmptyDOMElement();
  });

  it('draws only the buttons whose callbacks are given, in a named group, in order', () => {
    renderActions({ onPrint: () => {}, onCopy: () => {}, onPdf: () => {} });
    const group = screen.getByRole('group', { name: 'Dışa aktar' });

    expect(Array.from(group.querySelectorAll('button')).map(button => button.textContent)).toEqual([
      'Kopyala',
      'PDF',
      'Yazdır',
    ]);
  });

  it('runs a synchronous callback without a busy state', async () => {
    const onExcel = jest.fn();
    renderActions({ onExcel });
    const excel = screen.getByRole('button', { name: 'Excel' });

    await userEvent.click(excel);

    expect(onExcel).toHaveBeenCalledTimes(1);
    expect(excel).not.toHaveAttribute('aria-busy', 'true');
    expect(excel).toBeEnabled();
  });

  it('keeps one button busy while its promise is pending, the others usable', async () => {
    const pdf = deferred();
    const onPdf = jest.fn(() => pdf.promise);
    const onCopy = jest.fn();
    renderActions({ onPdf, onCopy });
    const button = screen.getByRole('button', { name: 'PDF' });

    await userEvent.click(button);
    expect(button).toHaveAttribute('aria-busy', 'true');
    expect(button).toBeDisabled();
    await userEvent.click(button);
    expect(onPdf).toHaveBeenCalledTimes(1);

    await userEvent.click(screen.getByRole('button', { name: 'Kopyala' }));
    expect(onCopy).toHaveBeenCalledTimes(1);

    await act(async () => pdf.resolve());
    expect(button).not.toHaveAttribute('aria-busy', 'true');
    expect(button).toBeEnabled();
  });

  it('ends the wait on a rejected promise too', async () => {
    const excel = deferred();
    renderActions({ onExcel: () => excel.promise });
    const button = screen.getByRole('button', { name: 'Excel' });

    await userEvent.click(button);
    expect(button).toBeDisabled();
    await act(async () => excel.reject(new Error('failed')));
    expect(button).toBeEnabled();
  });

  it('does not write state after it is gone', async () => {
    const error = jest.spyOn(console, 'error').mockImplementation(() => {});
    const print = deferred();
    const { unmount } = renderActions({ onPrint: () => print.promise });

    await userEvent.click(screen.getByRole('button', { name: 'Yazdır' }));
    unmount();
    await act(async () => print.resolve());

    expect(error).not.toHaveBeenCalled();
  });

  it('draws icon-only buttons named by their labels, with a spinner while busy', async () => {
    const copy = deferred();
    renderActions({ onCopy: () => copy.promise, onPrint: () => {}, isIconOnly: true, size: 'md' });
    const button = screen.getByRole('button', { name: 'Kopyala' });

    expect(button).toHaveTextContent('');
    await userEvent.click(button);
    expect(button).toHaveAttribute('aria-busy', 'true');
    expect(button).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Yazdır' })).not.toHaveAttribute('aria-busy');

    await act(async () => copy.resolve());
    expect(button).toBeEnabled();
  });

  it('disables every button with isDisabled', () => {
    renderActions({ onCopy: () => {}, onExcel: () => {}, isDisabled: true, size: 'md' });

    expect(screen.getByRole('button', { name: 'Kopyala' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Excel' })).toBeDisabled();
  });

  it('disables icon-only buttons with isDisabled', () => {
    renderActions({ onPdf: () => {}, isIconOnly: true, isDisabled: true });

    expect(screen.getByRole('button', { name: 'PDF' })).toBeDisabled();
  });

  it('takes its name and labels from props over the provider', () => {
    renderActions({ onCopy: () => {}, label: 'Table export', labels: { copy: 'Copy rows' } });

    expect(screen.getByRole('group', { name: 'Table export' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Copy rows' })).toBeInTheDocument();
  });

  it('warns once per missing label without a provider', () => {
    const error = jest.spyOn(console, 'error').mockImplementation(() => {});
    render(<ExportActions onExcel={() => {}} />);

    expect(error).toHaveBeenCalledWith(expect.stringContaining('ExportActions.label'));
    expect(error).toHaveBeenCalledWith(expect.stringContaining('ExportActions.labels.excel'));
  });
});
