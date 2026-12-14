import { type FC, memo, type ReactNode } from 'react';

import { cx } from '../../helpers/class-name.helper';
import { named } from '../../helpers/component.helper';

import styles from './index.module.scss';

/**
 * How many of the twelve columns a field takes (TASARIM §5): 3 a short number (count, year, postal
 * code), 4 a phone, a date, a plate, an amount or a short choice, 6 a name, an e-mail or a long
 * choice, 12 an address, a description or a note.
 */
export type FormGridSpan = 3 | 4 | 6 | 12;

type FormGridProps = {
  /** `FormGridItem`s, in the order a person says them: who → what → details → note. */
  children: ReactNode;
  className?: string;
  testId?: string;
};

/**
 * The form grid (3.25, TASARIM §5): twelve columns, 16px apart both ways, filling its container. It
 * reads its own width, not the window's: under 520px every field takes the whole row (a 480px
 * dialog), under 1100px a field takes at least half (a 640px dialog, a page at 1280), wider the
 * spans hold (three fields a row at 1440). No width limit: there is no empty strip at the right.
 * @example <FormGrid><FormGridItem span={6}><Field label="Ad">{p => <Input {...p} />}</Field></FormGridItem></FormGrid>
 */
const FormGrid: FC<FormGridProps> = ({ children, className, testId }) => (
  <div className={cx(styles.formGrid, className)} data-testid={testId}>
    {children}
  </div>
);

type FormGridItemProps = {
  /** Columns taken at full width. Default 6. */
  span?: FormGridSpan;
  /** One field: a `Field` (label above, error below), a check box, a `ReadOnlyValue`. */
  children: ReactNode;
  className?: string;
};

/**
 * One cell of `FormGrid`. `FormDialog` counts the cells that hold a control to choose its width.
 */
export const FormGridItem: FC<FormGridItemProps> = /*#__PURE__*/ named(
  /*#__PURE__*/ memo(({ span = 6, children, className }: FormGridItemProps) => (
    <div
      className={cx(styles.formGrid__item, styles[`formGrid__item--${span}`], className)}
      data-ui-form-cell=""
    >
      {children}
    </div>
  )),
  'FormGridItem',
);

export default /*#__PURE__*/ memo(/*#__PURE__*/ named(FormGrid, 'FormGrid')) as typeof FormGrid;
