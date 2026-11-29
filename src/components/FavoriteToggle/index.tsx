'use client';

import { memo } from 'react';

import { Heart, HeartFill, Star, StarFill } from 'react-bootstrap-icons';

import { cx } from '../../helpers/class-name.helper';
import { named } from '../../helpers/component.helper';
import { resolveLabel } from '../../helpers/label.helper';
import { useUi } from '../../theme/context';
import IconButton from '../IconButton';

import styles from './index.module.scss';

/** The mark: a heart (the portal's header) or a star. */
export type FavoriteToggleIcon = 'heart' | 'star';

type Props = {
  /** Favourited: the mark is filled gold and the button is pressed (`aria-pressed`). */
  isActive: boolean;
  /** Called with the next state. */
  onChange: (isActive: boolean) => void;
  /** The product's name, read with the toggle ("Ön far (sol) — Favorilere ekle"). */
  productName?: string;
  /** The toggle's name; `labels.product.favorite` by default. It does not change with the state. */
  label?: string;
  /** Default `heart`. */
  icon?: FavoriteToggleIcon;
  /** `ghost` in a row or a toolbar (default), `secondary` over an image (a card's corner). */
  variant?: 'ghost' | 'secondary';
  /** `sm` 32px in a table or a card corner, `md` 40px (default). */
  size?: 'sm' | 'md';
  isDisabled?: boolean;
  /** The request is on its way: the press is ignored, the state is announced as busy. */
  isLoading?: boolean;
  className?: string;
  testId?: string;
};

const ICONS = {
  heart: { off: Heart, on: HeartFill },
  star: { off: Star, on: StarFill },
} as const;

/**
 * FavoriteToggle (3.10) — a product's favourite toggle: an outline mark at rest, the filled gold
 * mark (`favorite`, the palette's one gold) when favourited. A toggle button: the name stays the
 * same and `aria-pressed` carries the state, so a screen reader says "Favorilere ekle, pressed".
 * @example <FavoriteToggle isActive={isFavorite} onChange={setFavorite} productName="Ön far (sol)" />
 */
const FavoriteToggle = ({
  isActive,
  onChange,
  productName,
  label,
  icon = 'heart',
  variant = 'ghost',
  size = 'md',
  isDisabled = false,
  isLoading = false,
  className,
  testId,
}: Props) => {
  const { labels } = useUi();
  const name = resolveLabel('FavoriteToggle.label', label, labels?.product?.favorite);
  const Mark = isActive ? ICONS[icon].on : ICONS[icon].off;

  return (
    <IconButton
      icon={<Mark aria-hidden className={styles.favorite__mark} />}
      label={productName ? `${productName} — ${name}` : name}
      variant={variant}
      size={size}
      aria-pressed={isActive}
      aria-busy={isLoading || undefined}
      disabled={isDisabled}
      className={cx(styles.favorite, isActive && styles['favorite--active'], className)}
      testId={testId}
      onClick={() => {
        if (!isLoading) onChange(!isActive);
      }}
    />
  );
};

export default /*#__PURE__*/ memo(
  /*#__PURE__*/ named(FavoriteToggle, 'FavoriteToggle'),
) as typeof FavoriteToggle;
