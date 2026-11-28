import { type FC, memo, type ReactNode } from 'react';

import { cx } from '../../helpers/class-name.helper';
import { named } from '../../helpers/component.helper';
import { clampTitle } from '../../helpers/text.helper';

import styles from './index.module.scss';

/** The semantic level: `<h1>` … `<h6>`. */
export type HeadingLevel = 1 | 2 | 3 | 4 | 5 | 6;

/**
 * The visual size, independent of the level: `xl` 32px (the page title), `lg` 28px (a product
 * title), `md` 22px (a section), `sm` 18px (a sub-section), `xs` 15px (a block inside a surface).
 */
export type HeadingSize = 'xl' | 'lg' | 'md' | 'sm' | 'xs';

type Props = {
  children: ReactNode;
  /** The element: `1` is `<h1>`. One visible `<h1>` per page. Default `2`. */
  level?: HeadingLevel;
  /** The look; follows the level by default (1 `xl` · 2 `md` · 3 `sm` · 4–6 `xs`). */
  size?: HeadingSize;
  /**
   * Cut after this many lines with an ellipsis; a string title is shown in full in `title`.
   * Titles of cards and rows use `2`.
   */
  maxLines?: 1 | 2 | 3;
  /** The full text for the tooltip when `children` is not a string. */
  title?: string;
  id?: string;
  className?: string;
  testId?: string;
};

const SIZE_OF_LEVEL: Record<HeadingLevel, HeadingSize> = {
  1: 'xl',
  2: 'md',
  3: 'sm',
  4: 'xs',
  5: 'xs',
  6: 'xs',
};

/**
 * Heading (3.7) — a heading whose look is chosen apart from its level: a product title is an
 * `<h1>` drawn at 28px, a card title an `<h3>` at 15px. Archivo 600 at its normal width, from
 * the design's `title-*` roles; a page never writes a raw `<h1>`–`<h6>` with its own size.
 * @example <Heading level={1} size="lg" maxLines={2}>Ön far (sol)</Heading>
 */
const Heading: FC<Props> = ({
  children,
  level = 2,
  size,
  maxLines,
  title,
  id,
  className,
  testId,
}) => {
  const Tag = `h${level}` as const;

  return (
    <Tag
      id={id}
      className={cx(
        styles.heading,
        styles[`heading--${size ?? SIZE_OF_LEVEL[level]}`],
        maxLines !== undefined && styles[`heading--clamp-${maxLines}`],
        className,
      )}
      title={maxLines === undefined ? title : clampTitle(children, title)}
      data-testid={testId}
    >
      {children}
    </Tag>
  );
};

export default /*#__PURE__*/ memo(/*#__PURE__*/ named(Heading, 'Heading')) as typeof Heading;
