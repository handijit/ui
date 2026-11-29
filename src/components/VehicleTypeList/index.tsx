'use client';

import { memo } from 'react';

import { cx } from '../../helpers/class-name.helper';
import { named } from '../../helpers/component.helper';
import { resolveFormatter, resolveLabel } from '../../helpers/label.helper';
import { useUi } from '../../theme/context';
import type { UiLinkExtraProps } from '../../types/link.type';
import VehicleTypeTile, {
  type VehicleTypeTileDetail,
  type VehicleTypeTileSize,
} from '../VehicleTypeTile';

import styles from './index.module.scss';

/** A type with its picture (3.10): what a `tile` list draws; a chip reads only `name`. */
export type VehicleTypeListItem = {
  name: string;
  /** A transparent PNG. */
  src?: string;
  /** The tile's tooltip lines (segment, models, engines, years, product count). */
  details?: readonly VehicleTypeTileDetail[];
  href?: string;
  linkProps?: UiLinkExtraProps;
};

type Props = {
  /** The types, most relevant first: names ("Daily Şasi") or items with a picture (3.10). */
  types: readonly (string | VehicleTypeListItem)[];
  /** Types written before "+N"; default 2. */
  max?: number;
  /**
   * `chip` (default): quiet text chips on one line. `tile` (3.10): `VehicleTypeTile`s of one size
   * with their tooltips, then a "+N" box of the same size.
   */
  variant?: 'chip' | 'tile';
  /** The tiles' size in `tile` mode; default `xs`. */
  tileSize?: Exclude<VehicleTypeTileSize, 'fill'>;
  className?: string;
  testId?: string;
};

const toItem = (type: string | VehicleTypeListItem): VehicleTypeListItem =>
  typeof type === 'string' ? { name: type } : type;

/**
 * VehicleTypeList (3.8) — the compatible vehicle types of a product on ONE line: the first `max`,
 * then "+N" with the full list in its tooltip and the count read as words. The same in a
 * `ProductCard`, a `ProductRow` and a product table; `variant="tile"` (3.10) draws the pictures.
 * @example <VehicleTypeList types={['Daily Şasi', 'Daily Panelvan', 'Eurocargo']} />
 * @example <VehicleTypeList variant="tile" max={6} types={types.map(type => ({ name: type.name, src: type.imageUrl }))} />
 */
const VehicleTypeList = ({
  types,
  max = 2,
  variant = 'chip',
  tileSize = 'xs',
  className,
  testId,
}: Props) => {
  const { labels } = useUi();
  if (types.length === 0) return null;

  const items = types.map(toItem);
  const shown = items.slice(0, max);
  const rest = items.length - shown.length;
  const allNames = items.map(item => item.name).join(', ');
  const isTile = variant === 'tile';

  return (
    /* `role="list"`: Safari drops the semantics of a `ul` without markers. */
    <ul
      role="list"
      className={cx(styles.types, isTile && styles['types--tile'], className)}
      aria-label={resolveLabel('VehicleTypeList.label', undefined, labels?.product?.vehicleTypes)}
      /* A tile carries its own tooltip; the whole list goes on "+N" instead. */
      title={isTile ? undefined : allNames}
      data-testid={testId}
    >
      {shown.map(item =>
        isTile ? (
          <li key={item.name} className={styles.types__tile}>
            <VehicleTypeTile
              name={item.name}
              src={item.src}
              details={item.details}
              href={item.href}
              linkProps={item.linkProps}
              size={tileSize}
            />
          </li>
        ) : (
          <li key={item.name} className={styles.types__item}>
            {item.name}
          </li>
        ),
      )}
      {rest > 0 && (
        <li
          className={cx(styles.types__more, isTile && styles[`types__more--${tileSize}`])}
          title={isTile ? allNames : undefined}
        >
          <span aria-hidden>+{rest}</span>
          <span className={styles.types__srOnly}>
            {resolveFormatter(
              'VehicleTypeList.labels.moreVehicleTypes',
              labels?.product?.moreVehicleTypes,
              rest,
            )}
          </span>
        </li>
      )}
    </ul>
  );
};

export default /*#__PURE__*/ memo(
  /*#__PURE__*/ named(VehicleTypeList, 'VehicleTypeList'),
) as typeof VehicleTypeList;
