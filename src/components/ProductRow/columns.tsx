import { type ReactNode } from 'react';

import { clampTitle } from '../../helpers/text.helper';
import type { UiLabels } from '../../types/theme.type';
import CodeText from '../CodeText';
import type { DataTableColumn } from '../DataTable';

import styles from './index.module.scss';
import {
  type ProductField,
  ProductColumnLabel,
  productFieldName,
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
  /** The last column: an `AddToCart size="sm"`. It sticks to the end edge (3.10). */
  action?: (row: T) => ReactNode;
  /** The list price column after the price (3.10): a struck `Price`, end-aligned. */
  listPrice?: (row: T) => ReactNode;
  /** The discount column after the list price (3.10): a percent badge. */
  discount?: (row: T) => ReactNode;
  /** A favourite column before the action (3.10): a `FavoriteToggle size="sm"`. */
  favorite?: (row: T) => ReactNode;
  /** Headings instead of `labels.product`. */
  labels?: Partial<Record<ProductField, string>>;
  /** Columns to leave out ("brand" in a one-brand catalogue). */
  omit?: readonly ProductField[];
};

/**
 * productColumns (3.8) — the B2B product table's columns for `DataTable`: image 40px · part number
 * (mono, copyable, never hidden) · name and vehicle types · brand · stock · price (end, tabular) ·
 * add to cart. With `signIn` (a visitor) stock and price merge into one sign-in column, so a
 * visitor and a dealer see the same table. 3.10: the image and the part number stick to the start
 * edge and the action to the end edge while the table scrolls sideways; optional list price,
 * discount and favourite columns; a larger image beside the thumbnail (`preview`); every column
 * named in the column menu.
 * @example <DataTable rows={items} rowKey={item => item.id} columns={productColumns({ product: toRow, action: item => <AddToCart size="sm" onAdd={…} /> })} />
 */
const productColumns = <T,>({
  product,
  signIn,
  action,
  listPrice,
  discount,
  favorite,
  labels = {},
  omit = [],
}: ProductColumnsOptions<T>): DataTableColumn<T>[] => {
  const heading = (field: ProductField, isHidden = false) => (
    <ProductColumnLabel field={field} text={labels[field]} isHidden={isHidden} />
  );
  /* The column menu lists a column by its plain name; the heading is a component (3.10). */
  const title = (field: ProductField) => (uiLabels: UiLabels | undefined) =>
    productFieldName(field, uiLabels, labels[field]);

  const columns: (DataTableColumn<T> & { field: ProductField })[] = [
    {
      field: 'image',
      key: 'image',
      label: heading('image', true),
      title: title('image'),
      sticky: 'start',
      className: styles.column__image,
      render: row => <ProductThumb image={product(row).image} preview={product(row).preview} />,
    },
    {
      field: 'partNumber',
      key: 'partNumber',
      label: heading('partNumber'),
      title: title('partNumber'),
      sticky: 'start',
      isAlwaysVisible: true,
      className: styles.column__code,
      render: row => <CodeText code={product(row).partNumber} isCopyable size="sm" />,
    },
    {
      field: 'name',
      key: 'name',
      label: heading('name'),
      title: title('name'),
      className: styles.column__name,
      render: row => <ProductIdentity {...product(row)} />,
    },
    {
      field: 'brand',
      key: 'brand',
      label: heading('brand'),
      title: title('brand'),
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
            title: title('access'),
            className: styles.column__access,
            render: (row: T) => signIn(row),
          },
        ]
      : [
          {
            field: 'stock' as const,
            key: 'stock',
            label: heading('stock'),
            title: title('stock'),
            className: styles.column__stock,
            render: (row: T) => product(row).stock,
          },
          {
            field: 'price' as const,
            key: 'price',
            label: heading('price'),
            title: title('price'),
            isNumeric: true,
            className: styles.column__price,
            render: (row: T) => product(row).price,
          },
          ...(listPrice
            ? [
                {
                  field: 'listPrice' as const,
                  key: 'listPrice',
                  label: heading('listPrice'),
                  title: title('listPrice'),
                  isNumeric: true,
                  className: styles.column__price,
                  render: (row: T) => listPrice(row),
                },
              ]
            : []),
          ...(discount
            ? [
                {
                  field: 'discount' as const,
                  key: 'discount',
                  label: heading('discount'),
                  title: title('discount'),
                  isNumeric: true,
                  className: styles.column__discount,
                  render: (row: T) => discount(row),
                },
              ]
            : []),
        ]),
    ...(favorite
      ? [
          {
            field: 'favorite' as const,
            key: 'favorite',
            label: heading('favorite', true),
            title: title('favorite'),
            align: 'center' as const,
            className: styles.column__favorite,
            render: (row: T) => favorite(row),
          },
        ]
      : []),
    ...(action
      ? [
          {
            field: 'action' as const,
            key: 'action',
            label: heading('action', true),
            title: title('action'),
            align: 'end' as const,
            sticky: 'end' as const,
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
