'use client';

import { memo } from 'react';

import { cx } from '../../helpers/class-name.helper';
import { named } from '../../helpers/component.helper';
import { resolveFormatter, resolveLabel } from '../../helpers/label.helper';
import { useUi } from '../../theme/context';

import styles from './index.module.scss';

type Props = {
  /** The type names, most relevant first ("Daily Şasi", "Daily Panelvan"). */
  types: readonly string[];
  /** Types written before "+N"; default 2. */
  max?: number;
  className?: string;
  testId?: string;
};

/**
 * VehicleTypeList (3.8) — the compatible vehicle types of a product on ONE line: the first `max`,
 * then "+N" with the full list in the line's tooltip and the count read as words. The same in a
 * `ProductCard`, a `ProductRow` and a product table.
 * @example <VehicleTypeList types={['Daily Şasi', 'Daily Panelvan', 'Eurocargo']} />
 */
const VehicleTypeList = ({ types, max = 2, className, testId }: Props) => {
  const { labels } = useUi();
  if (types.length === 0) return null;

  const shown = types.slice(0, max);
  const rest = types.length - shown.length;

  return (
    /* `role="list"`: Safari drops the semantics of a `ul` without markers. */
    <ul
      role="list"
      className={cx(styles.types, className)}
      aria-label={resolveLabel('VehicleTypeList.label', undefined, labels?.product?.vehicleTypes)}
      title={types.join(', ')}
      data-testid={testId}
    >
      {shown.map(type => (
        <li key={type} className={styles.types__item}>
          {type}
        </li>
      ))}
      {rest > 0 && (
        <li className={styles.types__more}>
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
