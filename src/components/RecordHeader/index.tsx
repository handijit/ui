import { type FC, memo, type ReactNode } from 'react';

import { cx } from '../../helpers/class-name.helper';
import StatusBadge, { type StatusTone } from '../StatusBadge';

import styles from './index.module.scss';

/** A stage of the record's life ("Kabul", "Onay", "İşlemde", "Hazır", "Teslim"). */
export type RecordStage = {
  id: string;
  label: string;
};

type Props = {
  /** The record's identity in human words ("34 ABC 123 · Ahmet Yılmaz"), never a database id. */
  title: ReactNode;
  /** The record's state: its name and role. */
  status?: { label: string; tone: StatusTone };
  /** The secondary facts (dates, the customer's phone); a long line wraps, it is never cut. */
  meta?: ReactNode;
  /** The stages, in order; drawn as a bar under the title with the current one marked. */
  stages?: readonly RecordStage[];
  /** The current stage's id; stages before it read as done. */
  currentStageId?: string;
  /**
   * Where the stages stand (4.25). `below` (default): bars across the card, each over its name.
   * `beside`: one thin line at the right under the actions, a short dash before each name; for a
   * record of few stages, whose head stays a line shorter.
   */
  stagesAt?: 'below' | 'beside';
  /** The way back to the list (a link or a button), before the title. */
  back?: ReactNode;
  /** The record's actions: a `NextStepBar`. */
  actions?: ReactNode;
  /** The header sticks to the top of its scroll box while the record scrolls. Default `true`. */
  isSticky?: boolean;
  /**
   * The title's heading level (3.26). Default 1; inside an application frame whose top bar is the
   * page's `h1` (app-kit's `AppShell`) the record's title is a 2, as every page title there.
   */
  headingLevel?: 1 | 2;
  className?: string;
  testId?: string;
};

/**
 * The head of a record page (3.25, TASARIM §3): the human identity, the status badge and one line
 * of facts, the stage bar under them and the next step at the right. Sticky by default, so the
 * next step is always in reach.
 */
const RecordHeader: FC<Props> = ({
  title,
  status,
  meta,
  stages,
  currentStageId,
  stagesAt = 'below',
  back,
  actions,
  isSticky = true,
  headingLevel = 1,
  className,
  testId,
}) => {
  const current = stages?.findIndex(stage => stage.id === currentStageId) ?? -1;
  const Title = headingLevel === 2 ? 'h2' : 'h1';

  const bar = stages && stages.length > 0 && (
    <ol className={cx(styles.stages, stagesAt === 'beside' && styles['stages--beside'])}>
      {stages.map((stage, index) => {
        const state = index < current ? 'done' : index === current ? 'current' : 'next';
        return (
          <li
            key={stage.id}
            className={cx(styles.stages__stage, styles[`stages__stage--${state}`])}
            aria-current={state === 'current' ? 'step' : undefined}
          >
            <span className={styles.stages__label} data-label={stage.label}>
              {stage.label}
            </span>
          </li>
        );
      })}
    </ol>
  );

  return (
    <header
      className={cx(styles.header, isSticky && styles['header--sticky'], className)}
      data-testid={testId}
    >
      <div className={styles.header__row}>
        {back && <div className={styles.header__back}>{back}</div>}
        <div className={styles.header__identity}>
          <div className={styles.header__titleRow}>
            <Title className={styles.header__title}>{title}</Title>
            {status && <StatusBadge tone={status.tone}>{status.label}</StatusBadge>}
          </div>
          {meta && <p className={styles.header__meta}>{meta}</p>}
        </div>
        {(actions || (stagesAt === 'beside' && bar)) && (
          <div className={styles.header__actions}>
            {actions}
            {stagesAt === 'beside' && bar}
          </div>
        )}
      </div>
      {stagesAt === 'below' && bar}
    </header>
  );
};

export default /*#__PURE__*/ memo(RecordHeader) as typeof RecordHeader;
