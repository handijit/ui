import { type AnchorHTMLAttributes, memo, type ReactNode } from 'react';

import { ArrowRight } from 'react-bootstrap-icons';

import { cx } from '../../helpers/class-name.helper';
import type { UiLinkExtraProps } from '../../types/link.type';
import UiLink from '../Link';

import styles from './index.module.scss';
import NewTabNote from './NewTabNote';

type Props = Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'href'> & {
  href: string;
  children: ReactNode;
  /** Sonda ok gösterilir — "devam et" anlamı taşıyan bağlantılarda. */
  hasArrow?: boolean;
  tone?: 'brand' | 'muted';
  size?: 'sm' | 'md';
  /** Yönlendiriciye geçirilecek ek props. */
  linkProps?: UiLinkExtraProps;
  /**
   * 4.7.6: with `target="_blank"`, the hidden text a screen reader reads after the label
   * ("(yeni sekmede açılır)"). Falls back to `labels.newTab` of `UiProvider`.
   */
  newTabLabel?: string;
};

/** `rel` of a link that opens a new tab: the caller's tokens plus `noopener noreferrer`. */
const newTabRel = (rel: string | undefined): string =>
  [...new Set([...(rel ?? '').split(/\s+/).filter(Boolean), 'noopener', 'noreferrer'])].join(' ');

/** Metin bağlantısı. */
const TextLink = ({
  href,
  children,
  hasArrow,
  tone = 'brand',
  size = 'md',
  className,
  linkProps,
  newTabLabel,
  target,
  rel,
  ...rest
}: Props) => {
  const opensNewTab = target === '_blank';

  return (
    <UiLink
      href={href}
      className={cx(styles.link, styles[`link--${tone}`], styles[`link--${size}`], className)}
      {...linkProps}
      {...rest}
      target={target}
      rel={opensNewTab ? newTabRel(rel) : rel}
    >
      <span className={styles.link__label}>{children}</span>
      {opensNewTab && <NewTabNote label={newTabLabel} />}
      {/*
       * Ok DOLU DEĞİL: Bootstrap Icons'ta uzun okun dolu bir eşi yok ve dolu
       * caret bir "devam" oku değil, bir açılır menü işareti okunuyor.
       */}
      {hasArrow && <ArrowRight aria-hidden className={styles.link__arrow} />}
    </UiLink>
  );
};

export default /*#__PURE__*/ memo(TextLink) as typeof TextLink;
