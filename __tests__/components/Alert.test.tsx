import { render } from '@testing-library/react';

import { Alert } from '../../src';

const NBSP = '\u00a0';

describe('Alert', () => {
  it('keeps an amount and its currency on one line', () => {
    const { container } = render(
      <Alert title="Borç">
        Kalan 1.225,00 TL, {12} EUR ve <strong>250,00 USD</strong>; 3 gün gecikti.
      </Alert>,
    );

    expect(container).toHaveTextContent('Kalan 1.225,00 TL, 12 EUR ve 250,00 USD; 3 gün gecikti.');
    expect(container.textContent).toContain(`1.225,00${NBSP}TL`);
    expect(container.textContent).toContain('3 gün');
  });
});
