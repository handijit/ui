import { Children, type FC, memo, type ReactNode } from 'react';

import {
  CheckCircleFill,
  ExclamationTriangleFill,
  InfoCircleFill,
  XCircleFill,
} from 'react-bootstrap-icons';

import { cx } from '../../helpers/class-name.helper';
import { keepAmounts } from '../../helpers/text.helper';

import styles from './index.module.scss';

export type AlertTone = 'info' | 'success' | 'warning' | 'danger';

/**
 * `box` (default) a tinted, framed box on the page or in a column. `inline` (3.7) the tint without
 * its frame and with tighter padding: a note INSIDE a card or a panel, where a framed box drew a
 * border inside a border.
 */
export type AlertVariant = 'box' | 'inline';

type Props = {
  children: ReactNode;
  tone?: AlertTone;
  title?: string;
  /** Sağda gösterilen eylem (bağlantı veya düğme). */
  action?: ReactNode;
  variant?: AlertVariant;
  className?: string;
  testId?: string;
};

/** Her tona kendi ikonu; renk tek başına anlam taşımaz (WCAG 1.4.1). */
const ICONS: Record<AlertTone, ReactNode> = {
  info: <InfoCircleFill aria-hidden />,
  success: <CheckCircleFill aria-hidden />,
  warning: <ExclamationTriangleFill aria-hidden />,
  danger: <XCircleFill aria-hidden />,
};

/** Bilgi / uyarı kutusu. */
const Alert: FC<Props> = ({
  children,
  tone = 'info',
  title,
  action,
  variant = 'box',
  className,
  testId,
}) => (
  <div
    className={cx(
      styles.alert,
      styles[`alert--${tone}`],
      variant === 'inline' && styles['alert--inline'],
      className,
    )}
    role={tone === 'danger' || tone === 'warning' ? 'alert' : undefined}
    data-testid={testId}
  >
    <span className={styles.alert__icon}>{ICONS[tone]}</span>

    {/*
     * 2.2: the action sits INSIDE the body, beside the text while there is room for both and under
     * it, aligned with the text, when there is not. As a third flex item it kept its width and
     * squeezed the text into a narrow column in a narrow container (a paywall card, a sidebar).
     */}
    <div className={styles.alert__body}>
      <div className={styles.alert__text}>
        {title && <strong className={styles.alert__title}>{title}</strong>}
        <div className={styles.alert__content}>
          {Children.map(children, child =>
            typeof child === 'string' ? keepAmounts(child) : child,
          )}
        </div>
      </div>

      {action && <div className={styles.alert__action}>{action}</div>}
    </div>
  </div>
);

export default /*#__PURE__*/ memo(Alert) as typeof Alert;
