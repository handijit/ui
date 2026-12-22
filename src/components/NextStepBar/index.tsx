'use client';

import { type FC, memo } from 'react';

import UISize from '../../enums/ui-size.enum';
import UIVariant from '../../enums/ui-variant.enum';
import { cx } from '../../helpers/class-name.helper';
import { resolveLabel } from '../../helpers/label.helper';
import { useUi } from '../../theme/context';
import Button from '../Button';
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
  /** One sentence under the buttons: what the step does ("Müşteriye onay kodu SMS ile gider."). */
  hint?: string;
  /** The record's next step; none when the record is finished. */
  step?: NextStep;
  /**
   * Every other action, in the ⋯ menu. A destructive one (`isDanger`, "Sil") is drawn red and
   * always goes last, whatever its place in the list.
   */
  actions?: readonly MenuItem[];
  /**
   * The one or two actions used most often after the step, drawn as visible secondary buttons
   * beside it (TASARIM §6). A print action of `actions` takes a place first; together
   * at most two are visible, the rest go in the menu.
   */
  secondary?: readonly MenuItem[];
  /** The accessible name of the ⋯ button (default `labels.moreActions`). */
  moreLabel?: string;
  className?: string;
  testId?: string;
};

/** At most this many secondary actions are visible beside the step (TASARIM §6). */
export const VISIBLE_SECONDARY_MAX = 2;

/**
 * A print action: printing or saving the record's document (`id` "print", a label with "Yazdır"
 * or "PDF"). TASARIM §6: it is never only inside "Diğer işlemler".
 */
export const isPrintAction = (item: Pick<MenuItem, 'id' | 'label'>): boolean =>
  item.id === 'print' || /yazdır|\bpdf\b/iu.test(item.label);

/**
 * Splits actions into the visible secondary buttons (print first, then `secondary`; two at most)
 * and the rest for the menu, each in its given order.
 */
export const splitActions = (
  actions: readonly MenuItem[],
  secondary: readonly MenuItem[] = [],
): { visible: MenuItem[]; menu: MenuItem[] } => {
  const candidates = [
    ...actions.filter(item => isPrintAction(item) && !item.isDanger),
    ...secondary,
  ];
  const visible = candidates.slice(0, VISIBLE_SECONDARY_MAX);
  const menu = [...actions, ...secondary].filter(item => !visible.includes(item));
  return {
    visible: [...secondary, ...actions].filter(item => visible.includes(item)),
    menu,
  };
};

/** "Diğer işlemler": the other actions behind a named button (4.0, the approved canvas). */
const MoreMenu = ({ label, items }: { label: string; items: MenuItem[] }) => (
  <Menu
    label={label}
    align="end"
    items={items}
    trigger={
      <Button
        type="button"
        variant={UIVariant.SECONDARY}
        size={UISize.MEDIUM}
        className={styles.bar__more}
      >
        {label}
      </Button>
    }
  />
);

/**
 * The next step of a record (3.25, TASARIM §3): one primary button whose label follows the record's
 * state (Onaya gönder → İşe başla → Tamamla → Fatura kes → Teslim et) and the ⋯ menu of the rest,
 * delete last. It is the screen's one primary action; `RecordHeader` holds it at its right end.
 * 4.4: a print action and the `secondary` ones stand as visible buttons beside the step (two
 * at most), never only in the menu.
 */
const NextStepBar: FC<Props> = ({
  step,
  actions = [],
  secondary,
  moreLabel,
  hint,
  className,
  testId,
}) => {
  const { labels } = useUi();
  const { visible, menu } = splitActions(actions, secondary);
  const ordered = [...menu.filter(item => !item.isDanger), ...menu.filter(item => item.isDanger)];

  return (
    <div className={cx(styles.bar, className)} data-testid={testId}>
      <div className={styles.bar__buttons}>
        {ordered.length > 0 && (
          <MoreMenu
            label={resolveLabel('NextStepBar.moreLabel', moreLabel, labels?.moreActions)}
            items={ordered}
          />
        )}
        {visible.map(item => (
          <Button
            type="button"
            key={item.id}
            variant={UIVariant.SECONDARY}
            size={UISize.MEDIUM}
            className={styles.bar__more}
            disabled={item.isDisabled}
            disabledReason={item.disabledReason}
            startIcon={item.icon}
            onClick={item.onSelect}
          >
            {item.label}
          </Button>
        ))}
        {step && (
          <Button
            type="button"
            variant={UIVariant.PRIMARY}
            size={UISize.MEDIUM}
            className={styles.bar__step}
            isLoading={step.isLoading}
            disabled={step.isDisabled}
            disabledReason={step.disabledReason}
            // The second press of a double click lands on the step that has just taken its place.
            onClick={event => {
              if (event.detail < 2) step.onClick();
            }}
            testId={step.testId}
          >
            {step.label}
          </Button>
        )}
      </div>
      {hint !== undefined && <p className={styles.bar__hint}>{hint}</p>}
    </div>
  );
};

export default /*#__PURE__*/ memo(NextStepBar) as typeof NextStepBar;
