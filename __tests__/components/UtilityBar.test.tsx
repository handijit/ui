import { render, screen } from '@testing-library/react';
import { createRef, type ReactNode } from 'react';

import UtilityBar, { UtilityBarItem } from '@/components/UtilityBar';
import UiProvider from '@/theme/UiProvider';

describe('UtilityBar', () => {
  it('draws the two slots in a dark island, full width by default', () => {
    const { container } = render(
      <UtilityBar start={<span>start text</span>} end={<span>end text</span>} testId="bar" />,
    );
    const bar = screen.getByTestId('bar');

    expect(container.firstElementChild).toBe(bar);
    expect(bar).toHaveClass('bar', 'bar--dark');
    expect(bar).not.toHaveClass('bar--wrapping');
    expect(bar).toHaveAttribute('data-theme', 'dark');
    expect(bar.querySelector('.bar__inner')).not.toHaveClass('bar__inner--contained');
    expect(bar.querySelector('.bar__start')).toHaveTextContent('start text');
    expect(bar.querySelector('.bar__end')).toHaveTextContent('end text');
  });

  it('follows the page theme with tone="page": no island', () => {
    render(<UtilityBar tone="page" start="a" testId="bar" className="extra" />);
    const bar = screen.getByTestId('bar');

    expect(bar).toHaveClass('bar', 'bar--page', 'extra');
    expect(bar).not.toHaveAttribute('data-theme');
  });

  it('lines the content up with a page column when contained', () => {
    const { rerender } = render(<UtilityBar isContained start="a" testId="bar" />);
    const inner = () => screen.getByTestId('bar').querySelector('.bar__inner');

    expect(inner()).toHaveClass('bar__inner--contained', 'bar__inner--default');

    rerender(<UtilityBar isContained containerSize="wide" start="a" testId="bar" />);
    expect(inner()).toHaveClass('bar__inner--contained', 'bar__inner--wide');

    /* The size means nothing without the column. */
    rerender(<UtilityBar containerSize="wide" start="a" testId="bar" />);
    expect(inner()).not.toHaveClass('bar__inner--contained');
    expect(inner()).not.toHaveClass('bar__inner--wide');
  });

  it('wraps on a narrow screen only when asked', () => {
    render(<UtilityBar isWrapping end="a" testId="bar" />);

    expect(screen.getByTestId('bar')).toHaveClass('bar--wrapping');
  });

  it('draws nothing without content in either slot', () => {
    const { container } = render(<UtilityBar start={null} end="" />);

    expect(container).toBeEmptyDOMElement();
  });

  it('hands its root to a ref (the shell measures it)', () => {
    const ref = createRef<HTMLDivElement>();
    render(<UtilityBar ref={ref} start="a" testId="bar" />);

    expect(ref.current).toBe(screen.getByTestId('bar'));
  });
});

describe('UtilityBarItem', () => {
  it('is a text with a decorative icon', () => {
    render(
      <UtilityBarItem icon={<svg data-testid="icon" />} testId="item" className="extra">
        Mon–Fri 09:00–18:00
      </UtilityBarItem>,
    );
    const item = screen.getByTestId('item');

    expect(item.tagName).toBe('SPAN');
    expect(item).toHaveClass('item', 'extra');
    expect(item).not.toHaveClass('item--link');
    expect(item.querySelector('.item__icon')).toHaveAttribute('aria-hidden', 'true');
    expect(item.querySelector('.item__icon')).toContainElement(screen.getByTestId('icon'));
    expect(item.querySelector('.item__text')).toHaveTextContent('Mon–Fri 09:00–18:00');
  });

  it('draws no icon slot without an icon', () => {
    render(<UtilityBarItem testId="item">Text</UtilityBarItem>);

    expect(screen.getByTestId('item').querySelector('.item__icon')).toBeNull();
  });

  it('is a link with href, through the provider, named by its text', () => {
    const Link = ({ children, ...props }: { children?: ReactNode; href: string }) => (
      <a data-router="yes" {...props}>
        {children}
      </a>
    );
    render(
      <UiProvider linkComponent={Link}>
        <UtilityBarItem href="/help" linkProps={{ 'data-prefetch': 'no' }} icon={<svg />}>
          Help
        </UtilityBarItem>
      </UiProvider>,
    );
    const link = screen.getByRole('link', { name: 'Help' });

    expect(link).toHaveAttribute('href', '/help');
    expect(link).toHaveAttribute('data-router', 'yes');
    expect(link).toHaveAttribute('data-prefetch', 'no');
    expect(link).toHaveClass('item', 'item--link');
  });

  it.each(['tablet', 'mobile'] as const)('hides below the %s width', breakpoint => {
    render(
      <UtilityBarItem hideBelow={breakpoint} testId="item">
        Text
      </UtilityBarItem>,
    );

    expect(screen.getByTestId('item')).toHaveClass(`item--hide-below-${breakpoint}`);
  });
});
