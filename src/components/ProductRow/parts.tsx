'use client';

import { type ReactNode } from 'react';

import { cx } from '../../helpers/class-name.helper';
import { resolveLabel } from '../../helpers/label.helper';
import { useUi } from '../../theme/context';
import type { UiLinkExtraProps } from '../../types/link.type';
import type { UiLabels } from '../../types/theme.type';
import UiLink from '../Link';
import Tooltip from '../Tooltip';
import VehicleTypeList from '../VehicleTypeList';

import styles from './index.module.scss';

/** What a product row and a product table cell show of one product (3.8). */
export type ProductRowData = {
  name: string;
  href: string;
  linkProps?: UiLinkExtraProps;
  /** Mono and copyable. */
  partNumber: string;
  /** A 40px thumbnail: `<img alt="">` or the framework's image. */
  image?: ReactNode;
  /**
   * A larger image shown beside the thumbnail under a mouse pointer (3.10): `<img alt="">` of
   * about 240px. Pointer only — the thumbnail is decorative, the name is the link.
   */
  preview?: ReactNode;
  brand?: ReactNode;
  vehicleTypes?: readonly string[];
  /** A `StockStatus`, its breakdown in the tooltip. */
  stock?: ReactNode;
  /** A `DealerPrice size="sm"` (3.10) or a `Price`. */
  price?: ReactNode;
};

/**
 * The 40px image box of a row: the photo drawn whole on a sunken ground. With `preview` (3.10) a
 * larger copy opens beside it under a mouse pointer.
 */
export const ProductThumb = ({ image, preview }: { image?: ReactNode; preview?: ReactNode }) => {
  const thumb = (
    <span aria-hidden className={styles.thumb}>
      {image}
    </span>
  );

  return preview ? (
    <Tooltip
      content={preview}
      side="right"
      isPointerOnly
      className={styles.thumbAnchor}
      bubbleClassName={styles.preview}
    >
      {thumb}
    </Tooltip>
  ) : (
    thumb
  );
};

/** The name (one line, its tooltip the full name) over the vehicle types. */
export const ProductIdentity = ({
  name,
  href,
  linkProps,
  vehicleTypes = [],
}: Pick<ProductRowData, 'name' | 'href' | 'linkProps' | 'vehicleTypes'>) => (
  <span className={styles.identity}>
    <UiLink {...linkProps} href={href} title={name} className={styles.identity__name}>
      {name}
    </UiLink>
    <VehicleTypeList types={vehicleTypes} />
  </span>
);

/** The columns of a product table; each heading comes from `labels.product`. */
export type ProductField =
  | 'image'
  | 'partNumber'
  | 'name'
  | 'brand'
  | 'stock'
  | 'price'
  | 'listPrice'
  | 'discount'
  | 'access'
  | 'favorite'
  | 'action';

type ProductLabels = NonNullable<UiLabels['product']>;

/** The product labels that are plain text (not formatters): a column heading is one of them. */
type ProductLabelKey = {
  [Key in keyof ProductLabels]-?: ProductLabels[Key] extends string | undefined ? Key : never;
}[keyof ProductLabels];

/* The favourite column's name is `favoriteColumn`: `favorite` is the toggle's own name. */
const LABEL_KEY: Record<ProductField, ProductLabelKey> = {
  image: 'image',
  partNumber: 'partNumber',
  name: 'name',
  brand: 'brand',
  stock: 'stock',
  price: 'price',
  listPrice: 'listPrice',
  discount: 'discount',
  access: 'access',
  favorite: 'favoriteColumn',
  action: 'action',
};

/** A column's plain name from the provider's labels (the column menu, 3.10). */
export const productFieldName = (
  field: ProductField,
  labels: UiLabels | undefined,
  text?: string,
): string => {
  return text ?? labels?.product?.[LABEL_KEY[field]] ?? field;
};

/** A column heading read from the provider; `isHidden` keeps it for a screen reader only. */
export const ProductColumnLabel = ({
  field,
  text,
  isHidden,
}: {
  field: ProductField;
  text?: string;
  isHidden: boolean;
}) => {
  const { labels } = useUi();
  const label = resolveLabel(
    `productColumns.labels.${field}`,
    text,
    labels?.product?.[LABEL_KEY[field]],
  );

  return <span className={cx(isHidden && styles.srOnly)}>{label}</span>;
};
