import { type FC, memo, type ReactNode } from 'react';

import { cx } from '../../helpers/class-name.helper';
import { named } from '../../helpers/component.helper';
import { clampTitle } from '../../helpers/text.helper';

import styles from './index.module.scss';

/**
 * The role of a text: `body` 15px · `small` 13px (dense interface text, tables) · `caption` 12px
 * (help text, meta) · `label` 13px medium (the name of a value, a form label; never capitals) ·
 * `numeric` 15px tabular figures (amounts, quantities) · `code` 13px mono (part numbers, stock
 * codes, order numbers — and nothing else).
 */
export type TextVariant = 'body' | 'small' | 'caption' | 'label' | 'numeric' | 'code';

export type TextWeight = 'regular' | 'medium' | 'semibold';

/**
 * `default` the text colour · `secondary` / `tertiary` the two quieter steps · `success` and
 * `danger` a state carried by the words as well (a success is cobalt, 3.0) · `inherit` the
 * colour of the parent (inside an alert or a link).
 */
export type TextTone = 'default' | 'secondary' | 'tertiary' | 'success' | 'danger' | 'inherit';

type Props = {
  children: ReactNode;
  variant?: TextVariant;
  /** Default: `medium` for `label`, `regular` otherwise. */
  weight?: TextWeight;
  /** Default: `secondary` for `label`, `default` otherwise. */
  tone?: TextTone;
  /** The element. Default: `<p>` for `body` and `small`, `<span>` for the rest. */
  as?: 'p' | 'span' | 'div' | 'strong' | 'em' | 'small' | 'label' | 'dt' | 'dd' | 'li' | 'time';
  /** Tabular, lining figures for any variant (a 13px amount in a table row). */
  isNumeric?: boolean;
  /**
   * Cut after this many lines with an ellipsis; a string is shown in full in `title`. Cells,
   * chips and labels beside a value use `1`.
   */
  maxLines?: 1 | 2 | 3;
  /** The full text for the tooltip when `children` is not a string. */
  title?: string;
  /** `label` only: the control the label names. */
  htmlFor?: string;
  /** `time` only: the machine-readable date. */
  dateTime?: string;
  id?: string;
  className?: string;
  testId?: string;
};

const BLOCK_VARIANTS = new Set<TextVariant>(['body', 'small']);

/**
 * Text (3.7) — every running text, label and figure of an interface from one scale: a variant
 * (size and family), a weight and a tone. A page does not size a `<p>` or a `<span>` itself.
 * @example <Text variant="label">Satış birimi</Text> <Text variant="numeric">1.250</Text>
 */
const Text: FC<Props> = ({
  children,
  variant = 'body',
  weight,
  tone,
  as,
  isNumeric = false,
  maxLines,
  title,
  htmlFor,
  dateTime,
  id,
  className,
  testId,
}) => {
  const Tag = as ?? (BLOCK_VARIANTS.has(variant) ? 'p' : 'span');
  const resolvedWeight = weight ?? (variant === 'label' ? 'medium' : 'regular');
  const resolvedTone = tone ?? (variant === 'label' ? 'secondary' : 'default');

  return (
    <Tag
      id={id}
      htmlFor={Tag === 'label' ? htmlFor : undefined}
      dateTime={Tag === 'time' ? dateTime : undefined}
      className={cx(
        styles.text,
        styles[`text--${variant}`],
        styles[`text--${resolvedWeight}`],
        styles[`text--tone-${resolvedTone}`],
        isNumeric && styles['text--numeric-figures'],
        maxLines !== undefined && styles[`text--clamp-${maxLines}`],
        className,
      )}
      title={maxLines === undefined ? title : clampTitle(children, title)}
      data-testid={testId}
    >
      {children}
    </Tag>
  );
};

export default /*#__PURE__*/ memo(/*#__PURE__*/ named(Text, 'Text')) as typeof Text;
