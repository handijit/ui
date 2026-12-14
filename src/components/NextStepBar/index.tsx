'use client';

import { type FC, memo } from 'react';

import { ThreeDots } from 'react-bootstrap-icons';

import UISize from '../../enums/ui-size.enum';
import UIVariant from '../../enums/ui-variant.enum';
import { cx } from '../../helpers/class-name.helper';
import { resolveLabel } from '../../helpers/label.helper';
import { useUi } from '../../theme/context';
import Button from '../Button';
import IconButton from '../IconButton';
import Menu, { type MenuItem } from '../Menu';

import styles from './index.module.scss';

/** The one thing to do next with the record, decided by its state. */
export type NextStep = {
  /** The verb and its result: "Onaya gönder", "İşe başla", "Fatura kes". */
  label: string;
  onClick: () => void;
  /** The step is running: the button waits and a second click is ignored. */
  isLoading?: boolean;
  /** The step cannot run now; `disabledReason` says why (required by TASARIM §8 when passive). */
  isDisabled?: boolean;
  disabledReason?: string;
  testId?: string;
};

type Props = {
  /** The record's next step; none when the record is finished. */
  step?: NextStep;
  /**
   * Every other action, in the ⋯ menu. A destructive one (`isDanger`, "Sil") is drawn red and
   * always goes last, whatever its place in the list.
   */
  actions?: readonly MenuItem[];
  /** The accessible name of the ⋯ button (default `labels.moreActions`). */
  moreLabel?: string;
  className?: string;
  testId?: string;
};

/** The ⋯ button and its menu. */
const MoreMenu = ({ label, items }: { label: string; items: MenuItem[] }) => (
  <Menu
    label={label}
    align="end"
    items={items}
    trigger={<IconButton icon={<ThreeDots aria-hidden />} label={label} variant="secondary" />}
  />
);

/**
 * The next step of a record (3.25, TASARIM §3): one primary button whose label follows the record's
 * state (Onaya gönder → İşe başla → Tamamla → Fatura kes → Teslim et) and the ⋯ menu of the rest,
 * delete last. It is the screen's one primary action; `RecordHeader` holds it at its right end.
 */
const NextStepBar: FC<Props> = ({ step, actions = [], moreLabel, className, testId }) => {
  const { labels } = useUi();
  const ordered = [
    ...actions.filter(item => !item.isDanger),
    ...actions.filter(item => item.isDanger),
  ];

  return (
    <div className={cx(styles.bar, className)} data-testid={testId}>
      {ordered.length > 0 && (
        <MoreMenu
          label={resolveLabel('NextStepBar.moreLabel', moreLabel, labels?.moreActions)}
          items={ordered}
        />
      )}
      {step && (
        <Button
          variant={UIVariant.PRIMARY}
          size={UISize.MEDIUM}
          isLoading={step.isLoading}
          disabled={step.isDisabled}
          disabledReason={step.disabledReason}
          onClick={step.onClick}
          testId={step.testId}
        >
          {step.label}
        </Button>
      )}
    </div>
  );
};

export default /*#__PURE__*/ memo(NextStepBar) as typeof NextStepBar;
