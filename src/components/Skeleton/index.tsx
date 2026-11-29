import { type CSSProperties, type FC, memo } from 'react';

import { isNumber } from '@handijitcom/utils';

import { cx } from '../../helpers/class-name.helper';
import { named } from '../../helpers/component.helper';

import styles from './index.module.scss';

type Props = {
  /** Genişlik: sayı px, dize doğrudan CSS değeri. */
  width?: number | string;
  height?: number | string;
  /** Metin satırı görünümü: yuvarlatılmış, satır yüksekliğinde. */
  variant?: 'block' | 'text' | 'circle';
  /** Kaç satır çizilecek (`text` için). */
  lines?: number;
  className?: string;
};

/** Yükleme iskeleti. */
const Skeleton: FC<Props> = ({ width, height, variant = 'block', lines = 1, className }) => {
  const style: CSSProperties = {
    width: isNumber(width) ? `${width}px` : width,
    height: isNumber(height) ? `${height}px` : height,
  };

  if (variant === 'text' && lines > 1)
    return (
      <span className={cx(styles.group, className)} aria-hidden>
        {Array.from({ length: lines }, (_, index) => (
          <span
            key={index}
            className={cx(styles.skeleton, styles['skeleton--text'])}
            // Son satır kısa: gerçek paragraflar tam genişlikte bitmez.
            style={index === lines - 1 ? { width: '60%' } : undefined}
          />
        ))}
      </span>
    );

  return (
    <span
      className={cx(styles.skeleton, styles[`skeleton--${variant}`], className)}
      style={style}
      aria-hidden
    />
  );
};

export default /*#__PURE__*/ memo(Skeleton) as typeof Skeleton;

type ShapeProps = {
  /** Kaç kopya çizilecek — bir listenin bilinen satır sayısı. */
  count?: number;
  className?: string;
};

/** KART iskeleti — `Card` + `CardMedia` + iki satır metnin ölçüsü. */
const CardShape: FC<ShapeProps> = ({ count = 1, className }) => (
  <>
    {Array.from({ length: count }, (_, index) => (
      <div key={index} className={cx(styles.card, className)} aria-hidden>
        <Skeleton className={styles.card__media} />
        <div className={styles.card__body}>
          <Skeleton variant="text" width="70%" />
          <Skeleton variant="text" width="40%" />
        </div>
      </div>
    ))}
  </>
);

/** SATIR iskeleti — avatar + iki metin satırı; liste satırlarının ölçüsü. */
const RowShape: FC<ShapeProps> = ({ count = 3, className }) => (
  <div className={cx(styles.rows, className)} aria-hidden>
    {Array.from({ length: count }, (_, index) => (
      <div key={index} className={styles.row}>
        <Skeleton variant="circle" width={36} height={36} />
        <div className={styles.row__text}>
          <Skeleton variant="text" width="45%" />
          <Skeleton variant="text" width="25%" />
        </div>
      </div>
    ))}
  </div>
);

/** TABLO iskeleti — `DataTable`ın satır yüksekliğinde. */
const TableShape: FC<ShapeProps & { columns?: number }> = ({
  count = 5,
  columns = 4,
  className,
}) => (
  <div className={cx(styles.table, className)} aria-hidden>
    {Array.from({ length: count }, (_, rowIndex) => (
      <div key={rowIndex} className={styles.table__row}>
        {Array.from({ length: columns }, (_, columnIndex) => (
          <Skeleton key={columnIndex} variant="text" />
        ))}
      </div>
    ))}
  </div>
);

/** 3.10 — the B2B `ProductCard`: 4:3 image, brand, two-line name, code, types, stock, price, action. */
const ProductCardShape: FC<ShapeProps> = ({ count = 1, className }) => (
  <>
    {Array.from({ length: count }, (_, index) => (
      <div key={index} className={cx(styles.productCard, className)} aria-hidden>
        <Skeleton className={styles.productCard__media} />
        <div className={styles.productCard__body}>
          <Skeleton variant="text" width="35%" />
          <Skeleton variant="text" lines={2} />
          <Skeleton variant="text" width="45%" />
          <Skeleton variant="text" width="60%" />
          <div className={styles.productCard__foot}>
            <Skeleton variant="text" width="40%" />
            <Skeleton variant="text" width="55%" height={22} />
            <Skeleton height={40} />
          </div>
        </div>
      </div>
    ))}
  </>
);

