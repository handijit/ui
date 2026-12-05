import { forwardRef, memo, type ReactNode } from 'react';

import { cx } from '../../helpers/class-name.helper';
import { named } from '../../helpers/component.helper';
import type { UiLinkExtraProps } from '../../types/link.type';
import UiLink from '../Link';
import type { PageContainerSize } from '../PageContainer';

import styles from './index.module.scss';

/** `dark` (default): a dark-theme island in both themes. `page`: the page's own theme, a quiet well. */
export type UtilityBarTone = 'dark' | 'page';

/** The width at and below which an item is hidden: `tablet` 1024px · `mobile` 640px. */
export type UtilityBarBreakpoint = 'tablet' | 'mobile';

type Props = {
  /** The strip's start: contact lines, a short note. */
  start?: ReactNode;
  /** The strip's end: links, a language or theme switch. */
  end?: ReactNode;
  /** `dark` (default) keeps the strip dark in both themes; `page` follows the page's theme. */
  tone?: UtilityBarTone;
  /**
   * The content sits in a centred column as wide as a `PageContainer` of `containerSize`, with
   * the same side padding, so it lines up with the page under it. Off (default): full width.
   */
  isContained?: boolean;
  /** The column's width when `isContained`; `PageContainer`'s sizes, default `default` (1280px). */
  containerSize?: PageContainerSize;
  /** On a narrow screen the two slots (and their items) wrap onto more lines instead of one row. */
  isWrapping?: boolean;
  className?: string;
  testId?: string;
};

/**
 * UtilityBar (3.15) — the thin strip above a site's or an application's header: contact lines,
 * short links, a language switch. A dark-theme island by default (`data-theme="dark"`: links and
 * buttons in it draw the dark theme's tokens in both themes), or the page's theme with
 * `tone="page"`. Full width, or lined up with a `PageContainer` (`isContained`). `AppShell
 * layout="top"` draws its `utilityBar` with it. Without `start` and `end` it draws nothing.
 * @example <UtilityBar isContained start={<UtilityBarItem icon={<Telephone />}>Call us</UtilityBarItem>} end={<UtilityBarItem href="/help">Help</UtilityBarItem>} />
 */
const UtilityBar = /*#__PURE__*/ forwardRef<HTMLDivElement, Props>(
  (
    {
      start,
      end,
      tone = 'dark',
      isContained = false,
      containerSize = 'default',
      isWrapping = false,
      className,
      testId,
    },
    ref,
  ) => {
    if (!start && !end) return null;

    return (
      <div
        ref={ref}
        className={cx(
          styles.bar,
          styles[`bar--${tone}`],
          isWrapping && styles['bar--wrapping'],
          className,
        )}
        data-theme={tone === 'dark' ? 'dark' : undefined}
        data-testid={testId}
      >
        <div
          className={cx(
            styles.bar__inner,
            isContained && styles['bar__inner--contained'],
            isContained && styles[`bar__inner--${containerSize}`],
          )}
        >
          <div className={styles.bar__start}>{start}</div>
          <div className={styles.bar__end}>{end}</div>
        </div>
      </div>
    );
  },
);

type ItemProps = {
  /** The text. */
  children: ReactNode;
  /** A small icon before the text (decorative: the text names the item). */
  icon?: ReactNode;
  /** The item becomes a link, through `UiProvider`'s link component. */
  href?: string;
  /** Extra props for the router's link component. */
  linkProps?: UiLinkExtraProps;
  /** Hidden at this width and below; the strip keeps the rest on one line. */
  hideBelow?: UtilityBarBreakpoint;
  className?: string;
  testId?: string;
};

/**
 * UtilityBarItem (3.15) — one entry of a `UtilityBar`: an optional icon and a short text, or a
 * link with `href`. `hideBelow` drops it on narrow screens.
 * @example <UtilityBarItem icon={<Clock />} hideBelow="mobile">Mon–Fri 09:00–18:00</UtilityBarItem>
 */
export const UtilityBarItem = ({
  children,
  icon,
  href,
  linkProps,
  hideBelow,
  className,
  testId,
}: ItemProps) => {
  const classes = cx(
    styles.item,
    href !== undefined && styles['item--link'],
    hideBelow && styles[`item--hide-below-${hideBelow}`],
    className,
  );
  const body = (
    <>
      {icon && (
        <span className={styles.item__icon} aria-hidden>
          {icon}
        </span>
      )}
      <span className={styles.item__text}>{children}</span>
    </>
  );

  return href !== undefined ? (
    <UiLink {...linkProps} href={href} className={classes} data-testid={testId}>
      {body}
    </UiLink>
  ) : (
    <span className={classes} data-testid={testId}>
      {body}
    </span>
  );
};

export default /*#__PURE__*/ memo(
  /*#__PURE__*/ named(UtilityBar, 'UtilityBar'),
) as typeof UtilityBar;
