'use client';

import { memo } from 'react';

import { cx } from '../../helpers/class-name.helper';
import { named } from '../../helpers/component.helper';
import { resolveLabel } from '../../helpers/label.helper';
import { useUi } from '../../theme/context';
import CodeText from '../CodeText';

import styles from './index.module.scss';

/** One cross-reference: "OEM" · "IVECO" · "428959612". */
export type PartNumberItem = {
  id: string;
  /** The kind of number ("OEM", "Muadil", "Üretici"). */
  type: string;
  brand: string;
  number: string;
};

type Props = {
  items: readonly PartNumberItem[];
  /** The table's name ("Parça numaraları"), read by a screen reader. */
  caption: string;
  /** Headings instead of `labels.product` (`numberType`, `brand`, `number`). */
  labels?: Partial<{ numberType: string; brand: string; number: string }>;
  className?: string;
  testId?: string;
};

/**
 * PartNumberList (3.8) — the part numbers of a product in a table: kind · brand · number, the number
 * in mono with a copy button. The kind is plain text (no "——" prefix, no ink pill): the three
 * columns line up down the list, so OEM and equivalent numbers are told apart by reading.
 * @example <PartNumberList caption="Parça numaraları" items={[{ id: '1', type: 'OEM', brand: 'IVECO', number: '428959612' }]} />
 */
const PartNumberList = ({ items, caption, labels: labelProps, className, testId }: Props) => {
  const { labels } = useUi();
  if (items.length === 0) return null;

  const heading = (field: 'numberType' | 'brand' | 'number') =>
    resolveLabel(`PartNumberList.labels.${field}`, labelProps?.[field], labels?.product?.[field]);

  return (
    <table className={cx(styles.list, className)} data-testid={testId}>
      <caption className={styles.srOnly}>{caption}</caption>
      <thead>
        <tr>
          <th scope="col" className={styles.list__type}>
            {heading('numberType')}
          </th>
          <th scope="col" className={styles.list__brand}>
            {heading('brand')}
          </th>
          <th scope="col">{heading('number')}</th>
        </tr>
      </thead>
      <tbody>
        {items.map(item => (
          <tr key={item.id}>
            <td className={styles.list__type}>{item.type}</td>
            <td className={styles.list__brand}>{item.brand}</td>
            <td className={styles.list__number}>
              <CodeText code={item.number} isCopyable size="md" />
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
};

export default /*#__PURE__*/ memo(
  /*#__PURE__*/ named(PartNumberList, 'PartNumberList'),
) as typeof PartNumberList;