/** 3.10 — `ProductRow`: 40px image, code and name, brand, stock, price, a 32px action. */
const ProductRowShape: FC<ShapeProps> = ({ count = 3, className }) => (
  <div className={cx(styles.productRows, className)} aria-hidden>
    {Array.from({ length: count }, (_, index) => (
      <div key={index} className={styles.productRow}>
        <Skeleton width={40} height={40} />
        <div className={styles.row__text}>
          <Skeleton variant="text" width="30%" />
          <Skeleton variant="text" width="70%" />
        </div>
        <Skeleton variant="text" />
        <Skeleton variant="text" />
        <Skeleton variant="text" />
        <Skeleton height={32} />
      </div>
    ))}
  </div>
);

/**
 * 3.10 — the product page: the gallery (square image and thumbnails), the information block on its
 * card (badges, a two-line title, key facts, the price, the add-to-cart row) and the tabs.
 */
const ProductDetailShape: FC<Omit<ShapeProps, 'count'>> = ({ className }) => (
  <div className={cx(styles.detail, className)} aria-hidden>
    <div className={styles.detail__gallery}>
      <Skeleton className={styles.detail__image} />
      <div className={styles.detail__thumbs}>
        {Array.from({ length: 4 }, (_, index) => (
          <Skeleton key={index} width={64} height={64} />
        ))}
      </div>
    </div>
    <div className={styles.detail__info}>
      <Skeleton variant="text" width="30%" />
      <Skeleton variant="text" height={28} />
      <Skeleton variant="text" width="60%" height={28} />
      <div className={styles.detail__facts}>
        {Array.from({ length: 4 }, (_, index) => (
          <Skeleton key={index} variant="text" lines={2} />
        ))}
      </div>
      <Skeleton variant="text" width="45%" height={28} />
      <Skeleton variant="text" width="35%" />
      <Skeleton height={48} />
    </div>
    <div className={styles.detail__tabs}>
      <div className={styles.detail__tabBar}>
        {Array.from({ length: 4 }, (_, index) => (
          <Skeleton key={index} variant="text" width={112} />
        ))}
      </div>
      <Skeleton variant="text" lines={4} />
    </div>
  </div>
);

/** 3.10 — `StatCard`: a label line and a value line on a card. */
const StatCardShape: FC<ShapeProps> = ({ count = 1, className }) => (
  <>
    {Array.from({ length: count }, (_, index) => (
      <div key={index} className={cx(styles.statCard, className)} aria-hidden>
        <Skeleton variant="text" width="55%" />
        <Skeleton variant="text" width="40%" height={28} />
      </div>
    ))}
  </>
);

export const SkeletonCard = /*#__PURE__*/ named(/*#__PURE__*/ memo(CardShape), 'SkeletonCard');
export const SkeletonRows = /*#__PURE__*/ named(/*#__PURE__*/ memo(RowShape), 'SkeletonRows');
export const SkeletonTable = /*#__PURE__*/ named(/*#__PURE__*/ memo(TableShape), 'SkeletonTable');
export const SkeletonProductCard = /*#__PURE__*/ named(
  /*#__PURE__*/ memo(ProductCardShape),
  'SkeletonProductCard',
);
export const SkeletonProductRow = /*#__PURE__*/ named(
  /*#__PURE__*/ memo(ProductRowShape),
  'SkeletonProductRow',
);
export const SkeletonProductDetail = /*#__PURE__*/ named(
  /*#__PURE__*/ memo(ProductDetailShape),
  'SkeletonProductDetail',
);
export const SkeletonStatCard = /*#__PURE__*/ named(
  /*#__PURE__*/ memo(StatCardShape),
  'SkeletonStatCard',
);
