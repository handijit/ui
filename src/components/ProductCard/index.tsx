import { memo, type ReactNode } from 'react';

import { cx } from '../../helpers/class-name.helper';
import { clampTitle } from '../../helpers/text.helper';
import { named } from '../../helpers/component.helper';
import type { UiLinkExtraProps } from '../../types/link.type';
import CodeText from '../CodeText';
import Heading from '../Heading';
import UiLink from '../Link';
import VehicleTypeList from '../VehicleTypeList';

import styles from './index.module.scss';

type Props = {
  /** The product's name; two lines at most, the rest in its tooltip. */
  name: string;
  /** The product page. The image and the name link to it; the card itself is not one link. */
  href: string;
  linkProps?: UiLinkExtraProps;
  /** The part number, mono and copyable ("428959612"). */
  partNumber: string;
  /** The image (`<img alt="">` or the framework's image), drawn `contain` in a fixed-ratio box. */
  image?: ReactNode;
  /** The brand line over the name ("IVECO"), with room for a mark. */
  brand?: ReactNode;
  /** Small badges beside the brand ("Orijinal", "Muadil"): one line. */
  badges?: ReactNode;
  /** Compatible vehicle types; the first two, then "+N". */
  vehicleTypes?: readonly string[];
  /** The stock line: a `StockStatus`. */
  stock?: ReactNode;
  /**
   * The price block: a `Price` with `listValue` and `discountPercent` for net / list / discount.
   * Without it the card shows `signIn`.
   */
  price?: ReactNode;
  /** What a visitor sees instead of the price ("Fiyat için giriş yapın" + a link). */
  signIn?: ReactNode;
  /** The action row at the card's foot: an `AddToCart`. */
  action?: ReactNode;
  /**
   * 3.10 — a `FavoriteToggle variant="secondary" size="sm"`, in the image's top corner. A sibling
   * of the image link, never inside it.
   */
  favorite?: ReactNode;
  /** 3.10 — a compare toggle (an `IconButton variant="secondary" size="sm"`), beside `favorite`. */
  compare?: ReactNode;
  /** The name's heading level in the page's outline; default 3. */
  headingLevel?: 2 | 3 | 4;
  className?: string;
  testId?: string;
};

/**
 * ProductCard (3.8) — a B2B product in a grid: a fixed-ratio image, the brand and badges, the name
 * (two lines), the copyable part number, the vehicle types (two + "+N"), then at the foot the stock,
 * the price (or the visitor's sign-in prompt) and the add-to-cart row. Every card of a row is as
 * tall as the row and its foot sits at the bottom, so prices and buttons line up across the grid.
 * @example
 * <ProductCard
 *   name="Ön far (sol) – Stralis / S-Way"
 *   href="/parca/on-far-sol"
 *   partNumber="428959612"
 *   image={<img src={url} alt="" />}
 *   brand="IVECO"
 *   vehicleTypes={['Stralis', 'S-Way', 'Trakker']}
 *   stock={<StockStatus tone="available" label="Stokta (24)" />}
 *   price={<Price value="1.229,00" listValue="1.450,00" discountPercent={15} />}
 *   action={<AddToCart productName="Ön far (sol)" onAdd={add} />}
 * />
 */
const ProductCard = ({
  name,
  href,
  linkProps,
  partNumber,
  image,
  brand,
  badges,
  vehicleTypes = [],
  stock,
  price,
  signIn,
  action,
  favorite,
  compare,
  headingLevel = 3,
  className,
  testId,
}: Props) => (
  <article className={cx(styles.card, className)} data-testid={testId}>
    {/* The name is the link a screen reader meets; the image repeats it for the pointer only. */}
    <UiLink {...linkProps} href={href} className={styles.card__media} tabIndex={-1} aria-hidden>
      {image}
    </UiLink>
    {(favorite || compare) && (
      <div className={styles.card__tools}>
        {favorite}
        {compare}
      </div>
    )}

    <div className={styles.card__body}>
      {(brand || badges) && (
        <div className={styles.card__meta}>
          {brand && (
            <span className={styles.card__brand} title={clampTitle(brand)}>
              {brand}
            </span>
          )}
          {badges && <span className={styles.card__badges}>{badges}</span>}
        </div>
      )}

      <Heading
        level={headingLevel}
        size="xs"
        maxLines={2}
        title={name}
        className={styles.card__name}
      >
        <UiLink {...linkProps} href={href} className={styles.card__link}>
          {name}
        </UiLink>
      </Heading>

      <CodeText code={partNumber} isCopyable size="sm" isMuted className={styles.card__code} />

      <VehicleTypeList types={vehicleTypes} />

      <div className={styles.card__foot}>
        {stock && <div className={styles.card__stock}>{stock}</div>}
        <div className={styles.card__price}>{price ?? signIn}</div>
        {action && <div className={styles.card__action}>{action}</div>}
      </div>
    </div>
  </article>
);

export default /*#__PURE__*/ memo(
  /*#__PURE__*/ named(ProductCard, 'ProductCard'),
) as typeof ProductCard;
