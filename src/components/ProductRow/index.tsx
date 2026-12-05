import { memo, type ReactNode } from 'react';

import { cx } from '../../helpers/class-name.helper';
import { clampTitle } from '../../helpers/text.helper';
import { named } from '../../helpers/component.helper';
import CodeText from '../CodeText';

import styles from './index.module.scss';
import { ProductIdentity, type ProductRowData, ProductThumb } from './parts';

export type { ProductRowData } from './parts';
export { default as productColumns, type ProductColumnsOptions } from './columns';
export type { ProductField } from './parts';

type Props = ProductRowData & {
  /** A visitor's row: this replaces the stock and the price ("Fiyat için giriş yapın"). */
  signIn?: ReactNode;
  /** The row's end: an `AddToCart size="sm"`. */
  action?: ReactNode;
  /** 3.10 — a `FavoriteToggle size="sm"`, before the action. */
  favorite?: ReactNode;
  /** 3.10 — a compare toggle (an `IconButton size="sm"`), before the action. */
  compare?: ReactNode;
  /**
   * 3.20 — one muted line under the name: why the row is listed ("Ortak numara: 504255295").
   * One line with an ellipsis; its tooltip is the full text when it is a string.
   */
  note?: ReactNode;
  /** The element: `li` inside a list (default `article`). */
  as?: 'article' | 'li' | 'div';
  className?: string;
  testId?: string;
};

/**
 * ProductRow (3.8) — one product on one line outside a table (equivalents, a cart on a phone, a
 * quick order list): image 40px · part number and name with its vehicle types · brand · stock ·
 * price · add to cart, in the columns of `productColumns`. A visitor's row puts `signIn` where the
 * stock and price are. On a phone the row stacks under its image.
 * @example <ProductRow as="li" name="Fren balatası" href="/parca/fren" partNumber="2995815" stock={<StockStatus … />} price={<Price value="845,00" />} action={<AddToCart size="sm" onAdd={add} />} />
 */
const ProductRow = ({
  name,
  href,
  linkProps,
  partNumber,
  image,
  preview,
  brand,
  vehicleTypes,
  stock,
  price,
  signIn,
  action,
  favorite,
  compare,
  note,
  as: Tag = 'article',
  className,
  testId,
}: Props) => (
  <Tag
    className={cx(styles.row, Boolean(favorite || compare) && styles['row--tools'], className)}
    data-testid={testId}
  >
    <ProductThumb image={image} preview={preview} />
    <span className={styles.row__main}>
      <CodeText code={partNumber} isCopyable size="sm" isMuted />
      <ProductIdentity name={name} href={href} linkProps={linkProps} vehicleTypes={vehicleTypes} />
      {note != null && note !== false && (
        <span className={cx(styles.row__note, styles.truncate)} title={clampTitle(note)}>
          {note}
        </span>
      )}
    </span>
    <span className={cx(styles.row__brand, styles.truncate)} title={clampTitle(brand)}>
      {brand}
    </span>
    {signIn === undefined ? (
      <>
        <span className={styles.row__stock}>{stock}</span>
        <span className={styles.row__price}>{price}</span>
      </>
    ) : (
      <span className={styles.row__access}>{signIn}</span>
    )}
    {(favorite || compare) && (
      <span className={styles.row__tools}>
        {favorite}
        {compare}
      </span>
    )}
    {action && <span className={styles.row__action}>{action}</span>}
  </Tag>
);

export default /*#__PURE__*/ memo(
  /*#__PURE__*/ named(ProductRow, 'ProductRow'),
) as typeof ProductRow;
