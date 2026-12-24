import { type ButtonHTMLAttributes, forwardRef, memo, type ReactNode } from 'react';

import { isDefined } from '@handijitcom/utils';

import { cx } from '../../helpers/class-name.helper';
import { clampTitle } from '../../helpers/text.helper';
import { named } from '../../helpers/component.helper';
import type { UiLinkExtraProps } from '../../types/link.type';
import UiLink from '../Link';

import styles from './index.module.scss';

export type ChipSize = 'sm' | 'md';

type Props = Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'> & {
  /** Görünen metin. */
  children?: ReactNode;
  /** Metnin solundaki ikon. */
  icon?: ReactNode;
  /** Metnin sağındaki ikon (ok, çarpı). */
  endIcon?: ReactNode;
  /** Sağda gösterilen sonuç adedi. */
  count?: number;
  isSelected?: boolean;
  size?: ChipSize;
  /** Erişilebilir ad. */
  label?: string;
  /** Verilirse çip bir bağlantı olarak çizilir. */
  href?: string;
  /** Yönlendiriciye geçirilecek ek props. */
  linkProps?: UiLinkExtraProps;
  /** Grup içindeki ARIA rolü. */
  role?: 'radio';
  testId?: string;
};

/** Çip — seçilebilir etiket. */
const Chip = /*#__PURE__*/ forwardRef<HTMLButtonElement, Props>(
  (
    {
      children,
      icon,
      endIcon,
      count,
      isSelected,
      size = 'md',
      label,
      href,
      linkProps,
      className,
      type = 'button',
      role,
      testId,
      ...rest
    },
    ref,
  ) => {
    const classNames = cx(
      styles.chip,
      styles[`chip--${size}`],
      isSelected && styles['chip--selected'],
      !children && styles['chip--iconOnly'],
      className,
    );

    const content = (
      <>
        {icon && (
          <span className={styles.chip__icon} aria-hidden>
            {icon}
          </span>
        )}
        {children && (
          <span
            className={styles.chip__label}
            title={clampTitle(children)}
            data-label={typeof children === 'string' ? children : undefined}
          >
            {children}
          </span>
        )}
        {isDefined(count) && <span className={styles.chip__count}>{count}</span>}
        {endIcon && (
          <span className={styles.chip__icon} aria-hidden>
            {endIcon}
          </span>
        )}
      </>
    );

    if (href)
      return (
        <UiLink
          href={href}
          className={classNames}
          aria-label={children ? undefined : label}
          aria-current={isSelected ? 'page' : undefined}
          data-testid={testId}
          {...linkProps}
        >
          {content}
        </UiLink>
      );

    return (
      <button
        ref={ref}
        type={type}
        role={role}
        className={classNames}
        aria-label={children ? undefined : label}
        data-testid={testId}
        // Tek seçimli grupta radyo semantiği, aksi halde basılı düğme.
        {...(role === 'radio'
          ? { 'aria-checked': Boolean(isSelected) }
          : { 'aria-pressed': Boolean(isSelected) })}
        {...rest}
      >
        {content}
      </button>
    );
  },
);

export default /*#__PURE__*/ memo(/*#__PURE__*/ named(Chip, 'Chip')) as typeof Chip;
