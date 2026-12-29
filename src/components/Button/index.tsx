import {
  type AnchorHTMLAttributes,
  type ButtonHTMLAttributes,
  forwardRef,
  memo,
  type MouseEventHandler,
  type ReactNode,
  useId,
} from 'react';

import { cx } from '../../helpers/class-name.helper';
import { named } from '../../helpers/component.helper';
import UISize from '../../enums/ui-size.enum';
import UIVariant from '../../enums/ui-variant.enum';
import type { CommonElementProps } from '../../types/common-element-props.type';
import type { UiLinkExtraProps } from '../../types/link.type';
import UiLink from '../Link';
import Spinner from '../Spinner';

import styles from './index.module.scss';

/** Köşe biçimi. `pill` üst bant ve araç çubuğundaki hafif eylemler için; ölçü değişmez. */
export type ButtonShape = 'rounded' | 'pill';

/** Where the label stands in a button wider than its content. */
export type ButtonAlign = 'center' | 'start';

type BaseProps = Partial<{
  variant: UIVariant;
  size: UISize;
  shape: ButtonShape;
  isLoading: boolean;
  isFullWidth: boolean;
  /**
   * `start` (4.34), for an `isFullWidth` button read as a row of a list: the label starts at the
   * start edge, takes the room that is left and wraps; `endIcon` (a count, an arrow) stays whole at
   * the end edge. `center` by default.
   */
  align: ButtonAlign;
  startIcon: ReactNode;
  endIcon: ReactNode;
}> &
  CommonElementProps;

type Props = BaseProps &
  ButtonHTMLAttributes<HTMLButtonElement> & {
    /** Verilirse düğme bir bağlantı olarak çizilir. */
    href?: string;
    /** Uygulama dışına çıkan bağlantı: yeni sekmede açılır ve yönlendirici devreye girmez. */
    isExternal?: boolean;
    /** Yönlendiriciye geçirilecek ek props (`{ scroll: false }`, `{ replace: true }`). */
    linkProps?: UiLinkExtraProps;
    /**
     * Why the action cannot run now ("Önce müşteri onayı gerekir"), 3.25 (TASARIM §8: a passive
     * button always says why). With `disabled` the button stays focusable (`aria-disabled`, no
     * click, never submits), reads the reason as its description and shows it on hover and focus.
     * Ignored while the button is enabled.
     */
    disabledReason?: string;
  };

/**
 * Düğme.
 * @example <Button variant={UIVariant.PRIMARY} isLoading={isSaving} onClick={save}> Kaydet…
 */
const Button = /*#__PURE__*/ forwardRef<HTMLButtonElement, Props>(
  (
    {
      variant = UIVariant.PRIMARY,
      size = UISize.MEDIUM,
      shape = 'rounded',
      isLoading,
      isFullWidth,
      align = 'center',
      startIcon,
      endIcon,
      className,
      children,
      disabled,
      href,
      isExternal,
      linkProps,
      disabledReason,
      testId,
      ...rest
    },
    ref,
  ) => {
    const reasonId = useId();
    const isInert = Boolean(disabled) || Boolean(isLoading);
    const reason = disabled && !isLoading && !href ? disabledReason : undefined;

    const classNames = cx(
      styles.button,
      styles[`button--${variant.toLowerCase().replace('_', '-')}`],
      styles[`button--${size.toLowerCase()}`],
      shape === 'pill' && styles['button--pill'],
      isFullWidth && styles['button--full'],
      align === 'start' && styles['button--start'],
      isLoading && styles['button--loading'],
      href && isInert && styles['button--inert'],
      className,
    );

    const content = (
      <>
        {isLoading && <Spinner size="sm" className={styles.button__spinner} label="" />}
        {!isLoading && startIcon && <span className={styles.button__icon}>{startIcon}</span>}
        <span className={styles.button__label}>{children}</span>
        {endIcon && <span className={styles.button__icon}>{endIcon}</span>}
      </>
    );

    /*
     * Olculen ariza: tip `ButtonHTMLAttributes` oldugu icin `onClick`, `aria-*`, `data-*`, `id`,
     * `title`, `onBlur` hepsi TIP DENETIMINDEN geciyordu ama…
     * ⚠ BAGLANTI DALLARI DA `...rest` YAYAR.
     *
     * 6.0: BAĞLANTI DALI İŞLEV PROP'U ÜRETMEZ. Bileşen `'use client'` taşımaz; sunucu bileşeninden
     * çizildiğinde `UiLink` (istemci) bir işlev alsaydı RSC serileştirmesi düşerdi ("Functions
     * cannot be passed directly to Client Components"). Pasif bağlantı (`disabled` / `isLoading`)
     * `aria-disabled` + `tabIndex=-1` + `pointer-events: none` (`button--inert`) ile durdurulur;
     * tüketicinin `onClick`i yalnızca etkinken ve verildiyse iletilir.
     */
    const linkGuards = {
      'aria-busy': isLoading,
      'aria-disabled': isInert || undefined,
      tabIndex: isInert ? -1 : rest.tabIndex,
      onClick: isInert
        ? undefined
        : (rest.onClick as unknown as MouseEventHandler<HTMLAnchorElement> | undefined),
    };

    if (href && isExternal)
      return (
        <a
          {...(rest as AnchorHTMLAttributes<HTMLAnchorElement>)}
          {...linkGuards}
          href={href}
          className={classNames}
          target="_blank"
          rel="noopener noreferrer"
          data-testid={testId}
        >
          {content}
        </a>
      );

    if (href)
      return (
        <UiLink
          {...(rest as AnchorHTMLAttributes<HTMLAnchorElement>)}
          {...linkGuards}
          href={href}
          className={classNames}
          data-testid={testId}
          {...linkProps}
        >
          {content}
        </UiLink>
      );

    /*
     * 3.25: a passive button with a reason stays in the tab order so the reason can be read and
     * seen. It is drawn as a disabled one (`data-ui-disabled`); the caller's `onClick` is dropped and
     * `type="button"` keeps it from submitting a form, so a click does nothing (no handler is passed:
     * the button stays server-drawable). The reason is its description and its hover/focus bubble.
     */
    if (reason)
      return (
        <button
          ref={ref}
          {...rest}
          type="button"
          className={cx(classNames, styles['button--reasoned'])}
          aria-disabled
          aria-describedby={reasonId}
          data-ui-disabled=""
          data-reason={reason}
          data-testid={testId}
          onClick={undefined}
        >
          {content}
          <span id={reasonId} hidden>
            {reason}
          </span>
        </button>
      );

    return (
      <button
        type={rest.type}
        ref={ref}
        className={classNames}
        disabled={disabled || isLoading}
        aria-busy={isLoading}
        data-testid={testId}
        {...rest}
      >
        {content}
      </button>
    );
  },
);

export default /*#__PURE__*/ memo(/*#__PURE__*/ named(Button, 'Button')) as typeof Button;
