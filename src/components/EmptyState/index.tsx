import { type FC, memo, type ReactNode } from 'react';

import { cx } from '../../helpers/class-name.helper';

import styles from './index.module.scss';

type Props = {
  title: string;
  /** 4.9: any inline content (a bold name, a link), not only a string. */
  description?: ReactNode;
  icon?: ReactNode;
  /** Kullanıcının buradan çıkabileceği eylem. */
  action?: ReactNode;
  /** İkincil eylem veya ipucu. */
  secondaryAction?: ReactNode;
  /** `error` — liste BOŞ değil, ÇEKİLEMEDİ. */
  tone?: 'empty' | 'error';
  size?: 'sm' | 'md';
  /**
   * 4.18: makes the title a heading of this level, for a place where it names a section or the whole
   * page (an error page). Without it the title is plain text: the state stands under a heading the
   * page already has, and a fixed level skipped one right under an `h1`. The look is the same.
   */
  headingLevel?: 2 | 3 | 4;
  className?: string;
  testId?: string;
};

/** Boş durum. */
const EmptyState: FC<Props> = ({
  title,
  description,
  icon,
  action,
  secondaryAction,
  tone = 'empty',
  size = 'md',
  headingLevel,
  className,
  testId,
}) => {
  const Title = headingLevel ? (`h${headingLevel}` as const) : 'p';

  return (
    <div
      className={cx(styles.empty, styles[`empty--${size}`], styles[`empty--${tone}`], className)}
      /*
       * Hata DUYURULUR: gormeyen kullanici icin sessizce degisen bir liste, hic degismemis demekti.
       */
      role={tone === 'error' ? 'alert' : undefined}
      data-testid={testId}
    >
      {icon && <span className={styles.empty__icon}>{icon}</span>}
      <Title className={styles.empty__title}>{title}</Title>
      {description && <p className={styles.empty__description}>{description}</p>}
      {(action || secondaryAction) && (
        <div className={styles.empty__actions}>
          {action}
          {secondaryAction}
        </div>
      )}
    </div>
  );
};

export default /*#__PURE__*/ memo(EmptyState) as typeof EmptyState;
