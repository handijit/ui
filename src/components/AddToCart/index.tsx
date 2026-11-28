'use client';

import { memo, useState } from 'react';

import UISize from '../../enums/ui-size.enum';
import UIVariant from '../../enums/ui-variant.enum';
import { cx } from '../../helpers/class-name.helper';
import { named } from '../../helpers/component.helper';
import { resolveLabel } from '../../helpers/label.helper';
import { useUi } from '../../theme/context';
import Button from '../Button';
import QuantityStepper from '../QuantityStepper';

import styles from './index.module.scss';

type Props = {
  /** Called with the chosen quantity. A visitor's call can send them to sign in with it. */
  onAdd: (quantity: number) => void;
  /** Controlled quantity; uncontrolled it starts at `min`. */
  quantity?: number;
  onQuantityChange?: (quantity: number) => void;
  /** Default 1. */
  min?: number;
  /** Default 999. */
  max?: number;
  /** Not orderable: the box and the button are disabled. */
  isDisabled?: boolean;
  /** Adding: the button shows its spinner and is not pressed twice. */
  isLoading?: boolean;
  /** `sm` in a table row, `md` in a card (default) and on a product page. */
  size?: 'sm' | 'md';
  /** The product's name, read with the quantity box and the button ("Ön far — adet"). */
  productName?: string;
  /** The button's text; `labels.product.addToCart` by default. */
  label?: string;
  className?: string;
  testId?: string;
};

/**
 * AddToCart (3.8) — a quantity box and the add-to-cart button on one row: the same control in a
 * product card, a product table row and on the product page.
 * @example <AddToCart productName="Ön far (sol)" onAdd={quantity => addToCart(id, quantity)} />
 */
const AddToCart = ({
  onAdd,
  quantity: controlled,
  onQuantityChange,
  min = 1,
  max = 999,
  isDisabled = false,
  isLoading = false,
  size = 'md',
  productName,
  label,
  className,
  testId,
}: Props) => {
  const { labels } = useUi();
  const [own, setOwn] = useState(min);
  const quantity = controlled ?? own;
  const text = resolveLabel('AddToCart.label', label, labels?.product?.addToCart);
  const quantityText = resolveLabel('AddToCart.quantity', undefined, labels?.product?.quantity);

  const change = (next: number) => {
    if (controlled === undefined) setOwn(next);
    onQuantityChange?.(next);
  };

  return (
    <div className={cx(styles.add, styles[`add--${size}`], className)} data-testid={testId}>
      <QuantityStepper
        value={quantity}
        onChange={change}
        min={min}
        max={max}
        size="sm"
        isDisabled={isDisabled}
        label={productName ? `${productName} — ${quantityText}` : quantityText}
      />
      <Button
        variant={UIVariant.PRIMARY}
        size={size === 'sm' ? UISize.SMALL : UISize.MEDIUM}
        isLoading={isLoading}
        disabled={isDisabled}
        aria-label={productName ? `${productName} — ${text}` : undefined}
        className={styles.add__button}
        onClick={() => onAdd(quantity)}
      >
        {text}
      </Button>
    </div>
  );
};

export default /*#__PURE__*/ memo(/*#__PURE__*/ named(AddToCart, 'AddToCart')) as typeof AddToCart;
