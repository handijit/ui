import { type ReactNode } from 'react';

import { clampTitle } from '../../helpers/text.helper';
import CodeText from '../CodeText';
import type { DataTableColumn } from '../DataTable';

import styles from './index.module.scss';
import {
  type ProductField,
  ProductColumnLabel,
  ProductIdentity,
  type ProductRowData,
  ProductThumb,
} from './parts';

export type ProductColumnsOptions<T> = {
  /** The product of a row. */
  product: (row: T) => ProductRowData;
  /**
   * A visitor's table: the stock and price columns become ONE column with this cell ("Fiyat ve
   * stok için giriş yapın"). Leave it out for a dealer.
   */
  signIn?: (row: T) => ReactNode;
  /** The last column: an `AddToCart size="sm"`. */
  action?: (row: T) => ReactNode;
  /** Headings instead of `labels.product`. */
  labels?: Partial<Record<ProductField, string>>;
  /** Columns to leave out ("brand" in a one-brand catalogue). */
  omit?: readonly ProductField[];
};

/**
 * productColumns (3.8) — the B2B product table's columns for `DataTable`: image 40px · part number
 * (mono, copyable, never hidden) · name and vehicle types · brand · stock · price (end, tabular) ·
 * add to cart. With `signIn` (a visitor) stock and price merge into one sign-in column, so a
 * visitor and a dealer see the same table.
 * @example <DataTable rows={items} rowKey={item => item.id} columns={productColumns({ product: toRow, action: item => <AddToCart size="sm" onAdd={…} /> })} />
 */
const productColumns = <T,>({
  product,
  signIn,
  action,
  labels = {},
  omit = [],
}: ProductColumnsOptions<T>): DataTableColumn<T>[] => {
  const heading = (field: ProductField, isHidden = false) => (
    <ProductColumnLabel field={field} text={labels[field]} isHidden={isHidden} />
  );

  const columns: (DataTableColumn<T> & { field: ProductField })[] = [
    {
      field: 'image',
      key: 'image',
      label: heading('image', true),
      className: styles.column__image,
      render: row => <ProductThumb image={product(row).image} />,
    },
    {
      field: 'partNumber',
      key: 'partNumber',
      label: heading('partNumber'),
      isAlwaysVisible: true,
      className: styles.column__code,
      render: row => <CodeText code={product(row).partNumber} isCopyable size="sm" />,
    },
    {
      field: 'name',
      key: 'name',
      label: heading('name'),
      className: styles.column__name,
      render: row => <ProductIdentity {...product(row)} />,
    },
    {
      field: 'brand',
      key: 'brand',
      label: heading('brand'),
      className: styles.column__brand,
      render: row => (
        <span className={styles.truncate} title={clampTitle(product(row).brand)}>
          {product(row).brand}
        </span>
      ),
    },
    ...(signIn
      ? [
          {
            field: 'access' as const,
            key: 'access',
            label: heading('access'),
            className: styles.column__access,
            render: (row: T) => signIn(row),
          },
        ]
      : [
          {
            field: 'stock' as const,
            key: 'stock',
            label: heading('stock'),
            className: styles.column__stock,
            render: (row: T) => product(row).stock,
          },
          {
            field: 'price' as const,
            key: 'price',
            label: heading('price'),
            isNumeric: true,
            className: styles.column__price,
            render: (row: T) => product(row).price,
          },
        ]),
    ...(action
      ? [
          {
            field: 'action' as const,
            key: 'action',
            label: heading('action', true),
            align: 'end' as const,
            className: styles.column__action,
            render: (row: T) => action(row),
          },
        ]
      : []),
  ];

  return columns
    .filter(column => !omit.includes(column.field))
    .map(({ field: _field, ...column }) => column);
};

export default productColumns;
