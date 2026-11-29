import { type FC, memo, type ReactNode } from 'react';

import { cx } from '../../helpers/class-name.helper';

import styles from './index.module.scss';

/** `narrow` 880px (a form, an article) · `default` 1280px · `wide` 1536px (a dense table) · `full`. */
export type PageContainerSize = 'narrow' | 'default' | 'wide' | 'full';

/** The space between the page's sections: `sm` 16 · `md` 24 · `lg` 40px, one step less on a phone. */
export type PageSpacing = 'none' | 'sm' | 'md' | 'lg';

type Props = {
  children: ReactNode;
  /** The content's largest width; default `default` (1280px). */
  size?: PageContainerSize;
  /** The gap between the children (the page's sections); default `lg`. */
  spacing?: PageSpacing;
  /** The page's top and bottom padding (default); off inside a layout that already has it. */
  hasBlockPadding?: boolean;
  /** The element; `main` when this is the page's main content. Default `div`. */
  as?: 'div' | 'main' | 'section' | 'article';
  className?: string;
  testId?: string;
};

/**
 * PageContainer (3.10) — the page's content column: centred, at most `size` wide, with the side
 * padding of every screen (24px, 16px on a phone, never under the safe area) and one gap between
 * its sections. The one rule for content width and section spacing, so no screen writes its own
 * and none sticks to the window's edge.
 * @example <PageContainer as="main" size="wide"><PageHeader title="Katalog" /><PageSection title="Ürünler">…</PageSection></PageContainer>
 */
const PageContainer: FC<Props> = ({
  children,
  size = 'default',
  spacing = 'lg',
  hasBlockPadding = true,
  as: Tag = 'div',
  className,
  testId,
}) => (
  <Tag
    className={cx(
      styles.container,
      styles[`container--${size}`],
      styles[`container--gap-${spacing}`],
      hasBlockPadding && styles['container--padded'],
      className,
    )}
    data-testid={testId}
  >
    {children}
  </Tag>
);

export default /*#__PURE__*/ memo(PageContainer) as typeof PageContainer;
