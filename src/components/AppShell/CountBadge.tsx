'use client';

import { resolveFormatter } from '../../helpers/label.helper';
import { useAppShellLabels } from './context';

import styles from './index.module.scss';

/* Above this the badge reads "99+": a wider badge pushes the label out. */
const BADGE_MAX = 99;

const CountBadge = ({ count }: { count: number }) => {
  const labels = useAppShellLabels();

  return (
    <>
      <span aria-hidden className={styles.nav__badge}>
        {count > BADGE_MAX ? `${BADGE_MAX}+` : count}
      </span>
      <span className={styles.srOnly}>
        {', '}
        {resolveFormatter('AppShell.labels.badge', labels.badge, count)}
      </span>
    </>
  );
};

export default CountBadge;
