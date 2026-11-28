import { render, screen } from '@testing-library/react';

import Heading from '@/components/Heading';
import Text from '@/components/Text';
import { clampTitle } from '@/helpers/text.helper';

describe('Heading (3.7)', () => {
  it('is an h2 drawn at the section size by default', () => {
    render(<Heading>Teknik özellikler</Heading>);

    const heading = screen.getByRole('heading', { level: 2, name: 'Teknik özellikler' });
    expect(heading).toHaveClass('heading', 'heading--md');
    expect(heading).not.toHaveAttribute('title');
  });

  it.each([
    [1, 'heading--xl'],
    [3, 'heading--sm'],
    [4, 'heading--xs'],
    [5, 'heading--xs'],
    [6, 'heading--xs'],
  ] as const)('sizes an h%i by its level', (level, size) => {
    render(<Heading level={level}>Başlık</Heading>);

    expect(screen.getByRole('heading', { level })).toHaveClass(size);
  });

  it('chooses the look apart from the level and clamps with the full text as a tooltip', () => {
    render(
      <Heading level={1} size="lg" maxLines={2} id="title" className="extra" testId="h">
        Ön far (sol) – Stralis / S-Way / Trakker
      </Heading>,
    );

    const heading = screen.getByTestId('h');
    expect(heading.tagName).toBe('H1');
    expect(heading).toHaveClass('heading--lg', 'heading--clamp-2', 'extra');
    expect(heading).toHaveAttribute('id', 'title');
    expect(heading).toHaveAttribute('title', 'Ön far (sol) – Stralis / S-Way / Trakker');
  });

  it('takes the tooltip text from `title` for rich children, with or without a clamp', () => {
    const { rerender } = render(
      <Heading maxLines={1} title="Ön far">
        <span>Ön far</span>
      </Heading>,
    );
    expect(screen.getByRole('heading')).toHaveAttribute('title', 'Ön far');
    expect(screen.getByRole('heading')).toHaveClass('heading--clamp-1');

    rerender(<Heading title="Açıklama">Ön far</Heading>);
    expect(screen.getByRole('heading')).toHaveAttribute('title', 'Açıklama');
  });
});

describe('Text (3.7)', () => {
  it('is a body paragraph in the text colour by default', () => {
    render(<Text testId="t">Aynı gün sevk</Text>);

    const text = screen.getByTestId('t');
    expect(text.tagName).toBe('P');
    expect(text).toHaveClass('text--body', 'text--regular', 'text--tone-default');
  });

  it('draws a label medium and secondary in a span, never capitals', () => {
    render(<Text variant="label">Satış birimi</Text>);

    const label = screen.getByText('Satış birimi');
    expect(label.tagName).toBe('SPAN');
    expect(label).toHaveClass('text--label', 'text--medium', 'text--tone-secondary');
  });

  it('takes an explicit element, weight, tone and tabular figures', () => {
    render(
      <Text variant="small" as="strong" weight="semibold" tone="danger" isNumeric className="x">
        −₺1.229,00
      </Text>,
    );

    const text = screen.getByText('−₺1.229,00');
    expect(text.tagName).toBe('STRONG');
    expect(text).toHaveClass(
      'text--small',
      'text--semibold',
      'text--tone-danger',
      'text--numeric-figures',
      'x',
    );
  });

  it('links a label to its control and a time to its date, and drops them elsewhere', () => {
    render(
      <>
        <Text variant="label" as="label" htmlFor="qty">
          Adet
        </Text>
        <input id="qty" />
        <Text variant="caption" as="time" dateTime="2026-11-28">
          28 Kasım
        </Text>
        <Text htmlFor="qty" dateTime="2026-11-28" id="plain">
          Düz
        </Text>
      </>,
    );

    expect(screen.getByLabelText('Adet')).toHaveAttribute('id', 'qty');
    expect(screen.getByText('28 Kasım')).toHaveAttribute('datetime', '2026-11-28');
    expect(screen.getByText('Düz')).not.toHaveAttribute('for');
    expect(screen.getByText('Düz')).not.toHaveAttribute('datetime');
  });

  it.each(['numeric', 'code', 'caption'] as const)('draws %s in a span', variant => {
    render(<Text variant={variant}>12</Text>);

    expect(screen.getByText('12').tagName).toBe('SPAN');
    expect(screen.getByText('12')).toHaveClass(`text--${variant}`);
  });

  it('clamps to one line with the full text as a tooltip', () => {
    render(
      <Text variant="small" maxLines={1} tone="tertiary">
        Karadeniz Oto Yedek Parça
      </Text>,
    );

    const text = screen.getByText('Karadeniz Oto Yedek Parça');
    expect(text).toHaveClass('text--clamp-1', 'text--tone-tertiary');
    expect(text).toHaveAttribute('title', 'Karadeniz Oto Yedek Parça');
  });

  it('passes a title through without a clamp', () => {
    render(
      <Text title="Tam metin" tone="success">
        Kısa
      </Text>,
    );

    expect(screen.getByText('Kısa')).toHaveAttribute('title', 'Tam metin');
  });
});

describe('clampTitle', () => {
  it('uses the given title, then a string or number child, else nothing', () => {
    expect(clampTitle('a', 'b')).toBe('b');
    expect(clampTitle('a')).toBe('a');
    expect(clampTitle(12)).toBe('12');
    expect(clampTitle(<span />)).toBeUndefined();
  });
});
