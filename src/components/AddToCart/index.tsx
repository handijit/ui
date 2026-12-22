'use client';

import { type CSSProperties, memo, useEffect, useRef, useState } from 'react';

import { CartCheck, PlusLg, Trash3 } from 'react-bootstrap-icons';

import UISize from '../../enums/ui-size.enum';
import UIVariant from '../../enums/ui-variant.enum';
import { cx } from '../../helpers/class-name.helper';
import { named } from '../../helpers/component.helper';
import { resolveFormatter, resolveLabel } from '../../helpers/label.helper';
import { useUi } from '../../theme/context';
import Button from '../Button';
import IconButton from '../IconButton';
import QuantityStepper from '../QuantityStepper';

import styles from './index.module.scss';

/** `sm` 32px (a table row), `md` 40px (a card, default), `lg` 48px (a product page). */
export type AddToCartSize = 'sm' | 'md' | 'lg';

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
  /** `sm` in a table row, `md` in a card (default), `lg` on a product page (3.10). */
  size?: AddToCartSize;
  /**
   * How many are already in the cart (3.10). Above zero the row says so ("Sepette 3"); when it
   * grows the row confirms it briefly (no motion with reduced motion) and reads `labels.product.added`.
   */
  quantityInCart?: number;
  /**
   * In the cart, the box edits the cart's quantity (3.10): called with each new quantity, and the
   * button becomes the "Sepette 3" status. Without it the box picks how many more to add.
   */
  onUpdate?: (quantity: number) => void;
  /** In the cart, a remove button after the status (3.10). */
  onRemove?: () => void;
  /** The product's name, read with the quantity box and the button ("Ön far — adet"). */
  productName?: string;
  /** The button's text; `labels.product.addToCart` by default. */
  label?: string;
  className?: string;
  testId?: string;
};

const BUTTON_SIZE: Record<AddToCartSize, UISize> = {
  sm: UISize.SMALL,
  md: UISize.MEDIUM,
  lg: UISize.LARGE,
};

/* The box's outer height is the button's: 32 / 40 / 48px (`--ui-stepper-height`). */
const HEIGHT: Record<AddToCartSize, string> = { sm: '32px', md: '40px', lg: '48px' };

/* How long the "added" confirmation stays: long enough to be seen, short enough not to linger. */
const CONFIRM_MS = 1400;

/**
 * AddToCart (3.8) — a quantity box and the add-to-cart button as ONE control: the same in a
 * product card, a product table row and on the product page. The box and the button are equally
 * tall at every size (3.10); a table row (`sm`) is exactly its content's width (3.11:
 * `max-content`, nothing in it flexes), so a table cell widens to it instead of cutting it off. With
 * `quantityInCart` it shows the cart's state; with `onUpdate` / `onRemove` the box edits the
 * cart and a remove button follows.
 * @example <AddToCart productName="Ön far (sol)" onAdd={quantity => addToCart(id, quantity)} />
 * @example <AddToCart size="lg" quantityInCart={line?.quantity ?? 0} onAdd={add} onUpdate={setLineQuantity} onRemove={removeLine} />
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
  quantityInCart = 0,
  onUpdate,
  onRemove,
  productName,
  label,
  className,
  testId,
}: Props) => {
  const { labels } = useUi();
  const product = labels?.product;
  const [own, setOwn] = useState(min);
  const [isConfirming, setIsConfirming] = useState(false);
  const previousRef = useRef(quantityInCart);
  const quantity = controlled ?? own;
  const isInCart = quantityInCart > 0;
  const isEditingCart = isInCart && onUpdate !== undefined;

  const text = resolveLabel('AddToCart.label', label, product?.addToCart);
  const quantityText = resolveLabel('AddToCart.quantity', undefined, product?.quantity);
  const withName = (value: string) => (productName ? `${productName} — ${value}` : value);

  /* The cart grew: confirm it once, briefly. A first render with items in the cart is no news. */
  useEffect(() => {
    const previous = previousRef.current;
    previousRef.current = quantityInCart;
    if (quantityInCart <= previous) return;

    setIsConfirming(true);
    const timer = window.setTimeout(() => setIsConfirming(false), CONFIRM_MS);
    return () => window.clearTimeout(timer);
  }, [quantityInCart]);

  const change = (next: number) => {
    if (controlled === undefined) setOwn(next);
    onQuantityChange?.(next);
  };

  const inCartText = isInCart
    ? resolveFormatter('AddToCart.labels.inCart', product?.inCart, quantityInCart)
    : '';

  return (
    <div
      className={cx(
        styles.add,
        styles[`add--${size}`],
        isInCart && styles['add--in-cart'],
        isConfirming && styles['add--confirmed'],
        className,
      )}
      style={{ '--ui-stepper-height': HEIGHT[size] } as CSSProperties}
      data-testid={testId}
    >
      <QuantityStepper
        value={isEditingCart ? quantityInCart : quantity}
        onChange={isEditingCart ? onUpdate : change}
        min={min}
        max={max}
        size={size === 'sm' ? 'sm' : 'md'}
        isDisabled={isDisabled || (isEditingCart && isLoading)}
        label={withName(quantityText)}
        className={styles.add__stepper}
      />

      {isEditingCart ? (
        <span className={styles.add__status}>
          <CartCheck aria-hidden className={styles.add__icon} />
          <span className={styles.add__statusText}>{inCartText}</span>
        </span>
      ) : (
        <Button
          type="button"
          variant={UIVariant.PRIMARY}
          size={BUTTON_SIZE[size]}
          isLoading={isLoading}
          disabled={isDisabled}
          aria-label={
            isInCart
              ? withName(`${inCartText} — ${text}`)
              : productName
                ? withName(text)
                : undefined
          }
          startIcon={isInCart ? <CartCheck aria-hidden /> : undefined}
          className={styles.add__button}
          onClick={() => onAdd(quantity)}
        >
          {isInCart ? (
            <>
              {inCartText}
              <PlusLg aria-hidden className={styles.add__plus} />
            </>
          ) : (
            text
          )}
        </Button>
      )}

      {isInCart && onRemove && (
        <IconButton
          icon={<Trash3 aria-hidden />}
          label={withName(
            resolveLabel('AddToCart.labels.removeFromCart', undefined, product?.removeFromCart),
          )}
          variant="secondary"
          size={size === 'sm' ? 'sm' : 'md'}
          disabled={isDisabled || isLoading}
          className={styles.add__remove}
          onClick={onRemove}
        />
      )}

      {/* Always in the tree, so the sentence is read when it appears. */}
      <span role="status" className={styles.srOnly}>
        {isConfirming ? resolveLabel('AddToCart.labels.added', undefined, product?.added) : ''}
      </span>
    </div>
  );
};

export default /*#__PURE__*/ memo(/*#__PURE__*/ named(AddToCart, 'AddToCart')) as typeof AddToCart;
