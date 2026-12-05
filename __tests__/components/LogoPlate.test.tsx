import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import { render, screen } from '@testing-library/react';

import LogoPlate from '@/components/LogoPlate';

describe('LogoPlate', () => {
  it('draws the image on a light-theme island, small and lazy by default', () => {
    const { container } = render(<LogoPlate src="/logo.svg" alt="Partner" testId="plate" />);
    const plate = screen.getByTestId('plate');
    const image = screen.getByRole('img', { name: 'Partner' });

    expect(container.firstElementChild).toBe(plate);
    expect(plate).toHaveAttribute('data-theme', 'light');
    expect(plate).toHaveClass('plate', 'plate--sm');
    expect(plate).not.toHaveClass('plate--center');
    expect(plate).not.toHaveAttribute('title');
    expect(plate.firstElementChild).toBe(image);
    expect(image).toHaveClass('plate__image');
    expect(image).toHaveAttribute('src', '/logo.svg');
    expect(image).toHaveAttribute('loading', 'lazy');
    expect(image).toHaveAttribute('decoding', 'async');
  });

  it('takes a size, a centred alignment, a tooltip and a class', () => {
    render(
      <LogoPlate
        src="/logo.png"
        alt="Partner"
        size="lg"
        align="center"
        title="Partner mark"
        className="extra"
        testId="plate"
      />,
    );
    const plate = screen.getByTestId('plate');

    expect(plate).toHaveClass('plate', 'plate--lg', 'plate--center', 'extra');
    expect(plate).toHaveAttribute('title', 'Partner mark');
  });

  it('draws md for a card', () => {
    render(<LogoPlate src="/logo.png" alt="Partner" size="md" testId="plate" />);

    expect(screen.getByTestId('plate')).toHaveClass('plate--md');
  });

  it('passes the loading hints through', () => {
    render(<LogoPlate src="/logo.png" alt="Partner" loading="eager" decoding="sync" />);
    const image = screen.getByRole('img', { name: 'Partner' });

    expect(image).toHaveAttribute('loading', 'eager');
    expect(image).toHaveAttribute('decoding', 'sync');
  });

  it('leaves a decorative image out of the accessibility tree with alt=""', () => {
    render(<LogoPlate src="/logo.png" alt="" testId="plate" />);

    expect(screen.queryByRole('img')).toBeNull();
    expect(screen.getByTestId('plate').querySelector('img')).toHaveAttribute('alt', '');
  });

  it('keeps the image unfiltered: the sheet never recolours it', () => {
    const sheet = readFileSync(
      join(__dirname, '../../src/components/LogoPlate/index.module.scss'),
      'utf8',
    );

    expect(sheet).not.toMatch(/\b(filter|mix-blend-mode|opacity)\s*:/);
  });
});
