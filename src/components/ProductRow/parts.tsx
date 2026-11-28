'use client';

import { type ReactNode } from 'react';

import { cx } from '../../helpers/class-name.helper';
import { resolveLabel } from '../../helpers/label.helper';
import { useUi } from '../../theme/context';
import type { UiLinkExtraProps } from '../../types/link.type';
import UiLink from '../Link';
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
  brand?: ReactNode;
  vehicleTypes?: readonly string[];
  /** A `StockStatus`, its breakdown in the tooltip. */
  stock?: ReactNode;
  /** A `Price`. */
  price?: ReactNode;
};

/** The 40px image box of a row: the photo drawn whole on a sunken ground. */
export const ProductThumb = ({ image }: { image?: ReactNode }) => (
  <span aria-hidden className={styles.thumb}>
    {image}
  </span>
);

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
  'image' | 'partNumber' | 'name' | 'brand' | 'stock' | 'price' | 'access' | 'action';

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
  const label = resolveLabel(`productColumns.labels.${field}`, text, labels?.product?.[field]);

  return <span className={cx(isHidden && styles.srOnly)}>{label}</span>;
};
