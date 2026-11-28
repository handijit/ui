import { memo, type ReactNode } from 'react';

import { cx } from '../../helpers/class-name.helper';
import { named } from '../../helpers/component.helper';

import styles from './index.module.scss';

/** One specification: "Gerilim" · "24 V". */
export type SpecItem = {
  label: string;
  value: ReactNode;
  /** A code or a measured value in mono ("H7", "12 V 55 W"): tabular, breaks anywhere. */
  isTechnical?: boolean;
};

type Props = {
  items: readonly SpecItem[];
  /** The table's name ("Teknik özellikler"); read by a screen reader, shown only with `isCaptionVisible`. */
  caption: string;
  isCaptionVisible?: boolean;
  className?: string;
  testId?: string;
};

/**
 * SpecTable (3.8) — key → value specifications in two aligned columns: the key in secondary text at
 * a fixed share of the width, the value in the text colour, a hairline between rows, no zebra. A
 * native table, so a screen reader reads each value with its key.
 * @example <SpecTable caption="Teknik özellikler" items={[{ label: 'Gerilim', value: '24 V' }, { label: 'Ampul', value: 'H7', isTechnical: true }]} />
 */
const SpecTable = ({ items, caption, isCaptionVisible = false, className, testId }: Props) => {
  if (items.length === 0) return null;

  return (
    <table className={cx(styles.spec, className)} data-testid={testId}>
      <caption className={cx(styles.spec__caption, !isCaptionVisible && styles.srOnly)}>
        {caption}
      </caption>
      <tbody>
        {items.map(item => (
          <tr key={item.label} className={styles.spec__row}>
            <th scope="row" className={styles.spec__label}>
              {item.label}
            </th>
            <td
              className={cx(
                styles.spec__value,
                item.isTechnical && styles['spec__value--technical'],
              )}
            >
              {item.value}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
};

export default /*#__PURE__*/ memo(/*#__PURE__*/ named(SpecTable, 'SpecTable')) as typeof SpecTable;
