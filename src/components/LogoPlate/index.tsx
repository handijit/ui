import { memo } from 'react';

import { cx } from '../../helpers/class-name.helper';
import { named } from '../../helpers/component.helper';

import styles from './index.module.scss';

/** The image's height: `sm` 20px (a table row, a dense line) · `md` 28px (a card) · `lg` 40px. */
export type LogoPlateSize = 'sm' | 'md' | 'lg';

/** Where the plate sits in a block container: at the line's start (default) or centred. */
export type LogoPlateAlign = 'start' | 'center';

type Props = {
  /** The image URL, drawn whole (`contain`) and never recoloured. */
  src: string;
  /** The image's text: the mark's name. `""` only when a visible text next to it names it already. */
  alt: string;
  /** Default `sm`. */
  size?: LogoPlateSize;
  /** Default `start`. */
  align?: LogoPlateAlign;
  /** The native tooltip on hover (often the same name as `alt`). */
  title?: string;
  /** Default `lazy`. */
  loading?: 'lazy' | 'eager';
  /** Default `async`. */
  decoding?: 'async' | 'sync' | 'auto';
  className?: string;
  testId?: string;
};

/**
 * LogoPlate (3.16) — a third-party image (a logo, a partner's mark) on a light plate that stays
 * light in both themes, so the image's own colours read on a dark page too. The plate is a
 * `data-theme="light"` island: its ground and hairline are the light theme's tokens whatever the
 * page's theme. The image keeps its proportions inside a maximum width and is never filtered.
 * @example <LogoPlate src="/logos/partner.svg" alt="Partner" title="Partner" size="md" />
 */
const LogoPlate = ({
  src,
  alt,
  size = 'sm',
  align = 'start',
  title,
  loading = 'lazy',
  decoding = 'async',
  className,
  testId,
}: Props) => (
  <span
    className={cx(
      styles.plate,
      styles[`plate--${size}`],
      align === 'center' && styles['plate--center'],
      className,
    )}
    data-theme="light"
    title={title}
    data-testid={testId}
  >
    <img
      className={styles.plate__image}
      src={src}
      alt={alt}
      loading={loading}
      decoding={decoding}
    />
  </span>
);

export default /*#__PURE__*/ memo(/*#__PURE__*/ named(LogoPlate, 'LogoPlate')) as typeof LogoPlate;
