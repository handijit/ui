import { render, screen } from '@testing-library/react';

import TextLink from '@/components/TextLink';
import UiProvider from '@/theme/UiProvider';

import { LABELS } from '../fixtures/labels';

/*
 * 4.7.6: a link that opens a new tab says so to a screen reader (WCAG 3.2.5) and keeps
 * `rel="noopener noreferrer"`; a link in the same tab is unchanged.
 */
describe('TextLink in a new tab', () => {
  it('reads the new-tab note from the labels as part of its name, visually hidden', () => {
    render(
      <UiProvider labels={LABELS}>
        <TextLink href="https://example.com/kilavuz" target="_blank">
          Kılavuz
        </TextLink>
      </UiProvider>,
    );

    const link = screen.getByRole('link', { name: 'Kılavuz (yeni sekmede açılır)' });
    expect(link).toHaveAttribute('target', '_blank');
    expect(link).toHaveAttribute('rel', 'noopener noreferrer');
    expect(screen.getByText('(yeni sekmede açılır)', { exact: false })).toHaveClass(
      'ui-visually-hidden',
    );
  });

  it('takes `newTabLabel` over the provider', () => {
    render(
      <UiProvider labels={LABELS}>
        <TextLink href="/belge" target="_blank" newTabLabel="(opens in a new tab)">
          Belge
        </TextLink>
      </UiProvider>,
    );

    expect(screen.getByRole('link', { name: 'Belge (opens in a new tab)' })).toBeInTheDocument();
  });

  it("keeps the caller's rel tokens and adds noopener noreferrer once", () => {
    render(
      <UiProvider labels={LABELS}>
        <TextLink href="/x" target="_blank" rel="external noopener">
          Dış
        </TextLink>
      </UiProvider>,
    );

    expect(screen.getByRole('link', { name: /^Dış/ })).toHaveAttribute(
      'rel',
      'external noopener noreferrer',
    );
  });

  it('warns once and draws no empty note when no text is given', () => {
    const error = jest.spyOn(console, 'error').mockImplementation(() => undefined);
    render(
      <TextLink href="/x" target="_blank">
        Sayfa
      </TextLink>,
    );

    expect(screen.getByRole('link', { name: 'Sayfa' })).toHaveAttribute(
      'rel',
      'noopener noreferrer',
    );
    expect(error).toHaveBeenCalledWith(expect.stringContaining('TextLink.newTabLabel'));
    error.mockRestore();
  });

  it('adds nothing to a link in the same tab', () => {
    render(
      <UiProvider labels={LABELS}>
        <TextLink href="/x" rel="nofollow">
          İç
        </TextLink>
      </UiProvider>,
    );

    const link = screen.getByRole('link', { name: 'İç' });
    expect(link).not.toHaveAttribute('target');
    expect(link).toHaveAttribute('rel', 'nofollow');
  });
});
